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

## 0. Current state: implemented end to end (handover of 2026-11-29)

> Read this section first. Sections 1–4 below are the original specification. The "Current State" bullets inside them describe the code **before** this implementation and are now out of date.

For a feature, phase and presentation write-up, see [`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md).

### Where the work lives
- Branch **`feature/natyam-e2e-ui`**, cut from `master` at `42e92d6`. `master` is unchanged.
- To merge: `git switch master && git merge --ff-only feature/natyam-e2e-ui` (or open a PR).
- Run it with `npm install`, then `npm run dev`, then open http://localhost:5173.
- `npm run build` and `npm run lint` both pass with zero errors and zero warnings.
- Quickest tour: on the landing or login page, click **Explore as a demo dancer**. This creates `demo@natyam.dance` / `natyam123`, an Intermediate dancer with about 6 weeks of seeded history and 2 saved combinations.

### Everything in the spec is implemented
| Spec item | Where | Notes |
|---|---|---|
| Sign up / log in / logout / session persistence | `src/pages/Auth.tsx`, `src/lib/store.ts` | Field-level validation, password strength meter, duplicate-email and wrong-password errors. Login redirects back to the page that required it. Passwords are salted SHA-256 (`crypto.subtle`) |
| Profile: view/edit, history, streaks, saved combos | `src/pages/Profile.tsx` | Edit modal covers name, email, level, bani, daily goal and password change. Also has lifetime stats, a 26-week heatmap, filterable history (practise again, delete) and combination cards |
| Adavu library, Beginner/Intermediate/Advanced | `src/pages/AdavuLibrary.tsx`, `src/data/adavus.ts` | 10 families, 25 variations, each with bols, steps, stance, hands and focus. Search, level filter, inline audio preview, detail drawer (`?open=<id>`) |
| Practice with audio, tempo 60–120, reps 4–20 | `src/pages/Practice.tsx` | Mode (level) selection, slider, ±1, presets (Vilambita 60 / Madhya 90 / Druta 120), tap tempo, kalam 1st/2nd/3rd, rep presets plus a custom stepper, count-in. Rounds are counted automatically. Pause, resume, reset, or end early and save. Space and ↑/↓ shortcuts. Completed and partial sessions are logged. URL is shareable (`?adavu=&bpm=&reps=&kalam=`) |
| Combination builder: name, tempo, per-step reps, whole-sequence reps, save, play | `src/pages/Combination.tsx`, `src/components/ComboPlayer.tsx` | Palette with search and level filter. Steps can be dragged in, reordered (drag or up/down), duplicated and removed. 3 templates. Save, edit, duplicate and delete (two-click confirm). Unique-name check. The working draft survives navigation (sessionStorage). Full-screen player with step timeline, step/rep/loop counters, up-next, live tempo and session logging. Deep links: `?id=`, `?play=1`, `?add=<adavuId>` |
| Song explorer with word-to-word and line-by-line translation | `src/pages/Songs.tsx`, `src/pages/SongDetail.tsx`, `src/data/songs.ts` | 10 public-domain songs, 4 languages, original script plus transliteration. Views: Both / Word by word / Line by line (hover glosses). Bhava note per line. Search over title, composer, raga, tala and lyrics/meanings, with match highlighting. Language and theme filters |
| Dashboard | `src/pages/Dashboard.tsx` | Greeting, daily goal ring, Continue practice (last adavu or combination), week chart, minutes this week, streak, sessions, adavu of the day, saved combos, song of the day |

### Architecture
- **State:** `src/lib/store.ts` keeps a single localStorage DB (`natyam.db.v1`: users, sessions, combos) plus a session key (`natyam.session.v1`). Hooks are built on `useSyncExternalStore` (`useCurrentUser`, `useSessions`, `useCombos`). Tabs stay in sync through the `storage` event. Moving to a real backend means swapping this file only.
- **Audio:** `src/lib/audio.ts` is a singleton `engine` with a Web Audio look-ahead scheduler that runs every 25 ms with a 0.12 s horizon. When the tab is hidden the horizon grows to 1.6 s and timer-driven dispatch keeps time.
  - Each syllable maps to a synthesised stroke via `soundForBol` (thom / dheem / nam / ki).
  - It adds ghungroo on samam, a tanpura drone (Sa = C#), count-in clicks and a completion chime.
  - Event sources are closures. `patternSource()` serves adavus, and the player builds its own source for loops × steps × reps.
- **Kalam:** tempo is the tala beat (60–120 BPM). 2nd and 3rd speed put 2 or 4 syllables on each beat (`KALAM_SUBDIVISION`).
- **Stats:** `src/lib/stats.ts` holds the week starting Monday, the streak (today or yesterday backwards), best streak, the heatmap, duration helpers and `demoSeed()`.
- **UI:** `src/components/Mandala.tsx` (the signature beat mandala), `Shell.tsx` (top bar, zari border, mobile tab bar, `RequireAuth`/`GuestOnly`), `ui.tsx` (Modal on `<dialog>`, Toast, Stepper, TempoControl, PetalShower, ConfirmButton), `SoundControls.tsx`, `Icons.tsx`, `Motifs.tsx`.
- **Design tokens:** `src/index.css`.
  - Palette: paper `#faf7f2`, kumkum `#800020`, zari `#c59b27`, peacock, turmeric and the dark "sanctum" stage.
  - Fonts: Rozha One (display), Mukta (body), and Noto Tamil / Kannada / Telugu plus Tiro Devanagari for the scripts.
  - Level colours: turmeric = Beginner, peacock = Intermediate, kumkum = Advanced.
- Oxlint's `only-export-components` rule is satisfied by keeping hooks and constants in `src/lib/*` (toast, tempo, sound, text).

### Verification done
These flows were all run in a real browser at desktop size (1440×900) and on a mobile viewport (375×812):
- landing mandala playback
- signup validation and success
- reload persistence
- logout and protected-route redirect
- wrong-password and successful login with redirect back
- demo login
- dashboard stats
- adavu search and drawer
- practice: complete, pause/resume, end early and log
- combination add, reorder, reps, save validation, save, duplicate, delete, deep-link play, player end-early logging
- song search (including meaning matches), detail views
- profile edit and password-change validation
- history and heatmap

### Known caveats and open items
- Data is browser-local only, which the spec allowed. Accounts do not sync across devices.
- Adavu bol patterns are reasonable teaching versions. Banis differ, and the UI tells students to follow their teacher.
- Song data to double-check against the version taught:
  - Bhogindra Shayinam tala: Khanda Chapu used; karnatik.com lists Jhampa.
  - Chinnanchiru Kiliye tala: Adi used; sometimes Rupakam.
  - Chandana Charchita raga: shown as Ragamalika (popularly Kamas).
  - A few lyric spelling variants.
  - Papanasam Sivan was deliberately left out because his songs are still under copyright.
- Possible next steps: a real backend/auth, recorded mridangam samples as an option, export of practice history, and a PWA/offline mode.

---

## 1. Executive Summary & End Goal

**Natyam** is an interactive web and digital practice application designed for Bharatanatyam practitioners, students, and remote learners. The core mission is to bridge traditional classical dance pedagogy with digital assistance tools.

The end goal is a fully functional, seamless dance application where dancers can:
1. **Create an account and log in** securely, with personalized data persistence.
2. **Explore & Practice Adavus (Adavu Library):** Practice fundamental Bharatanatyam movements with audio rhythm/metronome/bols, choose proficiency levels (Beginner, Intermediate, Advanced), set tempo (60–120 BPM), and configure repetition targets with real-time feedback.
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
  1. **Comprehensive Adavu Catalog:** Expand the library to cover canonical Bharatanatyam adavu families with variations (Tatta Adavu 1–8, Natta Adavu 1–8, Visharu/Mardita Adavu, Kuditta Metta, Sarikal, Mandi, etc.) classified by difficulty: *Beginner*, *Intermediate*, *Advanced*.
  2. **Audio Metronome / Solkattu Rhythmic Accompaniment:**
     - Dancers need rhythmic audio to practice!
     - Implement rhythmic audio guidance (e.g., rhythmic clicks/mridangam thol sounds or synthetic Web Audio API solkattu beat generator: *Tai-ya-tai-hi*, *Tat-tai-tam*, etc. or calibrated metronome ticks matched to the selected BPM).
     - Support tempo settings strictly in the range **60 to 120 BPM** (First speed ~60 BPM, Second speed ~80–90 BPM, Third speed ~120 BPM, with quick-select presets and fine-grained adjustment).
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
     - Set overall combination tempo (60–120 BPM) and speed multiplier.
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
   - Implement auto-counting with tempo BPM timing loop (60–120 BPM).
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
