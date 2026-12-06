# CareerPilot AI: An Integrated Generative AI Platform for Transparent ATS Evaluation, Multimodal Interview Coaching, and Placement Readiness

**Authors:** `[Author 1 Name]`, `[Author 2 Name]`, `[Guide / Co-Author Name]`  
**Affiliation:** `[Department of Computer Science / AI & ML], [Your College / University Name], [City, Country]`  
**Contact:** `[your-email@college.edu]`

---

## Abstract

Engineering students preparing for campus placements and technical internships frequently rely on fragmented tools—separate Applicant Tracking System (ATS) checkers, isolated coding websites, generic interview question lists, and manual spreadsheets for application tracking. Many commercial resume graders further suffer from opaque "black-box" scoring, while naive server-side coding evaluators introduce severe remote-code-execution risks. This paper presents **CareerPilot AI**, a full-stack, AI-powered career and placement preparation platform built with **React 19, Vite, Tailwind CSS, FastAPI, SQLAlchemy, PostgreSQL, and the Google Gemini API (`gemini-3.5-flash-lite`)**. CareerPilot AI unifies seven core placement workflows behind JWT-authenticated student profiles: (1) an AI Resume Analyzer combining deterministic structural parsing (`PyPDF2`, `python-docx`) with a transparent, additive 8-criterion 100-point ATS rubric and Job Description (JD) keyword matching; (2) a multimodal Mock Interview engine supporting Text, Audio (Web Speech API, `MediaRecorder`, speaking rate, and filler-word telemetry), and Video practice; (3) a Coding Interview workspace that executes JavaScript and Python (via Pyodide WebAssembly) strictly inside isolated client-side Web Workers so arbitrary student code never executes on the production backend; (4) a Skill Gap Analyzer with interactive readiness tracking; (5) a milestone-driven Career Roadmap generator; (6) an Internship Application Tracker; and (7) a context-aware AI Career Mentor. End-to-end automated API testing against live PostgreSQL and Gemini services verified all platform workflows, alongside zero-warning static linting (`oxlint`) and production bundle verification (`vite build`).

**Keywords:** Placement Preparation, Applicant Tracking System (ATS), Generative AI, Google Gemini, Mock Interview, Client-Side WebAssembly Sandbox, FastAPI, PostgreSQL.

---

## I. Introduction

Transitioning from undergraduate engineering curricula to competitive software and AI/ML roles requires coordinated readiness across resume engineering, algorithmic coding, technical communication, and application management. In practice, students face four persistent gaps:

1. **Tool Fragmentation:** Resume feedback, coding challenges, mock interviews, learning roadmaps, and internship tracking live in disconnected silos without shared student context.
2. **Opaque ATS Scoring:** Existing automated resume scanners frequently emit a single unexplained score, leaving students unable to verify why points were deducted or how to align with a specific Job Description (JD).
3. **High-Friction Interview Practice:** Text-only chatbots miss spoken delivery signals (words per minute, filler words, duration), whereas human mock interviews do not scale across large student cohorts.
4. **Unsafe Code Execution:** Supporting user-submitted code in a web platform creates critical server security risks if untrusted scripts are executed directly on the backend host.

To address these challenges, **CareerPilot AI** integrates deterministic backend validation, structured generative AI evaluation, relational persistence in PostgreSQL, and client-side Web Worker isolation into a unified Software-as-a-Service (SaaS) web application.

---

## II. Related Work & Design Motivation

Prior career-support systems generally fall into three categories: rule-based keyword matchers for resumes, automated coding judges using container sandboxes, and conversational LLM tutors. Rule-based ATS tools offer explainability via exact keyword matching but fail to evaluate project impact or semantic relevance. Conversely, pure LLM prompts risk inconsistent scoring unless anchored to explicit rubric constraints and parsed structural signals. In coding education, server-side container pools add operational complexity and attack surface, whereas modern browser Web Workers and WebAssembly runtimes (such as Pyodide) enable zero-server-execution sandboxing with deterministic timeout termination. CareerPilot AI synthesizes these findings into a single cohesive architecture.

---

## III. System Architecture

CareerPilot AI employs a decoupled three-tier client–server architecture:

```mermaid
flowchart LR
    U["Engineering Student Browser"] --> FE["React 19 + Vite SPA (Tailwind CSS, Router, Axios)"]
    FE --> WW["Isolated Web Workers (JS Sandbox + Pyodide WASM)"]
    FE --> MEDIA["Browser Media APIs (Web Speech API, MediaRecorder, WebRTC Camera)"]
    FE -->|"HTTPS / JWT Bearer"| API["FastAPI REST API (Python, Pydantic, Passlib/bcrypt)"]
    API -->|"SQLAlchemy ORM + Alembic"| DB[("PostgreSQL (careerpilot)")]
    API -->|"Structured JSON Prompts"| AI["Google Gemini API (gemini-3.5-flash-lite)"]
    API --> PARSE["Resume Parser (PyPDF2 + python-docx)"]
```

### A. Frontend Presentation & Client Sandbox Tier
- Implemented with React 19, Vite, Tailwind CSS v4, React Router DOM v7, Axios, and Framer Motion.
- Authentication state is managed via `AuthContext` (`AuthProvider`) with JWT persistence and automatic `401 Unauthorized` interception (`careerpilot:unauthorized` event dispatch) in `api.js` and `ProtectedRoute.jsx`.
- Client-side isolated execution (`codeSandbox.js`) runs untrusted JavaScript inside Blob-backed Web Workers (2,500 ms timeout) and Python inside a Pyodide WebAssembly Worker (`v0.26.4`, 25,000 ms timeout), terminating hung workers cleanly via `worker.terminate()`.

### B. Backend Application & AI Service Tier
- Built with FastAPI (`app/main.py`) exposing modular routers under `/api`: `health`, `auth`, `dashboard`, `resume`, `interviews`, `coding`, `skills`, `roadmaps`, `internships`, and `assistant`.
- Passwords are salted and hashed with `bcrypt 4.0.1` via `passlib`; stateless authentication uses HS256 JWT bearer tokens verified by `get_current_user`.
- `GeminiService` wraps the official `google-genai` SDK (`gemini-3.5-flash-lite` primary with model fallback and a 30 s HTTP timeout) and enforces deterministic JSON extraction.

### C. Relational Persistence Tier (PostgreSQL + Alembic)
Managed via SQLAlchemy 2.0 and Alembic migrations (`93188b7de281_add_domain_tables.py`) across 10 normalized tables in `public`:
- `users` (existing verified identity table preserved via idempotent migration check)
- `student_profiles` (1:1 with `users`: target role, headline, bio, skills JSON, CGPA, graduation year, social URLs)
- `resume_analyses` (stored filename, extracted text, `ats_score`, `score_breakdown`, skills, JD keyword match details)
- `interview_sessions` & `interview_feedback` (1:N session and per-question evaluations + delivery metrics)
- `coding_submissions` (problem ID, language, source code, passed/total tests, static AI complexity feedback)
- `skill_assessments` (target role, current/required/missing/completed skills, dynamic readiness score, resources)
- `career_roadmaps` (staged milestones JSON and calculated completion percentage)
- `internship_applications` (status pipeline: `saved`, `applied`, `interview`, `offer`, `rejected`, deadlines, notes)
- `student_progress` (timestamped activity stream powering the dashboard timeline)

---

## IV. Methodology & Core Modules

### A. Transparent 8-Criterion ATS Resume Scoring
Unlike opaque black-box resume scorers, CareerPilot AI enforces two safeguards:
1. **Deterministic Signal Extraction:** Before calling the LLM, `ResumeParser` extracts text from PDF (`PyPDF2`) and DOCX paragraphs and tables (`python-docx`), computing verifiable signals (`word_count`, `has_email`, `has_phone`, `has_profile_links`, `has_quantified_metrics`, and `sections_detected`). File uploads validate extension (`.pdf`, `.docx`), MIME type, non-empty content, 5 MB maximum size, and UUID-prefixed sanitized filenames.
2. **Additive Bounded Rubric:** The LLM scores eight explicit criteria, and the backend clamps each score $s_k$ to $[0, M_k]$ and recomputes the total ATS score strictly as their sum:

$$S_{\text{ATS}} = \sum_{k=1}^{8} \min\bigl(\max(s_k, 0), M_k\bigr), \quad \sum_{k=1}^{8} M_k = 100$$

| # | Criterion | Max Score ($M_k$) | Evaluation Basis |
|---|---|---|---|
| 1 | Format & Section Structure | 15 | Clear sections, layout, scannable bullets |
| 2 | Contact & Profile Completeness | 10 | Email, phone, GitHub/LinkedIn/portfolio links |
| 3 | Education & Academic Clarity | 10 | Degree, institution, GPA, graduation timeline |
| 4 | Technical Skills Coverage | 20 | Relevant languages, frameworks, tools, databases |
| 5 | Projects & Quantified Impact | 20 | Concrete projects with metrics and technical depth |
| 6 | Work / Internship Experience | 10 | Internships, freelance, open-source contributions |
| 7 | Certifications & Achievements | 5 | Verified certifications, hackathons, awards |
| 8 | Job & Role Keyword Alignment | 10 | Overlap with target role and Job Description |

When a Job Description is provided, keyword match percentage is derived deterministically from matched vs. missing keywords:

$$\text{Match\%} = \left\lfloor \frac{|K_{\text{matched}}|}{|K_{\text{matched}}| + |K_{\text{missing}}|} \times 100 + 0.5 \right\rfloor$$

### B. Multimodal Mock Interview Pipeline
Students select mode (`text`, `audio`, or `video`), engineering domain, difficulty (`Beginner`, `Intermediate`, `Advanced`), and question count (3–8). For spoken modes, the frontend integrates browser `SpeechRecognition`, `MediaRecorder` playback, `speechSynthesis` question readback, and computes client-side delivery metrics:
- Spoken word count ($W$), recording duration in seconds ($T$), estimated speaking rate ($\text{WPM} = \text{round}(W / (T / 60))$), and filler-word frequency (`um`, `uh`, `like`, `actually`, `basically`, `literally`).
Each answer is scored from 0–100 with per-question strengths and improvements; upon completion, the backend aggregates question averages and generates an overall performance report.

### C. Sandboxed Coding Practice & Static AI Review
To uphold production server security, user-submitted code is **never** executed by FastAPI. Instead, unit tests execute inside isolated browser Web Workers against curated and AI-generated problems (`solve(input)` / `solve(data)`). Once client-side test results (`passed_tests / total_tests`) are computed, the backend performs **static** Gemini code review for time/space complexity and edge-case feedback without invoking any OS subprocess or `exec` on the server.

### D. Dynamic Skill Gap & Career Roadmap Tracking
- **Skill Gap Readiness:** Given required skills $R$ and covered skills $C = C_{\text{initial}} \cup C_{\text{completed}}$ (case-insensitive), readiness is computed deterministically as:

$$\text{Readiness\%} = \text{round}\left(\frac{|\{r \in R : \text{lower}(r) \in \text{lower}(C)\}|}{|R|} \times 100\right)$$

- **Career Roadmaps:** Generated into 4–5 progressive stages with actionable milestones; toggling any milestone recomputes `progress_percent` directly from completed vs. total milestones.

---

## V. Implementation & Verification Results

### A. Automated Verification Summary
All system modules were verified post-implementation against the live PostgreSQL `careerpilot` database and live Gemini API (`gemini-3.5-flash-lite`):

| Verification Suite | Scope Covered | Observed Result |
|---|---|---|
| Frontend Static Lint (`oxlint`) | 42 source files, 91 rules | **0 warnings, 0 errors** (177 ms) |
| Frontend Production Build (`vite build`) | 521 transformed modules | **Succeeded** in 4.23 s (`dist/` bundle generated) |
| Backend End-to-End API Test (`tests/test_api_e2e.py`) | Health, Auth (`/register`, `/login`, `/me`), Dashboard & Profile, Resume Upload + Rubric Sum + Delete, Mock Interview Start/Answer/Complete, Coding Problems + Submit, Skill Gap Analyze + Toggle, Roadmap Generate + Milestone Toggle, Internship Create/Update, AI Mentor Chat | **Passed (`Ran 1 test in 109.183s — OK`)** |
| Database Preservation Check | `public.users` + 10 Alembic-managed tables | Existing student account preserved intact; `0` residual test rows |

### B. Optional Cohort Evaluation Template *(For Author User Study)*
> *Note for publication:* Before submitting to a conference or journal, you may optionally conduct a usability study with 20–30 engineering students at your institution and populate the table below with your measured cohort results:

| Evaluation Metric (SUS / Task Completion) | Sample Size ($N$) | Observed Mean / Rate | Notes |
|---|---|---|---|
| System Usability Scale (SUS) Score | `[TBD]` | `[TBD / 100]` | `[Collect via post-test survey]` |
| Resume Analyzer Task Completion Rate | `[TBD]` | `[TBD %]` | `[Upload + interpret breakdown]` |
| Mock Interview Perceived Realism (1–5) | `[TBD]` | `[TBD / 5.0]` | `[Compare Text vs. Audio/Video]` |

---

## VI. Security & Privacy Considerations

- **Credential & Token Hygiene:** Passwords are never stored in plaintext (`bcrypt 4.0.1` hashing); JWTs use HS256 with configurable expiration; `.env` secrets and `backend/uploads/` are excluded from version control via `.gitignore`.
- **File Upload Hardening:** Resume uploads enforce extension allowlists (`.pdf`, `.docx`), MIME checks, 5 MB payload limits, sanitized filenames, and user-ownership checks on retrieval and deletion.
- **Zero Server-Side Code Execution:** Isolating user code inside browser Web Workers eliminates arbitrary-code-execution vulnerabilities on the FastAPI backend.

---

## VII. Limitations & Future Work

1. **Speech Recognition Browser Variance:** `SpeechRecognition` availability varies across non-Chromium browsers; manual transcript editing is currently provided as a fallback, and Whisper/server-side audio transcription can be added in future iterations.
2. **Multi-Language Compilation:** Extending client-side execution beyond JavaScript and Python (e.g., C++/Java) would require integrating a dedicated isolated container runner such as Judge0.
3. **Resume Builder & Job Feed Integration:** Exporting optimized resumes back to ATS-friendly PDF templates and integrating live campus placement feeds are planned extensions.

---

## VIII. Conclusion

CareerPilot AI demonstrates how generative AI can be combined with deterministic evaluation rubrics, relational persistence, and client-side WebAssembly sandboxing to create a unified, secure, and transparent placement readiness platform for engineering students. By anchoring LLM outputs to verifiable structural signals and additive scoring equations, the system avoids opaque grading while consolidating resume optimization, multimodal mock interviews, coding practice, skill gap tracking, career roadmaps, and internship management in a single open architecture.

---

## References

1. FastAPI Documentation, "FastAPI Framework — High Performance, Easy to Learn, Fast to Code," https://fastapi.tiangolo.com/
2. Google AI for Developers, "Google GenAI SDK & Gemini Models," https://ai.google.dev/
3. SQLAlchemy Documentation, "SQLAlchemy 2.0 ORM and Alembic Migrations," https://docs.sqlalchemy.org/
4. Pyodide Project, "Python with the Scientific Stack, Compiled to WebAssembly," https://pyodide.org/
5. W3C / MDN Web Docs, "Web Workers API, MediaRecorder API, and Web Speech API," https://developer.mozilla.org/
6. Brooke, J., "SUS: A 'Quick and Dirty' Usability Scale," *Usability Evaluation in Industry*, CRC Press, 1996.
