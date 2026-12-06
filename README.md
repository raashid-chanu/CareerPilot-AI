# CareerPilot AI

AI-powered career and placement preparation platform for engineering students built with **React + Vite + Tailwind CSS**, **FastAPI + SQLAlchemy + PostgreSQL**, and **Google Gemini AI**.

---

## Key Features

- **JWT Authentication & Student Profiles**: Student registration (name, email, college, branch, semester), login, protected routes, profile management, and session handling.
- **Student Dashboard**: Live placement overview aggregating resume ATS score, mock interview averages, coding practice progress, skill readiness, career roadmap milestones, internship pipeline, and recent activity.
- **AI Resume Analyzer**: Upload PDF/DOCX resumes, extract text cleanly, evaluate against a transparent 8-criterion 100-point ATS rubric, compare against a Job Description, and persist analysis history.
- **AI Mock Interview**: Text, Audio (Web Speech API + MediaRecorder + speaking pace/filler metrics), and Video (webcam preview + recording + AI evaluation) interview modes across multiple engineering domains and difficulties.
- **Coding Interview Practice**: Curated & AI-generated problems with difficulty filters, multi-language editor (JavaScript & Python), **isolated browser Web Worker sandbox execution** (arbitrary code is never executed on the production backend), and AI complexity/logic review.
- **Skill Gap Analyzer**: Benchmark current skills against target roles, track missing skills interactively, and browse recommended learning resources.
- **Career Roadmap**: Generate staged roadmaps with milestones and track completion progress over time.
- **Internship Tracker**: Full CRUD tracking for saved/applied/interview/offer/rejected applications, deadlines, and notes.
- **AI Career Mentor**: Context-aware floating chat assistant for placement and interview preparation.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Framer Motion, React Icons
- **Backend**: Python, FastAPI, Uvicorn, SQLAlchemy, Alembic, Pydantic, Passlib + bcrypt 4.0.1, python-jose, PyPDF2, python-docx
- **Database**: PostgreSQL (`careerpilot`)
- **AI**: Google Gemini SDK (`google-genai`, default model `gemini-3.5-flash-lite`)

---

## Local Development Setup

### 1. Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL running locally with database `careerpilot` created

### 2. Backend Setup

```powershell
cd backend
# Copy .env.example to .env and fill in DATABASE_URL, SECRET_KEY, and GEMINI_API_KEY
copy .env.example .env

# Activate your virtual environment (from project root)
..\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Apply database migrations (preserves existing public.users table)
python -m alembic upgrade head

# Start FastAPI server
python -m uvicorn main:app --reload --port 8001
```

Swagger API documentation: `http://127.0.0.1:8001/docs`

### 3. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend dev server: `http://localhost:5173`

---

## Docker Setup

1. Ensure `backend/.env` exists (see `backend/.env.example`).
2. Start the full stack:

```powershell
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API & Docs: `http://localhost:8001/docs`

---

## Deploying to Vercel (Frontend) + Render/Neon (Backend & PostgreSQL)

### 1. Deploy PostgreSQL & Backend
1. Provision a managed PostgreSQL database (e.g., **Neon**, **Supabase**, or **Render PostgreSQL**).
2. Deploy `backend/` using [backend/Dockerfile](backend/Dockerfile) on **Render**, **Railway**, or **Fly.io** (recommended over serverless timeouts for PDF parsing and Gemini AI requests).
3. Configure backend environment variables:
   - `DATABASE_URL`: your PostgreSQL connection string (`postgresql+psycopg2://...`)
   - `SECRET_KEY`: strong random secret
   - `GEMINI_API_KEY`: your Google Gemini API key
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite`
   - `CORS_ORIGINS`: `https://<your-vercel-app>.vercel.app`
   - `CORS_ORIGIN_REGEX`: `https://.*\.vercel\.app` (optional, enables Vercel preview URLs)

### 2. Deploy Frontend to Vercel
1. Import the GitHub repository in **Vercel**.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`). `frontend/vercel.json` handles SPA client-side routing rewrites automatically.
4. Add Vercel Environment Variable:
   - `VITE_API_URL` = `https://<your-backend-domain>/api`
5. Click **Deploy**.

---

## Running Tests & Quality Checks

### Backend End-to-End API Tests

```powershell
cd backend
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

### Frontend Lint & Production Build

```powershell
cd frontend
npm run lint
npm run build
```
