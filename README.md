<img width="1868" height="910" alt="Screenshot 2026-12-10 094224" src="https://github.com/user-attachments/assets/6f4cea88-6267-4f55-ad3d-8c4344893874" />
<img width="1859" height="904" alt="Screenshot 2026-12-10 094417" src="https://github.com/user-attachments/assets/2efff762-f686-4176-a13f-42bda0cb9f20" />
<img width="1842" height="907" alt="Screenshot 2026-12-10 094536" src="https://github.com/user-attachments/assets/75a63217-5256-4019-ac03-648fd9beae8a" />
<img width="1867" height="908" alt="Screenshot 2026-12-10 094713" src="https://github.com/user-attachments/assets/380ce6c6-68c8-4c4b-b76a-c4ae28495b3c" />
<img width="1863" height="910" alt="Screenshot 2026-12-10 094821" src="https://github.com/user-attachments/assets/a6b05d6a-83ac-4bd3-bece-4726cfebe943" />
<img width="848" height="845" alt="Screenshot 2026-12-10 095013" src="https://github.com/user-attachments/assets/679f67c6-cf18-4459-ae7c-9c7911bb9a22" />
<img width="1877" height="908" alt="Screenshot 2026-12-10 095138" src="https://github.com/user-attachments/assets/c2e08999-f038-4b5b-8afe-6cc4a0083386" />
# Tinker Lab — Interactive STEM Experimentation Studio

Tinker Lab helps students move from passively memorizing textbook formulas to building deep intuition by manipulating variables, running real-time visual simulations, predicting outcomes, and reasoning through concepts with a context-aware AI Lab Mentor.

---

## 1. Chosen Vertical

**Education & EdTech (Active Conceptual STEM Learning)**  
Target learners include middle/high-school students, undergraduate STEM learners, self-learners, and classroom teachers who need hands-on conceptual laboratories across physics, math, chemistry, biology, computer science, engineering, and interdisciplinary sciences without physical lab barriers.

---

## 2. Approach and Logic

### Inquiry-First Learning Loop
Rather than presenting isolated animations or static calculators, every experiment in Tinker Lab follows a structured five-stage scientific inquiry cycle:

1. **Predict** — Students lock in a hypothesis before touching controls (`predict` prompt with instant misconception feedback).
2. **Experiment** — Learners adjust real-time physical/mathematical variables via sliders, toggles, presets, and interactive stage actions (`vars`, `init`, `presets`).
3. **Observe** — A responsive HiDPI HTML5 Canvas renders live mechanics, circuits, fields, plots, or systems alongside live derived equations and readouts (`calc`, `formula`, `readout`).
4. **Analyze** — Built-in **Parameter Sensitivity Sweep** plots (`SweepChart`) and **Snapshot A/B Comparison** (`SnapshotCompare`) quantify how changing one parameter affects target outputs.
5. **Check & Reflect** — Each lab includes guided target challenges (`goal` with progressive hints and goal-completion feedback), per-concept quizzes, Markdown **Lab Notes** export, and an **Unlimited Quiz Arena** combining procedural numerical/formula problem generation with optional AI-generated problems.

### Breadth & Balanced Curriculum (749 Labs across 37 Subjects)
All 37 subjects contain at least **20 interactive laboratories** (749 total simulations), ranging from *Mechanics*, *Electricity*, *Chemistry*, *Biology*, and *Mathematics* to *Quantum & Modern Physics*, *Fluid Dynamics & Aerodynamics*, *Cryptography & Security*, *Robotics & Control*, *Data Science & Machine Learning*, *Thermodynamics & Heat*, and *Renewable Energy & Smart Grids*.

### Dynamic Context-Aware AI Lab Mentor
The assistant dynamically reads the active simulation state on every turn:
- **Live Context Grounding**: Injects the current experiment title, domain, governing formula, live slider inputs, and computed outputs into the system prompt.
- **4 Pedagogical Personas**:
  - **Balanced Tutor** (`standard`): Direct intuition, plain-language explanation, and real-world analogy.
  - **Explain Simply / ELI5** (`eli5`): Everyday analogies with zero unnecessary jargon.
  - **Step-by-Step Coach** (`steps`): Numbered derivation using the student's live slider values.
  - **Socratic Guide** (`socratic`): Diagnostic guiding questions rather than giving away the answer immediately.
- **3 Reasoning Modes**: **Smart** (`smart`), **Fast** (`fast`), and **Deep** (`deep`), backed by automatic multi-model fallback/cooldown tracking if a quota or transient timeout occurs.
- **Multimodal & Grounded Tools**: Optional Google Search grounding with safe source attribution, image upload/clipboard paste analysis (diagrams, handwritten equations, screenshots), resilient speech-to-text microphone input (Web Speech API + high-reliability WAV capture via `/api/tutor/stt`), and optional text-to-speech playback.
- **Clean Math & Markdown Rendering**: Formats equations and explanations cleanly without raw `$` / `$$` LaTeX noise.

### Teacher Assignment Studio & Challenge Mode
Educators can configure custom shareable URLs (`?sim=<id>&a=<base64-assignment>&challenge=1`) with custom lab instructions, locked presets, and **High-Contrast Challenge Mode** that hides hints/answers during classroom assessments.

---

## 3. How the Solution Works

### Architecture Overview
- **Frontend (`src/`)**: React 19 + TypeScript + Tailwind CSS v4 SPA bundled via Vite (`vite.config.ts`).
  - **Core Simulation Stage (`src/components/SimStage.tsx`)**: HiDPI HTML5 `<canvas>` loop capped at `2.5` DPR, theme-palette caching (eliminating per-frame DOM style lookups), direct ref progress updates, automatic draw skipping on paused/hidden tabs, and interactive canvas drag/click support.
  - **Library & Quick Switching (`src/components/LibrarySidebar.tsx`)**: Memoized subject filtering, search (`/`), subject counts, favorites, and mobile-friendly drawer navigation.
  - **Lazy-Loaded Secondary Views (`src/App.tsx`)**: *Missions*, *Quiz Arena*, *Mastery & Streaks*, *Help/Shortcuts*, and *Subject Atlas* load on demand via `React.lazy` + `Suspense`.
  - **Debounced Persistence (`src/utils/storage.ts`)**: Persists completion progress, XP/streaks, lab notes, theme (`Paper`, `Atelier`, `Blueprint`), and preferences to `localStorage` with `pagehide` flush.
- **Backend (`server.ts`, `server/tutorService.ts`, `server/security.ts`)**: Express server serving the Vite dev middleware in development or built static assets (`dist/`) in production, plus `/api/*` endpoints:
  - `GET /api/health` — Readiness probe indicating whether `GEMINI_API_KEY` is configured.
  - `POST /api/tutor/stream` — Server-Sent Events (SSE) streaming tutor responses with heartbeat keepalive and graceful fallback.
  - `POST /api/tutor/stt` — Speech-to-text transcription for microphone WAV recordings.
  - `POST /api/quiz/generate` — Structured JSON quiz question generation aligned to the active simulation.

### Engineering & Quality Pillars
- **Security**:
  - Prototype-pollution key stripping (`stripUnsafeKeys`) on incoming JSON payloads.
  - Strict payload/MIME/base64 validation for uploaded images and audio, plus strict `http`/`https` validation on grounding source URLs.
  - Memory-bounded sliding-window per-IP rate limiting (`40 req/min`) on `/api/tutor/*` and `/api/quiz/*`.
  - Defensive HTTP headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Cross-Origin-Resource-Policy`, scoped `Permissions-Policy`, `x-powered-by` disabled) and sanitized JSON/payload error middleware without stack-trace leakage.
- **Efficiency**:
  - Route/view code-splitting via `React.lazy`, memoized sidebar indexing, idle canvas skipping, capped DPR, and client-side image compression before multimodal upload.
  - Single-branch repository kept cleanly under **10 MB** (~3.8 MB excluding build/tool caches).
- **Accessibility**:
  - Skip-to-main navigation link (`#main-content`), ARIA live announcements, `aria-current`, `aria-pressed`, `aria-valuetext`, `Escape` closing for drawers/modals, and full keyboard stage activation (`Enter`/`Space` on canvas or dedicated action buttons).
  - **Live Visual & Sound Captions** (`data-testid="live-captions-bar"`, `C` toggle) synchronizing WebAudio sound synthesis cues (`src/utils/audio.ts`) with readable on-screen descriptions.
  - Three readable themes (`Paper`, `Atelier`, `Blueprint`) and keyboard shortcuts (`R`, `P`, `,`, `.`, `/`, `C`, `?`, `Esc`).
- **Testing**:
  - Automated Node test suite (`npm test`) validating simulation calculation invariants, procedural quiz logic, tutor formatting/sanitization, server security utilities (rate limiter, key stripping, URL/base64 checks), audio captions, and full curriculum completeness across all 749 sims and 37 subjects.

### Local Setup & Verification Commands

1. **Prerequisites**: Node.js `v20+` (verified on `v22.23.5`) and `npm`.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure environment** (optional for offline sims/procedural quizzes; required for AI Tutor, AI Quiz, and Gemini STT):
   ```bash
   cp .env.example .env
   # Edit .env and set GEMINI_API_KEY="your_api_key_here"
   ```
4. **Run in development** (serves client + API on `http://localhost:3000`):
   ```bash
   npm run dev
   ```
5. **Run verification checks**:
   ```bash
   npm test       # Runs unit & curriculum integrity tests (tsx --test src/**/*.test.ts)
   npm run lint   # TypeScript type-checking (tsc --noEmit)
   npm run build  # Production bundle (vite build)
   npm start      # Runs production server (node server.ts)
   ```

---

## 4. Assumptions Made

- **AI API Key Availability**: A valid `GEMINI_API_KEY` environment variable (configured via `.env` or runtime secrets) is assumed for streaming AI Tutor answers, multimodal image analysis, AI-generated quiz questions, and server-side audio transcription. All 749 interactive simulations, parameter sweeps, snapshot comparisons, guided goals, lab notes, and procedural quizzes run fully without an external API key.
- **Browser Capabilities**: Interactive audio cues and voice input assume a modern browser supporting WebAudio and microphone capture permissions (with text/keyboard fallbacks always available).
- **Client-Side Persistence**: Student mastery progress, streaks, favorites, and lab notes are persisted in browser `localStorage` so learners can start immediately with zero login friction; clearing site data resets local progress unless exported as a Markdown Lab Report.
- **Repository Hygiene**: Generated artifacts (`dist/`, `node_modules/`, `.aistudio/`, `.playwright-cli/`, and `.env`) are excluded via `.gitignore` so the public single-branch GitHub repository stays compact and well below the 10 MB submission limit.
