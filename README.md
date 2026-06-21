# QuizGenius - AI-Powered Quiz Generation Platform

QuizGenius is a full-stack application that transforms PDF documents into multiple-choice quizzes using a multi-agent AI system. Built with FastAPI (backend) and React + TypeScript + Vite (frontend).

## Features

- **PDF Upload & Parsing**: Upload any PDF and extract text content
- **Multi-Agent AI**: Four specialized agents generate and validate questions
- **Adjustable Difficulty**: Choose from easy, medium, hard, or mixed
- **Instant Scoring**: Automated grading with detailed feedback
- **Teacher Dashboard**: Analytics, quiz management, student tracking
- **Student Portal**: Take quizzes, view results, track progress
- **Dark/Light Mode**: Seamless theme switching

## Tech Stack

### Backend
- FastAPI
- SQLAlchemy (SQLite by default)
- JWT Authentication
- Multi-agent AI architecture

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Lucide Icons
- React Hot Toast

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
python -m dotenv
python seed.py  # Seed demo accounts
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at http://localhost:8000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at http://localhost:5173

## Demo Accounts

### Teacher
- Email: `teacher@quizgenius.com`
- Password: `teacher123`

### Student
- Email: `student@quizgenius.com`
- Password: `student123`

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app, CORS config
│   │   ├── database.py       # DB connection + init
│   │   ├── models/           # SQLAlchemy models
│   │   ├── routes/           # API routers
│   │   │   ├── auth.py
│   │   │   ├── teacher.py
│   │   │   └── student.py
│   │   ├── schemas/          # Pydantic schemas
│   │   └── utils/            # Auth utilities
│   ├── seed.py               # Database seeder
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI
│   │   │   ├── Layout.tsx
│   │   │   └── Navbar.tsx
│   │   ├── contexts/         # React contexts
│   │   │   ├── ThemeContext.tsx
│   │   │   └── AuthContext.tsx
│   │   ├── pages/            # Route components
│   │   │   ├── Home.tsx
│   │   │   ├── Pricing.tsx
│   │   │   ├── About.tsx
│   │   │   ├── Contact.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── teacher/
│   │   │   └── student/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get current user

### Teacher
- `GET /api/v1/teacher/dashboard/metrics` - Dashboard metrics
- `POST /api/v1/teacher/quizzes` - Create quiz
- `GET /api/v1/teacher/quizzes` - List quizzes
- `GET /api/v1/teacher/quizzes/{id}` - Get quiz
- `PUT /api/v1/teacher/quizzes/{id}` - Update quiz
- `DELETE /api/v1/teacher/quizzes/{id}` - Delete quiz
- `POST /api/v1/teacher/quizzes/{id}/publish` - Publish quiz
- `GET /api/v1/teacher/analytics` - Get analytics

### Student
- `GET /api/v1/student/dashboard` - Student dashboard
- `GET /api/v1/student/quizzes` - List available quizzes
- `POST /api/v1/student/quizzes/{id}/start` - Start quiz
- `POST /api/v1/student/quizzes/{id}/submit` - Submit quiz
- `GET /api/v1/student/results/{attempt_id}` - View results

## Environment Variables

### Backend (.env)
- `DATABASE_URL` - Database connection string
- `SECRET_KEY` - JWT signing secret

## License

MIT License - feel free to use for educational purposes

## Support

For issues, contact: hello@quizgenius.com
