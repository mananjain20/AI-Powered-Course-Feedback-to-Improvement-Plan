# AI-Powered Course Feedback to Improvement Plan

**Author:** Manan Jain  
**Live Deployment (Render):** https://ai-powered-course-feedback-to.onrender.com

## Project Overview

**CoursePulse** is a full-stack web application designed for college faculty to convert anonymized student course feedback into structured, evidence-based improvement suggestions.

Faculty select a subject, review or customize its Course Learning Outcomes (CLOs), tag optional course components, and submit anonymized student feedback. The Node.js/Express backend sends this input to the **Gemini API**, which groups themes, separates verbatim student quotes from AI interpretation, surfaces contradictory and minority concerns, and drafts improvement actions. Every suggested action defaults to **Pending Faculty Review** and is never automatically adopted without explicit faculty approval.

---

## Supported Subjects

The application supports exactly these three subjects:

1. **AI and Prompt Engineering**
2. **DSA-II**
3. **Machine Learning**

Each subject maintains its own editable sample CLOs and feedback draft while sharing the same analysis workflow.

---

## Features

- **Dashboard Overview & History:** Displays live metrics (feedback comments analyzed, themes identified, improvement actions, and pending faculty reviews), an interactive **Feedback Themes & Comment Counts** bar chart, recent analyses, and a searchable/filterable **Previous Analyses** view with confirmation dialogs before deleting.
- **Feedback Entry & Bulk Import:** Supports adding individual anonymized comments (with optional course-component tags) or importing multiple comments at once via **Bulk Paste Lines**, with client-side validation for missing inputs.
- **AI-Generated Themes & Nuance Detection:** Groups feedback into themes with exact comment counts, attaches supporting anonymized excerpts, explicitly separates **Direct Comments** from **AI Interpretations**, and highlights **Contradictory Feedback** and low-frequency **Minority Concerns**.
- **Evidence-Based Course-Component Mapping:** Maps feedback to course components (`Lectures`, `Assignments`, `Labs`, `Assessments`, `Course Materials`, `Projects`, or custom components) only where supporting student feedback exists.
- **Improvement Plan & Faculty Review:** Lists each proposed improvement with its concern, supporting evidence, related component, and review status (`Pending Faculty Review`, `Accepted`, `Requires Further Discussion`, or `Rejected`).
- **Browser `localStorage` Persistence:** Saves submitted analyses, AI results, and faculty review decisions in the browser so data remains available across page refreshes.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide React
- **Backend:** Node.js, Express 5, CORS, dotenv
- **AI Integration:** Google GenAI SDK (`@google/genai`) with model `gemini-3.5-flash-lite` (structured JSON schema output)
- **Persistence:** Browser `localStorage`

---

## Project Structure

```text
.
├── backend/
│   ├── geminiAnalysis.mjs      # Gemini SDK integration, prompt & JSON schema
│   ├── index.mjs               # Express server (/api/health, /api/analyze, static UI)
│   └── validateAnalysis.mjs    # Request & AI response validation/normalization
├── frontend/
│   ├── index.html
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts          # Vite config with /api proxy to port 3001
│   └── src/
│       ├── App.tsx             # Navigation shell, async analysis flow & state
│       ├── index.css           # Tailwind CSS, animations & cursor rules
│       ├── main.tsx
│       ├── components/         # Sidebar, StatCard, ThemesChart, PipelineProgress, ConfirmDialog
│       ├── pages/              # Dashboard, CreateAnalysis, AnalysisResults, ImprovementPlan, PreviousAnalyses
│       ├── services/           # analysisService.ts (backend API client & validation)
│       ├── types/              # analysis.ts (TypeScript interfaces & subject CLOs)
│       └── utils/              # storage.ts (localStorage persistence helpers)
├── .env.example                # Environment variable template
├── .gitignore                  # Excludes .env, node_modules, and dist folders
└── package.json                # Root scripts and dependencies
```

---

## Prerequisites

- **Node.js** (tested with Node.js `v24.13.0` and `npm 11.6.2`)
- **A valid Gemini API key** from Google AI Studio

---

## Setup and Installation

1. **Install dependencies** from the project root:

   ```bash
   npm install
   ```

2. **Configure the backend environment:**

   Copy `.env.example` to `.env` in the project root:

   ```bash
   cp .env.example .env
   ```

   Open `.env` and enter your Gemini API key locally:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   PORT=3001
   ```

   *(Optional)* You can also set `GEMINI_MODEL` in `.env` if you want to override the default `gemini-3.5-flash-lite` model.

---

## Running the Application

### Option 1: Single-Port Mode (Recommended)

Builds the frontend and serves both the UI and the `/api/*` backend on port `3001`:

```bash
npm start
```

Open **[http://localhost:3001](http://localhost:3001)** in your browser.

### Option 2: Development Mode (Separate Frontend & Backend)

Run the backend and Vite dev server in two terminals:

- **Terminal 1 (Backend API on port `3001`):**
  ```bash
  npm run dev:server
  ```

- **Terminal 2 (Frontend with Vite HMR on port `5173`, proxying `/api` to `3001`):**
  ```bash
  npm run dev
  ```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## Testing

### Automated & Command-Line Checks Verified

- **TypeScript & Production Build:** `npm run build` (`tsc -b frontend/tsconfig.json && vite build frontend`) passed with exit code `0`.
- **Backend Syntax Checks:** `node --check backend/index.mjs && node --check backend/geminiAnalysis.mjs && node --check backend/validateAnalysis.mjs` passed with exit code `0`.
- **Backend Validation & Error Handling:** Verified HTTP `400` JSON responses for unsupported subjects, empty CLOs/feedback, and malformed JSON payloads, as well as rejection of incomplete AI response structures.
- **Live Gemini API Pipeline:** Verified `POST /api/analyze` with live Gemini requests across all three subjects (`AI and Prompt Engineering`, `DSA-II`, and `Machine Learning`), confirming structured JSON output and `reviewStatus: "pending"` enforcement.
- **Single-Port Serving:** Verified `GET http://localhost:3001/` and `GET http://localhost:3001/api/health` return `200 OK`.

### Manual Browser Verification

- Automated Chrome DevTools MCP testing could not connect because Chrome remote debugging was not enabled on the host machine.
- Full interactive UI checks (clicking through forms, `localStorage` persistence across page reloads, faculty review buttons, and mobile layout) should be verified manually in the browser at [http://localhost:3001](http://localhost:3001).

---

## Limitations

- **Local-Only Storage:** Analyses and faculty review decisions are stored in browser `localStorage`, so data is tied to a single browser on one device without multi-user accounts or a shared database.
- **Requires Active Gemini API Key & Network Access:** AI synthesis requires a valid `GEMINI_API_KEY` with Gemini API access enabled on the backend.

---

## Security Note

- `GEMINI_API_KEY` is read **only on the Node.js backend** via `dotenv` and is never exposed in frontend code, Vite `VITE_*` variables, or browser storage.
- `.env` is excluded from Git via `.gitignore`—never commit `.env` or any real API key to version control.
