import React, { useState } from 'react';
import { Track, UserProgress } from '../types';
import { ALL_LESSONS, DAILY_WARMUPS, getLessonsByTrack, ACCENT_MAP } from '../data/curriculum';
import { ExerciseCard } from './ExerciseCard';
import { ArrowRight, Brain, CheckCircle2, Dices, Dumbbell, Flame, Percent, Zap } from 'lucide-react';

interface HomeViewProps {
  progress: UserProgress;
  tracks: Track[];
  onStartLesson: (lessonId: string) => void;
  onOpenLearn: () => void;
  onOpenGym: () => void;
  onRecordWarmup: (exerciseId: string, lessonId: string, axis: 'speed' | 'intuition' | 'patterns' | 'memory', ok: boolean) => void;
}

const TRACK_ICON: Record<Track['iconName'], React.ReactNode> = {
  zap: <Zap className="w-5 h-5" />,
  percent: <Percent className="w-5 h-5" />,
  dice: <Dices className="w-5 h-5" />,
  brain: <Brain className="w-5 h-5" />,
};

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  tracks,
  onStartLesson,
  onOpenLearn,
  onOpenGym,
  onRecordWarmup,
}) => {
  const [warmupIdx, setWarmupIdx] = useState(() => new Date().getDate() % DAILY_WARMUPS.length);
  const [showWarmup, setShowWarmup] = useState(true);

  const nextUnfinished =
    ALL_LESSONS.find((l) => !progress.completedLessons[l.id]) ?? ALL_LESSONS[0];
  const completedTotal = Object.keys(progress.completedLessons).length;
  const dailyGoal = 3;
  const dailyDone = Math.min(dailyGoal, progress.dailyExercisesDone);
  const warmup = DAILY_WARMUPS[warmupIdx];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-12 animate-enter">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-10 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] text-xs font-semibold text-[var(--ink-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[var(--emerald-bright)]" />
            16 ground-up micro-lessons · 5 Brain Gym drills
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08]">
            Think faster.{' '}
            <span className="italic font-normal text-[var(--accent)]">Understand</span>{' '}
            math from the ground up.
          </h1>

          <p className="text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-xl">
            Bite-sized visual concepts, hands-on mini-exercises, and 60-second cognitive sprints engineered to build real quant intuition and mental horsepower.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => onStartLesson(nextUnfinished.id)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--ink)] text-[var(--bg)] font-semibold text-sm hover:opacity-90 cursor-pointer transition-all shadow-sm"
            >
              {completedTotal === 0 ? 'Start Lesson 1' : `Continue: ${nextUnfinished.title}`}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenGym}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] font-semibold text-sm hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
            >
              <Dumbbell className="w-4 h-4 text-[var(--accent)]" /> 60s Brain Gym
            </button>
          </div>
        </div>

        {/* Daily Progress Snapshot Card */}
        <div className="paper-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                Today’s Momentum
              </div>
              <div className="font-display text-2xl font-bold mt-0.5">
                {dailyDone >= dailyGoal ? 'Goal Complete!' : `${dailyGoal - dailyDone} mini-step${dailyGoal - dailyDone === 1 ? '' : 's'} left`}
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[var(--amber-soft)] border border-[var(--amber-border)] text-[var(--amber)] flex flex-col items-center justify-center font-mono-num">
              <Flame className="w-4 h-4" />
              <span className="text-[11px] font-bold leading-none mt-0.5">{progress.streakDays}d</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-num text-[var(--ink-secondary)]">
              <span>Daily exercises</span>
              <strong>{dailyDone} / {dailyGoal}</strong>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--emerald-bright)] transition-all duration-500"
                style={{ width: `${Math.max(4, (dailyDone / dailyGoal) * 100)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl p-3.5 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold">{completedTotal}/{ALL_LESSONS.length}</div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Lessons Mastered</div>
            </div>
            <div className="rounded-2xl p-3.5 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold text-[var(--accent)]">{progress.xp}</div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Total XP</div>
            </div>
          </div>
        </div>
      </section>

      {/* Instant Interactive Warm-Up */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Quick Warm-Up</h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              Test one mental shortcut right here — zero signup, instant feedback.
            </p>
          </div>
          {!showWarmup && (
            <button
              onClick={() => {
                setWarmupIdx((i) => (i + 1) % DAILY_WARMUPS.length);
                setShowWarmup(true);
              }}
              className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              Try another warm-up →
            </button>
          )}
        </div>

        {showWarmup ? (
          <ExerciseCard
            exercise={warmup}
            indexLabel={`Instant Challenge · ${warmupIdx + 1}/${DAILY_WARMUPS.length}`}
            soundEnabled={progress.soundEnabled}
            nextLabel="Try Another Warm-Up"
            onAnswered={(ok) => onRecordWarmup(warmup.id, warmup.lessonId, warmup.axis, ok)}
            onNext={() => setWarmupIdx((i) => (i + 1) % DAILY_WARMUPS.length)}
          />
        ) : (
          <div className="paper-card rounded-3xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--emerald)] font-semibold text-sm">
              <CheckCircle2 className="w-5 h-5" /> Warm-up complete!
            </div>
            <button
              onClick={() => setShowWarmup(true)}
              className="text-xs font-semibold text-[var(--accent)] cursor-pointer"
            >
              Reopen
            </button>
          </div>
        )}
      </section>

      {/* 4 Ground-Up Tracks */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">First-Principles Tracks</h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Every topic starts with intuition, builds a visual model, then locks it in with mini-exercises.
            </p>
          </div>
          <button
            onClick={onOpenLearn}
            className="shrink-0 text-sm font-semibold text-[var(--accent)] hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {tracks.map((t) => {
            const lessons = getLessonsByTrack(t.id);
            const done = lessons.filter((l) => Boolean(progress.completedLessons[l.id])).length;
            const pct = Math.round((done / lessons.length) * 100);
            const accent = ACCENT_MAP[t.accent];
            const firstOpen = lessons.find((l) => !progress.completedLessons[l.id]) ?? lessons[0];

            return (
              <button
                key={t.id}
                onClick={() => onStartLesson(firstOpen.id)}
                className="paper-card-hover rounded-3xl p-6 text-left flex flex-col justify-between gap-5 cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`w-11 h-11 rounded-2xl ${accent.bg} ${accent.text} border ${accent.border} flex items-center justify-center`}>
                      {TRACK_ICON[t.iconName]}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      {t.levelTag}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold group-hover:text-[var(--accent)] transition-colors">
                      {t.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">
                      {t.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 w-full">
                  <div className="flex justify-between text-xs font-mono-num text-[var(--ink-muted)]">
                    <span>{done} / {lessons.length} lessons</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${accent.solid}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
