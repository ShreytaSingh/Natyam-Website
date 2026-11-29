# NATYAM: The Digital World of Dance
> *Preserving Tradition. Practicing with Technology.*

An interactive dance practice and learning platform designed for Bharatanatyam practitioners, students, and enthusiasts.

**Author:** Shreyta Singh (Reg. No.: 2612191017)  
**Project:** Software Engineering Lab (SE LAB)  
**Architecture:** React 19 + TypeScript + Vite + React Router v7

---

## 📖 Key Documentation

- **Project Overview & Presentation Guide:** [`docs/PROJECT_OVERVIEW.md`](./docs/PROJECT_OVERVIEW.md). Features, the three development phases, architecture, testing and a demo script.
- **Claude Handover & E2E Specification:** [`CLAUDE_HANDOVER.md`](./CLAUDE_HANDOVER.md) — Comprehensive guide for end-to-end implementation across all modules.
- **SE Lab 1 Documentation Report:** [`docs/SE_LAB1_REPORT.md`](./docs/SE_LAB1_REPORT.md) — Full transcript and breakdown of Software Engineering Lab 1 (Planning, Cost/Time Estimation, SQA, Complexity, Bottlenecks).
- **Original PDF Submission:** [`docs/ShreytaSingh_2612191017_SELab1.pdf`](./docs/ShreytaSingh_2612191017_SELab1.pdf).

---

## 🌟 Core Modules & End Goal

1. **User Authentication & Profile:** Secure account creation, login, and profile tracking for practice streaks and history.
2. **Adavu Library & Audio Practice:** Comprehensive adavu catalog categorized by difficulty (Beginner, Intermediate, Advanced), interactive practice mode with audio rhythm guidance, tempo adjustment (60–120 BPM), and repetition counters.
3. **Combination Builder:** Custom choreography sequencer where dancers arrange adavu sequences, assign unique names, configure individual adavu repetitions, whole combination repetitions, and practice the entire routine.
4. **Song Explorer:** Classical compositions across Kannada, Tamil, Telugu, and Sanskrit with detailed metadata (Raga, Tala, Composer), original lyrics, **word-for-word English translation**, and **line-by-line contextual meaning**.
5. **Dashboard:** Central navigation hub with quick-start practice shortcuts and weekly consistency tracking.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

### 4. Lint
```bash
npm run lint
```

---

## ✅ Implementation status

All modules are implemented end to end. There are no placeholders.

| Route | What it does |
|---|---|
| `/` | Landing page with a live, playable beat mandala (Tatta Adavu 1 at 84 BPM) |
| `/signup`, `/login` | Validated sign-up (name, email, password strength, level, bani, daily goal) and log-in with field-level errors. The session persists across reloads. **Explore as a demo dancer** creates a seeded account (`demo@natyam.dance` / `natyam123`) with six weeks of history |
| `/dashboard` | Greeting, today's goal ring, Continue practice (resumes the last adavu or combination), weekly minutes chart, streak, sessions, adavu of the day, saved combinations, song of the day |
| `/adavu` | 25 adavus across 10 families and 3 levels. Search by name or bol, filter by level, inline audio preview with highlighted bols, detail drawer |
| `/practice` | Practice studio: mode (level), adavu, tempo 60–120 BPM (slider, ±1, Vilambita/Madhya/Druta presets, tap tempo), speed (1st/2nd/3rd kalam), repetitions (4/8/12/16/20 or custom), count-in, ghungroo, tanpura drone. Counts rounds automatically, logs completed or ended-early sessions. Keyboard: Space, ↑/↓ |
| `/combination` | Builder: name, tempo, speed, whole-sequence repeats, per-step repeats, drag-and-drop or button reordering, duplicate/remove steps, templates. Save, edit, duplicate and delete combinations. Full-screen player with step timeline, step/repetition/loop counters, live tempo and session logging |
| `/songs`, `/songs/:id` | 10 public-domain compositions (Kannada, Tamil, Telugu, Sanskrit) with metadata, original script, word-by-word gloss, line-by-line meaning and a bhava note for each line. Search covers title, composer, raga, tala and lyrics, with language and theme filters |
| `/profile` | Identity and edit modal (including password change), lifetime stats, 26-week consistency heatmap, filterable practice history with practise-again and delete, saved combinations |

### Architecture

- `src/lib/store.ts`: localStorage-backed store (users with salted SHA-256 password hashes, sessions, combinations) exposed through `useSyncExternalStore` hooks
- `src/lib/audio.ts`: Web Audio look-ahead scheduler. Mridangam-like strokes are synthesised per solkattu syllable, with ghungroo on samam, tanpura drone, count-in and chimes. It needs no audio files and keeps time in background tabs
- `src/lib/stats.ts`: streaks, weekly minutes, heatmap and demo seed data
- `src/data/adavus.ts`, `src/data/songs.ts`: the adavu catalogue and song repertoire
- `src/components/Mandala.tsx`: the beat mandala, one lotus petal per syllable
- `src/pages/*`: one file per route

All data stays in the browser. Nothing is sent to a server.
