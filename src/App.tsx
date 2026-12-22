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
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { LessonPlayer } from './components/LessonPlayer';
import { BrainGym } from './components/BrainGym';
import { ProgressView } from './components/ProgressView';
import { ReviewView } from './components/ReviewView';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [view, setView] = useState<ViewMode>('home');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const fileHydratedRef = useRef(false);

  // Hydrate from data/progress.json during local dev
  useEffect(() => {
    let active = true;
    loadProgressFromFile().then((fileData) => {
      if (!active) return;
      if (fileData) {
        setProgress((local) => {
          // Prefer whichever has more progress (XP / completed lessons / gym history)
          const fileWeight = fileData.xp + Object.keys(fileData.completedLessons).length * 50 + fileData.gymHistory.length * 10;
          const localWeight = local.xp + Object.keys(local.completedLessons).length * 50 + local.gymHistory.length * 10;
          return fileWeight >= localWeight ? fileData : local;
        });
      }
      fileHydratedRef.current = true;
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveProgress(progress);
    if (!fileHydratedRef.current) return;
    const id = window.setTimeout(() => {
      saveProgressToFile(progress);
    }, 350);
    return () => window.clearTimeout(id);
  }, [progress]);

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
            onSelectLesson={openLesson}
            onStartReview={() => navigate('review')}
            onImportProgress={handleImportProgress}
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
