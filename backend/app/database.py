from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./quizgenius.db")

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Create all tables on startup
def init_db():
    Base.metadata.create_all(bind=engine)
    migrate_db(engine)

def migrate_db(engine):
    """Add new columns to existing tables if needed (for development)."""
    if "sqlite" not in str(engine.url):
        return

    with engine.connect() as conn:
        # Check if 'feedback' column exists in student_answers
        cols = conn.execute(text("PRAGMA table_info(student_answers)")).fetchall()
        column_names = [col[1] for col in cols]
        if 'feedback' not in column_names:
            conn.execute(text("ALTER TABLE student_answers ADD COLUMN feedback TEXT"))
        # Check if 'join_code' column exists in quizzes
        cols = conn.execute(text("PRAGMA table_info(quizzes)")).fetchall()
        column_names = [col[1] for col in cols]
        if 'join_code' not in column_names:
            conn.execute(text("ALTER TABLE quizzes ADD COLUMN join_code VARCHAR(10)"))
            conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS idx_quizzes_join_code ON quizzes(join_code)"))
        for column_name in ['mcq_marks', 'short_question_marks', 'long_question_marks', 'step_question_marks']:
            if column_name not in column_names:
                conn.execute(text(f"ALTER TABLE quizzes ADD COLUMN {column_name} FLOAT DEFAULT 1"))
                conn.execute(text(f"UPDATE quizzes SET {column_name} = 1 WHERE {column_name} IS NULL"))
        # Check if 'student_id' column exists in users
        cols = conn.execute(text("PRAGMA table_info(users)")).fetchall()
        column_names = [col[1] for col in cols]
        if 'student_id' not in column_names:
            conn.execute(text("ALTER TABLE users ADD COLUMN student_id VARCHAR(20)"))
            conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_student_id ON users(student_id)"))
            # Backfill existing students with IDs
            conn.execute(text("""
                UPDATE users SET student_id = 'STU-' || printf('%04d', id) WHERE role = 'student' AND student_id IS NULL
            """))
        # Check if 'steps' column exists in questions
        cols = conn.execute(text("PRAGMA table_info(questions)")).fetchall()
        column_names = [col[1] for col in cols]
        if 'steps' not in column_names:
            conn.execute(text("ALTER TABLE questions ADD COLUMN steps TEXT"))
        conn.commit()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
