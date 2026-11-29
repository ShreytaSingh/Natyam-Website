# NATYAM - Project Handover & End-to-End Specification

> **Project Name:** NATYAM: The Digital World of Dance  
> **Tagline:** *Preserving Tradition. Practicing with Technology.*  
> **Author / Student:** Shreyta Singh (Registration No.: 2612191017)  
> **Course / Subject:** Software Engineering Lab (SE LAB)  
> **Repository:** `Natyam-Website` (React 19 + TypeScript + Vite + React Router v7)  
> **Accompanying Documents:**  
> - PDF Report: [`docs/ShreytaSingh_2612191017_SELab1.pdf`](file:///home/fin1te/Desktop/Natyam-Website/docs/ShreytaSingh_2612191017_SELab1.pdf)  
> - Extracted SE Lab Report: [`docs/SE_LAB1_REPORT.md`](file:///home/fin1te/Desktop/Natyam-Website/docs/SE_LAB1_REPORT.md)

---

## 0. Current state: Phase 1 delivered

> Read this first. Sections 1 to 4 below are the full specification. This branch (`feature/natyam-phase-1`) implements **Phase 1** of the three-phase plan in [`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md).

**Done in Phase 1**
- Design system and app shell (`src/index.css`, `src/components/*`): palette, typography, zari border, navigation (upcoming modules are shown as "Soon"), mobile tab bar, modals, toasts.
- Data layer (`src/lib/store.ts`): localStorage database for users, sessions and combinations, React hooks via `useSyncExternalStore`. Sessions and combinations are already modelled for Phase 2 and 3.
- Authentication (`src/pages/Auth.tsx`): sign-up with validation and password strength, salted SHA-256 hashes, login errors, persistent session, logout, protected routes with redirect back, demo account.
- Adavu catalogue (`src/data/adavus.ts`) and library page (`src/pages/AdavuLibrary.tsx`): 10 families, 25 adavus, level filter, search, detail drawer.
- Landing page and Phase 1 dashboard (`src/pages/Landing.tsx`, `src/pages/Dashboard.tsx`).
- `npm run build` and `npm run lint` pass with zero errors and warnings.

**Next (Phase 2):** Web Audio rhythm engine, practice studio (`/practice`), session logging, statistics and a full dashboard.
**Then (Phase 3):** combination builder and player (`/combination`), song explorer (`/songs`), profile with history and heatmap (`/profile`).

---

## 1. Executive Summary & End Goal

**Natyam** is an interactive web and digital practice application designed for Bharatanatyam practitioners, students, and remote learners. The core mission is to bridge traditional classical dance pedagogy with digital assistance tools.

The end goal is a fully functional, seamless dance application where dancers can:
1. **Create an account and log in** securely, with personalized data persistence.
2. **Explore & Practice Adavus (Adavu Library):** Practice fundamental Bharatanatyam movements with audio rhythm/metronome/bols, choose proficiency levels (Beginner, Intermediate, Advanced), set tempo (60-120 BPM), and configure repetition targets with real-time feedback.
3. **Build & Practice Combinations (Combination Builder):** String together customized sequences of adavus into choreography routines, give them custom names, configure individual adavu repetition counts, configure entire combination repetition counts, adjust speed/tempo, and practice the entire sequence.
4. **Explore & Understand Compositions (Song Explorer / Song Library):** Search and study classical songs with metadata (Raga, Tala, Composer, Language: Tamil, Kannada, Telugu, Sanskrit), viewing original script, English transliteration, **word-for-word translation**, and **line-by-line contextual translation**.
5. **Navigate from an Elegant Dashboard:** Quick access to resume recent practice, launch any module, and view stats.
6. **Track Progress on the Profile Page:** Maintain practice session logs, weekly minutes, streaks, and saved combinations.

---

## 2. Detailed Module Specifications

### Module 1: Adavu Library & Interactive Audio Practice
- **Directory / Files:** `src/AdavuLibrary.tsx`, `src/Practice.tsx`, `src/AdavuLibrary.css`, `src/Practice.css`
- **Current State:**
  - `AdavuLibrary.tsx` has a static list of 6 adavus (Tatta, Natta, Vishnu, Tatta Metta, Teermanam, Kuditta Metta) with search and modal preview.
  - `Practice.tsx` has UI controls for tempo and repetitions, plus manual button clicking for reps, but lacks audio guidance and deep adavu customization.
- **Required E2E Capabilities:**
  1. **Comprehensive Adavu Catalog:** Expand the library to cover canonical Bharatanatyam adavu families with variations (Tatta Adavu 1-8, Natta Adavu 1-8, Visharu/Mardita Adavu, Kuditta Metta, Sarikal, Mandi, etc.) classified by difficulty: *Beginner*, *Intermediate*, *Advanced*.
  2. **Audio Metronome / Solkattu Rhythmic Accompaniment:**
     - Dancers need rhythmic audio to practice!
     - Implement rhythmic audio guidance (e.g., rhythmic clicks/mridangam thol sounds or synthetic Web Audio API solkattu beat generator: *Tai-ya-tai-hi*, *Tat-tai-tam*, etc. or calibrated metronome ticks matched to the selected BPM).
     - Support tempo settings strictly in the range **60 to 120 BPM** (First speed ~60 BPM, Second speed ~80-90 BPM, Third speed ~120 BPM, with quick-select presets and fine-grained adjustment).
  3. **Repetition Counter & Audio Loop:**
     - User sets target repetitions (e.g., 4, 8, 12, 16, 20).
     - System counts beats and completed reps automatically or supports assisted tap mode, signaling completion visually and with audio cue.
     - Logs completed practice session to user history upon completion.

---

### Module 2: Combination Builder (Korvei / Sequence Studio)
- **Directory / Files:** `src/Combination.tsx`, `src/Combination.css`
- **Current State:**
  - Has step reordering (up/down) and add/remove from available adavus. Save button is a placeholder alert.
- **Required E2E Capabilities:**
  1. **Sequence Creation & Custom Naming:**
     - Allow the dancer to give their custom combination a meaningful name (e.g., *"My Morning Jathi Sequence"*, *"Alarippu Korvei 1"*).
  2. **Multi-tier Repetition & Tempo Settings:**
     - Set overall combination tempo (60-120 BPM) and speed multiplier.
     - Set individual repetitions for each adavu step within the sequence (e.g., Step 1 repeated 4 times, Step 2 repeated 2 times).
     - Set total sequence repetitions (how many full loops of the combination to practice, e.g., 1x, 2x, 3x).
  3. **Save & Retrieve Combinations:**
     - Persist combinations per user (in localStorage and/or backend DB).
     - Dancers can view their saved combinations in Combination Builder and on their Profile.
  4. **Practice Mode for Combinations:**
     - An interactive player mode that runs through the combination step-by-step with tempo audio, visually highlighting the current active adavu step, current adavu repetition, and current sequence loop.

---

### Module 3: Song Explorer (Translations & Deconstruction)
- **Directory / Files:** `src/Songs.tsx`, `src/Songs.css`
- **Current State:**
  - Has search and language filter across 6 songs. The detail modal currently displays a placeholder: *"Lyrics and line-by-line English meanings will be added in the next development phase."*
- **Required E2E Capabilities:**
  1. **Curated Classical Repertoire:**
     - Expand compositions across key languages: Kannada (*Purandara Dasa, Vyasatirtha*), Tamil (*Oothukkadu Venkata Kavi, Bharatiyar, Papanasam Sivan*), Telugu (*Annamacharya, Tyagaraja*), and Sanskrit (*Swathi Thirunal, Jayadeva*).
  2. **Complete Composition Metadata:**
     - Title, Composer, Raga, Tala, Language, Deity/Theme, Structure (Pallavi, Anupallavi, Charanam).
  3. **Two-Tier English Translation:**
     - **Word-to-Word Translation:** Breakdown of individual lyrical words with phonetic transliteration and direct literal English meaning.
     - **Line-by-Line Translation & Context:** Poetic and contextual narrative explanation of each stanza (Sahitya meaning) so the dancer understands the abhinaya (facial expressions and bhava).
  4. **Search & Filter:**
     - Search by title, composer, raga, tala, or lyrical phrases.
     - Filter by language and genre/category.

---

### Module 4: User Authentication & Accounts
- **Directory / Files:** `src/Login.tsx`, `src/App.tsx`, `src/Login.css`
- **Current State:**
  - Login form does basic field check and navigates to `/dashboard`.
  - Signup route (`/signup`) shows a placeholder: *"Registration will be available in our next development phase."*
- **Required E2E Capabilities:**
  1. **Full Signup Page:** Name, email, password, proficiency level (Beginner/Intermediate/Advanced), preferred dance style.
  2. **Authentication Flow:**
     - Account registration with validation.
     - Login with credentials and error states (invalid credentials, missing fields).
     - Session persistence (current logged-in user state maintained across reloads).
     - Logout functionality from header/profile.

---

### Module 5: Web Dashboard
- **Directory / Files:** `src/Dashboard.tsx`, `src/Dashboard.css`
- **Required E2E Capabilities:**
  - Personalized welcome banner showing user's real registered name.
  - Quick-action cards navigating to Adavu Library, Combination Builder, and Song Explorer.
  - "Continue Practice" widget resuming the user's latest practiced adavu or saved combination.
  - Live weekly consistency overview (minutes practiced, active days streak, total sessions completed).

---

### Module 6: User Profile & Progress Tracking
- **Directory / Files:** `src/Profile.tsx`, `src/Profile.css`
- **Required E2E Capabilities:**
  - User details display (name, email, member since date, proficiency level) with an editable profile modal.
  - Practice history log table/list (date, adavu/combination name, tempo BPM, reps completed, duration).
  - Saved combinations showcase with one-click "Practice this combination" launch.
  - Calculated statistics (total practice time, daily streak, completed sessions).

---

## 3. Current Repository Architecture & Setup

### Tech Stack
- **Framework:** React 19 (`react`, `react-dom`)
- **Language:** TypeScript 5.9 (`strict` mode enabled)
- **Bundler / Dev Server:** Vite 6
- **Routing:** React Router v7 (`react-router-dom`)
- **Linter:** Oxlint

### Project Directory Structure
```
Natyam-Website/
├── docs/
│   ├── ShreytaSingh_2612191017_SELab1.pdf   # Original SE Lab 1 submission PDF
│   └── SE_LAB1_REPORT.md                   # Full markdown version of the lab report
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   │   └── hero.png
│   ├── App.css
│   ├── App.tsx                             # Main router & routes definition
│   ├── index.css                           # Global design system & theme variables
│   ├── main.tsx                            # React root mount
│   ├── Login.tsx & Login.css               # Login view
│   ├── Dashboard.tsx & Dashboard.css       # Home/Dashboard view
│   ├── AdavuLibrary.tsx & AdavuLibrary.css # Adavu catalog & modal
│   ├── Practice.tsx & Practice.css         # Interactive practice calculator & loop
│   ├── Combination.tsx & Combination.css   # Combination/sequence builder
│   ├── Songs.tsx & Songs.css               # Song Explorer & translations
│   └── Profile.tsx & Profile.css           # User profile & practice tracking
├── CLAUDE_HANDOVER.md                      # This handover document
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Aesthetic & UI Design System
- Rooted in classical Indian aesthetics: Warm cream background (`#faf7f2`), deep maroon / crimson accent (`#800020` / `#6b1d2f`), rich gold/amber (`#c59b27` / `#b8860b`), subtle traditional icons and motifs (`ந`, `✦`, `✧`).
- Clean cards, accessible forms, responsive layout, modal dialogs for details.

---

## 4. Claude E2E Implementation Roadmap

When you run Claude on the target machine with this repo:
1. **Unpack & Run:**
   ```bash
   npm install
   npm run dev
   ```
2. **Phase 1: State & Storage Layer:**
   - Implement a clean local store / context (or hooks) for:
     - `auth`: Active user session, user credentials, registration.
     - `practice`: Practice history records, streaks, session duration.
     - `combinations`: User-created combinations, custom names, adavu steps, tempos.
3. **Phase 2: Authentication & Profile Completion:**
   - Implement functional `Signup.tsx` with validation.
   - Connect `Login.tsx` and header avatar/name across `Dashboard`, `Profile`, and navbars.
   - Implement profile editing and actual history rendering.
4. **Phase 3: Adavu Audio Practice Engine:**
   - Create audio generation using Web Audio API (or audio synthesis for clean rhythmic bols / metronome clicks that require no external assets, or bundling high-quality audio chimes).
   - Link Adavu selection from `AdavuLibrary.tsx` directly into `Practice.tsx` via route state or params (`/practice?adavu=...`).
   - Implement auto-counting with tempo BPM timing loop (60-120 BPM).
   - Record completed practice sessions into history.
5. **Phase 4: Combination Builder Enhancement:**
   - Add combination naming input.
   - Add per-adavu repetition counters and total combination repetition counter.
   - Implement save/load functionality.
   - Implement an integrated "Play / Practice Combination" runner.
6. **Phase 5: Song Explorer Enrichment:**
   - Populate comprehensive song data with full word-to-word breakdown and line-by-line translation for all included compositions.
   - Make the translation view interactive and crystal clear in the song details modal.
7. **Verification & Testing:**
   - Run `npm run build` to ensure type-safety.
   - Test all user workflows end-to-end.
