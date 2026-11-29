# NATYAM: The Digital World of Dance
> *Preserving Tradition. Practicing with Technology.*

An interactive dance practice and learning platform designed for Bharatanatyam practitioners, students, and enthusiasts.

**Author:** Shreyta Singh (Reg. No.: 2612191017)  
**Project:** Software Engineering Lab (SE LAB)  
**Architecture:** React 19 + TypeScript + Vite + React Router v7

---

## Key Documentation

- **Project Overview & Presentation Guide:** [`docs/PROJECT_OVERVIEW.md`](./docs/PROJECT_OVERVIEW.md). Phase plan, what Phase 1 includes, architecture and demo notes.
- **Claude Handover & E2E Specification:** [`CLAUDE_HANDOVER.md`](./CLAUDE_HANDOVER.md): comprehensive guide for end-to-end implementation across all modules.
- **SE Lab 1 Documentation Report:** [`docs/SE_LAB1_REPORT.md`](./docs/SE_LAB1_REPORT.md): full transcript and breakdown of Software Engineering Lab 1 (Planning, Cost/Time Estimation, SQA, Complexity, Bottlenecks).
- **Original PDF Submission:** [`docs/ShreytaSingh_2612191017_SELab1.pdf`](./docs/ShreytaSingh_2612191017_SELab1.pdf).

---

## Core Modules & End Goal

1. **User Authentication & Profile:** Secure account creation, login, and profile tracking for practice streaks and history.
2. **Adavu Library & Audio Practice:** Comprehensive adavu catalog categorized by difficulty (Beginner, Intermediate, Advanced), interactive practice mode with audio rhythm guidance, tempo adjustment (60-120 BPM), and repetition counters.
3. **Combination Builder:** Custom choreography sequencer where dancers arrange adavu sequences, assign unique names, configure individual adavu repetitions, whole combination repetitions, and practice the entire routine.
4. **Song Explorer:** Classical compositions across Kannada, Tamil, Telugu, and Sanskrit with detailed metadata (Raga, Tala, Composer), original lyrics, **word-for-word English translation**, and **line-by-line contextual meaning**.
5. **Dashboard:** Central navigation hub with quick-start practice shortcuts and weekly consistency tracking.

---

## Getting Started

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

## Current status: Phase 1 (foundation and adavu library)

The project is delivered in three incremental phases. This branch contains **Phase 1**.

| Route | What it does |
|---|---|
| `/` | Landing page with an interactive lotus that counts through the Tatta Adavu cycle and an Adi tala explainer |
| `/signup`, `/login` | Validated sign-up (name, email, password strength, level, bani, daily goal) and log-in with field-level errors. The session persists across reloads. **Explore as a demo dancer** creates a demo account |
| `/dashboard` | Greeting, adavu of the day for your level, profile summary, browse by level, upcoming modules |
| `/adavu` | 25 adavus across 10 families and 3 levels, searchable by name or bol, with a detail drawer showing solkattu, steps, stance, hands, focus and suggested tempo |

Planned for the next phases: the practice studio with live solkattu audio (60 to 120 BPM, repetition counting, session log), the combination builder, the song explorer, and progress tracking on the profile.

See [`docs/PROJECT_OVERVIEW.md`](./docs/PROJECT_OVERVIEW.md) for the phase plan, architecture and presentation notes.
