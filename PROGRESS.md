# Aptitude — Progress & Project Log

Personal, isolated repository (`despair0x00/apti`) for learning math, quants, and mental agility from first principles.

## Live Progress Data
- Your actual learning state (XP, streaks, completed lessons, Brain Gym scores, cognitive radar axes, missed-question queue, preferences) is saved in [`data/progress.json`](./data/progress.json).
- While running `pnpm dev`, the app **automatically syncs** changes to `data/progress.json` (via the lightweight Vite dev middleware in `vite.config.ts`) and mirrors them in `localStorage`.
- On static builds, use **Export JSON / Import JSON** in the **Progress** tab.
- Because only you use this repo, you can commit and push `data/progress.json` anytime to back up your exact streak and mastery history to GitHub.

## Curriculum Status (16 / 16 Micro-Lessons Built)

### Track 1: Number Sense & Mental Speed
- [x] Breaking Numbers Apart (`number-split` interactive widget)
- [x] Area-Model Multiplication (`area-multiply` widget)
- [x] Estimation & Rounding Balance (`rounding-balance` widget)
- [x] Divisibility & Factor DNA (`factor-dna` widget)

### Track 2: Percentages, Ratios & Growth
- [x] What "Per Cent" Actually Means (`percent-grid` 10×10 widget)
- [x] Reversibility & The 100% Trap (`percent-trap` widget)
- [x] Ratios as Recipe Parts (`ratio-bars` widget)
- [x] Compound Growth & Rule of 72 (`compound-curve` SVG widget)

### Track 3: Probability & Expected Value
- [x] Sample Spaces & 2D Grids (`prob-matrix` 6×6 dice widget)
- [x] Bayes Intuition (`bayes-blocks` frequency widget)
- [x] Expected Value (`ev-simulator` 50-trial simulator)
- [x] Independence & Gambler's Fallacy (`streak-coins` flipper)

### Track 4: Logic, Sequences & IQ Patterns
- [x] First & Second Differences (`diff-pyramid` widget)
- [x] Deductive Elimination Grids (`logic-elimination` puzzle)
- [x] Modular Clock Thinking (`mod-clock` cycle widget)
- [x] Reverse Chaining (`reverse-chain` forward/back toggle)

## Brain Gym Modes (5 / 5 Built)
- [x] Flash Arithmetic (60s adaptive sprint)
- [x] Sequence IQ (linear, second-difference, geometric, shifted squares)
- [x] Compare Fast (`<`, `=`, `>` estimation)
- [x] Percent Snap (real-world mental percentages)
- [x] 2-Back Memory (working memory focus trainer)

## Features Built
- Warm editorial light mode + dark mode toggle
- Optional Web Audio feedback (`src/utils/sound.ts`)
- Keyboard shortcuts (`1–4`, `H` hint, `Enter` next, `←`/`→` in 2-Back & Compare Fast)
- Cognitive Shape SVG radar chart across Speed, Intuition, Patterns, and Memory
- Automatic Weak-Spot Spaced Review queue
- Local file persistence (`data/progress.json`) + Export/Import JSON backup

## Git & Dual-Account Setup
- Repo remote: `https://despair0x00@github.com/despair0x00/apti.git`
- Local commit identity: `despair0x00` (`despair0x00@users.noreply.github.com`)
- `credential.https://github.com.useHttpPath = true` (local) so this repo pushes with **`despair0x00`** while global Git stays on **`vanshkalawatia`**.

## Run Locally
```bash
pnpm install
pnpm dev
```

## Ideas for Next Tracks
- Time, Speed, Distance & Relative Motion
- Combinatorics (Permutations, Combinations & Stars-and-Bars)
- Mental Square Roots & Estimation Bounds
- Game Theory & Basic Strategy Matrices
