# Focus Pro — AI-Powered Student Operating System (`REPORT.md`)

## 1. Executive Summary
**Focus Pro** (also deployable as **ApexFocus OS** or **FocusFlow AI**) is an all-in-one, full-stack Academic & Productivity Operating System engineered for university and high-school students. It unifies AI academic tutoring, spaced-repetition flashcards, Pomodoro focus tracking, real-time collaborative study rooms, coursework and syllabus automation, habit tracking, career placement pipelines, and student finance management into a single cohesive platform.

---

## 2. Suggested Repository Names & GitHub Descriptions

### Top Project Name Ideas
1. **`focus-pro-os`** *(Recommended)* — Clean, memorable, and positions the app as a complete Student Operating System.
2. **`scholar-pulse-ai`** — Emphasizes real-time academic intelligence, study telemetry, and AI tutoring.
3. **`cortex-student-os`** — Highlights cognitive science, active recall, and second-brain note-taking.
4. **`zenith-study-hub`** — Conveys peak academic performance, collaborative study rooms, and gamified XP progression.
5. **`lumina-academic-ai`** — Modern SaaS branding suited for an AI-assisted student productivity suite.

### Ready-to-Use GitHub Repository Descriptions
- **Short Description (for GitHub "About" sidebar, < 160 chars):**
  > Full-stack AI Student Operating System featuring Gemini academic tutoring, real-time WebSocket study rooms, spaced-repetition flashcards, and syllabus automation.
- **Action-Oriented Description:**
  > All-in-one Student OS built with React, TypeScript, Express, and Gemini AI — uniting Pomodoro timers, active-recall flashcards, live multiplayer study rooms, and SaaS admin analytics.
- **GitHub Topics / Tags:**
  `student-os` `edtech` `gemini-ai` `productivity` `pomodoro` `spaced-repetition` `flashcards` `react` `typescript` `websockets` `fullstack` `saas`

---

## 3. System Architecture & Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 19, TypeScript, Vite, Tailwind CSS | Responsive glassmorphic workspace with dark/light modes and 6 accent themes |
| **State & Motion** | Zustand, Framer Motion (`motion/react`), Radix UI | Global Pomodoro timer state, smooth page transitions, accessible modals |
| **AI Intelligence** | Google GenAI SDK (`@google/genai`), `gemini-4-hydrogen`, `gemini-3.8-flash-lite-tts` | Server-side SSE streaming tutor, multimodal image analysis, structured JSON syllabus/task extraction, natural TTS, plus context-aware `LocalAIEngine` fallback |
| **Real-Time Collab** | WebSockets (`ws` on `/api/ws`) | Server-authoritative live study rooms, synchronized Pomodoro timers, peer presence, and shared study chat |
| **Backend & Persistence** | Node.js, Express, `tsx`, `focus-db.json` | REST APIs for multi-user authentication, cloud workspace sync, SaaS subscription billing, and admin analytics |

---

## 4. Core Modules & Features

### 4.1 Focus AI Co-Pilot & Natural Language Action Router
- **Server-Side Gemini Streaming (`/api/chat`)**: Streams step-by-step academic explanations across Calculus, Linear Algebra, Physics, Chemistry, Biology, Computer Science, and Essay Writing.
- **Multimodal Vision Support**: Students can attach lecture slides, handwritten equations, or diagrams for instant AI analysis.
- **Natural Language Workspace Actions**: Typing or speaking commands such as *"Add task Finish linear algebra homework"*, *"Create flashcards on Thermodynamics"*, *"Start a 45 minute timer"*, *"Spent 180 on coffee"*, or *"Open flashcards"* automatically executes the action in the student's workspace.
- **Structured AI Helpers (`/api/ai/structured`)**: Powers one-click **Daily Briefings**, **Syllabus Deadline Extraction**, **Brain-Dump to Task Conversion**, **Lecture Note Summarization**, and **Student Finance Coaching**.

### 4.2 Academic & Coursework Suite
- **Course & Chapter Tracker**: Track syllabus completion percentage per course with visual progress charts.
- **Assignment & Exam Trackers**: Priority-ranked deadlines with automated spaced-revision calendar block generation prior to exams.
- **Spaced-Repetition Flashcards**: SM-2 inspired active-recall flashcard decks with instant AI deck generation on any topic.
- **Academic Planner & Class Check-Ins**: Weekly timetable, GPA calculator, and automated post-class check-in prompts that convert covered topics into flashcards and homework tasks.

### 4.3 Live Multiplayer Study Rooms & Gamification
- **WebSocket Study Rooms (`CollabStudyRoom`)**: Join `General-Study-101`, `CS-Algorithms`, `Med-School-Grind`, or `Late-Night-Finals` with live peer presence, shared chat, and synchronized room timers.
- **XP, Levels & Campus Leaderboard**: Earn XP for completing tasks and focus sessions; compete on the multi-user leaderboard.

### 4.4 Multi-User SaaS & Admin Command Deck
- **Authentication**: Supports Email/Password login, one-click Student/Admin Demo logins, and Google Sign-In.
- **Subscription Tiers**: Free Trial, **Pro Monthly ($9/mo)**, **Pro Annual ($79/yr)**, and **Campus Lifetime ($149)**.
- **Admin Command Deck**: Real-time MRR/ARR revenue metrics, conversion tracking, user plan management, and global campus broadcast announcements.

---

## 5. Default Accounts & Quick Testing

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@focus.app` | `admin` | Full Student OS + Admin Command Deck (MRR/ARR analytics, user management, global broadcasts) |
| **Pro Student** | `student@focus.app` | `student` | Pre-loaded Student OS workspace with sample tasks, habits, courses, and Pro Annual status |
| **Instant Demo** | *Click "Student Demo" or "Admin Deck" on Login Screen* | *None required* | One-click instant sign-in for evaluation |

---

## 6. API Endpoints Overview

- `POST /api/auth/login` — Authenticate with email and password.
- `POST /api/auth/register` — Register a new student account with a 7-day trial.
- `POST /api/auth/google` — Authenticate or provision a user via Google OAuth profile.
- `GET /api/user/sync/:userId` & `POST /api/user/sync/:userId` — Load and persist multi-user workspace data (`tasks`, `habits`, `notes`, `exams`, `assignments`, `subjects`, `transactions`, `xp`, `streak`).
- `POST /api/subscription/upgrade` — Upgrade a user's SaaS subscription plan and log payment history.
- `GET /api/community/leaderboard` — Retrieve top students ranked by XP, streak, and focus minutes.
- `POST /api/chat` — SSE streaming and multimodal AI academic tutor with automatic workspace action detection.
- `POST /api/ai/structured` — Structured JSON/Markdown AI engine for syllabus parsing, daily briefings, note summaries, brain dumps, and financial advice.
- `POST /api/tts` — Gemini speech synthesis (`gemini-3.8-flash-lite-tts`).
- `WS /api/ws` — Real-time collaborative study room WebSocket server.
