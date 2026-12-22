import React, { useMemo, useState } from 'react';
import { InteractiveWidgetType } from '../types';
import { RefreshCw, Play, ArrowRight, ArrowLeft, Check, X } from 'lucide-react';

interface WidgetProps {
  type: InteractiveWidgetType;
}

/* 1. Number Split (Left-to-Right Addition) */
const NumberSplitWidget: React.FC = () => {
  const [a, setA] = useState(68);
  const [b, setB] = useState(47);
  const tens = Math.floor(b / 10) * 10;
  const ones = b % 10;
  const mid = a + tens;
  const total = a + b;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-3 font-mono-num text-2xl sm:text-3xl font-bold">
        <span className="px-3.5 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
          {a}
        </span>
        <span className="text-[var(--ink-muted)]">+</span>
        <span className="px-3.5 py-1.5 rounded-xl bg-[var(--amber-soft)] text-[var(--amber)] border border-[var(--amber-border)]">
          {b}
        </span>
        <span className="text-[var(--ink-muted)]">=</span>
        <span className="px-3.5 py-1.5 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] border border-[var(--emerald-border)]">
          {total}
        </span>
      </div>

      {/* Visual Jump Path */}
      <div className="relative rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-center">
          <div className="flex flex-col items-center">
            <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold mb-1">Start</span>
            <span className="font-mono-num text-lg font-bold px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              {a}
            </span>
          </div>
          <div className="flex-1 flex flex-col items-center">
            <span className="font-mono-num text-xs font-bold text-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-full mb-1">
              +{tens}
            </span>
            <div className="w-full h-1.5 rounded-full bg-[var(--accent)]/25 relative overflow-hidden">
              <div className="h-full bg-[var(--accent)] rounded-full w-full" />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold mb-1">Chunk</span>
            <span className="font-mono-num text-lg font-bold px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--accent-border)] text-[var(--accent)]">
              {mid}
            </span>
          </div>
          <div className="flex-1 flex flex-col items-center">
            <span className="font-mono-num text-xs font-bold text-[var(--amber)] bg-[var(--amber-soft)] px-2 py-0.5 rounded-full mb-1">
              +{ones}
            </span>
            <div className="w-full h-1.5 rounded-full bg-[var(--amber-bright)]/30 relative overflow-hidden">
              <div className="h-full bg-[var(--amber-bright)] rounded-full w-full" />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold mb-1">Result</span>
            <span className="font-mono-num text-lg font-bold px-3 py-1.5 rounded-lg bg-[var(--emerald-soft)] border border-[var(--emerald-border)] text-[var(--emerald)]">
              {total}
            </span>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-[var(--ink-secondary)]">
          Think: <strong className="font-mono-num">{a} + {tens} = {mid}</strong>, then <strong className="font-mono-num">{mid} + {ones} = {total}</strong>
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>First Number (Keep Whole)</span>
            <span className="font-mono-num text-[var(--accent)]">{a}</span>
          </div>
          <input type="range" min={15} max={185} value={a} onChange={(e) => setA(Number(e.target.value))} className="math-slider" />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Second Number (Split {tens} + {ones})</span>
            <span className="font-mono-num text-[var(--amber)]">{b}</span>
          </div>
          <input type="range" min={11} max={99} value={b} onChange={(e) => setB(Number(e.target.value))} className="math-slider" />
        </label>
      </div>
    </div>
  );
};

/* 2. Area-Model Multiplication */
const AreaMultiplyWidget: React.FC = () => {
  const [a, setA] = useState(23);
  const [b, setB] = useState(14);
  const aT = Math.floor(a / 10) * 10;
  const aO = a % 10;
  const bT = Math.floor(b / 10) * 10;
  const bO = b % 10;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-2 font-mono-num text-xl sm:text-2xl font-bold">
        <span>{a}</span>
        <span className="text-[var(--ink-muted)]">×</span>
        <span>{b}</span>
        <span className="text-[var(--ink-muted)]">=</span>
        <span className="text-[var(--emerald)]">{a * b}</span>
      </div>

      <div className="max-w-md mx-auto">
        <div className="grid grid-cols-[44px_1.6fr_1fr] gap-2 items-center text-center">
          <div />
          <div className="font-mono-num text-xs font-bold text-[var(--accent)]">{aT}</div>
          <div className="font-mono-num text-xs font-bold text-[var(--amber)]">{aO}</div>

          <div className="font-mono-num text-xs font-bold text-[var(--accent)]">{bT}</div>
          <div className="rounded-xl p-4 bg-[var(--accent-soft)] border border-[var(--accent-border)]">
            <div className="font-mono-num text-[11px] text-[var(--ink-muted)]">{aT}×{bT}</div>
            <div className="font-mono-num text-lg font-bold text-[var(--accent)]">{aT * bT}</div>
          </div>
          <div className="rounded-xl p-4 bg-[var(--amber-soft)] border border-[var(--amber-border)]">
            <div className="font-mono-num text-[11px] text-[var(--ink-muted)]">{aO}×{bT}</div>
            <div className="font-mono-num text-lg font-bold text-[var(--amber)]">{aO * bT}</div>
          </div>

          <div className="font-mono-num text-xs font-bold text-[var(--violet)]">{bO}</div>
          <div className="rounded-xl p-4 bg-[var(--violet-soft)] border border-[var(--violet-border)]">
            <div className="font-mono-num text-[11px] text-[var(--ink-muted)]">{aT}×{bO}</div>
            <div className="font-mono-num text-lg font-bold text-[var(--violet)]">{aT * bO}</div>
          </div>
          <div className="rounded-xl p-4 bg-[var(--emerald-soft)] border border-[var(--emerald-border)]">
            <div className="font-mono-num text-[11px] text-[var(--ink-muted)]">{aO}×{bO}</div>
            <div className="font-mono-num text-lg font-bold text-[var(--emerald)]">{aO * bO}</div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs font-mono-num text-[var(--ink-secondary)]">
          {aT * bT} + {aO * bT} + {aT * bO} + {aO * bO} = <strong>{a * b}</strong>
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Width ({aT} + {aO})</span>
            <span className="font-mono-num">{a}</span>
          </div>
          <input type="range" min={11} max={49} value={a} onChange={(e) => setA(Number(e.target.value))} className="math-slider" />
        </label>
        <label className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Height ({bT} + {bO})</span>
            <span className="font-mono-num">{b}</span>
          </div>
          <input type="range" min={11} max={39} value={b} onChange={(e) => setB(Number(e.target.value))} className="math-slider" />
        </label>
      </div>
    </div>
  );
};

/* 3. Rounding Balance */
const RoundingBalanceWidget: React.FC = () => {
  const [shift, setShift] = useState(2);
  const left = 47 + shift;
  const right = 98 - shift;
  return (
    <div className="space-y-4 text-center">
      <p className="text-xs text-[var(--ink-secondary)]">
        Original sum: <strong className="font-mono-num">47 + 98 = 145</strong>. Slide to shift weight from left to right!
      </p>
      <div className="flex items-center justify-center gap-3 font-mono-num text-2xl font-bold">
        <div className="px-4 py-3 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] min-w-[90px]">
          <div className="text-[11px] text-[var(--ink-muted)] font-semibold">47 {shift >= 0 ? `+ ${shift}` : `− ${Math.abs(shift)}`}</div>
          <div className="text-[var(--accent)]">{left}</div>
        </div>
        <span className="text-[var(--ink-muted)]">+</span>
        <div className={`px-4 py-3 rounded-xl border min-w-[90px] ${right === 100 || left === 50 ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)]' : 'bg-[var(--amber-soft)] border-[var(--amber-border)]'}`}>
          <div className="text-[11px] text-[var(--ink-muted)] font-semibold">98 {shift >= 0 ? `− ${shift}` : `+ ${Math.abs(shift)}`}</div>
          <div className={right === 100 || left === 50 ? 'text-[var(--emerald)]' : 'text-[var(--amber)]'}>{right}</div>
        </div>
        <span className="text-[var(--ink-muted)]">=</span>
        <div className="px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
          <div className="text-[11px] text-[var(--ink-muted)] font-semibold">Always</div>
          <div>145</div>
        </div>
      </div>
      {(right === 100 || left === 50) && (
        <div className="inline-block text-xs font-semibold text-[var(--emerald)] bg-[var(--emerald-soft)] border border-[var(--emerald-border)] px-3 py-1 rounded-full animate-pop">
          Sweet spot hit! {left} + {right} solves instantly in your head.
        </div>
      )}
      <div className="max-w-sm mx-auto space-y-1.5">
        <input type="range" min={-5} max={5} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="math-slider" />
        <div className="flex justify-between text-[11px] font-mono-num text-[var(--ink-muted)]">
          <span>−5 (push right to 103)</span>
          <span>0</span>
          <span>+5 (push left to 52)</span>
        </div>
      </div>
    </div>
  );
};

/* 4. Factor DNA */
const FactorDnaWidget: React.FC = () => {
  const [n, setN] = useState(180);
  const factors = useMemo(() => {
    const res: number[] = [];
    let rem = n;
    let d = 2;
    while (d * d <= rem) {
      while (rem % d === 0) {
        res.push(d);
        rem /= d;
      }
      d++;
    }
    if (rem > 1) res.push(rem);
    return res;
  }, [n]);
  const digitSum = String(n).split('').reduce((s, c) => s + Number(c), 0);
  const checks = [2, 3, 4, 5, 6, 9, 10, 11];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span className="font-mono-num text-3xl font-bold">{n}</span>
        <span className="text-[var(--ink-muted)] font-mono-num">=</span>
        <div className="flex flex-wrap gap-1.5">
          {factors.map((f, i) => (
            <span
              key={i}
              className="px-2.5 py-1 rounded-lg font-mono-num text-sm font-bold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]"
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {checks.map((d) => {
          const ok = n % d === 0;
          return (
            <span
              key={d}
              className={`px-2.5 py-1 rounded-full text-xs font-mono-num font-semibold border transition-colors ${
                ok
                  ? 'bg-[var(--emerald-soft)] text-[var(--emerald)] border-[var(--emerald-border)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)] border-[var(--border)] line-through opacity-60'
              }`}
            >
              ÷{d} {ok ? '✓' : ''}
            </span>
          );
        })}
      </div>

      <p className="text-center text-xs text-[var(--ink-secondary)]">
        Digit sum: <strong className="font-mono-num">{String(n).split('').join(' + ')} = {digitSum}</strong>
        {' '}→ {digitSum % 9 === 0 ? 'divisible by 9 & 3!' : digitSum % 3 === 0 ? 'divisible by 3 (not 9).' : 'not divisible by 3 or 9.'}
      </p>

      <div className="flex items-center gap-3 max-w-md mx-auto">
        <input type="range" min={12} max={990} value={n} onChange={(e) => setN(Number(e.target.value))} className="math-slider flex-1" />
        <button
          onClick={() => setN([144, 231, 360, 495, 616, 729][Math.floor(Math.random() * 6)])}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          Random
        </button>
      </div>
    </div>
  );
};

/* 5. Percent Grid (10x10) */
const PercentGridWidget: React.FC = () => {
  const [pct, setPct] = useState(35);
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(pct, 100);
  const num = pct / g;
  const den = 100 / g;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-[auto_1fr] gap-6 items-center max-w-lg mx-auto">
        <div className="grid grid-cols-10 gap-1 p-2.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] mx-auto">
          {Array.from({ length: 100 }).map((_, idx) => {
            const filled = idx < pct;
            return (
              <button
                key={idx}
                onClick={() => setPct(idx + 1)}
                title={`${idx + 1}%`}
                className={`w-4 h-4 sm:w-5 sm:h-5 rounded-[4px] transition-all cursor-pointer ${
                  filled ? 'bg-[var(--emerald-bright)] scale-[0.96]' : 'bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--emerald-border)]'
                }`}
              />
            );
          })}
        </div>
        <div className="space-y-3 text-center sm:text-left">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">Percent</div>
            <div className="font-mono-num text-3xl font-bold text-[var(--emerald)]">{pct}%</div>
          </div>
          <div className="flex justify-center sm:justify-start gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">Decimal</div>
              <div className="font-mono-num text-lg font-bold">{(pct / 100).toFixed(2)}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">Fraction</div>
              <div className="font-mono-num text-lg font-bold">{num}/{den}</div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
            {[10, 20, 25, 33, 50, 75].map((v) => (
              <button
                key={v}
                onClick={() => setPct(v)}
                className={`text-xs font-mono-num font-semibold px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                  pct === v
                    ? 'bg-[var(--emerald-soft)] text-[var(--emerald)] border-[var(--emerald-border)]'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {v}%
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="max-w-md mx-auto">
        <input type="range" min={1} max={100} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="math-slider" />
      </div>
    </div>
  );
};

/* 6. Percent Trap */
const PercentTrapWidget: React.FC = () => {
  const [swing, setSwing] = useState(25);
  const up = 100 * (1 + swing / 100);
  const finalVal = up * (1 - swing / 100);
  const loss = 100 - finalVal;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3 items-end h-36 max-w-md mx-auto pt-4">
        <div className="flex flex-col items-center gap-1.5 h-full justify-end">
          <span className="font-mono-num text-xs font-bold">$100</span>
          <div className="w-full rounded-t-xl bg-[var(--ink-muted)]/30" style={{ height: '62%' }} />
          <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">Start</span>
        </div>
        <div className="flex flex-col items-center gap-1.5 h-full justify-end">
          <span className="font-mono-num text-xs font-bold text-[var(--emerald)]">${up.toFixed(0)}</span>
          <div className="w-full rounded-t-xl bg-[var(--emerald-bright)] transition-all duration-300" style={{ height: `${Math.min(100, 62 * (up / 100))}%` }} />
          <span className="text-[11px] font-semibold text-[var(--emerald)]">+{swing}%</span>
        </div>
        <div className="flex flex-col items-center gap-1.5 h-full justify-end">
          <span className="font-mono-num text-xs font-bold text-[var(--coral)]">${finalVal.toFixed(2)}</span>
          <div className="w-full rounded-t-xl bg-[var(--coral)] transition-all duration-300" style={{ height: `${Math.max(12, 62 * (finalVal / 100))}%` }} />
          <span className="text-[11px] font-semibold text-[var(--coral)]">−{swing}%</span>
        </div>
      </div>

      <div className="text-center rounded-xl bg-[var(--coral-soft)] border border-[var(--coral-border)] px-4 py-2.5 text-sm">
        Net result: <strong className="font-mono-num text-[var(--coral)]">−{loss.toFixed(2)}%</strong>{' '}
        <span className="text-[var(--ink-secondary)] font-mono-num text-xs">
          (−{swing}² ÷ 100 = −{((swing * swing) / 100).toFixed(2)}%)
        </span>
      </div>

      <div className="max-w-md mx-auto space-y-1.5">
        <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
          <span>Swing Size (±{swing}%)</span>
          <span className="font-mono-num">×{(1 + swing / 100).toFixed(2)} × {(1 - swing / 100).toFixed(2)}</span>
        </div>
        <input type="range" min={5} max={60} step={5} value={swing} onChange={(e) => setSwing(Number(e.target.value))} className="math-slider" />
      </div>
    </div>
  );
};

/* 7. Ratio Bars */
const RatioBarsWidget: React.FC = () => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [total, setTotal] = useState(150);
  const parts = a + b;
  const onePart = total / parts;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-2 text-sm font-mono-num font-bold">
        <span className="text-[var(--accent)]">Ratio {a} : {b}</span>
        <span className="text-[var(--ink-muted)]">|</span>
        <span>{parts} scoops total</span>
        <span className="text-[var(--ink-muted)]">|</span>
        <span className="text-[var(--emerald)]">1 scoop = {onePart.toFixed(1).replace(/\.0$/, '')}</span>
      </div>

      <div className="flex gap-1.5 max-w-md mx-auto">
        {Array.from({ length: a }).map((_, i) => (
          <div key={`a-${i}`} className="flex-1 h-12 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center font-mono-num text-xs font-bold shadow-xs">
            {onePart.toFixed(0)}
          </div>
        ))}
        {Array.from({ length: b }).map((_, i) => (
          <div key={`b-${i}`} className="flex-1 h-12 rounded-xl bg-[var(--amber-bright)] text-white flex items-center justify-center font-mono-num text-xs font-bold shadow-xs">
            {onePart.toFixed(0)}
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-6 text-xs font-mono-num">
        <span className="text-[var(--accent)] font-bold">Part A: {(a * onePart).toFixed(1).replace(/\.0$/, '')} ({Math.round((a / parts) * 100)}%)</span>
        <span className="text-[var(--amber)] font-bold">Part B: {(b * onePart).toFixed(1).replace(/\.0$/, '')} ({Math.round((b / parts) * 100)}%)</span>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 max-w-lg mx-auto">
        <label className="space-y-1">
          <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">A parts ({a})</div>
          <input type="range" min={1} max={6} value={a} onChange={(e) => setA(Number(e.target.value))} className="math-slider" />
        </label>
        <label className="space-y-1">
          <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">B parts ({b})</div>
          <input type="range" min={1} max={6} value={b} onChange={(e) => setB(Number(e.target.value))} className="math-slider" />
        </label>
        <label className="space-y-1">
          <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">Total ({total})</div>
          <input type="range" min={60} max={300} step={30} value={total} onChange={(e) => setTotal(Number(e.target.value))} className="math-slider" />
        </label>
      </div>
    </div>
  );
};

/* 8. Compound Growth Curve */
const CompoundCurveWidget: React.FC = () => {
  const [rate, setRate] = useState(9);
  const [years, setYears] = useState(24);
  const doubling = 72 / rate;

  const points = useMemo(() => {
    const arr = [];
    for (let y = 0; y <= years; y += Math.max(1, Math.floor(years / 16))) {
      arr.push({ y, comp: 1000 * Math.pow(1 + rate / 100, y), lin: 1000 * (1 + (rate / 100) * y) });
    }
    if (arr[arr.length - 1].y !== years) {
      arr.push({ y: years, comp: 1000 * Math.pow(1 + rate / 100, years), lin: 1000 * (1 + (rate / 100) * years) });
    }
    return arr;
  }, [rate, years]);

  const maxVal = points[points.length - 1].comp;
  const W = 380;
  const H = 140;
  const px = (y: number) => 20 + (y / years) * (W - 40);
  const py = (v: number) => H - 16 - ((v - 1000) / Math.max(1, maxVal - 1000)) * (H - 34);

  const compPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${px(p.y).toFixed(1)} ${py(p.comp).toFixed(1)}`).join(' ');
  const linPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${px(p.y).toFixed(1)} ${py(p.lin).toFixed(1)}`).join(' ');

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)] p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-36 overflow-visible">
          <path d={linPath} fill="none" stroke="var(--ink-muted)" strokeWidth="2" strokeDasharray="5 5" />
          <path d={compPath} fill="none" stroke="var(--emerald-bright)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={px(years)} cy={py(maxVal)} r="5" fill="var(--emerald-bright)" />
        </svg>
        <div className="flex flex-wrap justify-between gap-2 px-2 text-xs font-mono-num">
          <span className="text-[var(--emerald)] font-bold">
            Compound: ${Math.round(maxVal).toLocaleString()}
          </span>
          <span className="text-[var(--ink-muted)]">
            Linear: ${Math.round(1000 * (1 + (rate / 100) * years)).toLocaleString()}
          </span>
          <span className="text-[var(--amber)] font-bold">
            Doubles every ≈ {doubling.toFixed(1)} yrs
          </span>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Annual Growth Rate</span>
            <span className="font-mono-num">{rate}%</span>
          </div>
          <input type="range" min={3} max={18} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="math-slider" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Time Horizon</span>
            <span className="font-mono-num">{years} yrs</span>
          </div>
          <input type="range" min={10} max={36} value={years} onChange={(e) => setYears(Number(e.target.value))} className="math-slider" />
        </label>
      </div>
    </div>
  );
};

/* 9. Probability 6x6 Dice Matrix */
const ProbMatrixWidget: React.FC = () => {
  const [target, setTarget] = useState(7);
  let hits = 0;
  for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) if (r + c === target) hits++;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-center gap-1.5">
        {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((s) => (
          <button
            key={s}
            onClick={() => setTarget(s)}
            className={`w-8 h-8 rounded-lg font-mono-num text-xs font-bold border cursor-pointer transition-all ${
              target === s
                ? 'bg-[var(--amber-bright)] text-white border-[var(--amber-bright)] scale-105'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-6 gap-1 max-w-[270px] mx-auto">
        {[1, 2, 3, 4, 5, 6].flatMap((r) =>
          [1, 2, 3, 4, 5, 6].map((c) => {
            const match = r + c === target;
            return (
              <div
                key={`${r}-${c}`}
                className={`aspect-square rounded-md flex items-center justify-center font-mono-num text-xs font-bold transition-all ${
                  match
                    ? 'bg-[var(--amber-bright)] text-white shadow-sm scale-105'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
                }`}
              >
                {r + c}
              </div>
            );
          })
        )}
      </div>

      <p className="text-center text-sm font-mono-num">
        Sum <strong>{target}</strong>: <strong className="text-[var(--amber)]">{hits} / 36</strong> cells ={' '}
        <strong>{((hits / 36) * 100).toFixed(1)}%</strong>
      </p>
    </div>
  );
};

/* 10. Bayes Frequency Blocks */
const BayesBlocksWidget: React.FC = () => {
  const [prevalence, setPrevalence] = useState(2); // %
  const [fpRate, setFpRate] = useState(8); // %
  const sick = prevalence * 10; // out of 1000
  const healthy = 1000 - sick;
  const truePos = Math.round(sick * 0.9);
  const falsePos = Math.round((healthy * fpRate) / 100);
  const totalPos = truePos + falsePos;
  const realChance = totalPos > 0 ? Math.round((truePos / totalPos) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3 text-center">
        <div className="rounded-xl p-3 bg-[var(--emerald-soft)] border border-[var(--emerald-border)]">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--emerald)]">True Positives</div>
          <div className="font-mono-num text-2xl font-bold text-[var(--emerald)]">{truePos}</div>
          <div className="text-[11px] text-[var(--ink-secondary)]">out of {sick} sick</div>
        </div>
        <div className="rounded-xl p-3 bg-[var(--coral-soft)] border border-[var(--coral-border)]">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--coral)]">False Alarms</div>
          <div className="font-mono-num text-2xl font-bold text-[var(--coral)]">{falsePos}</div>
          <div className="text-[11px] text-[var(--ink-secondary)]">out of {healthy} healthy</div>
        </div>
        <div className="rounded-xl p-3 bg-[var(--surface)] border border-[var(--border-strong)]">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">Real Odds if +</div>
          <div className="font-mono-num text-2xl font-bold">{realChance}%</div>
          <div className="text-[11px] font-mono-num text-[var(--ink-secondary)]">{truePos} ÷ {totalPos}</div>
        </div>
      </div>

      {/* Stacked bar */}
      <div className="h-5 w-full rounded-full overflow-hidden flex bg-[var(--bg-subtle)] border border-[var(--border)]">
        <div className="bg-[var(--emerald-bright)] transition-all duration-300" style={{ width: `${realChance}%` }} />
        <div className="bg-[var(--coral)] transition-all duration-300" style={{ width: `${100 - realChance}%` }} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Rarity (Base Rate)</span>
            <span className="font-mono-num">{prevalence}% ({sick}/1000)</span>
          </div>
          <input type="range" min={1} max={25} value={prevalence} onChange={(e) => setPrevalence(Number(e.target.value))} className="math-slider" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>False Positive Rate</span>
            <span className="font-mono-num">{fpRate}%</span>
          </div>
          <input type="range" min={1} max={20} value={fpRate} onChange={(e) => setFpRate(Number(e.target.value))} className="math-slider" />
        </label>
      </div>
    </div>
  );
};

/* 11. Expected Value Simulator */
const EvSimulatorWidget: React.FC = () => {
  const [winProb, setWinProb] = useState(40);
  const [winPay, setWinPay] = useState(30);
  const [lossPay, setLossPay] = useState(15);
  const [history, setHistory] = useState<number[]>([]);
  const ev = (winProb / 100) * winPay - ((100 - winProb) / 100) * lossPay;

  const run50 = () => {
    const batch: number[] = [];
    for (let i = 0; i < 50; i++) {
      batch.push(Math.random() * 100 < winProb ? winPay : -lossPay);
    }
    setHistory((prev) => [...prev, ...batch]);
  };

  const avg = history.length > 0 ? history.reduce((a, b) => a + b, 0) / history.length : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className={`px-4 py-2.5 rounded-xl border text-center ${ev >= 0 ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)]' : 'bg-[var(--coral-soft)] border-[var(--coral-border)]'}`}>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">True EV / round</div>
          <div className={`font-mono-num text-2xl font-bold ${ev >= 0 ? 'text-[var(--emerald)]' : 'text-[var(--coral)]'}`}>
            {ev >= 0 ? `+$${ev.toFixed(2)}` : `−$${Math.abs(ev).toFixed(2)}`}
          </div>
        </div>
        {avg !== null && (
          <div className="px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-center">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">Avg ({history.length} plays)</div>
            <div className="font-mono-num text-2xl font-bold">
              {avg >= 0 ? `+$${avg.toFixed(2)}` : `−$${Math.abs(avg).toFixed(2)}`}
            </div>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <label className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Win %</span>
            <span className="font-mono-num">{winProb}%</span>
          </div>
          <input type="range" min={10} max={90} step={5} value={winProb} onChange={(e) => { setWinProb(Number(e.target.value)); setHistory([]); }} className="math-slider" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Win +$</span>
            <span className="font-mono-num">+${winPay}</span>
          </div>
          <input type="range" min={5} max={80} step={5} value={winPay} onChange={(e) => { setWinPay(Number(e.target.value)); setHistory([]); }} className="math-slider" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-[var(--ink-secondary)]">
            <span>Lose −$</span>
            <span className="font-mono-num">−${lossPay}</span>
          </div>
          <input type="range" min={5} max={50} step={5} value={lossPay} onChange={(e) => { setLossPay(Number(e.target.value)); setHistory([]); }} className="math-slider" />
        </label>
      </div>

      <div className="flex justify-center gap-2">
        <button
          onClick={run50}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer transition-colors"
        >
          <Play className="w-3.5 h-3.5" /> Simulate 50 Trials
        </button>
        {history.length > 0 && (
          <button
            onClick={() => setHistory([])}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset
          </button>
        )}
      </div>
    </div>
  );
};

/* 12. Coin Streak Simulator */
const StreakCoinsWidget: React.FC = () => {
  const [flips, setFlips] = useState<string[]>(() =>
    Array.from({ length: 36 }, () => (Math.random() < 0.5 ? 'H' : 'T'))
  );
  const longest = useMemo(() => {
    let best = 1;
    let cur = 1;
    for (let i = 1; i < flips.length; i++) {
      if (flips[i] === flips[i - 1]) {
        cur++;
        if (cur > best) best = cur;
      } else cur = 1;
    }
    return best;
  }, [flips]);
  const heads = flips.filter((f) => f === 'H').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 justify-center max-w-md mx-auto">
        {flips.map((f, i) => (
          <div
            key={i}
            className={`w-7 h-7 rounded-full flex items-center justify-center font-mono-num text-xs font-bold ${
              f === 'H'
                ? 'bg-[var(--amber-soft)] text-[var(--amber)] border border-[var(--amber-border)]'
                : 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]'
            }`}
          >
            {f}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono-num">
        <span>Heads: <strong>{heads}/36</strong></span>
        <span>Longest Streak: <strong className="text-[var(--emerald)]">{longest} in a row!</strong></span>
      </div>
      <div className="text-center">
        <button
          onClick={() => setFlips(Array.from({ length: 36 }, () => (Math.random() < 0.5 ? 'H' : 'T')))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-xs font-semibold cursor-pointer hover:opacity-90"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Flip 36 Fair Coins
        </button>
      </div>
    </div>
  );
};

/* 13. Difference Pyramid */
const DiffPyramidWidget: React.FC = () => {
  const presets = [
    { label: 'Quadratic', seq: [2, 5, 10, 17, 26], next: 37, note: 'Flat +2 in Row 2 → next gap is +11' },
    { label: 'Triangular', seq: [1, 3, 6, 10, 15], next: 21, note: 'Flat +1 in Row 2 → next gap is +6' },
    { label: 'Cubic', seq: [1, 8, 27, 64, 125], next: 216, note: 'Perfect cubes (1³, 2³, 3³...)' },
  ];
  const [idx, setIdx] = useState(0);
  const p = presets[idx];
  const d1 = p.seq.slice(1).map((v, i) => v - p.seq[i]);
  const d2 = d1.slice(1).map((v, i) => v - d1[i]);

  return (
    <div className="space-y-4 text-center">
      <div className="flex justify-center gap-2">
        {presets.map((pr, i) => (
          <button
            key={pr.label}
            onClick={() => setIdx(i)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
              idx === i
                ? 'bg-[var(--violet-soft)] text-[var(--violet)] border-[var(--violet-border)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-secondary)]'
            }`}
          >
            {pr.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5 font-mono-num">
        <div className="flex justify-center gap-2">
          {p.seq.map((v, i) => (
            <span key={i} className="w-11 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-strong)] font-bold text-sm">
              {v}
            </span>
          ))}
          <span className="w-11 py-1.5 rounded-lg bg-[var(--emerald-soft)] border border-[var(--emerald-border)] text-[var(--emerald)] font-bold text-sm">
            {p.next}
          </span>
        </div>
        <div className="flex justify-center gap-2">
          {d1.map((v, i) => (
            <span key={i} className="w-11 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] font-bold text-xs">
              +{v}
            </span>
          ))}
        </div>
        <div className="flex justify-center gap-2">
          {d2.map((v, i) => (
            <span key={i} className="w-11 py-1 rounded-lg bg-[var(--violet-soft)] border border-[var(--violet-border)] text-[var(--violet)] font-bold text-xs">
              +{v}
            </span>
          ))}
        </div>
      </div>

      <p className="text-xs text-[var(--ink-secondary)]">{p.note}</p>
    </div>
  );
};

/* 14. Logic Elimination Mini-Grid */
const LogicEliminationWidget: React.FC = () => {
  // People: Maya, Noah, Zoe. Pets: Cat, Dog, Owl.
  // Clues: 1) Maya doesn't own the Dog. 2) Noah owns the Owl. 3) Zoe doesn't own the Cat? (forced!)
  const rows = ['Maya', 'Noah', 'Zoe'];
  const cols = ['Cat', 'Dog', 'Owl'];
  const [grid, setGrid] = useState<Array<Array<'' | 'x' | 'o'>>>([
    ['', '', ''],
    ['', '', ''],
    ['', '', ''],
  ]);

  const toggle = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) =>
        row.map((val, ci) => {
          if (ri !== r || ci !== c) return val;
          return val === '' ? 'x' : val === 'x' ? 'o' : '';
        })
      )
    );
  };

  const solved = grid[0][0] === 'o' && grid[1][2] === 'o' && grid[2][1] === 'o';

  return (
    <div className="space-y-4">
      <div className="text-xs space-y-1 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl p-3 max-w-md mx-auto">
        <div><strong>Clue 1:</strong> Noah owns the <strong>Owl</strong>.</div>
        <div><strong>Clue 2:</strong> Maya does <strong>NOT</strong> own the Dog.</div>
        <div className="text-[var(--ink-muted)] pt-0.5">Tap cells to cycle blank → ✗ → ✓. Find each match!</div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 max-w-xs mx-auto text-xs font-semibold text-center items-center">
        <div />
        {cols.map((c) => (
          <div key={c} className="text-[var(--ink-secondary)]">{c}</div>
        ))}
        {rows.map((rName, r) => (
          <React.Fragment key={rName}>
            <div className="text-right pr-2 text-[var(--ink-secondary)]">{rName}</div>
            {cols.map((cName, c) => {
              const v = grid[r][c];
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => toggle(r, c)}
                  className={`h-11 rounded-xl border flex items-center justify-center cursor-pointer transition-all ${
                    v === 'o'
                      ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)] text-[var(--emerald)]'
                      : v === 'x'
                      ? 'bg-[var(--coral-soft)] border-[var(--coral-border)] text-[var(--coral)]'
                      : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--bg-subtle)]'
                  }`}
                  aria-label={`${rName} ${cName}`}
                >
                  {v === 'o' && <Check className="w-4 h-4" />}
                  {v === 'x' && <X className="w-4 h-4" />}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {solved && (
        <div className="text-center text-xs font-semibold text-[var(--emerald)] bg-[var(--emerald-soft)] border border-[var(--emerald-border)] rounded-full px-4 py-1.5 w-fit mx-auto animate-pop">
          Solved! Maya→Cat, Noah→Owl, Zoe→Dog.
        </div>
      )}
    </div>
  );
};

/* 15. Modular Clock */
const ModClockWidget: React.FC = () => {
  const [steps, setSteps] = useState(17);
  const mod = 7;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const rem = steps % mod;
  const laps = Math.floor(steps / mod);

  return (
    <div className="space-y-4 text-center">
      <div className="flex flex-wrap justify-center gap-2">
        {days.map((d, i) => {
          const active = i === rem;
          return (
            <div
              key={d}
              className={`w-12 py-2.5 rounded-xl border transition-all ${
                active
                  ? 'bg-[var(--violet)] text-white border-[var(--violet)] scale-105 shadow-sm'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-secondary)]'
              }`}
            >
              <div className="font-mono-num text-[10px] opacity-75">{i}</div>
              <div className="text-xs font-bold">{d}</div>
            </div>
          );
        })}
      </div>

      <p className="font-mono-num text-sm">
        {steps} days = <strong>{laps} full week{laps === 1 ? '' : 's'}</strong> +{' '}
        <strong className="text-[var(--violet)]">{rem} leftover</strong> → <strong>{days[rem]}</strong>
      </p>

      <div className="max-w-md mx-auto space-y-1">
        <input type="range" min={0} max={100} value={steps} onChange={(e) => setSteps(Number(e.target.value))} className="math-slider" />
        <div className="flex justify-between text-[11px] font-mono-num text-[var(--ink-muted)]">
          <span>+0 days</span>
          <span>+50 days</span>
          <span>+100 days</span>
        </div>
      </div>
    </div>
  );
};

/* 16. Reverse Chaining */
const ReverseChainWidget: React.FC = () => {
  const [reverse, setReverse] = useState(true);
  const steps = reverse
    ? [
        { val: '13', op: 'Start at End' },
        { val: '26', op: 'Undo ÷2  →  ×2' },
        { val: '20', op: 'Undo +6  →  −6' },
        { val: '10', op: 'Undo ×2  →  ÷2' },
      ]
    : [
        { val: '?', op: 'Mystery x' },
        { val: '2x', op: '× 2' },
        { val: '2x + 6', op: '+ 6' },
        { val: '13', op: '÷ 2 = 13' },
      ];

  return (
    <div className="space-y-4 text-center">
      <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1">
        <button
          onClick={() => setReverse(false)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
            !reverse ? 'bg-[var(--surface)] shadow-xs text-[var(--ink)]' : 'text-[var(--ink-muted)]'
          }`}
        >
          Forward (Algebra)
        </button>
        <button
          onClick={() => setReverse(true)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
            reverse ? 'bg-[var(--emerald-soft)] shadow-xs text-[var(--emerald)]' : 'text-[var(--ink-muted)]'
          }`}
        >
          Reverse (Mental)
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div className={`px-3 py-2.5 rounded-xl border min-w-[78px] ${
              reverse && i === steps.length - 1
                ? 'bg-[var(--emerald-soft)] border-[var(--emerald-border)] text-[var(--emerald)]'
                : 'bg-[var(--surface)] border-[var(--border)]'
            }`}>
              <div className="text-[10px] text-[var(--ink-muted)] font-semibold mb-0.5">{s.op}</div>
              <div className="font-mono-num text-base font-bold">{s.val}</div>
            </div>
            {i < steps.length - 1 && (
              reverse ? <ArrowLeft className="w-4 h-4 text-[var(--emerald)]" /> : <ArrowRight className="w-4 h-4 text-[var(--ink-muted)]" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const InteractiveMathWidget: React.FC<WidgetProps> = ({ type }) => {
  switch (type) {
    case 'number-split':
      return <NumberSplitWidget />;
    case 'area-multiply':
      return <AreaMultiplyWidget />;
    case 'rounding-balance':
      return <RoundingBalanceWidget />;
    case 'factor-dna':
      return <FactorDnaWidget />;
    case 'percent-grid':
      return <PercentGridWidget />;
    case 'percent-trap':
      return <PercentTrapWidget />;
    case 'ratio-bars':
      return <RatioBarsWidget />;
    case 'compound-curve':
      return <CompoundCurveWidget />;
    case 'prob-matrix':
      return <ProbMatrixWidget />;
    case 'bayes-blocks':
      return <BayesBlocksWidget />;
    case 'ev-simulator':
      return <EvSimulatorWidget />;
    case 'streak-coins':
      return <StreakCoinsWidget />;
    case 'diff-pyramid':
      return <DiffPyramidWidget />;
    case 'logic-elimination':
      return <LogicEliminationWidget />;
    case 'mod-clock':
      return <ModClockWidget />;
    case 'reverse-chain':
      return <ReverseChainWidget />;
    default:
      return null;
  }
};
