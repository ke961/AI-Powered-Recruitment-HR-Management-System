# HireFlow AI — Enterprise Recruitment (ATS) & HR Management Platform

<p align="center">
  <img src="https://img.shields.io/badge/Architecture-Modular%20Microservices-8b5cf6?style=for-the-badge" alt="Architecture" />
  <img src="https://img.shields.io/badge/Theme-Dark%20Obsidian%20%2B%20Electric%20Violet-7c3aed?style=for-the-badge" alt="Theme" />
  <img src="https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Frontend-Next.js%2015.1-000000?logo=nextdotjs&logoColor=white" alt="Next.js 15.1" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/UI-React%2019-20232a?logo=react&logoColor=61DAFB" alt="React 19" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%203.4-0f172a?logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS" /></a>
  <a href="https://nestjs.com/"><img src="https://img.shields.io/badge/Backend-NestJS%2012-E0234E?logo=nestjs&logoColor=white" alt="NestJS 12" /></a>
  <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/AI%20Engine-FastAPI-009688?logo=fastapi&logoColor=white" alt="FastAPI" /></a>
  <a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/ORM-Prisma%206-2D3748?logo=prisma&logoColor=white" alt="Prisma" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/Database-PostgreSQL%2016%20%2F%20SQLite-336791?logo=postgresql&logoColor=white" alt="PostgreSQL or SQLite" /></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Container-Docker%20Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose" /></a>
</p>

**HireFlow AI** is an end-to-end **Applicant Tracking System (ATS)** and **Human Resource Information System (HRIS)** combining a Dark Obsidian **Next.js 15** web interface, a modular **NestJS 12** REST API backed by **Prisma ORM**, and a **FastAPI** resume intelligence microservice. Designed around human-in-the-loop AI ethics, every automated compatibility score is explainable, overridable, and audit-logged—while accepted job offers automatically provision active employee records.

---

## Table of Contents

1. [Executive Overview](#1-executive-overview)
2. [System Architecture](#2-system-architecture)
3. [Core Capabilities](#3-core-capabilities)
4. [Explainable & Ethical AI Screening](#4-explainable--ethical-ai-screening)
5. [Database Architecture](#5-database-architecture)
6. [Role-Based Access Control (RBAC)](#6-role-based-access-control-rbac)
7. [Project Structure](#7-project-structure)
8. [REST API Reference](#8-rest-api-reference)
9. [Frontend Routes & Design System](#9-frontend-routes--design-system)
10. [Quickstart & Deployment](#10-quickstart--deployment)
11. [Seeded Sandbox Accounts & Walkthrough](#11-seeded-sandbox-accounts--walkthrough)
12. [Testing & Verification](#12-testing--verification)
13. [Security, Compliance & Troubleshooting](#13-security-compliance--troubleshooting)
14. [License](#14-license)

---

## 1. Executive Overview

Hiring teams and HR departments frequently struggle with disconnected spreadsheets, opaque black-box resume filters, manual scorecard tracking, and broken handoffs between recruiting and onboarding. HireFlow AI unifies the entire employee lifecycle in one auditable workspace:

| Legacy Workflow | HireFlow AI Approach |
| :--- | :--- |
| Manual scanning of PDF/DOCX resumes across folders | **FastAPI CV extraction** (`pypdf` & `python-docx`) with automated skill identification |
| Unexplained pass/fail AI rejections | **Transparent 40–98% compatibility scores** with matched vs. missing skills and mandatory recruiter review |
| Scattered email threads for hiring stages | **Interactive Kanban pipeline** with drag-and-drop transitions, search, KPI strip, and statutory rejection classifications |
| Ad-hoc interview notes | **Structured 1–5 evaluation scorecards** across Technical, Behavioral, Communication, and Problem Solving |
| Duplicate data entry after hiring | **Automatic Employee provisioning** on offer acceptance with initialized onboarding checklists and leave balances |

---

## 2. System Architecture

HireFlow AI separates presentation, domain orchestration/RBAC, and document NLP into three independent services connected over REST:

```mermaid
graph TD
    subgraph ClientTier ["Client Tier — Port 3001"]
        Web["Next.js 15.1 App Router<br/>React 19 • Tailwind CSS • Obsidian UI"]
    end

    subgraph ApiTier ["Core Domain API — Port 3000"]
        Backend["NestJS 12 REST API<br/>Passport JWT • RBAC Guards • Swagger"]
    end

    subgraph AiTier ["AI Microservice — Port 8000"]
        AIService["FastAPI Python 3.11<br/>pypdf • python-docx • Skill Scorer"]
    end

    subgraph DataTier ["Persistence & Storage"]
        DB[("SQLite (Dev) / PostgreSQL 16 (Docker)<br/>Prisma ORM 6")]
        Cache[("Redis 7 (Docker Compose)")]
        Uploads[("uploads/ Resume Storage")]
    end

    Web -->|"REST + Bearer JWT"| Backend
    Backend -->|"Typed Queries"| DB
    Backend -->|"CV Upload & Retrieval"| Uploads
    Backend -->|"POST /extract-text & /analyze"| AIService
    Backend -.->|"Cache Infrastructure"| Cache
```

### Human-in-the-Loop AI Screening Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant Web as Next.js UI
    participant API as NestJS API
    participant FS as Local Uploads
    participant AI as FastAPI AI Engine
    actor Recruiter

    Candidate->>Web: Upload Resume (PDF/DOCX) & Submit Cover Letter
    Web->>API: POST /api/uploads/resume
    API->>FS: Persist validated resume file
    Web->>API: POST /api/applications/apply
    API-->>Web: Application Created (stage: APPLIED)

    Recruiter->>Web: Open Kanban Card & Trigger AI Screen
    Web->>API: POST /api/ai-screening/trigger/:applicationId
    API->>AI: POST /analyze (resumeText, jobTitle, jobSkills, jobDescription)
    AI-->>API: Match Score, Matched/Missing Skills, Strengths, Explanation
    API-->>Web: Store AIAnalysis (humanReviewStatus: PENDING)

    Recruiter->>Web: Review Evidence Modal
    alt Approve Assessment
        Recruiter->>API: PATCH /api/ai-screening/:applicationId/override (APPROVED)
    else Override Recommendation
        Recruiter->>API: PATCH /api/ai-screening/:applicationId/override (OVERRIDDEN)
    end
    API-->>Web: AuditLog Updated • Candidate Ready for Stage Advancement
```

---

## 3. Core Capabilities

### Phase 1 — AI-Powered Applicant Tracking System (ATS)

- **JWT Auth & Multi-Tier RBAC**: Account registration, sign-in, password reset token workflow, and `10`-round `bcryptjs` hashing secured via `JwtAuthGuard` and `RolesGuard`.
- **Job Requisitions**: Full lifecycle (`DRAFT`, `PUBLISHED`, `CLOSED`), employment types (`FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP`, `REMOTE`), salary ranges, target tech stack tags, and slugified career URLs.
- **Public Career Portal**: Debounced keyword search, department filter chips, commitment type filters, and drag-and-drop CV upload modal.
- **Interactive Kanban Pipeline**: Tracks active candidates across 7 board columns (`APPLIED`, `SCREENING`, `SHORTLISTED`, `INTERVIEW`, `OFFER`, `HIRED`, `REJECTED`) plus candidate-initiated `WITHDRAWN`, featuring live candidate/skill search, average AI match KPI pill, drag-over highlights, quick stage arrows, and statutory rejection reason capture.
- **Multi-Round Interviews & Scorecards**: Round scheduling (`SCREENING`, `TECHNICAL`, `BEHAVIORAL`, `HR`, `FINAL`) with virtual meeting links, reschedule/cancellation tracking, and structured 1–5 competency scorecards (`STRONG_HIRE`, `HIRE`, `NO_HIRE`, `STRONG_NO_HIRE`).
- **Offer Lifecycle & Automated Hiring**: Offer creation (`DRAFT`, `APPROVED`, `SENT`, `ACCEPTED`, `DECLINED`), candidate response portal, and **automatic conversion** into an active `Employee` record (`EMP-XXXX`) once accepted.
- **Notification Center**: In-app notification bell with unread badges and filterable event feed (`ALL`, `UNREAD`, `INTERVIEWS`, `OFFERS`).

### Phase 2 — HR Operations & Workforce Management (HRIS)

- **Filterable Employee Directory**: Search by employee name, code, designation, or email alongside department dropdown and status pill filters (`ALL`, `ACTIVE`, `ON_LEAVE`, `PROBATION`).
- **Employee Onboarding Checklists**: Standard 5-task onboarding initializer and custom task toggles with real-time completion progress bars.
- **Leave Management**: Employee leave applications (`ANNUAL`, `SICK`, `CASUAL`, `UNPAID`), tracked quota balances (`LeaveBalance`), and manager/admin approval queues.
- **Daily Attendance Tracker**: Live workstation clock, one-click daily check-in/check-out buttons, grace-period status (`PRESENT`, `LATE`, `HALF_DAY`, `ABSENT`), and daily workforce logs.
- **Reports & CSV Exports**: Stage conversion funnel table with visual conversion progress bars and downloadable CSV reports for applications and jobs.
- **Compliance & GDPR Governance**: Company AI threshold settings, department management, immutable `AuditLog` ledger, retention policies, and self-service GDPR data export & deletion requests.

---

## 4. Explainable & Ethical AI Screening

The Python microservice (`ai-service/`) assists recruiters without ever making autonomous rejection decisions:

1. **Document Parsing (`extractor.py`)**: Extracts text from `.pdf` (`pypdf`) and `.docx` (`python-docx`) uploads, identifies technical/domain skills, and estimates years of experience.
2. **Transparent Match Scoring (`scorer.py`)**: Evaluates explicitly listed job skills plus skills detected inside the job description against candidate skills and resume text:
   - Computes `match_ratio = matched_count / max(total_requirements, 1)`
   - Applies base weighting `int(match_ratio * 70 + 20)` plus a `+8` bonus when the target job title matches resume text, clamped to **40–98%**
   - Outputs structured `skillsMatched`, `skillsMissing`, `experienceMatch` (`HIGH`/`MEDIUM`/`LOW`), `strengths`, `redFlags`, and human-readable `matchExplanation`
3. **Human Override Authority**: Every `AIAnalysis` starts in `PENDING` state until an authorized recruiter or hiring manager marks it `APPROVED` or `OVERRIDDEN`, writing an immutable entry into `AuditLog`.

---

## 5. Database Architecture

Managed through **Prisma ORM 6** (`backend/prisma/schema.prisma`), supporting SQLite for zero-setup local development and PostgreSQL 16 under Docker Compose.

```mermaid
erDiagram
    User ||--o| CandidateProfile : owns
    User ||--o| Employee : becomes
    User ||--o{ JobPosting : creates
    User ||--o{ Notification : receives
    User ||--o{ AuditLog : triggers

    Company ||--o{ Department : organizes
    Company ||--o| CompanySetting : configures
    Department ||--o{ JobPosting : categorizes

    JobPosting ||--o{ Application : receives
    CandidateProfile ||--o{ Application : submits

    Application ||--o| AIAnalysis : evaluated_by
    Application ||--o{ Interview : schedules
    Application ||--o| Offer : produces
    Interview ||--o{ Scorecard : collects

    Employee ||--o{ OnboardingTask : completes
    Employee ||--o| LeaveBalance : tracks
    Employee ||--o{ LeaveRequest : requests
    Employee ||--o{ AttendanceRecord : logs
```

---

## 6. Role-Based Access Control (RBAC)

| Feature / Workspace Area | Admin | Recruiter | Hiring Manager | Candidate |
| :--- | :---: | :---: | :---: | :---: |
| Executive HR Dashboard & Funnel KPIs | Yes | Yes | Yes | No |
| Publish & Manage Job Requisitions | Yes | Yes | View | Public Board |
| Interactive Kanban Pipeline & Stage Moves | Yes | Yes | Yes | No |
| Trigger & Override AI Resume Screening | Yes | Yes | View | No |
| Schedule Interviews & Submit Scorecards | Yes | Yes | Yes | No |
| Create / Send Offers & Approve | Yes | Yes | Yes | Accept / Decline |
| Employee Directory & Onboarding Checklists | Yes | Yes | Yes | No |
| Leave Approvals & Daily Attendance Logs | Yes | Yes | Yes | No |
| Analytics Reports & CSV Exports | Yes | Yes | Yes | No |
| Organization Settings, Departments & Audit Logs | Yes | No | No | No |
| Personal Applications, Interview Links & Offers | Admin Preview | — | — | Yes |

---

## 7. Project Structure

```text
AI-Powered Recruitment & HR Management System/
├── docker-compose.yml              # Full 5-container stack (Postgres, Redis, AI, Backend, Frontend)
├── LICENSE                         # MIT License
├── README.md
│
├── ai-service/                     # FastAPI Resume Extraction & Scoring Microservice (Port 8000)
│   ├── main.py                     # FastAPI app initialization & CORS middleware
│   ├── routes.py                   # /health, /extract-text, /analyze endpoints
│   ├── schemas.py                  # Pydantic request/response contracts
│   ├── extractor.py                # PDF/DOCX parsing & skill/experience extraction
│   ├── scorer.py                   # Explainable scoring algorithm & gap explanation builder
│   ├── templates.py                # HTML service status landing view
│   ├── test_ai_service.py          # Python unit tests
│   ├── requirements.txt
│   └── Dockerfile
│
├── backend/                        # NestJS 12 Domain API (Port 3000)
│   ├── prisma/
│   │   ├── schema.prisma           # 19-model relational schema
│   │   └── seed.ts                 # Idempotent demo data & role seeding
│   ├── test/
│   │   └── smoke-test.ts           # End-to-end API integration smoke test
│   └── src/
│       ├── main.ts                 # Global '/api' prefix, ValidationPipe, Swagger '/api/docs'
│       ├── app.module.ts
│       ├── prisma/                 # Global PrismaService module
│       ├── common/                 # Decorators (@Roles, @Public, @CurrentUser), Guards, Enums
│       └── modules/                # 18 feature modules with separated controllers, services & DTOs
│           ├── ai-screening/
│           ├── applications/
│           ├── attendance/
│           ├── auth/
│           ├── candidates/
│           ├── compliance/
│           ├── dashboard/
│           ├── employees/
│           ├── interviews/
│           ├── jobs/
│           ├── leaves/
│           ├── notifications/
│           ├── offers/
│           ├── onboarding/
│           ├── reports/
│           ├── settings/
│           ├── uploads/
│           └── users/
│
└── frontend/                       # Next.js 15.1 + React 19 App (Port 3001)
    ├── next.config.mjs             # Configurable distDir & remote image domains
    ├── tailwind.config.ts          # Dark Obsidian & Electric Violet tokens + animation keyframes
    └── src/
        ├── app/                    # 19 App Router views + favicon icon.svg
        ├── components/             # Separated UI shells, domain modals, tabs, skeletons & cards
        ├── constants/              # Pipeline stages & seeded sandbox profiles
        ├── context/                # AuthContext & Toast/Confirm FeedbackContext
        ├── lib/                    # Modular API clients, HTTP wrapper & defensive formatters
        └── types/                  # TypeScript interfaces for Users, Jobs & Applications
```

---

## 8. REST API Reference

Interactive Swagger/OpenAPI docs are served when the backend is running at **`http://localhost:3000/api/docs`**, and FastAPI docs at **`http://localhost:8000/docs`**.

| Domain | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **Jobs** | `GET /api/jobs/public`, `GET /api/jobs/public/:slug`, `GET /api/jobs`, `POST /api/jobs`, `GET/PUT /api/jobs/:id`, `PATCH /api/jobs/:id/status`, `DELETE /api/jobs/:id` |
| **Applications** | `POST /api/uploads/resume`, `POST /api/applications/apply`, `GET /api/applications/my-applications`, `PATCH /api/applications/:id/withdraw`, `GET /api/applications`, `GET /api/applications/job/:jobId`, `GET /api/applications/:id`, `PATCH /api/applications/:id/stage`, `POST /api/applications/:id/notes` |
| **AI Screening** | `POST /api/ai-screening/trigger/:applicationId`, `GET /api/ai-screening/:applicationId`, `PATCH /api/ai-screening/:applicationId/override`, `POST /api/ai-screening/webhook` |
| **Interviews** | `POST /api/interviews/schedule`, `GET /api/interviews`, `GET /api/interviews/:id`, `PATCH /api/interviews/:id/status`, `POST /api/interviews/:id/scorecard` |
| **Offers** | `POST /api/offers`, `GET /api/offers`, `GET /api/offers/:id`, `PATCH /api/offers/:id/status`, `PATCH /api/offers/:id/respond` |
| **HRIS & People** | `GET /api/employees`, `GET /api/employees/me`, `GET/PATCH /api/employees/:id`, `GET /api/onboarding/employee/:employeeId`, `POST /api/onboarding/employee/:employeeId/initialize`, `POST /api/onboarding/task`, `PATCH /api/onboarding/task/:taskId/toggle` |
| **Time & Leaves** | `POST /api/leaves/apply`, `GET /api/leaves/my-leaves`, `GET /api/leaves`, `PATCH /api/leaves/:id/review`, `POST /api/attendance/check-in`, `POST /api/attendance/check-out`, `GET /api/attendance/today`, `GET /api/attendance/monthly/:employeeId` |
| **Analytics & Settings** | `GET /api/dashboard/metrics`, `GET /api/reports/summary`, `GET /api/reports/export/applications`, `GET /api/reports/export/jobs`, `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`, `GET/PATCH /api/settings/company`, `GET/POST /api/settings/departments`, `GET /api/compliance/audit-logs`, `POST /api/compliance/export`, `POST /api/compliance/request-deletion` |
| **AI Engine (`:8000`)** | `GET /health`, `POST /extract-text`, `POST /analyze` |

---

## 9. Frontend Routes & Design System

The frontend (`frontend/src/app/`) uses a **Dark Obsidian Mode (`#07090e`) + Electric Violet (`#8b5cf6`)** theme with custom keyframes (`spring-in`, `float-slow`, `gradient-x`, `pulse-glow`, `animate-stagger`), route-level `<AuthGuard>` protection, dark skeleton loading states, and accessibility support (`suppressHydrationWarning`, keyboard `Escape` modals, and `prefers-reduced-motion`).

| Route | Purpose |
| :--- | :--- |
| `/` | Executive hero showcase, animated Explainable AI match card preview & 1-click role sandbox |
| `/login` | 12-column split Sign In / Register / Password Reset portal with instant role quick-access |
| `/jobs` & `/jobs/[slug]` | Public career listings with debounced search, filters, job specs & CV upload modal |
| `/candidate/applications` | Candidate timeline stepper, virtual meeting links & interactive offer response card |
| `/pipeline` | Interactive Kanban board with live search, AI match KPI strip, drag-and-drop & evaluation modal |
| `/dashboard` | HR Intelligence KPI cards, funnel velocity bars, recruiter leaderboard & audit feed |
| `/dashboard/jobs` | Vacancy creation modal, publish/close controls & requisition management |
| `/dashboard/interviews` | Interview round scheduler, virtual links, reschedule/cancel modals & 1–5 scorecards |
| `/dashboard/offers` | Compensation offer composer, managerial approvals & employee conversion status |
| `/dashboard/employees` | Searchable staff directory with department dropdown, status pills & monogram badges |
| `/dashboard/onboarding` | Employee selector, checklist initializer & live completion progress bar |
| `/dashboard/leaves` & `/dashboard/attendance` | Leave approval ledger & real-time daily check-in/out clock tracker |
| `/dashboard/reports` | Stage conversion progress bars & CSV download triggers |
| `/dashboard/notifications`, `/settings`, `/profile` | Notification inbox, AI threshold slider, department config, GDPR audit ledger & password/data controls |

---

## 10. Quickstart & Deployment

### Method A: Zero-Config Local Development (SQLite)

Run all three services locally with zero external database setup:

#### 1. Clone & Start the NestJS Backend (`http://localhost:3000`)

```bash
git clone https://github.com/ke961/AI-Powered-Recruitment-HR-Management-System.git
cd "AI-Powered-Recruitment-HR-Management-System/backend"

npm install
npm run prisma -- db push
npm run seed
npm run start:dev
```

#### 2. Start the FastAPI AI Microservice (`http://localhost:8000`)

Open a second terminal:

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

#### 3. Start the Next.js Frontend (`http://localhost:3001`)

Open a third terminal:

```bash
cd "AI-Powered-Recruitment-HR-Management-System/frontend"
npm install
npm run dev
```

Visit **`http://localhost:3001`** in your browser.

---

### Method B: Full-Stack Docker Compose (PostgreSQL 16 & Redis 7)

Run PostgreSQL 16, Redis 7, FastAPI AI, NestJS Backend, and Next.js 15 together:

```bash
docker compose up --build
```

- **Web App**: `http://localhost:3001`
- **Backend API & Swagger**: `http://localhost:3000/api` (`http://localhost:3000/api/docs`)
- **AI Microservice**: `http://localhost:8000` (`http://localhost:8000/docs`)
- **PostgreSQL / Redis**: `localhost:5432` / `localhost:6379`

Stop containers with `docker compose down`.

---

## 11. Seeded Sandbox Accounts & Walkthrough

`backend/prisma/seed.ts` seeds accounts for every role tier (also accessible from the navbar **Role Switcher** and landing/login sandbox cards):

> **Demo Password**: `Password123!`

| Role | Name | Email | Focus Area |
| :--- | :--- | :--- | :--- |
| `ADMIN` | Sarah Vance | `admin@hireflow.ai` | Full platform governance, departments, GDPR logs, analytics, ATS & HRIS |
| `RECRUITER` | Marcus Sterling | `recruiter@hireflow.ai` | Requisitions, Kanban pipeline, AI screening, interview scheduling & offers |
| `HIRING_MANAGER` | Elena Rostova | `manager@hireflow.ai` | Pipeline review, interview scorecards, department approvals |
| `CANDIDATE` | Alex Chen | `alex.chen@hireflow.ai` | Job search, resume upload, status tracking & offer acceptance |

### End-to-End Verification Flow

1. Open `/jobs`, select an open role, upload a `.pdf`/`.docx` resume, and submit an application.
2. Switch to **Recruiter** via `/login` or the navbar **Role Switcher** and open `/pipeline`.
3. Click the candidate card to trigger or inspect **Explainable AI** skill matching and log **Approve** or **Override**.
4. Move the candidate across stages (`SCREENING` → `SHORTLISTED` → `INTERVIEW`), schedule a session at `/dashboard/interviews`, and submit a scorecard.
5. Create and dispatch an offer at `/dashboard/offers`.
6. Switch to **Candidate** (`/candidate/applications`) and accept the offer—Alex Chen is automatically converted into an active employee record visible in `/dashboard/employees` and `/dashboard/onboarding`.

---

## 12. Testing & Verification

- **Backend Integration Smoke Test**:
  ```bash
  cd backend
  npm run build
  npm test
  ```
- **AI Microservice Unit Tests**:
  ```bash
  cd ai-service
  python test_ai_service.py
  ```
- **Frontend Typecheck & Production Build**:
  ```bash
  cd frontend
  node node_modules/typescript/bin/tsc --noEmit
  npm run build
  ```

---

## 13. Security, Compliance & Troubleshooting

- **Strict Validation & Guards**: Global NestJS `ValidationPipe` (`whitelist`, `transform`, `forbidNonWhitelisted`), `@Roles()` authorization decorators, and parameterized Prisma queries.
- **Upload Safety**: Resume uploads validate allowed document formats (`.pdf`, `.doc`, `.docx`) and enforce file size limits.
- **Auditability & Privacy**: AI overrides, stage transitions, offers, leave decisions, and GDPR export/deletion requests are persisted to `AuditLog` and `DataExportRequest`.
- **Windows Path Note (`&`)**: If running scripts inside a directory path containing `&` (such as `AI-Powered Recruitment & HR Management System`), package scripts invoke binaries directly via `node node_modules/...` to prevent Windows shell command splitting.
- **Port Conflict**: If ports `3000`, `3001`, or `8000` are busy on Windows, inspect owning processes with `Get-NetTCPConnection -LocalPort <port>`.

---

## 14. License

Licensed under the **[MIT License](LICENSE)**.
