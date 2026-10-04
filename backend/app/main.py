from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db, engine
from app.routes import auth, teacher, student, public, subscription
import os

# Create tables on startup
init_db()

app = FastAPI(
    title="QuizGenius API",
    description="AI-powered quiz generation platform",
    version="1.0.0"
)

# CORS configuration
cors_origins_env = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(teacher.router)
app.include_router(student.router)
app.include_router(public.router)
app.include_router(subscription.router)

@app.get("/")
def read_root():
    return {"message": "QuizGenius API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
