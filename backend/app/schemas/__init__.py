# Schemas package
from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List, Any
from datetime import datetime

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str
    role: str  # "teacher" or "student"
    university: Optional[str] = None
    department: Optional[str] = None
    subject: Optional[str] = None
    roll_number: Optional[str] = None
    batch: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    role: str
    university: Optional[str] = None
    department: Optional[str] = None
    subject: Optional[str] = None
    roll_number: Optional[str] = None
    batch: Optional[str] = None
    student_id: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Question schemas
class QuestionBase(BaseModel):
    text: str
    question_type: str = "mcq"
    options: List[str] = []
    correct_answer: str
    explanation: Optional[str] = None
    points: float = 1
    difficulty: str = "medium"

class QuestionCreate(QuestionBase):
    order: int = 0

class QuestionResponse(QuestionBase):
    id: int
    quiz_id: int
    order: int
    steps: Optional[list] = []

    class Config:
        from_attributes = True

# Quiz schemas
class QuizBase(BaseModel):
    title: str
    description: Optional[str] = None
    subject: str
    difficulty: str = "medium"
    time_limit: Optional[int] = None
    mcq_marks: float = 1
    short_question_marks: float = 1
    long_question_marks: float = 1
    step_question_marks: float = 1

class QuizCreate(QuizBase):
    questions: List[QuestionCreate]

class QuizResponse(QuizBase):
    id: int
    creator_id: int
    created_at: datetime
    is_published: bool
    questions: List[QuestionResponse] = []

    class Config:
        from_attributes = True

class QuizListResponse(BaseModel):
    quizzes: List[QuizResponse]
    total: int

# Quiz Attempt schemas
class QuizAttemptBase(BaseModel):
    pass

class QuizAttemptCreate(BaseModel):
    pass

class QuizAttemptResponse(QuizAttemptBase):
    id: int
    student_id: int
    quiz_id: int
    started_at: datetime
    completed_at: Optional[datetime] = None
    score: Optional[float] = None
    max_score: Optional[float] = None
    is_completed: bool

    class Config:
        from_attributes = True

# Student Answer schema
class StudentAnswerBase(BaseModel):
    question_id: int
    student_answer: Optional[str] = None

class StudentAnswerCreate(StudentAnswerBase):
    pass

class StudentAnswerResponse(StudentAnswerBase):
    id: int
    attempt_id: int
    is_correct: Optional[bool] = None
    points_earned: Optional[float] = None

    class Config:
        from_attributes = True

# Analytics schemas
class TeacherMetrics(BaseModel):
    total_quizzes: int
    active_students: int
    avg_score_week: float
    pending_reviews: int

class StudentResponseSummary(BaseModel):
    student_id: str
    full_name: str
    email: str
    total_quizzes_attempted: int
    average_performance: float
    university: Optional[str] = None
    department: Optional[str] = None
    created_at: str

class StudentsListResponse(BaseModel):
    students: List[StudentResponseSummary]

class StudentMetrics(BaseModel):
    quizzes_available: int
    quizzes_completed: int
    avg_score: float

# Student Results schema
class StudentResultItem(BaseModel):
    attempt_id: int
    student_name: str
    student_email: str
    quiz_id: Optional[int] = None
    quiz_title: str
    subject: str
    score: float
    total: float
    percentage: float
    passed: bool
    attempted_at: str

class StudentResultResponse(BaseModel):
    attempts: List[StudentResultItem]

# AI Quiz Generation schemas
class QuizGenAICreate(BaseModel):
    title: str
    subject: str
    description: Optional[str] = None
    difficulty: str = "medium"
    time_limit: Optional[int] = None
    file_id: str  # Required for PDF content
    question_format: Optional[str] = "theory"
    num_mcq: int = 5
    num_short: int = 3
    num_long: int = 2
    num_step_problems: Optional[int] = 0
    steps_per_problem: Optional[int] = 4
    mcq_marks: float = 1
    short_question_marks: float = 1
    long_question_marks: float = 1
    step_question_marks: float = 1
    points_per_question: Optional[float] = None

class QuizGenAIResponse(QuizResponse):
    pass
