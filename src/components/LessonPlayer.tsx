import React, { useState } from 'react';
import { Lesson } from '../types';
import { ACCENT_MAP, getNextLesson, getTrack } from '../data/curriculum';
import { InteractiveMathWidget } from './InteractiveMathWidget';
import { ExerciseCard } from './ExerciseCard';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, Clock, RotateCcw, Trophy } from 'lucide-react';
import { sound } from '../utils/sound';

interface LessonPlayerProps {
  lesson: Lesson;
  soundEnabled: boolean;
  onExit: () => void;
  onSelectLesson: (lessonId: string) => void;
  onRecordExercise: (exerciseId: string, lessonId: string, axis: Lesson['exercises'][0]['axis'], correct: boolean) => void;
  onCompleteLesson: (lessonId: string, accuracy: number, xpReward: number) => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  soundEnabled,
  onExit,
  onSelectLesson,
  onRecordExercise,
  onCompleteLesson,
}) => {
  // Beats: 0 = Intuition + Interactive Toy, 1 = Mental Rule + Worked Example, 2..(2+n-1) = Exercises, last = Done
  const totalExercises = lesson.exercises.length;
  const finishStep = 2 + totalExercises;
  const [step, setStep] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const track = getTrack(lesson.trackId);
  const accent = ACCENT_MAP[track.accent];
  const nextLesson = getNextLesson(lesson.id);

  const progressPct = Math.min(100, Math.round((step / finishStep) * 100));

  const restart = () => {
    setStep(0);
    setCorrectCount(0);
  };

  const advance = () => {
    sound.click(soundEnabled);
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep === finishStep) {
      sound.complete(soundEnabled);
      const acc = Math.round((correctCount / totalExercises) * 100);
      onCompleteLesson(lesson.id, acc, lesson.xpReward);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 animate-enter">
      {/* Top lesson bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Learn
        </button>
        <div className="flex items-center gap-2 text-xs font-mono-num text-[var(--ink-muted)]">
          <Clock className="w-3.5 h-3.5" /> {lesson.durationMin} min
          <span>·</span>
          <span>+{lesson.xpReward} XP</span>
        </div>
      </div>

      {/* Progress bar & breadcrumb */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className={`${accent.text} uppercase tracking-wider`}>
            {track.shortTitle} · Lesson {lesson.order}
          </span>
          <span className="font-mono-num text-[var(--ink-muted)]">{progressPct}%</span>
        </div>
        <div className="h-2 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${accent.solid}`}
            style={{ width: `${Math.max(6, progressPct)}%` }}
          />
        </div>
      </div>

      {/* Beat 0: Intuition + Interactive Playground */}
      {step === 0 && (
        <div className="paper-card rounded-3xl p-6 sm:p-8 space-y-6 animate-enter">
          <div className="space-y-2">
            <span className={`inline-block text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${accent.bg} ${accent.text} border ${accent.border}`}>
              1 · Intuition
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {lesson.title}
            </h1>
            <p className="text-sm font-semibold text-[var(--ink-secondary)]">
              {lesson.intuitionTitle}
            </p>
            <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed pt-1">
              {lesson.intuitionBody}
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                Interactive Lab — Try it yourself
              </span>
            </div>
            <InteractiveMathWidget type={lesson.widgetType} />
            <p className="text-xs text-center text-[var(--ink-muted)]">{lesson.widgetPrompt}</p>
          </div>

          <div className="flex justify-end">
            <button
              onClick={advance}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--ink)] text-[var(--bg)] font-semibold text-sm hover:opacity-90 cursor-pointer transition-opacity"
            >
              See the Mental Rule <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Beat 1: The Mental Rule & Worked Example */}
      {step === 1 && (
        <div className="paper-card rounded-3xl p-6 sm:p-8 space-y-6 animate-enter">
          <div className="space-y-2">
            <span className={`inline-block text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${accent.bg} ${accent.text} border ${accent.border}`}>
              2 · The Shortcut
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {lesson.ruleHeadline}
            </h2>
          </div>

          <div className="rounded-2xl bg-[var(--bg-subtle)] border-2 border-[var(--border-strong)] p-5 text-center">
            <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)] mb-1.5">
              Core Mental Model
            </div>
            <div className="font-mono-num text-base sm:text-xl font-bold text-[var(--ink)]">
              {lesson.ruleFormula}
            </div>
          </div>

          <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
            {lesson.ruleBody}
          </p>

          <div className="rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] p-5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--emerald)]">
              <Sparkles className="w-3.5 h-3.5" /> Worked Example
            </div>
            <div className="font-mono-num text-lg font-bold">{lesson.workedExample.problem}</div>
            <div className="space-y-1.5">
              {lesson.workedExample.steps.map((s, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]">
                  <span className="w-5 h-5 shrink-0 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center font-mono-num text-[11px] font-bold text-[var(--ink)]">
                    {idx + 1}
                  </span>
                  <span>{s}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-sm">
              <span className="text-[var(--ink-muted)] font-semibold">Final Answer</span>
              <span className="font-mono-num font-bold text-base text-[var(--emerald)]">
                {lesson.workedExample.answer}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => setStep(0)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={advance}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--accent)] text-white font-semibold text-sm hover:bg-[var(--accent-hover)] cursor-pointer transition-colors"
            >
              Try {totalExercises} Mini-Exercises <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Beat 2..N: Guided Mini-Exercises */}
      {step >= 2 && step < finishStep && (
        <ExerciseCard
          exercise={lesson.exercises[step - 2]}
          indexLabel={`Mini-Exercise ${step - 1} of ${totalExercises}`}
          soundEnabled={soundEnabled}
          isLast={step === finishStep - 1}
          onAnswered={(ok) => {
            if (ok) setCorrectCount((c) => c + 1);
            const ex = lesson.exercises[step - 2];
            onRecordExercise(ex.id, lesson.id, ex.axis, ok);
          }}
          onNext={advance}
        />
      )}

      {/* Mastery Beat */}
      {step === finishStep && (
        <div className="paper-card rounded-3xl p-8 sm:p-10 text-center space-y-6 animate-pop">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--emerald-soft)] border border-[var(--emerald-border)] flex items-center justify-center text-[var(--emerald)]">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-[var(--emerald)]">
              Lesson Mastered
            </div>
            <h2 className="font-display text-3xl font-bold">{lesson.title}</h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              You just locked in another ground-up mental model. Keep your streak rolling!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
            <div className="rounded-2xl p-3 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold text-[var(--emerald)]">
                {correctCount}/{totalExercises}
              </div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Score</div>
            </div>
            <div className="rounded-2xl p-3 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold text-[var(--accent)]">
                {Math.round((correctCount / totalExercises) * 100)}%
              </div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Accuracy</div>
            </div>
            <div className="rounded-2xl p-3 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold text-[var(--amber)]">
                +{lesson.xpReward}
              </div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Bonus XP</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={restart}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Replay Lesson
            </button>
            {nextLesson ? (
              <button
                onClick={() => {
                  restart();
                  onSelectLesson(nextLesson.id);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--ink)] text-[var(--bg)] text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Next: {nextLesson.title} <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={onExit}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--emerald)] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> All Done — Back to Tracks
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
