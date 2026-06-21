# How to Run QuizGenius

## Quick Start

### 1. Backend (FastAPI)

Open terminal in `backend` directory:

```bash
cd backend
pip install -r requirements.txt
python seed.py  # Seeds demo accounts
python -c "from app.database import init_db; init_db(); print('DB ready')"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**API Docs:** http://localhost:8000/docs  
**Health Check:** http://localhost:8000/health

### 2. Frontend (React + Vite)

Open another terminal in `frontend` directory:

```bash
cd frontend
npm install
npm run dev
```

**App:** http://localhost:5173

### Demo Login Credentials

**Teacher Account**
- Email: `teacher@quizgenius.com`
- Password: `teacher123`
- Access: Teacher dashboard, quiz creation, analytics

**Student Account**
- Email: `student@quizgenius.com`
- Password: `student123`
- Access: Student dashboard, quiz attempts

## Database

- SQLite database file: `backend/quizgenius.db`
- Re-run `python seed.py` to reset demo accounts
- Tables are auto-created on startup via `init_db()`

## Features Implemented

### Backend (API)
- ✅ JWT authentication (register/login)
- ✅ Teacher routes: create/read/update/delete quizzes, analytics, dashboard metrics
- ✅ Student routes: list quizzes, start quiz, submit, view results
- ✅ CORS configured for localhost:5173
- ✅ Database seeding with demo accounts

### Frontend (UI)
- ✅ Home page with hero, features (6 cards), how it works (4 steps), stats, testimonials
- ✅ Pricing page with monthly/annual toggle, 3 pricing tiers, feature table, FAQ accordion
- ✅ About page with mission, timeline, team, 4-agent architecture diagram
- ✅ Contact page with form, info cards, social links, success toast
- ✅ Login & Register pages with role selection
- ✅ Teacher Dashboard: sidebar, metric cards, activity chart, recent feed
- ✅ Teacher Upload: PDF drag & drop, AI processing animation, quiz config form
- ✅ Teacher Quizzes: search, filters, table with actions, pagination
- ✅ Teacher Analytics: bar, pie, and line charts with CSV export
- ✅ Student Dashboard: available quizzes, recent results, metrics
- ✅ Quiz Attempt: fullscreen, timer (color changes), question palette, prev/next
- ✅ Quiz Results: animated score ring, per-question review, retry button
- ✅ Dark/light mode toggle (persisted)
- ✅ Loading skeletons, error toasts, smooth animations (Framer Motion)

## Tech Stack

**Backend**
- FastAPI 0.108
- SQLAlchemy 2.0
- SQLite (default, changeable via DATABASE_URL)
- python-jose (JWT)
- passlib (bcrypt)

**Frontend**
- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3.4
- Framer Motion 10
- Recharts 2
- Lucide React (icons)
- React Router 6
- Axios (API)
- React Hot Toast (notifications)

## Configuration

### Backend Environment Variables (.env)
```env
DATABASE_URL=sqlite:///./quizgenius.db
SECRET_KEY=your-secret-key-here
```

### Frontend Environment Variables (.env)
```env
VITE_API_URL=http://localhost:8000
```

## Troubleshooting

### Backend won't start
- Ensure Python 3.10+ is installed
- Run `pip install -r requirements.txt` again
- Check if port 8000 is already in use

### Frontend won't start
- Ensure Node.js 18+ is installed
- Run `npm install` again
- Check if port 5173 is already in use

### API calls failing
- Confirm backend is running on port 8000
- Check browser console for CORS errors
- Verify `VITE_API_URL` is set correctly

### Database errors
- Delete `quizgenius.db` and re-run `init_db()`
- Ensure `DATABASE_URL` format is correct

## Project Structure

```
QuizeGenius/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── __init__.py
│   │   ├── models/__init__.py
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── teacher.py
│   │   │   └── student.py
│   │   ├── schemas/__init__.py
│   │   └── utils/
│   │       ├── auth.py
│   │       └── __init__.py
│   ├── seed.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── Skeleton.tsx
│   │   ├── contexts/
│   │   │   ├── ThemeContext.tsx
│   │   │   └── AuthContext.tsx
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Pricing.tsx
│   │   │   ├── About.tsx
│   │   │   ├── Contact.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── teacher/
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── Upload.tsx
│   │   │   │   ├── Quizzes.tsx
│   │   │   │   └── Analytics.tsx
│   │   │   └── student/
│   │   │       ├── Dashboard.tsx
│   │   │       ├── QuizAttempt.tsx
│   │   │       └── QuizResults.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   ├── utils/api.ts
│   │   └── env.d.ts
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env
├── README.md
└── .gitignore
```

## Next Steps

- Add real AI agent integration (currently mock)
- Add file upload handling with actual PDF processing
- Implement role-based access control in frontend
- Add quiz preview mode
- Add bulk question import
- Add real-time notifications
- Add email verification
- Add password reset flow
- Deploy to production

---

Made with ❤️ by the QuizGenius team
