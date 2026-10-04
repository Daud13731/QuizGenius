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
    with engine.connect() as conn:
        if "sqlite" not in str(engine.url):
            _migrate_postgres(conn)
        else:
            _migrate_sqlite(conn)
        conn.commit()

def _migrate_postgres(conn):
    """Non-destructive column/index additions for PostgreSQL databases."""
    cols = conn.execute(text(
        "SELECT column_name FROM information_schema.columns "
        "WHERE table_name = 'quizzes' AND table_schema = 'public'"
    )).fetchall()
    column_names = [col[0] for col in cols]
    if 'course_id' not in column_names:
        conn.execute(text("ALTER TABLE quizzes ADD COLUMN course_id INTEGER REFERENCES courses(id)"))
    conn.execute(text("CREATE INDEX IF NOT EXISTS ix_quizzes_course_id ON quizzes (course_id)"))
    _migrate_postgres_users(conn)


def _migrate_postgres_users(conn):
    """Add the teacher profile columns (profile photo + quiz defaults + plan) if missing."""
    existing = {
        row[0]
        for row in conn.execute(text(
            "SELECT column_name FROM information_schema.columns "
            "WHERE table_name = 'users' AND table_schema = 'public'"
        )).fetchall()
    }
    additions = [
        ('profile_picture', 'BYTEA'),
        ('profile_picture_mime', 'VARCHAR(50)'),
        ('profile_picture_updated_at', 'TIMESTAMP'),
        ('default_num_mcq', 'INTEGER'),
        ('default_num_short', 'INTEGER'),
        ('default_num_long', 'INTEGER'),
        ('default_difficulty', 'VARCHAR(20)'),
        ('default_time_limit', 'INTEGER'),
        # Subscription plan. Existing rows stay NULL and resolve to FREE.
        ('subscription_plan', 'VARCHAR(20)'),
    ]
    for column, column_type in additions:
        if column not in existing:
            conn.execute(text(f"ALTER TABLE users ADD COLUMN {column} {column_type}"))
    # Guard against a partially-applied migration from an earlier run.
    conn.execute(text(
        "CREATE INDEX IF NOT EXISTS ix_users_subscription_plan ON users (subscription_plan)"
    ))


def _migrate_user_profile_columns(conn, column_sql):
    """Shared helper: add the user profile/plan columns when they do not exist yet."""
    cols = conn.execute(text("PRAGMA table_info(users)")).fetchall()
    existing = {col[1] for col in cols}
    for column, column_type in column_sql:
        if column not in existing:
            conn.execute(text(f"ALTER TABLE users ADD COLUMN {column} {column_type}"))
    conn.execute(text(
        "CREATE INDEX IF NOT EXISTS ix_users_subscription_plan ON users (subscription_plan)"
    ))


_USER_PROFILE_COLUMNS_SQLITE = [
    ('profile_picture', 'BLOB'),
    ('profile_picture_mime', 'VARCHAR(50)'),
    ('profile_picture_updated_at', 'DATETIME'),
    ('default_num_mcq', 'INTEGER'),
    ('default_num_short', 'INTEGER'),
    ('default_num_long', 'INTEGER'),
    ('default_difficulty', 'VARCHAR(20)'),
    ('default_time_limit', 'INTEGER'),
    # Subscription plan. Existing rows stay NULL and resolve to FREE.
    ('subscription_plan', 'VARCHAR(20)'),
]

def _migrate_sqlite(conn):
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
    # Teacher profile: profile photo bytes + saved quiz-generation defaults
    _migrate_user_profile_columns(conn, _USER_PROFILE_COLUMNS_SQLITE)
    # Check if 'steps' column exists in questions
    cols = conn.execute(text("PRAGMA table_info(questions)")).fetchall()
    column_names = [col[1] for col in cols]
    if 'steps' not in column_names:
        conn.execute(text("ALTER TABLE questions ADD COLUMN steps TEXT"))
    # Link quizzes to a course (existing quizzes stay unassigned)
    cols = conn.execute(text("PRAGMA table_info(quizzes)")).fetchall()
    column_names = [col[1] for col in cols]
    if 'course_id' not in column_names:
        conn.execute(text("ALTER TABLE quizzes ADD COLUMN course_id INTEGER REFERENCES courses(id)"))
    conn.execute(text("CREATE INDEX IF NOT EXISTS ix_quizzes_course_id ON quizzes (course_id)"))
    # Safety net for the course enrollment table (created by create_all):
    # guarantee the unique course/student constraint exists
    conn.execute(text(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_course_enrollments_course_student "
        "ON course_enrollments (course_id, student_id)"
    ))

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
