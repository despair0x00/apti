# Aptitude

Interactive web app for learning math, quantitative intuition, and mental agility from first principles — built with short-form visual lessons, hands-on mini-exercises, and timed cognitive drills.

**Live site (GitHub Pages):** https://despair0x00.github.io/apti/

## What It Includes

### Concept Lab (16 Micro-Lessons across 4 Tracks)
Every lesson follows a 4-beat loop: **Intuition + Interactive Widget → Mental Rule & Worked Example → 3 Mini-Exercises → Mastery Summary** (48 exercises total, each with hints and a fast mental shortcut breakdown).

| Track | Lessons | Interactive Widgets |
| --- | --- | --- |
| **Number Sense & Mental Speed** | Left-to-right splitting, area-model multiplication (`×15`, `×25`, `n5²`), rounding balance, divisibility & factor DNA | Jump path slider, area box slicer, balance shift, prime factor X-ray |
| **Percentages, Ratios & Growth** | 10×10 percent grid & reversible `%` trick, ±x% base-shift trap, ratio scoops, Rule of 72 | Clickable 100-grid, swing bar comparison, ratio scoop bars, compound vs linear SVG curve |
| **Probability & Expected Value** | 2D sample spaces, Bayes intuition, expected value, Gambler's Fallacy | 6×6 dice sum matrix, frequency blocks (out of 1,000), 50-trial EV simulator, 36-coin streak flipper |
| **Logic, Sequences & IQ Patterns** | First & second differences, deductive elimination grids, modular clock cycles, reverse chaining | Difference pyramid, tap-to-solve logic grid, modulo day wheel, forward/reverse flow toggle |

### Brain Gym (5 Timed Drills)
Adaptive difficulty (Lv. 1–5) with unlimited generated problems:
- **Flash Arithmetic** — 60s left-to-right speed sprint
- **Sequence IQ** — linear, quadratic differences, geometric, shifted squares
- **Compare Fast** — GRE-style `<`, `=`, `>` estimation
- **Percent Snap** — real-world mental percentages
- **2-Back Memory** — working memory focus trainer

### Progress & Persistence
- **Mental Profile:** XP, rank tiers, daily streak, daily goal, and an SVG radar chart across **Speed**, **Intuition**, **Patterns**, and **Memory**.
- **Weak-Spot Review:** Missed exercises are queued automatically for focused re-drilling.
- **Storage:** Syncs automatically across **all devices** into [`data/progress.json`](./data/progress.json) via optional GitHub API Cloud Sync (paste a fine-grained token scoped only to `despair0x00/apti` with `Contents: Read & write` in the **Progress** tab — stored only in your browser's `localStorage`). Also auto-saves locally during `pnpm dev` and supports manual **Export / Import JSON**.
- **Keyboard Shortcuts:** `1–4` to answer, `H` for hint, `Enter` to advance, `←` / `→` in Compare Fast and 2-Back Memory.
- **Themes & Sound:** Warm light mode, dark mode toggle, and optional Web Audio feedback (zero external audio files).

## Tech Stack
- React 18 + TypeScript + Vite 6
- Tailwind CSS v4
- Lucide Icons
- Native Web Audio API & SVG visuals

## Getting Started

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`.

### Build for Production

```bash
pnpm run build
pnpm run preview
```

## Project Layout

```text
├── data/progress.json          # Personal saved progress (auto-synced in dev mode)
├── PROGRESS.md                 # Feature log & curriculum checklist
├── vite.config.ts              # Vite config + dev-only /api/progress middleware
└── src/
    ├── components/
    │   ├── BrainGym.tsx        # 5 timed cognitive drills
    │   ├── ExerciseCard.tsx    # Shared interactive quiz card
    │   ├── HomeView.tsx        # Dashboard + instant warm-up puzzle
    │   ├── InteractiveMathWidget.tsx # All 16 visual math widgets
    │   ├── LearnView.tsx       # Track & lesson browser
    │   ├── LessonPlayer.tsx    # 4-beat lesson runner
    │   ├── Navbar.tsx          # Navigation, streak, XP, sound & theme toggles
    │   ├── ProgressView.tsx    # Radar profile, lesson map, export/import JSON
    │   └── ReviewView.tsx      # Weak-spot spaced review runner
    ├── data/                   # Tracks, 16 micro-lessons, and warm-ups
    └── utils/                  # Procedural gym generator, storage & sound synth
```

## Backing Up Progress

Since progress auto-saves to `data/progress.json` during local development:

```bash
git add data/progress.json
git commit -m "Update progress"
git push
```
