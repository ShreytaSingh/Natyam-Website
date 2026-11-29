# NATYAM: The Digital World of Dance
## Preserving Tradition. Practicing with Technology.

**Student Name:** Shreyta Singh  
**Registration No.:** 2612191017  
**Subject:** SE LAB  
**Group Member:** Shreyta Singh (Individual Project)  
**Original PDF Document:** [docs/ShreytaSingh_2612191017_SELab1.pdf](file:///home/fin1te/Desktop/Natyam-Website/docs/ShreytaSingh_2612191017_SELab1.pdf)

---

## Course Outcome (CO) Analysis

### CO1: Perform various activities related to software development projects such as estimating costs and times.

#### A. Planning
- **Breakdown of Project into Modules:**
  - User Authentication & Profile
  - Adavu Practice Calculator & Audio Player
  - Song Library / Explorer (Translations & Transliterations)
  - Practice History & Streak Tracking
  - Web Dashboard
  - Backend Services & Database Management
- **Technology Decisions:** React Native / React (Vite + TypeScript), Python/FastAPI, SQLite/PostgreSQL.
- **Timeframe:** 45 days prototype lifecycle.
- **Development Order:** Front-end, back-end APIs, database integration, external APIs and fallbacks.

#### B. Cost Estimation
- Visual Studio Code (Development Environment): ₹0
- Git/GitHub (Version Control): ₹0
- React Native/Expo (Mobile App Development): ₹0
- React (Web Dashboard Development): ₹0
- Python/FastAPI (Backend Development): ₹0
- SQLite/PostgreSQL (Database Management): ₹0
- Figma (UI/Wireframing): ₹0
- Song Search / API: ₹0 - ₹2,000
- Translation API (Transliteration/Translation): ₹0 - ₹2,000
- Hosting (Backend/Web Dashboard Deployment): ₹0 - ₹2,000
- Other / Contingency Costs: ₹0 - ₹1,000
- **Total Estimated Cost:** ₹0 - ₹7,000

#### C. Time Estimation (45 Days Total)
1. Requirements Gathering & Planning: 4 Days
2. UI/UX Design & Wire-framing: 4 Days
3. Development Environment & Backend Setup: 4 Days
4. Mobile App Development & CPAD Integration: 8 Days
5. Web Dashboard Development: 6 Days
6. Song Library & API Integration: 8 Days
7. Database Integration & Practice History: 4 Days
8. Testing & Debugging Integration: 5 Days
9. Documentation & Deployment: 2 Days

#### D. Risk Management
- Identify potential risks in each module (external APIs, connectivity, time constraints).
- Provide fallbacks and offline-first capabilities.
- Prioritize core features.

#### E. Software Quality Assurance (SQA)
- Test modules incrementally during development.
- Validate inputs (tempo range 60–120 BPM, repetition bounds).
- Ensure rep counter, tempo choices, and practice completion triggers work reliably.
- Verify Song Library data integrity and clear error messaging.

#### F. Software Configuration Management (SCM)
- Git for version control and GitHub for central repository management.
- Feature branching strategy.
- Environment variables for secrets/API keys.

#### G. Technical Reviews & Documentation
- Document architecture, API schemas, and database entity relationships.
- Update docs alongside codebase modifications.

---

### CO2: Identify issues with risk management, planning, and tracking.

#### Bottlenecks & Identified Solutions
1. **External Song Data:**
   - *Risk:* Inconsistent metadata/lyrics from external APIs.
   - *Solution:* Reliable sources, curated fallback dataset of core Bharatanatyam compositions, clear notices if metadata is partial.
2. **Song Search & Transliteration:**
   - *Risk:* Multiple languages (Kannada, Tamil, Telugu, Sanskrit) and variable spelling/transliteration conventions.
   - *Solution:* String normalization, partial/fuzzy matching, search by composer/raga/title.
3. **Transliteration & Translation:**
   - *Risk:* Classical poetry nuances, archaic terms.
   - *Solution:* Split into original script lyrics, English transliteration, word-for-word translation, and line-by-line contextual meaning.
4. **Mobile & Web Integration:**
   - *Risk:* Divergent data schemas.
   - *Solution:* Unified RESTful backend schema and predictable JSON contracts.
5. **Database Performance:**
   - *Risk:* Sluggish queries for user history and song search.
   - *Solution:* Indexing on search fields (song title, composer, raga), pagination for practice histories.
6. **Time Management & Scope:**
   - *Risk:* Over-engineering outside the 45-day scope.
   - *Solution:* Strictly prioritize the 3 core modules + Auth + Dashboard + Profile. Defer Social/AI/Academy management to future phases.

---

### CO3: Ensure software quality and manage software configuration.

#### Testing Strategy
- **Unit Testing:** Rep counter logic, tempo boundaries (60–120 BPM), practice completion callbacks, search filtering, authentication forms.
- **Integration Testing:** Frontend-to-backend communication, persistence layer (mock/SQLite/PostgreSQL), offline mode fallbacks.
- **Functionality Testing:** Adavu audio playing, combination builder sequence editing (drag/move, rep settings), song explorer detail modal.

---

### CO4: Software Development Life Cycle (SDLC) Framework & Complexity

#### Architecture Design
- `Frontend (React/Vite) <---> Backend API (FastAPI/REST) <---> Database (SQLite/PostgreSQL)`
- `Backend API <---> Curated Library / External APIs`

#### Complexity Analysis
- **Adavu Practice Calculator:**
  - Repetition counter update: $O(1)$
  - Target rep verification: $O(1)$
  - Tempo/settings update: $O(1)$
- **Song Search:**
  - Linear scan: $O(n)$
  - Indexed / binary match: $O(\log n)$
  - Sorting: $O(n \log n)$
- **Practice History:**
  - Finding indexed record: $O(\log n)$
  - Fetching history: $O(n)$
- **Database Space Complexity:**
  - $O(U + P + S)$ where $U$ = Users, $P$ = Practice Sessions, $S$ = Curated Songs.

---

### Unique Selling Proposition (USP)
Natyam bridges traditional Bharatanatyam learning with digital practice assistance. Dancers can practice Adavus at their own pace with metronomic audio guidance, construct custom Adavu combinations, and deeply understand classical songs through word-for-word and line-by-line translations.

---

### Future Scope (Post-Prototype)
- Dance Academy & Instructor portal
- Social video sharing & dancer community
- Conversational AI Song Assistant
- AI Posture Correction & Computer Vision dance analytics
- Personalized practice recommendations
