# 🚀 ProductivityAI — Smart Productivity Hub

An **AI-powered productivity platform** with task management, habit tracking, goal setting, calendar scheduling, and an intelligent AI assistant.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend (Next.js App)** | Next.js 16, React 18, CSS Modules |
| **Frontend (React Standalone)** | React 18 + Vite (in `frontend/`) |
| **Backend API** | Django REST Framework (in `backend/`) |
| **Auth & Database** | Firebase (Firestore + Auth) |
| **AI Assistant** | NVIDIA NIM API (Llama 3.3 Nemotron) |
| **Email** | Nodemailer (SMTP) |
| **Deployment** | Vercel (Next.js) |

---

## 📁 Project Structure

```
productivity-ai-v2/
├── src/                    # Next.js App (production)
│   ├── app/
│   │   ├── (app)/          # Protected pages (dashboard, tasks, habits, goals, ai, analytics, calendar, settings)
│   │   ├── (auth)/         # Auth pages (login)
│   │   └── api/            # Next.js API routes (tasks, habits, goals, events, ai, email, cron)
│   ├── components/         # Shared components (Sidebar, TaskModal, EventModal, etc.)
│   ├── context/            # AppContext — global state (Firebase data)
│   └── lib/                # Firebase SDK initialization
│
├── frontend/               # React + Vite standalone app
│   └── src/                # Pages, components, context (for Django API integration)
│
├── backend/                # Django REST API
│   ├── api/                # Models, Views, Serializers, URLs
│   ├── config/             # Django settings & URL config
│   └── requirements.txt    # Python dependencies
│
└── .env.example            # Environment variable template
```

---

## ⚡ Quick Start

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/productivity-ai-v2.git
cd productivity-ai-v2
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Fill in your Firebase, NVIDIA API key, and SMTP credentials
```

### 3. Install & run Next.js app
```bash
npm install
npm run dev
# Opens at http://localhost:3000
```

### 4. Run Django backend (optional)
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
# API at http://localhost:8000
```

### 5. Run React frontend (optional)
```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

---

## 🔑 Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_FIREBASE_*` | Firebase project config (from Firebase Console) |
| `NVIDIA_API_KEY` | NVIDIA NIM API key for AI assistant |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` | Email SMTP credentials |
| `CRON_SECRET` | Secret token for cron job endpoint |

---

## ✨ Features

- 📋 **Smart Task Management** — priority, categories, subtasks, due dates
- 🎯 **Habit Tracking** — streaks, progress rings, daily logging
- 🏆 **Goal Setting** — milestones, categories, progress tracking
- 📅 **Calendar** — meeting scheduler, event management
- 🤖 **AI Assistant** — create tasks/habits/goals/meetings via voice or text
- 📊 **Analytics** — productivity insights, charts, efficiency metrics
- ⚙️ **Settings** — profile, preferences, dashboard widget toggles
- 📧 **Email Digests** — daily AI summary emails

---

## 🚀 Deploy to Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → Import project
3. Add all environment variables from `.env.example`
4. Deploy — Vercel auto-detects Next.js

---

## 📄 License

MIT
