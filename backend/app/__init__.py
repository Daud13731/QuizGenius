from fastapi import FastAPI
from app.routes import auth, teacher, student
from app.database import init_db, engine

# Initialize database
init_db()

app = FastAPI(
    title="QuizGenius API",
    description="AI-powered quiz generation platform",
    version="1.0.0"
)

# Include routers
app.include_router(auth.router)
app.include_router(teacher.router)
app.include_router(student.router)

@app.get("/")
def read_root():
    return {"message": "QuizGenius API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
