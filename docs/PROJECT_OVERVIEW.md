# Natyam: The Digital World of Dance
### Project overview and presentation guide

**Student:** Shreyta Singh (Reg. No. 2612191017), Software Engineering Lab (individual project)
**Tagline:** Preserving tradition. Practising with technology.
**Stack:** React 19, TypeScript 5.9 (strict), Vite 6, React Router 7, Web Audio API, Oxlint

This document explains what Natyam does, how the code is organised, and how the work was structured into three incremental delivery phases. Use it to prepare slides, a live demo and viva answers. It is a companion to [`SE_LAB1_REPORT.md`](./SE_LAB1_REPORT.md), which holds the planning, estimation and risk analysis.

---

## 1. The problem and the idea

Bharatanatyam students learn adavus (basic step units) in class, then practise alone at home without a teacher keeping time or explaining the songs. Natyam is a practice companion that:

1. **keeps rhythm.** It plays solkattu (spoken rhythm syllables such as *Tai Ya Tai Hi*) with synthesised mridangam strokes at a tempo the student picks.
2. **counts for you.** It tracks rounds, repetitions and sequences, and logs every session.
3. **lets students compose.** Adavus can be chained into custom combinations and practised end to end.
4. **explains the music.** Songs are shown in their original script with word-by-word and line-by-line English meanings and notes on the emotion (bhava) to express.

**Unique selling point:** audio-guided adavu practice, a combination builder and a song-meaning explorer, all in one place.

---

## 2. Feature summary

| Module | Route | What the user can do |
|---|---|---|
| Landing | `/` | Tap a live "beat mandala" to hear Tatta Adavu 1. Sign up, log in, or explore as a demo dancer |
| Authentication | `/signup`, `/login` | Create an account (name, email, password with strength meter, level, bani/style, daily goal). Log in with clear error messages. Stay logged in after reload. Log out |
| Dashboard | `/dashboard` | Personal greeting, daily goal ring, Continue practice card, weekly minutes chart, streak, session count, adavu of the day, saved combinations, song of the day |
| Adavu library | `/adavu` | 25 adavus in 10 families across Beginner, Intermediate and Advanced. Search by name or syllable, filter by level, preview the rhythm, open details (steps, stance, hands, focus, suggested tempo) |
| Practice studio | `/practice` | Pick a mode (level) and an adavu. Set tempo 60–120 BPM (slider, ±1, presets, tap tempo), speed (1st/2nd/3rd kalam) and repetitions (4/8/12/16/20 or custom). Use count-in, ghungroo bells and tanpura drone. Automatic round counting, pause/resume, end early. Completion summary. Session logged |
| Combination builder | `/combination` | Name a sequence, set tempo, speed, per-step repetitions and whole-sequence repetitions. Add adavus by click or drag. Reorder, duplicate and remove steps. Start from templates. Save, edit, duplicate or delete. Practise in a full-screen player |
| Song explorer | `/songs`, `/songs/:id` | 10 compositions in Kannada, Tamil, Telugu and Sanskrit. Search title, composer, raga, tala or lyrics. Filter by language and theme. View the original script, transliteration, word-by-word gloss, line meaning and bhava note |
| Profile | `/profile` | Edit profile and password. Lifetime stats (total time, current and best streak, sessions, most practised). 26-week consistency heatmap. Filterable practice history with "practise again" and delete. Saved combinations |

---

## 3. Development phases (incremental model)

The features were organised into three incremental deliveries. Each phase produced a working, usable product and was the base for the next. This follows the incremental model and the "prioritise core features" risk strategy in the SE Lab report.

### Phase 1: Foundation and adavu library
**Goal:** a dancer can create an account, log in and browse the adavu catalogue in the final visual style.

| Deliverable | Details | Main files |
|---|---|---|
| Design system | Kanjivaram-inspired palette (paper `#faf7f2`, kumkum maroon `#800020`, zari gold `#c59b27`, peacock, turmeric). Fonts: Rozha One, Mukta and Noto scripts. Buttons, fields, chips, segmented controls, modals and toasts | `src/index.css`, `src/components/ui.tsx`, `ui.css` |
| App shell | Top navigation with zari (saree border) strip, mobile bottom tab bar, footer, route guards | `src/components/Shell.tsx`, `Shell.css`, `src/App.tsx` |
| Data layer | localStorage database for users, sessions and combinations, behind React hooks (`useSyncExternalStore`). Syncs across tabs | `src/lib/store.ts` |
| Authentication | Sign-up validation, password strength meter, salted SHA-256 password hashing, login errors, persistent session, logout, protected routes, redirect back after login | `src/pages/Auth.tsx`, `Auth.css` |
| Adavu catalogue | 10 families (Tatta, Natta, Mettu, Kuditta Mettu, Visharu, Kuditta Nattal, Sarikal, Mandi, Sutral, Teermanam) with 25 variations. Each has bols, steps, stance, hand positions and focus | `src/data/adavus.ts` |
| Adavu library page | Level filter with counts, search by name or bol, family sections, detail drawer | `src/pages/AdavuLibrary.tsx`, `.css` |
| Landing page | Hero with the project tagline, module overview, Adi tala explainer | `src/pages/Landing.tsx`, `.css` |

**Exit criteria:** an account can be created and kept across reloads, protected pages redirect to login, and all 25 adavus are browsable and searchable.

### Phase 2: Audio practice engine, session tracking and dashboard
**Goal:** a dancer can practise any adavu with live rhythm, and every session is recorded and summarised.

| Deliverable | Details | Main files |
|---|---|---|
| Rhythm engine | Web Audio look-ahead scheduler: a 25 ms timer schedules notes 0.12 s ahead for sample-accurate timing. Every sound is synthesised, so no audio files are needed: mridangam strokes per syllable (*thom*, *dheem*, *nam*, *ki*), ghungroo bells on samam (the first beat), tanpura drone, count-in clicks and a completion chime. Keeps time in background tabs | `src/lib/audio.ts`, `src/lib/sound.ts` |
| Beat mandala | Signature SVG visual: one lotus petal per syllable lights up gold in time, with a progress ring and the current syllable and tala action in the centre | `src/components/Mandala.tsx`, `.css` |
| Practice studio | Mode selection, tempo 60–120 BPM (clamped everywhere), presets (Vilambita 60, Madhya 90, Druta 120), tap tempo, kalam 1/2/3, repetition presets 4–20 plus a custom stepper, sound settings, keyboard shortcuts, solkattu and step guide synchronised with the beat | `src/pages/Practice.tsx`, `.css`, `src/lib/tempo.ts` |
| Session logging | Completed and ended-early sessions saved with adavu, level, tempo, speed, rounds, target and active duration (pauses excluded). Completion summary with petal animation | `src/lib/store.ts` (`logSession`) |
| Statistics | Minutes this week (Monday start), current and best streak, total sessions and minutes, favourite item, daily minutes | `src/lib/stats.ts` |
| Dashboard | Greeting, daily goal ring, Continue practice (resumes the exact adavu, tempo and reps), weekly bar chart with goal line and tooltips, module gateway, adavu of the day | `src/pages/Dashboard.tsx`, `.css` |
| Demo data | One-click demo dancer with about 6 weeks of history for demonstrations | `src/lib/stats.ts` (`demoSeed`), `store.ts` (`loginDemo`) |

**Exit criteria:** tempo is always between 60 and 120, rounds count correctly at every speed, completing or ending a session logs it, and the dashboard figures update straight away.

### Phase 3: Combination builder, song explorer, profile and quality pass
**Goal:** a dancer can compose and practise sequences, study song meanings, and review long-term progress. The product is polished and verified.

| Deliverable | Details | Main files |
|---|---|---|
| Combination builder | Name (unique per user), tempo, speed, whole-sequence repetitions (1–10), per-step repetitions (1–16), drag-and-drop or button reordering, duplicate/remove step, 3 templates, live totals (counts and estimated duration), save/edit/duplicate/delete with two-click confirm, draft kept while navigating, unsaved-changes warning | `src/pages/Combination.tsx`, `.css` |
| Combination player | Full-screen stage with step timeline, separate step / repetition / loop counters, up-next, live tempo, pause/restart/end, session logging | `src/components/ComboPlayer.tsx`, `.css` |
| Song repertoire | 10 public-domain compositions: Purandara Dasa, Vyasatirtha, Oothukkadu Venkata Kavi, Subramania Bharati, Annamacharya (×3), Tyagaraja, Jayadeva, Swathi Thirunal. Each has metadata and a full word-by-word gloss | `src/data/songs.ts` |
| Song explorer | Search with diacritic-insensitive matching across title, composer, raga, tala, lyrics and meanings, with highlighting. Language and theme filters | `src/pages/Songs.tsx`, `src/lib/text.ts` |
| Song detail | Metadata panel, story summary, abhinaya notes, and three views (Both, Word by word, Line by line with hover glosses). Toggle original script and transliteration. Previous/next song | `src/pages/SongDetail.tsx`, `Songs.css` |
| Profile | Edit profile, change password, stats tiles, 26-week heatmap, filterable history table with practise-again and delete | `src/pages/Profile.tsx`, `.css` |
| Quality pass | Responsive layouts down to 375 px, keyboard focus styles, reduced-motion support, zero TypeScript errors, zero lint warnings, end-to-end browser testing | all |

**Exit criteria:** every route works end to end on desktop and mobile, `npm run build` and `npm run lint` are clean, and every functional test in section 6 passes.

---

## 4. Architecture

```
Browser
 ├─ React UI (src/pages, src/components)
 │    ├─ React Router: public routes (/, /login, /signup) and protected routes
 │    └─ Hooks: useCurrentUser, useSessions, useCombos  (useSyncExternalStore)
 ├─ Domain logic (src/lib)
 │    ├─ store.ts   persistence + auth (localStorage, SHA-256)
 │    ├─ audio.ts   rhythm engine (Web Audio API)
 │    ├─ stats.ts   streaks, weekly minutes, heatmap
 │    └─ tempo.ts, text.ts, sound.ts, toast.ts  helpers
 └─ Curated data (src/data)
      ├─ adavus.ts  10 families, 25 adavus
      └─ songs.ts   10 songs with translations
```

**Change from the original plan:** the SE Lab report planned a FastAPI backend with SQLite/PostgreSQL. To deliver a complete, offline-capable prototype within scope, persistence was implemented in the browser instead. All reads and writes go through one module (`src/lib/store.ts`), so moving to a REST backend later means replacing that file only. The pages do not change. This follows the report's "offline-first fallback" risk mitigation.

### Data model
| Entity | Fields |
|---|---|
| User | id, name, email, passHash, salt, level, style (bani), dailyGoal, createdAt |
| PracticeSession | id, userId, kind (adavu or combination), refId, title, level, bpm, kalam, reps, targetReps, durationSec, completed, at |
| Combination | id, userId, name, bpm, kalam, loops, steps[{uid, adavuId, reps}], createdAt, updatedAt |
| Adavu (static) | id, familyId, name, variation, level, bols[], summary, steps[], focus |
| Song (static) | id, title, composer, era, language, raga, tala, category, deity, form, rasa, summary, danceNotes, sections[{name, lines[{original, transliteration, words[{word, meaning}], meaning, bhava}]}] |

### How the rhythm engine works (a good viva topic)
1. A **source function** returns the next event (syllable, accent, metadata) or `null` when finished. An adavu source repeats its bols N times. The combination source walks loops, then steps, then repetitions, then syllables.
2. Every 25 ms a timer **schedules** all events that fall in the next 0.12 s on the audio clock. The gap between events is `60 / (BPM × subdivision)`, where the subdivision is 1, 2 or 4 for 1st, 2nd or 3rd speed.
3. Each syllable is mapped to a **synthesised stroke**: oscillators with pitch glides plus filtered noise. Samam adds a ghungroo cluster of 7 high sine tones.
4. A `requestAnimationFrame` loop **dispatches** each event to the UI when the audio clock reaches it, so the mandala and the sound stay in sync.
5. When the tab is hidden, browsers slow timers down. The engine then schedules 1.6 s ahead and dispatches from its timer, so the rhythm doesn't stutter.

### Complexity (actual implementation)
| Operation | Complexity |
|---|---|
| Rep and beat counting per event | O(1) |
| Tempo update (applies to the next event) | O(1) |
| Adavu search/filter | O(n), n = 25 |
| Song search | O(n × L), n songs with L lines each, using normalised substring matching |
| Streak calculation | O(s), s = sessions (one day map, then walk back) |
| Heatmap | O(s + 182) |
| Storage space | O(U + P + C) users, practice sessions, combinations. Songs and adavus are static |

---

## 5. How the SE Lab risks were addressed

| Risk in the report | How it was handled |
|---|---|
| Inconsistent external song data | Curated, hand-checked dataset of public-domain compositions stored with the app, so no external API is needed |
| Multi-language search and spelling variants | Diacritic-insensitive normalisation (`norm()` in `lib/text.ts`). Search matches transliteration, meanings and metadata |
| Nuance in classical poetry | Two-tier translation (word-by-word and line-by-line) plus a bhava note per line for the dancer |
| Web/backend schema divergence | One typed data layer (`store.ts`) with TypeScript interfaces shared by every page |
| History performance | Sessions sorted once and cached per user. History is paginated with "Show more" |
| Scope creep | Core modules delivered first (Phase 1–2). Social, AI and academy features stay in Future Scope |
| Audio timing reliability | Audio-clock scheduling instead of `setInterval` beats. Works in background tabs |

---

## 6. Testing and quality assurance

**Static checks:** TypeScript strict mode (`tsc -b`) with zero errors, and Oxlint (React rules including hooks, purity and refs) with zero warnings.

**Functional tests performed in the browser (desktop 1440×900 and mobile 375×812):**

| # | Test | Expected result | Status |
|---|---|---|---|
| 1 | Submit an empty sign-up form | Field errors for name, email and password | Pass |
| 2 | Mismatched confirm password | "The passwords do not match." | Pass |
| 3 | Valid sign-up | Account created, dashboard shows "Welcome to Natyam, Meera" | Pass |
| 4 | Reload after login | Still logged in | Pass |
| 5 | Open `/profile` after logout | Redirected to login. After login, returned to `/profile` | Pass |
| 6 | Wrong password | "That password is incorrect." | Pass |
| 7 | Tempo controls | Never below 60 or above 120 (slider, ±, tap, ↑/↓) | Pass |
| 8 | Practise 4 rounds at 120 BPM, 3rd speed | Count-in, 4 rounds, summary "4 / 4", logged | Pass |
| 9 | Pause for 2 s, then resume | Timer frozen while paused, continues on resume | Pass |
| 10 | End early after 2 rounds | Saved as "2 / 8, Ended early" | Pass |
| 11 | Save a combination without a name | "Name your combination to save it." | Pass |
| 12 | Combination totals | 4 steps (4, 2, 4, 4 reps × 8 counts) = 112 counts, ≈ 1m 33s at 72 BPM | Pass |
| 13 | Reorder, change reps, save | Order and reps kept, appears in saved list | Pass |
| 14 | Duplicate, then delete (two clicks) | "(copy)" created, then removed | Pass |
| 15 | Player deep link `?id=…&play=1` | Player opens with the right combination | Pass |
| 16 | End the player after 35 s | "0 of 1 loops in 35s. Logged to your history." | Pass |
| 17 | Search songs for "flute" | Alaipayuthey Kanna, with the meaning snippet highlighted | Pass |
| 18 | Switch the song view to Line by line | Gloss chips hidden, hover meanings shown | Pass |
| 19 | Edit profile, new password without current password | "Enter your current password to change it." | Pass |
| 20 | Edit level and goal | Profile and dashboard update straight away | Pass |
| 21 | Mobile layout on every page | No overflow, bottom tab bar, stacked layouts | Pass |

**Configuration management:** Git, with the implementation delivered on the branch `feature/natyam-e2e-ui` (feature branching as planned in the report).

---

## 7. Suggested presentation flow (about 10 minutes)

1. **Problem (1 min):** home practice has no rhythm guide and no help with song meanings.
2. **Solution and USP (1 min):** the four promises in section 1.
3. **Phases (2 min):** one slide per phase from section 3, using each phase's goal and exit criteria.
4. **Live demo (4 min):**
   - On the landing page, tap the lotus to hear the rhythm.
   - Click **Explore as a demo dancer** to open the dashboard with a streak, weekly chart and Continue practice.
   - In Practice, pick Kuditta Mettu 1, set Druta 120 and 4 rounds, play to completion and show the summary.
   - In Combinations, open "Morning Jathi Practice" and play it to show the step, repetition and loop counters.
   - In Songs, open Bhagyada Lakshmi Baramma and switch between Word by word and Line by line.
   - In Profile, show the heatmap and history.
5. **Architecture and the rhythm engine (1 min):** section 4.
6. **Testing, risks and future scope (1 min):** sections 5 and 6, then the report's future scope (academy portal, AI posture feedback, community).

### Likely viva questions
- *Why no backend?* Scope and offline-first fallback. The storage layer is isolated, so a REST API can replace it without touching the UI.
- *How are passwords stored?* Salted SHA-256 via the browser's `crypto.subtle`. Plain passwords are never stored. This is suitable for a local prototype; a production backend would use bcrypt or Argon2.
- *How does the audio stay in time?* Audio-clock look-ahead scheduling (section 4), not timers per beat.
- *What is kalam?* Speed levels. The beat stays at the chosen BPM while 2 or 4 syllables fit into each beat.
- *Why these songs?* All are public domain. Papanasam Sivan was left out because his songs are still under copyright.
- *How is the streak calculated?* Consecutive days with at least one session, counting back from today (or from yesterday if there is no practice yet today).

---

## 8. Project size

| Area | Files | Lines (approx.) |
|---|---|---|
| Pages (`src/pages`) | 17 | 6,500 |
| Components (`src/components`) | 11 | 2,200 |
| Logic (`src/lib`) | 7 | 1,050 |
| Data (`src/data`) | 2 | 1,880 |
| App entry and global styles (`App.tsx`, `main.tsx`, `index.css`) | 3 | 590 |
| **Total** | **40** | **≈ 12,200** |

## 9. Running the project

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and production build
npm run lint     # Oxlint
```
Demo account: click **Explore as a demo dancer** (or log in with `demo@natyam.dance` / `natyam123` after it has been created once).
