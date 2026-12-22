import { useEffect, useRef, useState } from 'react';
import { GymResult, SkillAxis, UserProgress, ViewMode } from './types';
import { TRACKS, getLesson } from './data/curriculum';
import {
  completeLessonProgress,
  defaultProgress,
  loadProgress,
  loadProgressFromFile,
  normalizeProgress,
  recordExerciseAttempt,
  recordGymResult,
  saveProgress,
  saveProgressToFile,
} from './utils/storage';
import {
  GitHubSyncConfig,
  clearSyncToken,
  loadSyncConfig,
  mergeProgress,
  pullProgressFromGitHub,
  pushProgressToGitHub,
  saveSyncConfig,
} from './utils/githubSync';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { LessonPlayer } from './components/LessonPlayer';
import { BrainGym } from './components/BrainGym';
import { ProgressView } from './components/ProgressView';
import { ReviewView } from './components/ReviewView';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [syncConfig, setSyncConfig] = useState<GitHubSyncConfig>(() => loadSyncConfig());
  const [syncStatus, setSyncStatus] = useState<{ state: 'idle' | 'syncing' | 'ok' | 'error'; message: string }>({
    state: 'idle',
    message: '',
  });
  const [view, setView] = useState<ViewMode>('home');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const fileHydratedRef = useRef(false);
  const remoteShaRef = useRef<string | undefined>(undefined);
  const skipNextAutoPushRef = useRef(false);

  // Hydrate from local dev file OR GitHub Cloud Sync on startup
  useEffect(() => {
    let active = true;
    const init = async () => {
      const fileData = await loadProgressFromFile();
      if (!active) return;
      let mergedBase = loadProgress();
      if (fileData) {
        mergedBase = mergeProgress(mergedBase, fileData);
        setProgress(mergedBase);
      }
      fileHydratedRef.current = true;

      if (syncConfig.token.trim()) {
        setSyncStatus({ state: 'syncing', message: 'Syncing from GitHub…' });
        const pulled = await pullProgressFromGitHub(syncConfig);
        if (!active) return;
        if (pulled.ok) {
          remoteShaRef.current = pulled.sha;
          if (pulled.data) {
            const merged = mergeProgress(mergedBase, pulled.data);
            skipNextAutoPushRef.current = true;
            setProgress(merged);
            const nowCfg = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
            setSyncConfig(nowCfg);
            saveSyncConfig(nowCfg);
          }
          setSyncStatus({ state: 'ok', message: 'Up to date with GitHub' });
        } else {
          setSyncStatus({ state: 'error', message: pulled.message });
        }
      }
    };
    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveProgress(progress);
    if (!fileHydratedRef.current) return;

    const devId = window.setTimeout(() => {
      saveProgressToFile(progress);
    }, 350);

    let ghId: number | undefined;
    if (syncConfig.token.trim() && syncConfig.autoSync) {
      if (skipNextAutoPushRef.current) {
        skipNextAutoPushRef.current = false;
      } else {
        ghId = window.setTimeout(async () => {
          setSyncStatus({ state: 'syncing', message: 'Saving to GitHub…' });
          const res = await pushProgressToGitHub(syncConfig, progress, remoteShaRef.current);
          if (res.ok) {
            remoteShaRef.current = res.sha;
            const nowCfg = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
            setSyncConfig(nowCfg);
            saveSyncConfig(nowCfg);
            setSyncStatus({ state: 'ok', message: 'Synced to GitHub' });
          } else {
            setSyncStatus({ state: 'error', message: res.message });
          }
        }, 2200);
      }
    }

    return () => {
      window.clearTimeout(devId);
      if (ghId !== undefined) window.clearTimeout(ghId);
    };
  }, [progress, syncConfig.token, syncConfig.autoSync, syncConfig.owner, syncConfig.repo, syncConfig.branch, syncConfig.path]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.darkMode);
  }, [progress.darkMode]);

  const navigate = (v: ViewMode) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordExercise = (
    exerciseId: string,
    lessonId: string,
    axis: SkillAxis,
    isCorrect: boolean
  ) => {
    setProgress((prev) => recordExerciseAttempt(prev, exerciseId, lessonId, axis, isCorrect));
  };

  const handleCompleteLesson = (lessonId: string, accuracy: number, xpReward: number) => {
    setProgress((prev) => completeLessonProgress(prev, lessonId, accuracy, xpReward));
  };

  const handleSaveGymResult = (result: GymResult) => {
    setProgress((prev) => recordGymResult(prev, result));
  };

  const handleReset = () => {
    const fresh = defaultProgress();
    fresh.darkMode = progress.darkMode;
    fresh.soundEnabled = progress.soundEnabled;
    setProgress(fresh);
  };

  const handleImportProgress = (data: Partial<UserProgress>) => {
    setProgress(normalizeProgress(data));
  };

  const handleSaveSyncConfig = async (cfg: GitHubSyncConfig) => {
    setSyncConfig(cfg);
    saveSyncConfig(cfg);
    if (!cfg.token.trim()) {
      setSyncStatus({ state: 'idle', message: '' });
      return;
    }
    setSyncStatus({ state: 'syncing', message: 'Connecting & merging…' });
    const pulled = await pullProgressFromGitHub(cfg);
    if (!pulled.ok) {
      setSyncStatus({ state: 'error', message: pulled.message });
      return;
    }
    remoteShaRef.current = pulled.sha;
    const merged = pulled.data ? mergeProgress(progress, pulled.data) : progress;
    const pushed = await pushProgressToGitHub(cfg, merged, pulled.sha);
    if (pushed.ok) {
      remoteShaRef.current = pushed.sha;
      skipNextAutoPushRef.current = true;
      if (pushed.data) setProgress(pushed.data);
      const nowCfg = { ...cfg, lastSyncedAt: new Date().toISOString() };
      setSyncConfig(nowCfg);
      saveSyncConfig(nowCfg);
      setSyncStatus({ state: 'ok', message: 'Connected & synced across devices!' });
    } else {
      setSyncStatus({ state: 'error', message: pushed.message });
    }
  };

  const handlePullNow = async () => {
    if (!syncConfig.token.trim()) return;
    setSyncStatus({ state: 'syncing', message: 'Pulling from GitHub…' });
    const pulled = await pullProgressFromGitHub(syncConfig);
    if (pulled.ok) {
      remoteShaRef.current = pulled.sha;
      if (pulled.data) {
        skipNextAutoPushRef.current = true;
        setProgress((prev) => mergeProgress(prev, pulled.data!));
      }
      const nowCfg = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
      setSyncConfig(nowCfg);
      saveSyncConfig(nowCfg);
      setSyncStatus({ state: 'ok', message: 'Pulled latest progress' });
    } else {
      setSyncStatus({ state: 'error', message: pulled.message });
    }
  };

  const handlePushNow = async () => {
    if (!syncConfig.token.trim()) return;
    setSyncStatus({ state: 'syncing', message: 'Pushing to GitHub…' });
    const pushed = await pushProgressToGitHub(syncConfig, progress, remoteShaRef.current);
    if (pushed.ok) {
      remoteShaRef.current = pushed.sha;
      skipNextAutoPushRef.current = true;
      if (pushed.data) setProgress(pushed.data);
      const nowCfg = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
      setSyncConfig(nowCfg);
      saveSyncConfig(nowCfg);
      setSyncStatus({ state: 'ok', message: 'Pushed to data/progress.json' });
    } else {
      setSyncStatus({ state: 'error', message: pushed.message });
    }
  };

  const handleDisconnectSync = () => {
    remoteShaRef.current = undefined;
    const next = clearSyncToken();
    setSyncConfig(next);
    setSyncStatus({ state: 'idle', message: 'Disconnected' });
  };

  const activeLesson = activeLessonId ? getLesson(activeLessonId) : undefined;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        view={view}
        onNavigate={navigate}
        streakDays={progress.streakDays}
        xp={progress.xp}
        darkMode={progress.darkMode}
        soundEnabled={progress.soundEnabled}
        reviewCount={progress.missedQueue.length}
        onToggleDark={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode }))}
        onToggleSound={() => setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
      />

      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            progress={progress}
            tracks={TRACKS}
            onStartLesson={openLesson}
            onOpenLearn={() => navigate('learn')}
            onOpenGym={() => navigate('gym')}
            onRecordWarmup={handleRecordExercise}
          />
        )}

        {view === 'learn' && (
          <LearnView tracks={TRACKS} progress={progress} onSelectLesson={openLesson} />
        )}

        {view === 'lesson' && activeLesson && (
          <LessonPlayer
            key={activeLesson.id}
            lesson={activeLesson}
            soundEnabled={progress.soundEnabled}
            onExit={() => navigate('learn')}
            onSelectLesson={openLesson}
            onRecordExercise={handleRecordExercise}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {view === 'gym' && (
          <BrainGym progress={progress} onSaveResult={handleSaveGymResult} />
        )}

        {view === 'progress' && (
          <ProgressView
            progress={progress}
            syncConfig={syncConfig}
            syncStatus={syncStatus}
            onSelectLesson={openLesson}
            onStartReview={() => navigate('review')}
            onImportProgress={handleImportProgress}
            onSaveSyncConfig={handleSaveSyncConfig}
            onPullNow={handlePullNow}
            onPushNow={handlePushNow}
            onDisconnectSync={handleDisconnectSync}
            onReset={handleReset}
          />
        )}

        {view === 'review' && (
          <ReviewView
            missedQueue={progress.missedQueue}
            soundEnabled={progress.soundEnabled}
            onRecordExercise={handleRecordExercise}
            onExit={() => navigate('progress')}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border)] mt-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>
            <strong className="font-display text-[var(--ink)]">Aptitude</strong> — Ground-up math, quants & mental power.
          </span>
          <span>Tip: Use keys 1–4, H (hint), and Enter during exercises.</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
