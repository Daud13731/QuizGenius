from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Enum, Float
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

    # Relationships
    quizzes_created = relationship("Quiz", back_populates="creator", foreign_keys="Quiz.creator_id")
    quiz_attempts = relationship("QuizAttempt", back_populates="student")

class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    subject = Column(String, index=True)
    difficulty = Column(Enum(Difficulty), default=Difficulty.MEDIUM)
    questions = relationship("Question", back_populates="quiz", cascade="all, delete-orphan")
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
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
