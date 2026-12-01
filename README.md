<div align="center">

# HireFlow AI

**Enterprise Recruitment (ATS) & Workforce Operations (HRIS) Platform powered by Explainable AI.**

[![Next.js](https://img.shields.io/badge/Next.js-15.1-0f172a?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-0f172a?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![NestJS](https://img.shields.io/badge/NestJS-12-0f172a?style=flat-square&logo=nestjs&logoColor=E0234E)](https://nestjs.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.11-0f172a?style=flat-square&logo=fastapi&logoColor=009688)](https://fastapi.tiangolo.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6-0f172a?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-0f172a?style=flat-square&logo=docker&logoColor=2496ED)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed?style=flat-square)](LICENSE)

[Overview](#overview) · [Architecture](#architecture) · [Capabilities](#core-capabilities) · [AI Ethics](#explainable-ai-screening) · [Quickstart](#quickstart) · [Reference](#technical-reference) · [License](#license)

</div>

---

## Overview

**HireFlow AI** unifies talent acquisition and post-hire workforce administration inside a modular three-tier architecture. Rather than stitching together disconnected spreadsheets, opaque resume filters, and standalone HR tools, teams manage requisitions, AI-assisted CV screening, structured interviews, job offers, and employee onboarding from a single auditable platform.

> [!IMPORTANT]
> **Human-in-the-Loop Guarantee:** HireFlow AI never rejects candidates autonomously. Every AI compatibility score is paired with matched/missing skill breakdowns and requires explicit recruiter review (`APPROVED` or `OVERRIDDEN`), logged permanently to an immutable audit trail.

| Operational Challenge | Legacy Process | HireFlow AI Implementation |
| :--- | :--- | :--- |
| **High-Volume CV Review** | Manual scanning across emails and folders | Sub-second PDF/DOCX extraction and skill gap breakdown via FastAPI |
| **Opaque AI Screening** | Black-box pass/fail scores creating bias risk | Transparent **40–98%** match rating with cited skills and mandatory human sign-off |
| **Fragmented Hiring Stages** | Disconnected spreadsheets and inbox threads | Interactive 7-stage Kanban workspace with search, KPI metrics, and rejection reasons |
| **Inconsistent Interviews** | Unstructured notes across team calendars | Multi-round scheduling with virtual links and 1–5 competency scorecards |
| **ATS-to-HRIS Handoff** | Manual re-entry of hired candidate profiles | Accepted offers automatically provision `Employee` records and onboarding checklists |

---

## Architecture

HireFlow AI separates presentation, domain logic/RBAC, and document NLP across three decoupled services:

```mermaid
flowchart LR
    Web["Next.js 15.1 Web Client (React 19, Port 3001)"]
    API["NestJS 12 REST API (Passport JWT & RBAC, Port 3000)"]
    AI["FastAPI AI Microservice (pypdf & python-docx, Port 8000)"]
    DB[("SQLite Dev / PostgreSQL 16 Prod via Prisma 6")]
    Cache[("Redis 7 Cache (Docker)")]
    Files[("uploads/ Resume Storage")]

    Web -->|"REST + Bearer JWT"| API
    API -->|"Parameterized ORM Queries"| DB
    API -->|"Validated CV Files"| Files
    API -->|"POST /extract-text & /analyze"| AI
    API -.->|"Cache Layer"| Cache
```

### Screening & Human Review Flow

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant Web as Next.js UI
    participant API as NestJS API
    participant AI as FastAPI Engine
    actor Recruiter

    Candidate->>Web: Upload CV (PDF/DOCX) and apply
    Web->>API: POST /api/uploads/resume & /api/applications/apply
    API-->>Web: Application persisted (stage: APPLIED)

    Recruiter->>Web: Trigger AI screen from Kanban drawer
    Web->>API: POST /api/ai-screening/trigger/:applicationId
    API->>AI: POST /analyze (resumeText, jobSkills, jobDescription)
    AI-->>API: Compatibility score, matched/missing skills, explanation
    API-->>Web: AIAnalysis saved (humanReviewStatus: PENDING)

    Recruiter->>Web: Inspect skill evidence & finalize decision
    Recruiter->>API: PATCH /api/ai-screening/:applicationId/override (APPROVED or OVERRIDDEN)
    API-->>Web: Decision persisted to immutable AuditLog
```

---

## Core Capabilities

<table>
<tr>
<td width="50%" valign="top">

### Talent Acquisition (ATS)
- **Role-Guarded Workspace**: JWT auth and RBAC (`ADMIN`, `RECRUITER`, `HIRING_MANAGER`, `CANDIDATE`) across API endpoints and UI routes.
- **Public Careers Portal**: Branded job board with debounced keyword search, department & employment-type filters, slugified role pages, and drag-and-drop CV upload.
- **Interactive Kanban Pipeline**: Visual drag-and-drop board covering `APPLIED`, `SCREENING`, `SHORTLISTED`, `INTERVIEW`, `OFFER`, `HIRED`, and `REJECTED` (plus `WITHDRAWN`), live candidate/skill search, and stage KPI counters.
- **Interviews & Scorecards**: Multi-round scheduling (`SCREENING`, `TECHNICAL`, `BEHAVIORAL`, `HR`, `FINAL`), virtual meeting links, reschedule/cancel flows, and 1–5 competency ratings.
- **Offer Lifecycle**: Draft, approval, dispatch, and candidate self-service acceptance portal with **automatic Employee provisioning** (`EMP-XXXX`) upon acceptance.

</td>
<td width="50%" valign="top">

### People Operations (HRIS) & Governance
- **Filterable Employee Directory**: Live search across names, employee codes, emails, and titles paired with department dropdowns and employment status pills.
- **Onboarding Checklists**: One-click 5-step checklist initialization, custom tasks, and dynamic completion percentage tracking.
- **Leave & Balance Accounting**: Employee time-off applications (`ANNUAL`, `SICK`, `CASUAL`, `UNPAID`), tracked quota balances, and managerial review workflows.
- **Daily Attendance Tracker**: Live workstation clock, daily check-in/check-out logging, grace-period classification (`PRESENT`, `LATE`, `HALF_DAY`), and daily workforce logs.
- **Analytics, Exports & GDPR**: Stage conversion charts, CSV exports for applications and jobs, retention policies, immutable `AuditLog` tracking, and GDPR export/deletion requests.

</td>
</tr>
</table>

---

## Explainable AI Screening

The Python AI service (`ai-service/`) transforms unstructured resumes into structured recruiter evidence:

- **Document Text Extraction (`extractor.py`)**: Parses `.pdf` (`pypdf`) and `.docx` (`python-docx`) files, detects technical skills, and estimates years of experience.
- **Transparent Scoring Model (`scorer.py`)**: Matches explicit job skills and skills extracted from the job description against candidate skills and resume text:
  - Calculates skill coverage ratio: `match_ratio = matched / max(total_requirements, 1)`
  - Computes weighted base score `int(match_ratio * 70 + 20)` plus a `+8` title-alignment bonus, bounded strictly to **40–98%**
  - Returns `skillsMatched`, `skillsMissing`, `experienceMatch` (`HIGH` / `MEDIUM` / `LOW`), `strengths`, `redFlags`, and `matchExplanation`
- **Audit-Logged Human Oversight**: AI results remain advisory (`PENDING`) until reviewed and marked `APPROVED` or `OVERRIDDEN` by a recruiter.

---

## Role-Based Access Control (RBAC)

| Module / Capability | Admin | Recruiter | Hiring Manager | Candidate |
| :--- | :---: | :---: | :---: | :---: |
| Executive HR Dashboard & Funnel Metrics | Full | Full | Full | — |
| Create, Publish & Close Requisitions | Full | Full | Read | Public Board |
| Kanban Pipeline & Stage Transitions | Full | Full | Full | Own Status Stepper |
| AI Resume Screening & Review Overrides | Full | Full | Read | — |
| Schedule Interviews & Submit Scorecards | Full | Full | Full | Join Links |
| Create Offers, Approve & Dispatch | Full | Full | Full | Accept / Decline |
| Employee Directory & Onboarding Tasks | Full | Full | Full | — |
| Leave Approvals & Daily Attendance | Full | Full | Full | — |
| Analytics Reports & CSV Exports | Full | Full | Full | — |
| Organization Settings, Departments & Audit Logs | Full | — | — | — |

---

## Quickstart

### Option 1 — Local Development (Zero External Dependencies)

Runs immediately against local SQLite without Docker or external database setup.

**1. Clone & start the NestJS backend (`http://localhost:3000`)**

```bash
git clone https://github.com/ke961/AI-Powered-Recruitment-HR-Management-System.git
cd "AI-Powered-Recruitment-HR-Management-System/backend"

npm install
npm run prisma -- db push
npm run seed
npm run start:dev
```

**2. Start the FastAPI AI microservice (`http://localhost:8000`)**

```bash
cd "AI-Powered-Recruitment-HR-Management-System/ai-service"
python -m venv venv

# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**3. Start the Next.js frontend (`http://localhost:3001`)**

```bash
cd "AI-Powered-Recruitment-HR-Management-System/frontend"
npm install
npm run dev
```

Open **`http://localhost:3001`**. Interactive OpenAPI docs are available at **`http://localhost:3000/api/docs`** and FastAPI docs at **`http://localhost:8000/docs`**.

---

### Option 2 — Full-Stack Docker Compose (PostgreSQL 16 & Redis 7)

Start PostgreSQL 16, Redis 7, FastAPI, NestJS, and Next.js 15 in isolated containers:

```bash
docker compose up --build
```

| Service | URL / Port |
| :--- | :--- |
| Web Application (Next.js 15.1) | `http://localhost:3001` |
| Backend REST API & Swagger Docs | `http://localhost:3000/api` · `http://localhost:3000/api/docs` |
| AI Screening Microservice | `http://localhost:8000` · `http://localhost:8000/docs` |
| PostgreSQL 16 / Redis 7 | `localhost:5432` · `localhost:6379` |

Stop containers cleanly with `docker compose down`.

---

## Seeded Sandbox Accounts & Walkthrough

`backend/prisma/seed.ts` pre-populates four demo accounts accessible via `/login` or the navbar **Role Switcher** (password for all accounts: **`Password123!`**):

| Role | Name | Email | Recommended Exploration |
| :--- | :--- | :--- | :--- |
| **Admin** | Sarah Vance | `admin@hireflow.ai` | Full governance, departments, GDPR logs, analytics, ATS & HRIS |
| **Recruiter** | Marcus Sterling | `recruiter@hireflow.ai` | Job requisitions, Kanban board, AI screening, interviews & offers |
| **Hiring Manager** | Elena Rostova | `manager@hireflow.ai` | Candidate evaluation, scorecard submission & department reviews |
| **Candidate** | Alex Chen | `alex.chen@hireflow.ai` | Public career portal, resume upload, status tracker & offer response |

1. Browse open positions at `/jobs`, pick a role, and upload a `.pdf` or `.docx` CV.
2. Switch to **Recruiter** and open `/pipeline` to review AI compatibility evidence (`Approve` or `Override`) and drag candidates across hiring stages.
3. Schedule an evaluation round and submit a 1–5 scorecard at `/dashboard/interviews`.
4. Issue an offer at `/dashboard/offers`, then switch to **Candidate** (`/candidate/applications`) to accept—automatically provisioning the employee record in `/dashboard/employees` and `/dashboard/onboarding`.

---

## Verification & Testing

| Component | Command | Verification Scope |
| :--- | :--- | :--- |
| **Backend API** | `cd backend && npm run build && npm test` | Compiles NestJS modules and runs end-to-end smoke checks (`test/smoke-test.ts`) |
| **AI Microservice** | `cd ai-service && python test_ai_service.py` | Unit tests CV parsing, skill extraction, and explainable scoring |
| **Frontend App** | `cd frontend && node node_modules/typescript/bin/tsc --noEmit && npm run build` | Verifies strict TypeScript types and Next.js 15 production route bundling |

---

## Technical Reference

<details>
<summary><strong>1. Modular Repository Structure</strong></summary>

```text
AI-Powered Recruitment & HR Management System/
├── docker-compose.yml              # 5-service stack (Postgres 16, Redis 7, AI, Backend, Frontend)
├── LICENSE                         # MIT License
├── README.md
│
├── ai-service/                     # FastAPI Microservice (Port 8000)
│   ├── main.py                     # App entry & CORS configuration
│   ├── routes.py                   # /, /health, /extract-text, /analyze
│   ├── schemas.py                  # Pydantic contracts
│   ├── extractor.py                # PDF/DOCX text, skill & tenure extraction
│   ├── scorer.py                   # Explainable scoring & gap commentary
│   ├── templates.py                # HTML status page
│   ├── test_ai_service.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── backend/                        # NestJS 12 REST API (Port 3000)
│   ├── prisma/
│   │   ├── schema.prisma           # 19 relational models
│   │   └── seed.ts                 # Idempotent demo seeding
│   ├── test/
│   │   └── smoke-test.ts           # Integration verification suite
│   └── src/
│       ├── main.ts                 # Global '/api' prefix, ValidationPipe, Swagger UI
│       ├── app.module.ts
│       ├── prisma/                 # Shared PrismaService
│       ├── common/                 # Guards, Decorators (@Roles, @Public), Enums
│       └── modules/                # 18 modular domains (controllers, services & DTOs)
│           ├── ai-screening/  applications/  attendance/  auth/
│           ├── candidates/    compliance/    dashboard/   employees/
│           ├── interviews/    jobs/          leaves/      notifications/
│           ├── offers/        onboarding/    reports/     settings/
│           └── uploads/       users/
│
└── frontend/                       # Next.js 15.1 App (Port 3001)
    ├── next.config.mjs             # Configurable distDir & image domains
    ├── tailwind.config.ts          # Dark Obsidian & Electric Violet tokens + keyframes
    └── src/
        ├── app/                    # 19 App Router pages + icon.svg
        ├── components/             # Layout shell, guards, cards, modals, tabs & skeletons
        ├── constants/              # Pipeline stages & sandbox profiles
        ├── context/                # AuthContext & Toast/Confirm FeedbackContext
        ├── lib/                    # Modular API clients, HTTP wrapper & formatters
        └── types/                  # Domain TypeScript interfaces
```

</details>

<details>
<summary><strong>2. Database Entity Model (19 Prisma Models)</strong></summary>

```mermaid
erDiagram
    User ||--o| CandidateProfile : owns
    User ||--o| Employee : transitions_to
    User ||--o{ JobPosting : authors
    User ||--o{ Notification : receives
    User ||--o{ AuditLog : records

    Company ||--o{ Department : manages
    Company ||--o| CompanySetting : configures
    Department ||--o{ JobPosting : owns

    JobPosting ||--o{ Application : receives
    CandidateProfile ||--o{ Application : submits

    Application ||--o| AIAnalysis : scored_by
    Application ||--o{ Interview : schedules
    Application ||--o| Offer : produces
    Interview ||--o{ Scorecard : collects

    Employee ||--o{ OnboardingTask : assigned
    Employee ||--o| LeaveBalance : holds
    Employee ||--o{ LeaveRequest : submits
    Employee ||--o{ AttendanceRecord : logs
```

Models defined in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma): `User`, `Company`, `Department`, `CompanySetting`, `JobPosting`, `CandidateProfile`, `Application`, `AIAnalysis`, `Interview`, `Scorecard`, `Offer`, `Employee`, `OnboardingTask`, `LeaveBalance`, `LeaveRequest`, `AttendanceRecord`, `DataExportRequest`, `Notification`, `AuditLog`.

</details>

<details>
<summary><strong>3. REST API Endpoint Directory</strong></summary>

| Domain | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **Jobs** | `GET /api/jobs/public`, `GET /api/jobs/public/:slug`, `GET /api/jobs`, `POST /api/jobs`, `GET/PUT /api/jobs/:id`, `PATCH /api/jobs/:id/status`, `DELETE /api/jobs/:id` |
| **Applications & Uploads** | `POST /api/uploads/resume`, `POST /api/applications/apply`, `GET /api/applications/my-applications`, `PATCH /api/applications/:id/withdraw`, `GET /api/applications`, `GET /api/applications/job/:jobId`, `GET /api/applications/:id`, `PATCH /api/applications/:id/stage`, `POST /api/applications/:id/notes` |
| **AI Screening** | `POST /api/ai-screening/trigger/:applicationId`, `GET /api/ai-screening/:applicationId`, `PATCH /api/ai-screening/:applicationId/override`, `POST /api/ai-screening/webhook` |
| **Interviews** | `POST /api/interviews/schedule`, `GET /api/interviews`, `GET /api/interviews/:id`, `PATCH /api/interviews/:id/status`, `POST /api/interviews/:id/scorecard` |
| **Offers** | `POST /api/offers`, `GET /api/offers`, `GET /api/offers/:id`, `PATCH /api/offers/:id/status`, `PATCH /api/offers/:id/respond` |
| **Employees & Onboarding** | `GET /api/employees`, `GET /api/employees/me`, `GET/PATCH /api/employees/:id`, `GET /api/onboarding/employee/:employeeId`, `POST /api/onboarding/employee/:employeeId/initialize`, `POST /api/onboarding/task`, `PATCH /api/onboarding/task/:taskId/toggle` |
| **Leaves & Attendance** | `POST /api/leaves/apply`, `GET /api/leaves/my-leaves`, `GET /api/leaves`, `PATCH /api/leaves/:id/review`, `POST /api/attendance/check-in`, `POST /api/attendance/check-out`, `GET /api/attendance/today`, `GET /api/attendance/monthly/:employeeId` |
| **Analytics & Settings** | `GET /api/dashboard/metrics`, `GET /api/reports/summary`, `GET /api/reports/export/applications`, `GET /api/reports/export/jobs`, `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`, `GET/PATCH /api/settings/company`, `GET/POST /api/settings/departments` |
| **Compliance & Users** | `GET /api/compliance/audit-logs`, `POST /api/compliance/export`, `POST /api/compliance/request-deletion`, `GET /api/compliance/retention-policies`, `GET /api/users`, `GET /api/users/:id`, `PATCH /api/users/:id/status`, `PATCH /api/users/:id/role`, `GET /api/candidates/me`, `PUT /api/candidates/me`, `GET /api/candidates` |
| **AI Microservice (`:8000`)** | `GET /health`, `POST /extract-text`, `POST /analyze` |

</details>

<details>
<summary><strong>4. Frontend Route Directory (Next.js App Router)</strong></summary>

| Route | Description | Access |
| :--- | :--- | :--- |
| `/` | Executive hero preview, Explainable AI match card, workflow steps & role sandbox | Public |
| `/login` | Split Sign In, Registration & Password Reset portal with instant role quick-access | Public |
| `/jobs` & `/jobs/[slug]` | Filterable job catalog, detailed vacancy pages & drag-and-drop CV application modal | Public |
| `/candidate/applications` | Candidate timeline stepper, meeting links & offer acceptance/decline controls | Candidate, Admin |
| `/pipeline` | Interactive Kanban workspace with search, KPI pills, stage transitions & detail modal | Admin, Recruiter, Manager |
| `/dashboard` | Recruitment funnel velocity, vacancy distribution, KPI cards & audit trail | Admin, Recruiter, Manager |
| `/dashboard/jobs` | Vacancy creation, publish/close controls & applicant volume overview | Admin, Recruiter, Manager |
| `/dashboard/interviews` | Multi-round interview scheduler, reschedule/cancel flows & 1–5 scorecards | Admin, Recruiter, Manager |
| `/dashboard/offers` | Compensation offer composer, managerial approvals & employee conversion tracker | Admin, Recruiter, Manager |
| `/dashboard/employees` | Searchable employee directory with department & status filters | Admin, Recruiter, Manager |
| `/dashboard/onboarding` | Employee selector, checklist initializer & live task completion tracker | Admin, Recruiter, Manager |
| `/dashboard/leaves` | Leave request queue with balance validation & approve/reject controls | Admin, Recruiter, Manager |
| `/dashboard/attendance` | Live clock check-in/check-out console & today's workforce attendance table | Admin, Recruiter, Manager |
| `/dashboard/reports` | Stage conversion table with visual bars & downloadable CSV exports | Admin, Recruiter, Manager |
| `/dashboard/notifications` | Filterable communications log (`ALL`, `UNREAD`, `INTERVIEWS`, `OFFERS`) | Admin, Recruiter, Manager |
| `/dashboard/settings` | AI threshold configuration, department registry & GDPR retention/audit logs | Admin, Recruiter, Manager |
| `/dashboard/profile` | Account profile form, password rotation & GDPR export/deletion controls | Admin, Recruiter, Manager |

</details>

<details>
<summary><strong>5. Security, Hardening & Windows Notes</strong></summary>

- **Validation & Authorization**: Global NestJS `ValidationPipe` (`whitelist`, `transform`, `forbidNonWhitelisted`), Passport JWT verification, `@Roles()` route enforcement, and `bcryptjs` (`10` salt rounds) password hashing.
- **Upload Controls**: Resume endpoints enforce document MIME/extension validation (`.pdf`, `.doc`, `.docx`) and strict payload size limits.
- **Windows Path Handling (`&`)**: If running in directories whose path includes `&` (e.g., `AI-Powered Recruitment & HR Management System`), package scripts invoke local binaries directly through Node (`node node_modules/...`) to avoid Windows command shell splitting.
- **Isolated Production Verification**: Running `NEXT_DIST_DIR='.next-build' npm run build` inside `frontend/` lets you run a full Next.js production build without interfering with an active `next dev` `.next` directory.

</details>

---

## License

This project is released under the **[MIT License](LICENSE)**.
