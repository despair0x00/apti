import { GymMode, GymResult, SkillAxis, UserProgress } from '../types';

const STORAGE_KEY = 'aptitude_progress_v1';

export function todayKey(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function defaultProgress(): UserProgress {
  return {
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    dailyExercisesDone: 0,
    dailyDate: todayKey(),
    completedLessons: {},
    gymHistory: [],
    gymLevels: {
      'flash-arithmetic': 1,
      'sequence-iq': 1,
      'n-back': 1,
      'compare-fast': 1,
      'percent-snap': 1,
    },
    axisPoints: {
      speed: 20,
      intuition: 20,
      patterns: 20,
      memory: 20,
    },
    axisAttempts: {
      speed: { correct: 0, total: 0 },
      intuition: { correct: 0, total: 0 },
      patterns: { correct: 0, total: 0 },
      memory: { correct: 0, total: 0 },
    },
    missedQueue: [],
    darkMode: false,
    soundEnabled: true,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = defaultProgress();
    const merged: UserProgress = {
      ...base,
      ...parsed,
      gymLevels: { ...base.gymLevels, ...(parsed.gymLevels ?? {}) },
      axisPoints: { ...base.axisPoints, ...(parsed.axisPoints ?? {}) },
      axisAttempts: {
        speed: { ...base.axisAttempts.speed, ...(parsed.axisAttempts?.speed ?? {}) },
        intuition: { ...base.axisAttempts.intuition, ...(parsed.axisAttempts?.intuition ?? {}) },
        patterns: { ...base.axisAttempts.patterns, ...(parsed.axisAttempts?.patterns ?? {}) },
        memory: { ...base.axisAttempts.memory, ...(parsed.axisAttempts?.memory ?? {}) },
      },
      completedLessons: parsed.completedLessons ?? {},
      gymHistory: parsed.gymHistory ?? [],
      missedQueue: parsed.missedQueue ?? [],
    };
    if (merged.dailyDate !== todayKey()) {
      merged.dailyDate = todayKey();
      merged.dailyExercisesDone = 0;
    }
    return merged;
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(p: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore storage quota errors
  }
}

export function normalizeProgress(parsed: Partial<UserProgress>): UserProgress {
  const base = defaultProgress();
  const merged: UserProgress = {
    ...base,
    ...parsed,
    gymLevels: { ...base.gymLevels, ...(parsed.gymLevels ?? {}) },
    axisPoints: { ...base.axisPoints, ...(parsed.axisPoints ?? {}) },
    axisAttempts: {
      speed: { ...base.axisAttempts.speed, ...(parsed.axisAttempts?.speed ?? {}) },
      intuition: { ...base.axisAttempts.intuition, ...(parsed.axisAttempts?.intuition ?? {}) },
      patterns: { ...base.axisAttempts.patterns, ...(parsed.axisAttempts?.patterns ?? {}) },
      memory: { ...base.axisAttempts.memory, ...(parsed.axisAttempts?.memory ?? {}) },
    },
    completedLessons: parsed.completedLessons ?? {},
    gymHistory: parsed.gymHistory ?? [],
    missedQueue: parsed.missedQueue ?? [],
  };
  if (merged.dailyDate !== todayKey()) {
    merged.dailyDate = todayKey();
    merged.dailyExercisesDone = 0;
  }
  return merged;
}

export async function loadProgressFromFile(): Promise<UserProgress | null> {
  if (!import.meta.env.DEV) return null;
  try {
    const res = await fetch('/api/progress');
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<UserProgress> | null;
    if (!data || typeof data !== 'object') return null;
    return normalizeProgress(data);
  } catch {
    return null;
  }
}

export async function saveProgressToFile(p: UserProgress): Promise<boolean> {
  if (!import.meta.env.DEV) return false;
  try {
    const res = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function downloadProgressJson(p: UserProgress): void {
  const blob = new Blob([JSON.stringify(p, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aptitude-progress-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function touchStreak(p: UserProgress): UserProgress {
  const today = todayKey();
  if (p.lastActiveDate === today) {
    return p;
  }
  const streakDays = p.lastActiveDate === yesterdayKey() ? p.streakDays + 1 : 1;
  return {
    ...p,
    lastActiveDate: today,
    streakDays,
    dailyDate: today,
  };
}

export function recordExerciseAttempt(
  p: UserProgress,
  exerciseId: string,
  lessonId: string,
  axis: SkillAxis,
  isCorrect: boolean
): UserProgress {
  let next = touchStreak(p);
  const currentAttempt = next.axisAttempts[axis];
  const nextAxisPoints = Math.min(
    100,
    Math.max(10, next.axisPoints[axis] + (isCorrect ? 3 : 0))
  );
  let missedQueue = [...next.missedQueue];
  if (!isCorrect) {
    const existing = missedQueue.find((m) => m.exerciseId === exerciseId);
    if (existing) {
      missedQueue = missedQueue.map((m) =>
        m.exerciseId === exerciseId
          ? { ...m, attempts: m.attempts + 1, missedAtISO: new Date().toISOString() }
          : m
      );
    } else {
      missedQueue.push({
        exerciseId,
        lessonId,
        missedAtISO: new Date().toISOString(),
        attempts: 1,
      });
    }
  } else {
    missedQueue = missedQueue.filter((m) => m.exerciseId !== exerciseId);
  }

  return {
    ...next,
    xp: next.xp + (isCorrect ? 15 : 3),
    dailyExercisesDone: next.dailyExercisesDone + 1,
    axisPoints: {
      ...next.axisPoints,
      [axis]: nextAxisPoints,
    },
    axisAttempts: {
      ...next.axisAttempts,
      [axis]: {
        correct: currentAttempt.correct + (isCorrect ? 1 : 0),
        total: currentAttempt.total + 1,
      },
    },
    missedQueue,
  };
}

export function completeLessonProgress(
  p: UserProgress,
  lessonId: string,
  accuracy: number,
  xpReward: number
): UserProgress {
  let next = touchStreak(p);
  const prev = next.completedLessons[lessonId];
  const isFirst = !prev;
  return {
    ...next,
    xp: next.xp + (isFirst ? xpReward : Math.round(xpReward * 0.4)),
    completedLessons: {
      ...next.completedLessons,
      [lessonId]: {
        completedAtISO: new Date().toISOString(),
        bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
        attempts: (prev?.attempts ?? 0) + 1,
      },
    },
  };
}

export function recordGymResult(p: UserProgress, result: GymResult): UserProgress {
  let next = touchStreak(p);
  const modeAxis: Record<GymMode, SkillAxis> = {
    'flash-arithmetic': 'speed',
    'sequence-iq': 'patterns',
    'n-back': 'memory',
    'compare-fast': 'intuition',
    'percent-snap': 'speed',
  };
  const axis = modeAxis[result.mode];
  const acc = result.total > 0 ? result.correct / result.total : 0;
  const currentLevel = next.gymLevels[result.mode] || 1;
  let nextLevel = currentLevel;
  if (acc >= 0.85 && result.correct >= 6 && currentLevel < 5) nextLevel = currentLevel + 1;
  else if (acc < 0.45 && result.total >= 5 && currentLevel > 1) nextLevel = currentLevel - 1;

  const axisGain = Math.round(Math.min(8, Math.max(1, result.correct * 0.8)));

  return {
    ...next,
    xp: next.xp + result.xpEarned,
    dailyExercisesDone: next.dailyExercisesDone + Math.min(result.correct, 3),
    gymLevels: {
      ...next.gymLevels,
      [result.mode]: nextLevel,
    },
    axisPoints: {
      ...next.axisPoints,
      [axis]: Math.min(100, next.axisPoints[axis] + axisGain),
    },
    axisAttempts: {
      ...next.axisAttempts,
      [axis]: {
        correct: next.axisAttempts[axis].correct + result.correct,
        total: next.axisAttempts[axis].total + result.total,
      },
    },
    gymHistory: [result, ...next.gymHistory].slice(0, 30),
  };
}

export function getMentalRank(xp: number): { title: string; level: number; nextXp: number; prevXp: number } {
  const tiers = [
    { title: 'Curious Mind', min: 0 },
    { title: 'Pattern Spotter', min: 120 },
    { title: 'Quick Estimator', min: 300 },
    { title: 'Quant Thinker', min: 560 },
    { title: 'Mental Calculator', min: 900 },
    { title: 'First-Principles Ace', min: 1350 },
    { title: 'Grand Strategist', min: 1900 },
  ];
  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i].min) idx = i;
  }
  const current = tiers[idx];
  const next = tiers[idx + 1] ?? { title: 'Apex', min: current.min + 800 };
  return {
    title: current.title,
    level: idx + 1,
    prevXp: current.min,
    nextXp: next.min,
  };
}
