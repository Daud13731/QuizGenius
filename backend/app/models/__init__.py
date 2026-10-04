from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Enum, Float, UniqueConstraint, LargeBinary
from sqlalchemy.orm import relationship
import datetime
import enum

from app.database import Base

class UserRole(str, enum.Enum):
    TEACHER = "teacher"
    STUDENT = "student"

class Difficulty(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"

class QuestionType(str, enum.Enum):
    MCQ = "mcq"
    TRUE_FALSE = "true_false"
    SHORT_ANSWER = "short_answer"
    LONG_ANSWER = "long_answer"
    STEP_BASED = "step_based"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    university = Column(String, nullable=True)
    department = Column(String, nullable=True)
    subject = Column(String, nullable=True)
    roll_number = Column(String, nullable=True)
    batch = Column(String, nullable=True)
    student_id = Column(String(20), unique=True, index=True, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Profile photo: one optimized image per user, stored in the database so it
    # survives logout, browser restarts and deployments (no local disk state).
    profile_picture = Column(LargeBinary, nullable=True)
    profile_picture_mime = Column(String(50), nullable=True)
    profile_picture_updated_at = Column(DateTime, nullable=True)

    # Saved quiz-generation defaults (used as the starting values in the generator)
    default_num_mcq = Column(Integer, nullable=True)
    default_num_short = Column(Integer, nullable=True)
    default_num_long = Column(Integer, nullable=True)
    default_difficulty = Column(String(20), nullable=True)
    default_time_limit = Column(Integer, nullable=True)

    # Subscription plan: 'free' | 'pro' | 'institution'.
    # Nullable on purpose - accounts that predate plans have no stored value
    # and are treated as FREE (see app/plans.py). Never null out a user row.
    subscription_plan = Column(String(20), nullable=True, index=True)

    @property
    def has_profile_picture(self) -> bool:
        return bool(self.profile_picture)

    # Relationships
    quizzes_created = relationship("Quiz", back_populates="creator", foreign_keys="Quiz.creator_id")
    quiz_attempts = relationship("QuizAttempt", back_populates="student")
    course_enrollments = relationship("CourseEnrollment", back_populates="student")

class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    subject = Column(String, index=True)
    difficulty = Column(Enum(Difficulty), default=Difficulty.MEDIUM)
    questions = relationship("Question", back_populates="quiz", cascade="all, delete-orphan")
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    # Optional: a quiz created inside a course belongs to that course.
    # Older quizzes stay unassigned (NULL) instead of being guessed.
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=True, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    time_limit = Column(Integer, nullable=True)  # in minutes
    is_published = Column(Boolean, default=False)
    join_code = Column(String(10), unique=True, nullable=True, index=True)
    mcq_marks = Column(Float, default=1, nullable=False)
    short_question_marks = Column(Float, default=1, nullable=False)
    long_question_marks = Column(Float, default=1, nullable=False)
    step_question_marks = Column(Float, default=1, nullable=False)

    # Relationships
    creator = relationship("User", back_populates="quizzes_created", foreign_keys=[creator_id])
    course = relationship("Course", back_populates="quizzes")
    attempts = relationship("QuizAttempt", back_populates="quiz", cascade="all, delete-orphan")

    def get_marks_for_type(self, question_type):
        question_type_value = question_type.value if hasattr(question_type, "value") else question_type
        if question_type_value in ["mcq", "true_false"]:
            return float(self.mcq_marks or 1)
        if question_type_value in ["short", "short_answer"]:
            return float(self.short_question_marks or 1)
        if question_type_value in ["long", "long_answer"]:
            return float(self.long_question_marks or 1)
        if question_type_value in ["step_based"]:
            return float(self.step_question_marks or 1)
        return float(self.mcq_marks or 1)

    def calculate_max_score(self):
        configured_score = sum(self.get_marks_for_type(q.question_type) for q in self.questions)
        question_points_score = sum(float(q.points or 0) for q in self.questions)
        if configured_score == len(self.questions) and question_points_score != configured_score:
            return float(question_points_score)
        return float(configured_score)

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(Text, nullable=False)
    question_type = Column(Enum(QuestionType), default=QuestionType.MCQ)
    options = Column(Text)  # JSON stored as text
    correct_answer = Column(Text, nullable=False)
    explanation = Column(Text)
    steps = Column(Text, nullable=True)  # JSON stored as text for step_based questions
    points = Column(Float, default=1)
    difficulty = Column(Enum(Difficulty), default=Difficulty.MEDIUM)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"), nullable=False)
    order = Column(Integer, default=0)

    # Relationships
    quiz = relationship("Quiz", back_populates="questions")
    student_answers = relationship("StudentAnswer", back_populates="question", cascade="all, delete-orphan")

class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"), nullable=False)
    started_at = Column(DateTime, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    score = Column(Float, nullable=True)
    max_score = Column(Float, nullable=True)
    is_completed = Column(Boolean, default=False)

    # Relationships
    student = relationship("User", back_populates="quiz_attempts")
    quiz = relationship("Quiz", back_populates="attempts")
    answers = relationship("StudentAnswer", back_populates="attempt", cascade="all, delete-orphan")

class StudentAnswer(Base):
    __tablename__ = "student_answers"

    id = Column(Integer, primary_key=True, index=True)
    attempt_id = Column(Integer, ForeignKey("quiz_attempts.id"), nullable=False)
    question_id = Column(Integer, ForeignKey("questions.id"), nullable=False)
    student_answer = Column(Text)
    is_correct = Column(Boolean, nullable=True)
    points_earned = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)

    # Relationships
    attempt = relationship("QuizAttempt", back_populates="answers")
    question = relationship("Question", back_populates="student_answers")


class UsagePeriodReset(Base):
    """A recorded quota reset for one user in one billing period.

    Monthly usage is normally derived from real rows, so there is no counter to
    zero out. This ledger is how usage gets cleared without destroying anything:
    the quizzes, attempts and results behind the used units stay exactly where
    they are, and the units are forgiven by subtracting them at read time.

    It is matched on the exact period start, so a row applies to the period it
    was recorded for and expires by itself when the month rolls over. It can
    never leak into another period or another user.
    """

    __tablename__ = "usage_period_resets"
    __table_args__ = (
        UniqueConstraint("user_id", "period_start", name="uq_usage_period_resets_user_period"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    # First instant of the billing period this reset applies to (UTC).
    period_start = Column(DateTime, nullable=False, index=True)
    # Units forgiven for that period, subtracted from the derived count.
    used_offset = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    # Why the reset was applied. Audit trail for a manual team action.
    note = Column(String(200), nullable=True)


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    short_name = Column(String, nullable=True)
    course_code = Column(String(16), unique=True, index=True, nullable=False)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    teacher = relationship("User")
    enrollments = relationship("CourseEnrollment", back_populates="course", cascade="all, delete-orphan")
    quizzes = relationship("Quiz", back_populates="course")


class CourseEnrollment(Base):
    """Course <-> Student enrollment.

    A student is enrolled in one specific course, so a student can appear in
    several courses (including courses owned by different teachers) but never
    twice in the same course.
    """

    __tablename__ = "course_enrollments"
    __table_args__ = (
        UniqueConstraint("course_id", "student_id", name="uq_course_enrollments_course_student"),
    )

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    joined_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    # Relationships
    course = relationship("Course", back_populates="enrollments")
    student = relationship("User", back_populates="course_enrollments")
