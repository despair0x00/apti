import { GymMode } from '../types';

export interface GymQuestion {
  id: string;
  mode: GymMode;
  prompt: string;
  sublabel?: string;
  inputType: 'choice' | 'compare' | 'nback';
  options?: { label: string; value: string }[];
  compareLeft?: string;
  compareRight?: string;
  correctValue: string;
  explanation: string;
  // For N-back
  nbackValue?: number;
  nbackStep?: number;
  nbackTarget?: number;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function makeNumericOptions(correct: number, spreads: number[]): { label: string; value: string }[] {
  const set = new Set<number>([correct]);
  for (const s of spreads) {
    if (set.size >= 4) break;
    const candidate = correct + s;
    if (candidate >= 0) set.add(candidate);
  }
  let offset = 1;
  while (set.size < 4) {
    set.add(correct + offset);
    offset += 2;
  }
  return shuffle(Array.from(set)).map((v) => ({ label: String(v), value: String(v) }));
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateFlashArithmetic(level: number): GymQuestion {
  const opRoll = Math.random();
  let a = 0;
  let b = 0;
  let ans = 0;
  let prompt = '';
  let explanation = '';

  if (opRoll < 0.38) {
    // Left-to-right addition
    const max = level === 1 ? 45 : level === 2 ? 95 : level === 3 ? 190 : 340;
    a = randInt(12, max);
    b = randInt(11, Math.round(max * 0.85));
    ans = a + b;
    prompt = `${a} + ${b}`;
    const bT = Math.floor(b / 10) * 10;
    const bO = b % 10;
    explanation = `${a} + ${bT} = ${a + bT}, then + ${bO} = ${ans}`;
  } else if (opRoll < 0.7) {
    // Subtraction
    const max = level === 1 ? 80 : level === 2 ? 160 : level === 3 ? 280 : 480;
    a = randInt(35, max);
    b = randInt(12, Math.min(a - 5, Math.round(max * 0.6)));
    ans = a - b;
    prompt = `${a} − ${b}`;
    const bT = Math.floor(b / 10) * 10;
    const bO = b % 10;
    explanation = `${a} − ${bT} = ${a - bT}, then − ${bO} = ${ans}`;
  } else {
    // Multiplication
    if (level <= 2) {
      a = randInt(6, 14);
      b = randInt(4, 12);
    } else {
      a = randInt(11, 24);
      b = randInt(6, 15);
    }
    ans = a * b;
    prompt = `${a} × ${b}`;
    const bT = Math.floor(b / 10) * 10;
    const bO = b % 10;
    explanation = bT > 0 ? `(${a}×${bT}) + (${a}×${bO}) = ${a * bT} + ${a * bO} = ${ans}` : `${a} × ${b} = ${ans}`;
  }

  const spreads = shuffle([-10, -2, -1, 1, 2, 10, 4, -4, 6]);
  return {
    id: makeId(),
    mode: 'flash-arithmetic',
    prompt,
    sublabel: 'Solve left to right',
    inputType: 'choice',
    options: makeNumericOptions(ans, spreads),
    correctValue: String(ans),
    explanation,
  };
}

export function generateSequenceIQ(level: number): GymQuestion {
  const roll = Math.random();
  let seq: number[] = [];
  let ans = 0;
  let explanation = '';

  if (level === 1 || roll < 0.28) {
    // Linear arithmetic
    const start = randInt(2, 20);
    const step = randInt(3, 9 + level * 2);
    seq = Array.from({ length: 5 }, (_, i) => start + i * step);
    ans = start + 5 * step;
    explanation = `Constant jump of +${step} each term → ${seq[4]} + ${step} = ${ans}.`;
  } else if (roll < 0.56) {
    // Second difference / quadratic
    const start = randInt(1, 8);
    const firstGap = randInt(2, 5);
    const d2 = randInt(1, 2) * 2;
    seq = [start];
    let gap = firstGap;
    for (let i = 0; i < 4; i++) {
      seq.push(seq[seq.length - 1] + gap);
      gap += d2;
    }
    ans = seq[seq.length - 1] + gap;
    explanation = `Gaps rise by +${d2} each step. Next gap is +${gap} → ${ans}.`;
  } else if (roll < 0.8) {
    // Geometric / doubling
    const start = randInt(2, 6);
    const mult = level >= 3 && Math.random() < 0.4 ? 3 : 2;
    seq = [start];
    for (let i = 0; i < 4; i++) seq.push(seq[seq.length - 1] * mult);
    ans = seq[seq.length - 1] * mult;
    explanation = `Multiply by ×${mult} each step → ${seq[4]} × ${mult} = ${ans}.`;
  } else {
    // Squares + offset
    const offset = randInt(-2, 5);
    const startN = randInt(1, 3);
    seq = Array.from({ length: 5 }, (_, i) => (startN + i) ** 2 + offset);
    ans = (startN + 5) ** 2 + offset;
    explanation = `Perfect squares ${offset >= 0 ? `+ ${offset}` : `− ${Math.abs(offset)}`} → ${startN + 5}² ${offset >= 0 ? `+ ${offset}` : `− ${Math.abs(offset)}`} = ${ans}.`;
  }

  return {
    id: makeId(),
    mode: 'sequence-iq',
    prompt: `${seq.join(', ')}, ?`,
    sublabel: 'Find the next number',
    inputType: 'choice',
    options: makeNumericOptions(ans, shuffle([-6, -3, -2, -1, 1, 2, 3, 4, 6, 8])),
    correctValue: String(ans),
    explanation,
  };
}

export function generateCompareFast(level: number): GymQuestion {
  const roll = Math.random();
  let leftText = '';
  let rightText = '';
  let leftVal = 0;
  let rightVal = 0;
  let explanation = '';

  if (roll < 0.35) {
    const p1 = shuffle([10, 15, 20, 25, 30, 40, 50])[0];
    const n1 = randInt(4, 14) * 20;
    const p2 = shuffle([10, 15, 20, 25, 30, 40, 50])[0];
    const n2 = randInt(4, 14) * 20;
    leftVal = (p1 * n1) / 100;
    rightVal = (p2 * n2) / 100;
    leftText = `${p1}% of ${n1}`;
    rightText = `${p2}% of ${n2}`;
    explanation = `A = ${leftVal}, B = ${rightVal}.`;
  } else if (roll < 0.7) {
    const a = randInt(11, 19 + level * 4);
    const b = randInt(8, 16);
    const c = a + randInt(-3, 3);
    const d = b + randInt(-3, 3);
    leftVal = a * b;
    rightVal = c * d;
    leftText = `${a} × ${b}`;
    rightText = `${c} × ${d}`;
    explanation = `A = ${leftVal}, B = ${rightVal}.`;
  } else {
    const n1 = randInt(2, 9);
    const d1 = randInt(n1 + 1, 12);
    const n2 = randInt(2, 9);
    const d2 = randInt(n2 + 1, 12);
    leftVal = n1 / d1;
    rightVal = n2 / d2;
    leftText = `${n1} / ${d1}`;
    rightText = `${n2} / ${d2}`;
    explanation = `Cross-multiply: ${n1}×${d2} = ${n1 * d2} vs ${n2}×${d1} = ${n2 * d1}.`;
  }

  const diff = leftVal - rightVal;
  const correctValue = Math.abs(diff) < 1e-9 ? '=' : diff > 0 ? '>' : '<';
  return {
    id: makeId(),
    mode: 'compare-fast',
    prompt: 'Which side is larger?',
    sublabel: 'Estimate — don’t grind digits!',
    inputType: 'compare',
    compareLeft: leftText,
    compareRight: rightText,
    correctValue,
    explanation,
  };
}

export function generatePercentSnap(level: number): GymQuestion {
  const friendlyPcts = level <= 2 ? [10, 20, 25, 50, 15, 30] : [5, 12, 15, 25, 35, 40, 75, 80];
  const pct = friendlyPcts[randInt(0, friendlyPcts.length - 1)];
  const baseMult = pct === 12 ? 25 : pct === 15 ? 20 : pct === 35 ? 20 : 4;
  const base = baseMult * randInt(2, level <= 2 ? 12 : 20);
  const ans = Math.round((pct * base) / 100);
  const explanation =
    pct === 15
      ? `10% of ${base} = ${base / 10}, plus half (${base / 20}) = ${ans}.`
      : pct === 25
      ? `Quarter of ${base}: ${base} ÷ 4 = ${ans}.`
      : `${pct}% of ${base} = ${ans}.`;

  return {
    id: makeId(),
    mode: 'percent-snap',
    prompt: `${pct}% of ${base}`,
    sublabel: 'Use 10%, 25%, or flip x% of y!',
    inputType: 'choice',
    options: makeNumericOptions(ans, shuffle([-10, -5, -4, -2, 2, 4, 5, 10, 12, -12])),
    correctValue: String(ans),
    explanation,
  };
}

export function generateGymQuestion(mode: GymMode, level: number): GymQuestion {
  switch (mode) {
    case 'flash-arithmetic':
      return generateFlashArithmetic(level);
    case 'sequence-iq':
      return generateSequenceIQ(level);
    case 'compare-fast':
      return generateCompareFast(level);
    case 'percent-snap':
      return generatePercentSnap(level);
    default:
      return generateFlashArithmetic(level);
  }
}

export const GYM_MODES: Array<{
  id: GymMode;
  title: string;
  tagline: string;
  durationSec: number;
  axisLabel: string;
  accent: 'cobalt' | 'emerald' | 'amber' | 'violet';
  description: string;
}> = [
  {
    id: 'flash-arithmetic',
    title: 'Flash Arithmetic',
    tagline: '60s speed sprint',
    durationSec: 60,
    axisLabel: 'Speed',
    accent: 'cobalt',
    description: 'Rapid left-to-right addition, subtraction, and mental products. Adaptive difficulty scales as you heat up.',
  },
  {
    id: 'sequence-iq',
    title: 'Sequence IQ',
    tagline: 'Fluid pattern sprint',
    durationSec: 60,
    axisLabel: 'Pattern IQ',
    accent: 'violet',
    description: 'Crack linear jumps, second differences, doubling rules, and shifted squares before the clock hits zero.',
  },
  {
    id: 'compare-fast',
    title: 'Compare Fast',
    tagline: 'Quant estimation',
    durationSec: 60,
    axisLabel: 'Intuition',
    accent: 'amber',
    description: 'GRE-style A vs B comparisons (<, =, >). Train your brain to eyeball fractions, products, and percentages instantly.',
  },
  {
    id: 'percent-snap',
    title: 'Percent Snap',
    tagline: 'Real-world quants',
    durationSec: 60,
    axisLabel: 'Speed & Quant',
    accent: 'emerald',
    description: 'Instant mental percentages using 10% anchors, quartering, and the reversible x% of y = y% of x trick.',
  },
  {
    id: 'n-back',
    title: '2-Back Memory',
    tagline: 'Working memory gym',
    durationSec: 50,
    axisLabel: 'Working Memory',
    accent: 'cobalt',
    description: 'A sequence of digits flashes past. Tap Match whenever the current digit equals the one shown 2 steps ago.',
  },
];
