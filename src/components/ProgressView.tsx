import React, { useRef, useState } from 'react';
import { SkillAxis, UserProgress } from '../types';
import { ALL_LESSONS } from '../data/curriculum';
import { downloadProgressJson, getMentalRank } from '../utils/storage';
import { GitHubSyncConfig } from '../utils/githubSync';
import { GYM_MODES } from '../utils/gymGenerator';
import {
  Flame,
  RotateCcw,
  Award,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Download,
  Upload,
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  ArrowDownToLine,
  ArrowUpFromLine,
} from 'lucide-react';

interface ProgressViewProps {
  progress: UserProgress;
  syncConfig: GitHubSyncConfig;
  syncStatus: { state: 'idle' | 'syncing' | 'ok' | 'error'; message: string };
  onSelectLesson: (lessonId: string) => void;
  onStartReview: () => void;
  onImportProgress: (data: Partial<UserProgress>) => void;
  onSaveSyncConfig: (cfg: GitHubSyncConfig) => void;
  onPullNow: () => void;
  onPushNow: () => void;
  onDisconnectSync: () => void;
  onReset: () => void;
}

const AXES: Array<{ key: SkillAxis; label: string; color: string }> = [
  { key: 'speed', label: 'Calculation Speed', color: 'var(--accent)' },
  { key: 'intuition', label: 'Number Intuition', color: 'var(--emerald-bright)' },
  { key: 'patterns', label: 'Pattern IQ', color: 'var(--violet)' },
  { key: 'memory', label: 'Working Memory', color: 'var(--amber-bright)' },
];

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  syncConfig,
  syncStatus,
  onSelectLesson,
  onStartReview,
  onImportProgress,
  onSaveSyncConfig,
  onPullNow,
  onPushNow,
  onDisconnectSync,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tokenInput, setTokenInput] = useState(syncConfig.token);
  const [showToken, setShowToken] = useState(false);
  const [showSyncForm, setShowSyncForm] = useState(!syncConfig.token);
  const isConnected = Boolean(syncConfig.token.trim());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<UserProgress>;
        if (parsed && typeof parsed === 'object') {
          onImportProgress(parsed);
        }
      } catch {
        window.alert('Could not read that JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  const rank = getMentalRank(progress.xp);
  const rankPct = Math.min(100, Math.round(((progress.xp - rank.prevXp) / (rank.nextXp - rank.prevXp)) * 100));
  const completedCount = Object.keys(progress.completedLessons).length;
  const totalLessons = ALL_LESSONS.length;

  // Radar chart coords
  const cx = 120;
  const cy = 120;
  const maxR = 82;
  const axisAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const radarPoint = (i: number, val: number) => {
    const r = (Math.max(15, val) / 100) * maxR;
    return `${cx + r * Math.cos(axisAngles[i])},${cy + r * Math.sin(axisAngles[i])}`;
  };
  const polygonStr = AXES.map((a, i) => radarPoint(i, progress.axisPoints[a.key])).join(' ');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-enter">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Your Mental Profile
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Live stats computed strictly from your lessons and Brain Gym workouts — stored locally in your browser.
          </p>
        </div>
        {progress.missedQueue.length > 0 && (
          <button
            onClick={onStartReview}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--coral)] text-white text-sm font-semibold hover:opacity-90 cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-4 h-4" />
            Review {progress.missedQueue.length} Weak Spot{progress.missedQueue.length === 1 ? '' : 's'}
          </button>
        )}
      </div>

      {/* Rank + KPI row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="paper-card rounded-3xl p-5 sm:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center">
                <Award className="w-5 h-5" />
              </span>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Level {rank.level}
                </div>
                <div className="font-display text-xl font-bold">{rank.title}</div>
              </div>
            </div>
            <div className="font-mono-num text-sm font-bold text-[var(--accent)]">
              {progress.xp} / {rank.nextXp} XP
            </div>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: `${Math.max(4, rankPct)}%` }}
            />
          </div>
        </div>

        <div className="paper-card rounded-3xl p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold text-[var(--ink-muted)]">Daily Streak</span>
          <div className="flex items-center gap-2 mt-2">
            <Flame className="w-6 h-6 text-[var(--amber-bright)]" />
            <span className="font-mono-num text-3xl font-bold">{progress.streakDays}</span>
            <span className="text-xs text-[var(--ink-muted)]">day{progress.streakDays === 1 ? '' : 's'}</span>
          </div>
        </div>

        <div className="paper-card rounded-3xl p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold text-[var(--ink-muted)]">Lessons Mastered</span>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="font-mono-num text-3xl font-bold text-[var(--emerald)]">{completedCount}</span>
            <span className="font-mono-num text-sm text-[var(--ink-muted)]">/ {totalLessons}</span>
          </div>
        </div>
      </div>

      {/* Cognitive Radar + Axis Bars */}
      <div className="grid md:grid-cols-[290px_1fr] gap-5">
        <div className="paper-card rounded-3xl p-5 flex flex-col items-center justify-center">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--ink-muted)] mb-2">
            Cognitive Shape
          </div>
          <svg viewBox="0 0 240 240" className="w-56 h-56">
            {[25, 50, 75, 100].map((lvl) => (
              <polygon
                key={lvl}
                points={AXES.map((_, i) => radarPoint(i, lvl)).join(' ')}
                fill="none"
                stroke="var(--border)"
                strokeWidth="1"
              />
            ))}
            {axisAngles.map((ang, i) => (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={cx + maxR * Math.cos(ang)}
                y2={cy + maxR * Math.sin(ang)}
                stroke="var(--border)"
                strokeWidth="1"
              />
            ))}
            <polygon
              points={polygonStr}
              fill="color-mix(in srgb, var(--accent) 22%, transparent)"
              stroke="var(--accent)"
              strokeWidth="2.5"
            />
            {AXES.map((a, i) => {
              const lx = cx + (maxR + 24) * Math.cos(axisAngles[i]);
              const ly = cy + (maxR + 20) * Math.sin(axisAngles[i]);
              return (
                <text
                  key={a.key}
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  fill="var(--ink-secondary)"
                  fontSize="10"
                  fontWeight="700"
                >
                  {a.label.split(' ')[1] ?? a.label}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="paper-card rounded-3xl p-6 space-y-5">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--ink-muted)]">
            4 Mental Power Axes
          </div>
          <div className="space-y-4">
            {AXES.map((axis) => {
              const score = progress.axisPoints[axis.key];
              const att = progress.axisAttempts[axis.key];
              const acc = att.total > 0 ? Math.round((att.correct / att.total) * 100) : null;
              return (
                <div key={axis.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">{axis.label}</span>
                    <span className="font-mono-num text-xs text-[var(--ink-secondary)]">
                      <strong>{score}</strong>/100{acc !== null ? ` · ${acc}% acc` : ''}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${score}%`, background: axis.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cross-Device GitHub Cloud Sync */}
      <div className="paper-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                isConnected
                  ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)] text-[var(--emerald)]'
                  : 'bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--ink-muted)]'
              }`}
            >
              {isConnected ? <Cloud className="w-5 h-5" /> : <CloudOff className="w-5 h-5" />}
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">Cross-Device Cloud Sync</h2>
              <p className="text-xs text-[var(--ink-secondary)] font-mono-num">
                {syncConfig.owner}/{syncConfig.repo} · {syncConfig.path}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isConnected && (
              <>
                <button
                  onClick={onPullNow}
                  disabled={syncStatus.state === 'syncing'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer disabled:opacity-50"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" /> Pull
                </button>
                <button
                  onClick={onPushNow}
                  disabled={syncStatus.state === 'syncing'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer disabled:opacity-50"
                >
                  <ArrowUpFromLine className="w-3.5 h-3.5" /> Push
                </button>
                <button
                  onClick={() => {
                    setTokenInput(syncConfig.token);
                    setShowSyncForm((v) => !v);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  {showSyncForm ? 'Hide' : 'Settings'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Status feedback */}
        {(syncStatus.message || syncConfig.lastSyncedAt) && (
          <div
            className={`text-xs font-semibold px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
              syncStatus.state === 'error'
                ? 'bg-[var(--coral-soft)] border-[var(--coral-border)] text-[var(--coral)]'
                : syncStatus.state === 'syncing'
                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)]'
                : 'bg-[var(--emerald-soft)] border-[var(--emerald-border)] text-[var(--emerald)]'
            }`}
          >
            <span>{syncStatus.message || (isConnected ? 'Auto-sync active' : 'Not connected')}</span>
            {syncConfig.lastSyncedAt && (
              <span className="font-mono-num opacity-80">
                Last sync: {new Date(syncConfig.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        )}

        {(showSyncForm || !isConnected) && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tokenInput.trim()) return;
              onSaveSyncConfig({ ...syncConfig, token: tokenInput.trim(), autoSync: true });
              setShowSyncForm(false);
            }}
            className="space-y-3 pt-1"
          >
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              Paste a{' '}
              <a
                href="https://github.com/settings/personal-access-tokens/new"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--accent)] font-semibold underline"
              >
                fine-grained GitHub token
              </a>{' '}
              scoped <strong>only</strong> to <code>{syncConfig.owner}/{syncConfig.repo}</code> with{' '}
              <strong>Contents: Read & write</strong>. It stays strictly in this browser’s <code>localStorage</code> and syncs every device to the same <code>data/progress.json</code> file.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type={showToken ? 'text' : 'password'}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="github_pat_..."
                  autoComplete="off"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] font-mono-num text-xs outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label={showToken ? 'Hide token' : 'Show token'}
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="submit"
                disabled={!tokenInput.trim() || syncStatus.state === 'syncing'}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer transition-colors"
              >
                Save & Sync
              </button>
              {isConnected && (
                <button
                  type="button"
                  onClick={() => {
                    setTokenInput('');
                    setShowSyncForm(true);
                    onDisconnectSync();
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[var(--coral-border)] text-[var(--coral)] text-xs font-semibold hover:bg-[var(--coral-soft)] cursor-pointer"
                >
                  Disconnect
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Lesson mastery checklist */}
      <div className="paper-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Lesson Map</h2>
          <span className="text-xs font-mono-num text-[var(--ink-muted)]">
            {completedCount} of {totalLessons} mastered
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {ALL_LESSONS.map((l) => {
            const done = progress.completedLessons[l.id];
            return (
              <button
                key={l.id}
                onClick={() => onSelectLesson(l.id)}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                  done
                    ? 'bg-[var(--emerald-soft)]/70 border-[var(--emerald-border)]'
                    : 'bg-[var(--bg-subtle)]/60 border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{l.title}</div>
                  <div className="text-[11px] font-mono-num text-[var(--ink-muted)] mt-0.5">
                    {done ? `Best ${done.bestAccuracy}%` : `${l.durationMin} min`}
                  </div>
                </div>
                {done ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--emerald)] mt-0.5" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)] mt-1" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Brain Gym runs */}
      {progress.gymHistory.length > 0 && (
        <div className="paper-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Recent Brain Gym Runs</h2>
          <div className="divide-y divide-[var(--border)]">
            {progress.gymHistory.slice(0, 6).map((h) => {
              const info = GYM_MODES.find((m) => m.id === h.mode);
              const acc = h.total > 0 ? Math.round((h.correct / h.total) * 100) : 0;
              return (
                <div key={h.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-semibold">{info?.title ?? h.mode}</div>
                    <div className="text-xs font-mono-num text-[var(--ink-muted)]">
                      Lv.{h.level} · {h.correct}/{h.total} ({acc}%) · ×{h.bestCombo} combo
                    </div>
                  </div>
                  <div className="text-right font-mono-num">
                    <div className="font-bold">{h.score}</div>
                    <div className="text-[11px] text-[var(--emerald)]">+{h.xpEarned} XP</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Export / Import / Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => downloadProgressJson(progress)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5" /> Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <span className="text-[11px] text-[var(--ink-muted)] hidden sm:inline">
            Auto-saves to <code>data/progress.json</code> in dev mode
          </span>
        </div>

        <button
          onClick={() => {
            if (window.confirm('Reset all local XP, streak, and lesson progress?')) {
              onReset();
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--coral)] cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Local Progress
        </button>
      </div>
    </div>
  );
};
