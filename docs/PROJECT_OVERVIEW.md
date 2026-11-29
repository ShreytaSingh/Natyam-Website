# Natyam: The Digital World of Dance
### Project overview and presentation guide (Phase 1)

**Student:** Shreyta Singh (Reg. No. 2612191017), Software Engineering Lab (individual project)
**Tagline:** Preserving tradition. Practising with technology.
**Stack:** React 19, TypeScript 5.9 (strict), Vite 6, React Router 7, Oxlint

This document describes the project plan, what has been delivered in **Phase 1**, how the code is organised, and what comes in Phases 2 and 3. Use it to prepare slides, a live demo and viva answers. It is a companion to [`SE_LAB1_REPORT.md`](./SE_LAB1_REPORT.md), which holds the planning, estimation and risk analysis.

---

## 1. The problem and the idea

Bharatanatyam students learn adavus (basic step units) in class, then practise alone at home without a teacher to keep time or explain the songs. Natyam is a practice companion that will:

1. **organise the adavus by level**, with their solkattu (rhythm syllables such as *Tai Ya Tai Hi*), steps, stance and hand positions. *(Phase 1, delivered)*
2. **keep rhythm and count**, playing solkattu at a chosen tempo and logging each session. *(Phase 2)*
3. **let students compose** their own sequences of adavus, and **explain the songs** they dance to with word-by-word and line-by-line meanings. *(Phase 3)*

**Unique selling point:** audio-guided adavu practice, a combination builder and a song-meaning explorer, all in one place.

---

## 2. Development phases (incremental model)

The project follows the incremental model. Each phase delivers a working product that the next phase builds on, which matches the "prioritise core features" risk strategy in the SE Lab report.

| Phase | Scope | Status |
|---|---|---|
| **Phase 1: Foundation and adavu library** | Design system, app shell, data layer, authentication, adavu catalogue and library, landing page, basic dashboard | **Delivered** |
| **Phase 2: Audio practice engine and tracking** | Web Audio rhythm engine, practice studio (tempo 60 to 120 BPM, speed, repetitions), session logging, streaks and weekly statistics, full dashboard | Planned |
| **Phase 3: Composition, songs and progress** | Combination builder and player, song explorer with two-tier translation, profile with practice history and consistency heatmap, final quality pass | Planned |

---

## 3. What Phase 1 delivers

| Deliverable | Details | Main files |
|---|---|---|
| Design system | Kanjivaram-inspired palette: paper `#faf7f2`, kumkum maroon `#800020`, zari gold `#c59b27`, peacock, turmeric. Fonts: Rozha One (headings), Mukta (body) and Noto fonts for Tamil, Kannada, Telugu and Devanagari. Shared buttons, fields, chips, segmented controls, modals and toasts. Level colours: turmeric for Beginner, peacock for Intermediate, kumkum for Advanced | `src/index.css`, `src/components/ui.tsx`, `ui.css` |
| App shell | Top navigation with a zari (saree border) strip, account menu, mobile bottom tab bar, footer. Modules planned for later phases appear in the navigation marked "Soon" | `src/components/Shell.tsx`, `Shell.css` |
| Routing and guards | Public routes (`/`, `/login`, `/signup`) and protected routes (`/dashboard`, `/adavu`). Logged-out users are sent to login and returned to the page they asked for. Logged-in users skip the landing and auth pages | `src/App.tsx`, `Shell.tsx` (`RequireAuth`, `GuestOnly`) |
| Data layer | One localStorage database for users, plus sessions and combinations already modelled for Phases 2 and 3. Exposed to React through hooks built on `useSyncExternalStore`, and kept in sync across browser tabs | `src/lib/store.ts` |
| Authentication | Sign-up with validation (name, email format, password length and strength meter, matching confirmation), level choice, bani (style) and daily goal. Passwords are salted and hashed with SHA-256. Clear login errors for an unknown email or wrong password. The session survives reloads. Logout from the account menu. Demo account button | `src/pages/Auth.tsx`, `Auth.css` |
| Adavu catalogue | 10 families (Tatta, Natta, Mettu, Kuditta Mettu, Visharu, Kuditta Nattal, Sarikal, Mandi, Sutral, Teermanam) with 25 variations. Each has its solkattu, step cues, stance, hand positions, focus and suggested tempo range | `src/data/adavus.ts` |
| Adavu library | Level filter with counts, search by name or syllable, family sections with the bol pattern of each variation, detail drawer that can be linked directly (`/adavu?open=natta-2`) | `src/pages/AdavuLibrary.tsx`, `.css` |
| Landing page | Hero with an interactive lotus: each tap lights the next petal of Tatta Adavu 1 and shows the Adi tala hand action. Module overview and an Adi tala explainer | `src/pages/Landing.tsx`, `.css`, `src/components/Mandala.tsx` |
| Dashboard | Greeting, adavu of the day for the dancer's level, profile summary, browse by level, upcoming modules | `src/pages/Dashboard.tsx`, `.css` |

**Exit criteria (all met):** an account can be created and stays logged in across reloads, protected pages redirect to login, all 25 adavus are browsable and searchable, the layout works on desktop and mobile, and `npm run build` and `npm run lint` finish with zero errors and zero warnings.

---

## 4. Plan for Phases 2 and 3

### Phase 2: Audio practice engine and tracking
- **Rhythm engine** using the Web Audio API: synthesised mridangam strokes for each syllable, ghungroo bells on the first beat, optional tanpura drone, count-in. Notes are scheduled ahead on the audio clock so timing stays accurate.
- **Practice studio** (`/practice`): choose a mode (level) and an adavu, tempo strictly 60 to 120 BPM (slider, presets Vilambita 60, Madhya 90, Druta 120, tap tempo), speed (1st, 2nd, 3rd), repetitions (4, 8, 12, 16, 20), automatic counting, pause and resume.
- **Session logging and statistics:** each completed session is saved, with minutes this week, practice streak and sessions completed shown on the dashboard. The data model for this is already in place (`PracticeSession` in `store.ts`).

### Phase 3: Composition, songs and progress
- **Combination builder** (`/combination`): name a sequence, set tempo, repetitions per adavu and repetitions of the whole sequence, save it, and practise it in a player that steps through each adavu.
- **Song explorer** (`/songs`): compositions in Kannada, Tamil, Telugu and Sanskrit with raga, tala and composer, the original script, a word-by-word translation and a line-by-line meaning with notes for abhinaya.
- **Profile** (`/profile`): practice history, streaks, saved combinations and a consistency calendar.

---

## 5. Architecture

```
Browser
 ├─ React UI (src/pages, src/components)
 │    ├─ React Router: public routes and protected routes
 │    └─ Hooks: useCurrentUser (and useSessions, useCombos for later phases)
 ├─ Domain logic (src/lib)
 │    ├─ store.ts   persistence and authentication (localStorage, SHA-256)
 │    ├─ text.ts    name and greeting helpers
 │    └─ toast.ts   notification context
 └─ Curated data (src/data)
      └─ adavus.ts  10 families, 25 adavus
```

**Change from the original plan:** the SE Lab report planned a FastAPI backend with SQLite or PostgreSQL. For the prototype, persistence runs in the browser so the app works offline with no server. All reads and writes go through one module (`src/lib/store.ts`), so a REST backend can replace it later without changing the pages. This follows the report's offline-first fallback.

### Data model
| Entity | Fields |
|---|---|
| User | id, name, email, passHash, salt, level, style (bani), dailyGoal, createdAt |
| AdavuFamily (static) | id, name, Tamil name, level, meaning, description, stance, hands |
| Adavu (static) | id, familyId, name, variation, level, bols[], summary, steps[], focus |
| PracticeSession (modelled for Phase 2) | id, userId, kind, refId, title, level, bpm, kalam, reps, targetReps, durationSec, completed, at |
| Combination (modelled for Phase 3) | id, userId, name, bpm, kalam, loops, steps[{adavuId, reps}], createdAt, updatedAt |

### How authentication works
1. On sign-up, a random salt is generated and `SHA-256(salt + ":" + password)` is stored. The plain password is never saved.
2. On login, the same hash is computed with the stored salt and compared.
3. The logged-in user's id is stored under a session key, so a reload keeps the user signed in. Logout clears it.
4. Route guards read the current user from the store. `RequireAuth` redirects to `/login` and remembers the requested page. `GuestOnly` sends logged-in users to the dashboard.

### Complexity
| Operation | Complexity |
|---|---|
| Adavu filter and search | O(n), n = 25 adavus |
| Find adavu by id | O(n) |
| Login lookup by email | O(U), U = users (a backend would index email for O(log U)) |
| Storage space | O(U) users in Phase 1 |

---

## 6. How the SE Lab risks are handled so far

| Risk in the report | Phase 1 handling |
|---|---|
| Scope and time | Core foundation first (auth, data layer, adavu library). Audio, combinations and songs follow in later phases |
| Data integrity | Adavu data is curated in one typed file, with every pattern checked to be 8 or 16 counts |
| Mobile and web consistency | One responsive web app with a mobile tab bar, tested at 375 px wide |
| Backend dependency | Storage is isolated in `store.ts`, so the app works offline now and can move to an API later |
| Input validation | Every sign-up and login field is validated with a specific error message |

---

## 7. Testing (Phase 1)

**Static checks:** TypeScript strict mode (`tsc -b`) with zero errors, and Oxlint (React rules) with zero warnings.

**Functional tests performed in the browser (desktop and mobile):**

| # | Test | Expected result | Status |
|---|---|---|---|
| 1 | Submit an empty sign-up form | Errors for name, email and password | Pass |
| 2 | Mismatched confirm password | "The passwords do not match." | Pass |
| 3 | Valid sign-up | Account created, dashboard greets the new user | Pass |
| 4 | Reload after login | Still logged in | Pass |
| 5 | Open `/adavu` after logout | Redirected to login, then returned to `/adavu` after logging in | Pass |
| 6 | Wrong password | "That password is incorrect." | Pass |
| 7 | Filter the library by level | Only that level's families shown, with correct counts (9, 9, 7) | Pass |
| 8 | Search "dhit" | Only adavus containing Dhit are listed | Pass |
| 9 | Open an adavu's details | Drawer shows solkattu, steps, stance, hands, focus and tempo | Pass |
| 10 | Tap the landing lotus | Each tap lights the next petal and shows the tala action | Pass |
| 11 | Mobile layout (375 px) | Bottom tab bar, stacked layouts, no overflow | Pass |

**Configuration management:** Git with feature branches. Phase 1 lives on `feature/natyam-phase-1`.

---

## 8. Suggested presentation flow (about 8 minutes)

1. **Problem (1 min):** home practice has no rhythm guide, no structure by level and no help with song meanings.
2. **Solution and phases (2 min):** the idea in section 1 and the phase table in section 2.
3. **Live demo of Phase 1 (3 min):**
   - On the landing page, tap the lotus to count through Tatta Adavu 1.
   - Create an account, showing a validation error first and then a successful sign-up.
   - On the dashboard, show the adavu of the day and the profile summary.
   - In the adavu library, filter by Intermediate, search "Tai hat", and open a detail drawer.
   - Reload the page to show the session persists, then log out.
4. **Architecture (1 min):** section 5, including why the storage layer is isolated.
5. **Next phases (1 min):** section 4.

### Likely viva questions
- *Why no backend yet?* The prototype is offline-first, as the risk plan suggested. Storage is isolated in one module, so an API can replace it without touching the pages.
- *How are passwords stored?* Salted SHA-256 through the browser's `crypto.subtle`. Plain passwords are never stored. A production backend would use bcrypt or Argon2.
- *What is an adavu, and how is the library organised?* A unit of step, hand position and rhythm. Adavus are grouped into ten families and three levels.
- *What is Adi tala?* An eight-count cycle (4 + 2 + 2), counted with a clap, three finger counts, clap, wave, clap, wave.
- *What comes in Phase 2?* The audio engine and practice studio, described in section 4.

---

## 9. Project size (Phase 1)

| Area | Files | Lines (approx.) |
|---|---|---|
| Pages (`src/pages`) | 8 | 2,400 |
| Components (`src/components`) | 8 | 1,170 |
| Logic (`src/lib`) | 3 | 380 |
| Data (`src/data`) | 1 | 220 |
| App entry and global styles | 3 | 580 |
| **Total** | **23** | **about 4,750** |

## 10. Running the project

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and production build
npm run lint     # Oxlint
```
Demo account: click **Explore as a demo dancer** on the landing or login page.
