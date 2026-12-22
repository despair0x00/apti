import React, { useEffect, useState } from 'react';
import { Exercise } from '../types';
import { CheckCircle2, XCircle, Lightbulb, ArrowRight, CornerDownLeft, Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';

interface ExerciseCardProps {
  exercise: Exercise;
  indexLabel?: string;
  soundEnabled: boolean;
  onAnswered: (isCorrect: boolean) => void;
  onNext: () => void;
  isLast?: boolean;
  nextLabel?: string;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  indexLabel,
  soundEnabled,
  onAnswered,
  onNext,
  isLast = false,
  nextLabel,
}) => {
  const [selected, setSelected] = useState('');
  const [numericVal, setNumericVal] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);

  // Reset state whenever exercise changes
  useEffect(() => {
    setSelected('');
    setNumericVal('');
    setStatus('idle');
    setShowHint(false);
  }, [exercise.id]);

  const checkAnswer = (overrideValue?: string) => {
    if (status !== 'idle') return;
    const raw = (overrideValue ?? (exercise.type === 'choice' ? selected : numericVal)).trim();
    if (!raw) return;

    const normalizedUser = raw.replace(/[,\s$%+]/g, '').replace(/−/g, '-').toLowerCase();
    const normalizedCorrect = exercise.correctAnswer
      .replace(/[,\s$%+]/g, '')
      .replace(/−/g, '-')
      .toLowerCase();

    const ok = normalizedUser === normalizedCorrect;
    setStatus(ok ? 'correct' : 'wrong');
    if (ok) sound.correct(soundEnabled);
    else sound.wrong(soundEnabled);
    onAnswered(ok);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (status !== 'idle' && e.key === 'Enter') {
        e.preventDefault();
        onNext();
        return;
      }
      if (status === 'idle' && e.key.toLowerCase() === 'h' && document.activeElement?.tagName !== 'INPUT') {
        setShowHint(true);
        return;
      }
      if (status === 'idle' && exercise.type === 'choice' && exercise.options) {
        const num = Number(e.key);
        if (num >= 1 && num <= exercise.options.length) {
          const opt = exercise.options[num - 1];
          setSelected(opt.value);
          checkAnswer(opt.value);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  return (
    <div className={`paper-card rounded-3xl p-6 sm:p-8 space-y-5 animate-enter ${status === 'wrong' ? 'animate-shake' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          {indexLabel && (
            <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              {indexLabel}
            </div>
          )}
          <h3 className="text-lg sm:text-xl font-bold leading-snug">{exercise.prompt}</h3>
          {exercise.subprompt && (
            <div className="inline-block mt-1 font-mono-num text-base sm:text-lg font-bold px-3.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--ink)]">
              {exercise.subprompt}
            </div>
          )}
        </div>
        {status === 'idle' && (
          <button
            onClick={() => setShowHint((h) => !h)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--amber-border)] bg-[var(--amber-soft)] text-[var(--amber)] hover:opacity-90 cursor-pointer transition-opacity"
            title="Show hint (H)"
          >
            <Lightbulb className="w-3.5 h-3.5" /> Hint
          </button>
        )}
      </div>

      {showHint && status === 'idle' && (
        <div className="rounded-xl bg-[var(--amber-soft)] border border-[var(--amber-border)] px-4 py-3 text-sm text-[var(--ink)] animate-pop">
          <span className="font-bold text-[var(--amber)] mr-1.5">Hint:</span>
          {exercise.hint}
        </div>
      )}

      {/* Choice options */}
      {exercise.type === 'choice' && exercise.options && (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {exercise.options.map((opt, i) => {
            const isSelected = selected === opt.value;
            const isRightOption = opt.value === exercise.correctAnswer;
            let cls =
              'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50 text-[var(--ink)]';
            if (status !== 'idle') {
              if (isRightOption) {
                cls = 'bg-[var(--emerald-soft)] border-[var(--emerald-border)] text-[var(--emerald)] font-bold';
              } else if (isSelected && !isRightOption) {
                cls = 'bg-[var(--coral-soft)] border-[var(--coral-border)] text-[var(--coral)]';
              } else {
                cls = 'bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--ink-muted)] opacity-60';
              }
            }
            return (
              <button
                key={opt.value}
                disabled={status !== 'idle'}
                onClick={() => {
                  setSelected(opt.value);
                  checkAnswer(opt.value);
                }}
                className={`text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span className="w-6 h-6 shrink-0 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center font-mono-num text-[11px] font-bold text-[var(--ink-muted)]">
                  {i + 1}
                </span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Numeric input */}
      {exercise.type === 'number' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            checkAnswer();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            inputMode="decimal"
            autoFocus
            disabled={status !== 'idle'}
            value={numericVal}
            onChange={(e) => setNumericVal(e.target.value)}
            placeholder="Type your mental answer..."
            className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg)] font-mono-num text-lg font-bold outline-none focus:border-[var(--accent)] transition-colors disabled:opacity-70"
          />
          {status === 'idle' && (
            <button
              type="submit"
              disabled={!numericVal.trim()}
              className="px-6 py-3.5 rounded-2xl bg-[var(--accent)] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer transition-all"
            >
              Check <CornerDownLeft className="w-4 h-4" />
            </button>
          )}
        </form>
      )}

      {/* Instant feedback & mental shortcut */}
      {status !== 'idle' && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border space-y-2 animate-pop ${
            status === 'correct'
              ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)]'
              : 'bg-[var(--coral-soft)] border-[var(--coral-border)]'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {status === 'correct' ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-[var(--emerald)]" />
                <span className="text-[var(--emerald)]">Sharp! Correct answer (+15 XP)</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-[var(--coral)]" />
                <span className="text-[var(--coral)]">
                  Close! Answer:{' '}
                  <span className="font-mono-num underline">
                    {exercise.options?.find((o) => o.value === exercise.correctAnswer)?.label ??
                      exercise.correctAnswer}
                  </span>
                </span>
              </>
            )}
          </div>
          <p className="text-sm text-[var(--ink)] leading-relaxed">{exercise.explanation}</p>
          <div className="pt-1 flex items-start gap-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
            <Sparkles className="w-3.5 h-3.5 mt-0.5 text-[var(--amber)] shrink-0" />
            <span>
              <strong>Mental shortcut:</strong> {exercise.mentalShortcut}
            </span>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={onNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity"
            >
              {nextLabel ?? (isLast ? 'Finish Lesson' : 'Next Question')} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
