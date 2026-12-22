import React, { useEffect, useRef, useState } from 'react';
import { GymMode, GymResult, UserProgress } from '../types';
import { GYM_MODES, GymQuestion, generateGymQuestion } from '../utils/gymGenerator';
import { ACCENT_MAP } from '../data/tracks';
import { sound } from '../utils/sound';
import {
  ArrowLeft,
  Flame,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  Zap,
  CheckCircle2,
  XCircle,
  Brain,
  Scale,
  Percent,
  Sparkles,
} from 'lucide-react';

interface BrainGymProps {
  progress: UserProgress;
  onSaveResult: (result: GymResult) => void;
  onDoneNavigate?: () => void;
}

const MODE_ICONS: Record<GymMode, React.ReactNode> = {
  'flash-arithmetic': <Zap className="w-5 h-5" />,
  'sequence-iq': <Sparkles className="w-5 h-5" />,
  'compare-fast': <Scale className="w-5 h-5" />,
  'percent-snap': <Percent className="w-5 h-5" />,
  'n-back': <Brain className="w-5 h-5" />,
};

export const BrainGym: React.FC<BrainGymProps> = ({ progress, onSaveResult }) => {
  const [activeMode, setActiveMode] = useState<GymMode | null>(null);
  const [phase, setPhase] = useState<'lobby' | 'playing' | 'summary'>('lobby');
  const [timeLeft, setTimeLeft] = useState(60);
  const [question, setQuestion] = useState<GymQuestion | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [lastResult, setLastResult] = useState<GymResult | null>(null);

  // N-back state
  const [nbackSeq, setNbackSeq] = useState<number[]>([]);
  const [nbackIndex, setNbackIndex] = useState(0);
  const [nbackAnswered, setNbackAnswered] = useState(false);

  const qStartRef = useRef<number>(Date.now());
  const finishedRef = useRef<boolean>(false);

  const generateNBackStream = (len = 28): number[] => {
    const arr: number[] = [];
    for (let i = 0; i < len; i++) {
      if (i >= 2 && Math.random() < 0.36) {
        arr.push(arr[i - 2]); // force 2-back match
      } else {
        let candidate = Math.floor(Math.random() * 7) + 1;
        if (i >= 2 && candidate === arr[i - 2]) candidate = (candidate % 7) + 1;
        arr.push(candidate);
      }
    }
    return arr;
  };

  const startMode = (mode: GymMode) => {
    const cfg = GYM_MODES.find((m) => m.id === mode)!;
    const lvl = progress.gymLevels[mode] || 1;
    finishedRef.current = false;
    setActiveMode(mode);
    setPhase('playing');
    setTimeLeft(cfg.durationSec);
    setCorrect(0);
    setTotal(0);
    setCombo(0);
    setBestCombo(0);
    setTotalTimeMs(0);
    setFeedback(null);
    qStartRef.current = Date.now();
    sound.click(progress.soundEnabled);

    if (mode === 'n-back') {
      const stream = generateNBackStream(30);
      setNbackSeq(stream);
      setNbackIndex(0);
      setNbackAnswered(false);
    } else {
      setQuestion(generateGymQuestion(mode, lvl));
    }
  };

  const finishSession = (finalCorrect: number, finalTotal: number, finalBestCombo: number, finalMs: number) => {
    if (finishedRef.current || !activeMode) return;
    finishedRef.current = true;
    sound.complete(progress.soundEnabled);
    const lvl = progress.gymLevels[activeMode] || 1;
    const xpEarned = Math.max(15, finalCorrect * 8 + finalBestCombo * 4);
    const score = finalCorrect * 100 + finalBestCombo * 25;
    const res: GymResult = {
      id: `${Date.now()}`,
      mode: activeMode,
      dateISO: new Date().toISOString(),
      score,
      correct: finalCorrect,
      total: finalTotal,
      avgTimeMs: finalTotal > 0 ? Math.round(finalMs / finalTotal) : 0,
      bestCombo: finalBestCombo,
      level: lvl,
      xpEarned,
    };
    setLastResult(res);
    onSaveResult(res);
    setPhase('summary');
  };

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      finishSession(correct, total, bestCombo, totalTimeMs);
    }
  });

  const handleAnswer = (val: string) => {
    if (!question || feedback || phase !== 'playing' || !activeMode) return;
    const elapsed = Date.now() - qStartRef.current;
    const ok = val === question.correctValue;
    const nextCorrect = correct + (ok ? 1 : 0);
    const nextTotal = total + 1;
    const nextCombo = ok ? combo + 1 : 0;
    const nextBest = Math.max(bestCombo, nextCombo);
    const nextMs = totalTimeMs + elapsed;

    setCorrect(nextCorrect);
    setTotal(nextTotal);
    setCombo(nextCombo);
    setBestCombo(nextBest);
    setTotalTimeMs(nextMs);
    setFeedback({ ok, text: question.explanation });
    if (ok) sound.correct(progress.soundEnabled, nextCombo);
    else sound.wrong(progress.soundEnabled);

    const delay = ok ? 420 : 1050;
    window.setTimeout(() => {
      if (finishedRef.current) return;
      setFeedback(null);
      qStartRef.current = Date.now();
      const lvl = progress.gymLevels[activeMode] || 1;
      setQuestion(generateGymQuestion(activeMode, lvl));
    }, delay);
  };

  const handleNBack = (userSaysMatch: boolean) => {
    if (nbackIndex < 2 || nbackAnswered || phase !== 'playing') return;
    const elapsed = Date.now() - qStartRef.current;
    const isMatch = nbackSeq[nbackIndex] === nbackSeq[nbackIndex - 2];
    const ok = userSaysMatch === isMatch;
    const nextCorrect = correct + (ok ? 1 : 0);
    const nextTotal = total + 1;
    const nextCombo = ok ? combo + 1 : 0;
    const nextBest = Math.max(bestCombo, nextCombo);

    setCorrect(nextCorrect);
    setTotal(nextTotal);
    setCombo(nextCombo);
    setBestCombo(nextBest);
    setTotalTimeMs((m) => m + elapsed);
    setNbackAnswered(true);
    setFeedback({
      ok,
      text: isMatch
        ? `Match! ${nbackSeq[nbackIndex]} appeared 2 steps ago.`
        : `No match (${nbackSeq[nbackIndex]} ≠ ${nbackSeq[nbackIndex - 2]}).`,
    });
    if (ok) sound.correct(progress.soundEnabled, nextCombo);
    else sound.wrong(progress.soundEnabled);

    window.setTimeout(() => {
      if (finishedRef.current) return;
      setFeedback(null);
      setNbackAnswered(false);
      qStartRef.current = Date.now();
      const nextIdx = nbackIndex + 1;
      if (nextIdx >= nbackSeq.length) {
        finishSession(nextCorrect, nextTotal, nextBest, totalTimeMs + elapsed);
      } else {
        setNbackIndex(nextIdx);
      }
    }, ok ? 380 : 750);
  };

  // Keyboard shortcuts during play
  useEffect(() => {
    if (phase !== 'playing') return;
    const handler = (e: KeyboardEvent) => {
      if (activeMode === 'n-back') {
        if (nbackIndex < 2 && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          setNbackIndex((i) => i + 1);
          qStartRef.current = Date.now();
        } else if (nbackIndex >= 2) {
          if (e.key.toLowerCase() === 'f' || e.key === 'ArrowLeft') handleNBack(false);
          if (e.key.toLowerCase() === 'j' || e.key === 'ArrowRight') handleNBack(true);
        }
        return;
      }
      if (!question || feedback) return;
      if (question.inputType === 'choice' && question.options) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < question.options.length) {
          handleAnswer(question.options[idx].value);
        }
      } else if (question.inputType === 'compare') {
        if (e.key === '<' || e.key === '1' || e.key === 'ArrowLeft') handleAnswer('<');
        if (e.key === '=' || e.key === '2' || e.key === 'ArrowDown') handleAnswer('=');
        if (e.key === '>' || e.key === '3' || e.key === 'ArrowRight') handleAnswer('>');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  if (phase === 'lobby') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-enter">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[var(--accent)] bg-[var(--accent-soft)] border border-[var(--accent-border)] px-3 py-1 rounded-full">
            <Timer className="w-3.5 h-3.5" /> 60-Second Cognitive Drills
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Brain Gym
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
            Infinite procedurally generated sprints to sharpen processing speed, working memory, estimation, and raw pattern IQ. Difficulty adapts automatically.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GYM_MODES.map((m) => {
            const accent = ACCENT_MAP[m.accent];
            const lvl = progress.gymLevels[m.id] || 1;
            const best = progress.gymHistory
              .filter((h) => h.mode === m.id)
              .reduce((max, h) => Math.max(max, h.score), 0);

            return (
              <div
                key={m.id}
                onClick={() => startMode(m.id)}
                className="paper-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5 cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`w-11 h-11 rounded-2xl ${accent.bg} ${accent.text} border ${accent.border} flex items-center justify-center`}>
                      {MODE_ICONS[m.id]}
                    </span>
                    <span className="text-[11px] font-mono-num font-bold px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--ink-secondary)]">
                      Lv. {lvl}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{m.title}</h3>
                    <div className={`text-xs font-semibold ${accent.text}`}>{m.tagline} · {m.axisLabel}</div>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {m.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
                  <span className="text-xs font-mono-num text-[var(--ink-muted)]">
                    {best > 0 ? `Best: ${best}` : `${m.durationSec}s round`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    <Play className="w-3.5 h-3.5 fill-current" /> Start
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase === 'summary' && lastResult) {
    const modeInfo = GYM_MODES.find((m) => m.id === lastResult.mode)!;
    const acc = lastResult.total > 0 ? Math.round((lastResult.correct / lastResult.total) * 100) : 0;
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 animate-pop">
        <div className="paper-card rounded-3xl p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--amber-soft)] border border-[var(--amber-border)] text-[var(--amber)] flex items-center justify-center">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              {modeInfo.title} · Complete
            </div>
            <div className="font-mono-num text-5xl font-bold tracking-tight">
              {lastResult.score}
            </div>
            <div className="text-sm font-semibold text-[var(--emerald)]">
              +{lastResult.xpEarned} XP earned
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl p-3 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold">{acc}%</div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Accuracy</div>
            </div>
            <div className="rounded-2xl p-3 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold text-[var(--amber)]">×{lastResult.bestCombo}</div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Best Combo</div>
            </div>
            <div className="rounded-2xl p-3 bg-[var(--bg-subtle)] border border-[var(--border)]">
              <div className="font-mono-num text-xl font-bold">
                {lastResult.avgTimeMs > 0 ? `${(lastResult.avgTimeMs / 1000).toFixed(1)}s` : '—'}
              </div>
              <div className="text-[11px] font-semibold text-[var(--ink-muted)]">Avg Speed</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => setPhase('lobby')}
              className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              All Workouts
            </button>
            <button
              onClick={() => startMode(lastResult.mode)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-sm font-semibold hover:opacity-90 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Go Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Playing view
  const modeInfo = GYM_MODES.find((m) => m.id === activeMode)!;
  const timePct = (timeLeft / modeInfo.durationSec) * 100;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6 animate-enter">
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => {
            finishedRef.current = true;
            setPhase('lobby');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Quit
        </button>

        <div className="flex items-center gap-3">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--amber-soft)] border border-[var(--amber-border)] text-[var(--amber)] font-mono-num text-xs font-bold animate-pop">
              <Flame className="w-3.5 h-3.5" /> {combo}× streak
            </span>
          )}
          <span className={`font-mono-num text-lg font-bold px-3 py-1 rounded-xl border ${
            timeLeft <= 10
              ? 'bg-[var(--coral-soft)] border-[var(--coral-border)] text-[var(--coral)] animate-pulse-soft'
              : 'bg-[var(--surface)] border-[var(--border)]'
          }`}>
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden border border-[var(--border)]">
        <div
          className={`h-full transition-all duration-1000 linear ${timeLeft <= 10 ? 'bg-[var(--coral)]' : 'bg-[var(--accent)]'}`}
          style={{ width: `${timePct}%` }}
        />
      </div>

      {/* N-Back Memory Mode */}
      {activeMode === 'n-back' && (
        <div className="paper-card rounded-3xl p-8 text-center space-y-6">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--ink-muted)]">
            2-Back Memory · Step {nbackIndex + 1} / {nbackSeq.length}
          </div>

          <div className="w-36 h-36 mx-auto rounded-3xl bg-[var(--accent-soft)] border-2 border-[var(--accent-border)] flex items-center justify-center font-mono-num text-7xl font-bold text-[var(--accent)] animate-pop" key={nbackIndex}>
            {nbackSeq[nbackIndex]}
          </div>

          {/* Subtle trail dots */}
          <div className="flex justify-center gap-2 text-xs font-mono-num text-[var(--ink-muted)]">
            <span>2 steps ago:</span>
            <strong className="text-[var(--ink)]">{nbackIndex >= 2 ? 'Remember!' : 'Warming up'}</strong>
          </div>

          {nbackIndex < 2 ? (
            <button
              onClick={() => {
                setNbackIndex((i) => i + 1);
                qStartRef.current = Date.now();
              }}
              className="px-8 py-3.5 rounded-2xl bg-[var(--ink)] text-[var(--bg)] font-semibold text-sm hover:opacity-90 cursor-pointer"
            >
              Remember & Next (Space)
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
              <button
                disabled={nbackAnswered}
                onClick={() => handleNBack(false)}
                className="py-4 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                No Match (←)
              </button>
              <button
                disabled={nbackAnswered}
                onClick={() => handleNBack(true)}
                className="py-4 rounded-2xl border-2 border-[var(--emerald-border)] bg-[var(--emerald-soft)] text-[var(--emerald)] hover:opacity-90 font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                Match! (→)
              </button>
            </div>
          )}

          {feedback && (
            <div className={`text-sm font-semibold animate-pop ${feedback.ok ? 'text-[var(--emerald)]' : 'text-[var(--coral)]'}`}>
              {feedback.text}
            </div>
          )}
        </div>
      )}

      {/* Standard Question Modes */}
      {activeMode !== 'n-back' && question && (
        <div className="paper-card rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--ink-muted)]">
            {modeInfo.title} · {question.sublabel}
          </div>

          {question.inputType === 'choice' && question.options && (
            <>
              <div className="font-mono-num text-3xl sm:text-5xl font-bold tracking-tight py-2">
                {question.prompt}
              </div>
              <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                {question.options.map((opt, idx) => {
                  const isRight = opt.value === question.correctValue;
                  let cls = 'bg-[var(--surface)] border-[var(--border-strong)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/60';
                  if (feedback) {
                    cls = isRight
                      ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)] text-[var(--emerald)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border)] opacity-50';
                  }
                  return (
                    <button
                      key={opt.value}
                      disabled={!!feedback}
                      onClick={() => handleAnswer(opt.value)}
                      className={`py-4 px-3 rounded-2xl border-2 font-mono-num text-xl font-bold cursor-pointer transition-all disabled:cursor-default relative ${cls}`}
                    >
                      <span className="absolute top-2 left-2.5 text-[10px] font-bold text-[var(--ink-muted)]">
                        {idx + 1}
                      </span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {question.inputType === 'compare' && (
            <>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 max-w-md mx-auto py-2">
                <div className="p-4 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] font-mono-num text-lg sm:text-2xl font-bold text-[var(--accent)]">
                  {question.compareLeft}
                </div>
                <div className="font-mono-num text-xl font-bold text-[var(--ink-muted)]">vs</div>
                <div className="p-4 rounded-2xl bg-[var(--amber-soft)] border border-[var(--amber-border)] font-mono-num text-lg sm:text-2xl font-bold text-[var(--amber)]">
                  {question.compareRight}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
                {[
                  { label: 'A < B', value: '<' },
                  { label: 'A = B', value: '=' },
                  { label: 'A > B', value: '>' },
                ].map((btn) => (
                  <button
                    key={btn.value}
                    disabled={!!feedback}
                    onClick={() => handleAnswer(btn.value)}
                    className={`py-3.5 rounded-2xl border-2 font-mono-num text-base font-bold cursor-pointer transition-all disabled:cursor-default ${
                      feedback
                        ? btn.value === question.correctValue
                          ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)] text-[var(--emerald)]'
                          : 'bg-[var(--bg-subtle)] border-[var(--border)] opacity-50'
                        : 'bg-[var(--surface)] border-[var(--border-strong)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Feedback strip */}
          <div className="min-h-[28px] flex items-center justify-center">
            {feedback && (
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-semibold animate-pop ${
                  feedback.ok ? 'text-[var(--emerald)]' : 'text-[var(--coral)]'
                }`}
              >
                {feedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live score footer */}
      <div className="flex items-center justify-center gap-6 text-xs font-mono-num text-[var(--ink-muted)]">
        <span>Correct: <strong className="text-[var(--emerald)]">{correct}</strong></span>
        <span>Answered: <strong>{total}</strong></span>
        <span>Accuracy: <strong>{total > 0 ? `${Math.round((correct / total) * 100)}%` : '—'}</strong></span>
      </div>
    </div>
  );
};
