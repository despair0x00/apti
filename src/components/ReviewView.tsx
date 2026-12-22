import React, { useMemo, useState } from 'react';
import { MissedQuestionRecord, SkillAxis } from '../types';
import { getExerciseById } from '../data/curriculum';
import { ExerciseCard } from './ExerciseCard';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

interface ReviewViewProps {
  missedQueue: MissedQuestionRecord[];
  soundEnabled: boolean;
  onRecordExercise: (exerciseId: string, lessonId: string, axis: SkillAxis, correct: boolean) => void;
  onExit: () => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  missedQueue,
  soundEnabled,
  onRecordExercise,
  onExit,
}) => {
  // Snapshot queue at start of review session so items don't jump mid-card
  const items = useMemo(
    () =>
      missedQueue
        .map((m) => getExerciseById(m.exerciseId))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [idx, setIdx] = useState(0);

  if (items.length === 0 || idx >= items.length) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-5 animate-pop">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--emerald-soft)] border border-[var(--emerald-border)] text-[var(--emerald)] flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="font-display text-3xl font-bold">Weak Spots Cleared!</h2>
        <p className="text-sm text-[var(--ink-secondary)]">
          Everything in your review queue has been revisited. Sharp work!
        </p>
        <button
          onClick={onExit}
          className="px-6 py-3 rounded-2xl bg-[var(--ink)] text-[var(--bg)] text-sm font-semibold cursor-pointer"
        >
          Back to Progress
        </button>
      </div>
    );
  }

  const current = items[idx];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-enter">
      <button
        onClick={onExit}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Progress
      </button>

      <ExerciseCard
        exercise={current}
        indexLabel={`Weak Spot Review · ${idx + 1} of ${items.length}`}
        soundEnabled={soundEnabled}
        isLast={idx === items.length - 1}
        nextLabel={idx === items.length - 1 ? 'Finish Review' : 'Next Weak Spot'}
        onAnswered={(ok) => onRecordExercise(current.id, current.lessonId, current.axis, ok)}
        onNext={() => setIdx((i) => i + 1)}
      />
    </div>
  );
};
