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
    # Subscription plan ('free' | 'pro' | 'institution'). Resolved from the
    # stored column, defaulting to 'free' for accounts without one.
    subscription_plan: str = "free"

    @validator("subscription_plan", pre=True, always=True)
    def _default_subscription_plan(cls, value):
        """Accounts with no stored plan report FREE instead of failing validation."""
        value = (value or "").strip().lower()
        return value if value in ("free", "pro", "institution") else "free"

    # Profile photo (bytes are never sent; the client fetches them from
    # GET /auth/profile-picture using this flag + timestamp for cache busting)
    has_profile_picture: bool = False
    profile_picture_updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class SubscriptionUsageResponse(BaseModel):
    """Real monthly quota usage for the signed-in user.

    `unit` is "quiz generations" for teachers and "quiz attempts" for students.
    """
    plan: str
    plan_name: str
    monthly_limit: int
    used: int
    remaining: int
    unit: str
    period_start: str
    monthly_price: int

class UserProfileUpdate(BaseModel):
    """Editable teacher profile fields. Email is intentionally not editable here."""
    full_name: Optional[str] = None
    university: Optional[str] = None
    department: Optional[str] = None

class QuizPreferencesUpdate(BaseModel):
    """Saved defaults used as the starting values in the quiz generator."""
    default_num_mcq: Optional[int] = None
    default_num_short: Optional[int] = None
    default_num_long: Optional[int] = None
    default_difficulty: Optional[str] = None
    default_time_limit: Optional[int] = None

class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str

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
    course_id: Optional[int] = None
    created_at: datetime
    is_published: bool
    join_code: Optional[str] = None
    questions: List[QuestionResponse] = []

    class Config:
        from_attributes = True

class QuizListResponse(BaseModel):
    quizzes: List[QuizResponse]
    total: int

class QuizCourseAssign(BaseModel):
    """Assigns a legacy quiz to one of the teacher's own courses."""
    course_id: int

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
    total_courses: int = 0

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
    # Optional: set when the teacher generates a quiz from inside a course.
    # The backend verifies that the teacher owns this course.
    course_id: Optional[int] = None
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

# Course schemas
class CourseCreate(BaseModel):
    name: str
    description: Optional[str] = None
    short_name: Optional[str] = None

class CourseResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    short_name: Optional[str] = None
    course_code: str
    teacher_id: int
    created_at: str
    # Enrollment and quiz assignment are not wired up yet - always reported as 0
    student_count: int = 0
    quiz_count: int = 0

    class Config:
        from_attributes = True

class CoursesListResponse(BaseModel):
    courses: List[CourseResponse]
    total: int

# Course enrollment schemas
class CourseEnrollmentCreate(BaseModel):
    student_id: str

class CourseEnrollmentItem(BaseModel):
    enrollment_id: int
    course_id: int
    student_id: str
    full_name: str
    email: str
    university: Optional[str] = None
    department: Optional[str] = None
    joined_at: str

    class Config:
        from_attributes = True

class CourseEnrollmentsListResponse(BaseModel):
    students: List[CourseEnrollmentItem]
    total: int

class StudentLookupResponse(BaseModel):
    student_id: str
    full_name: str
    email: str
    already_enrolled: bool = False

    class Config:
        from_attributes = True

# Course quiz schemas
class CourseQuizItem(BaseModel):
    id: int
    title: str
    subject: Optional[str] = None
    course_id: Optional[int] = None
    question_count: int = 0
    created_at: str
    is_published: bool
    time_limit: Optional[int] = None
    difficulty: Optional[str] = None

    class Config:
        from_attributes = True

class CourseQuizListResponse(BaseModel):
    quizzes: List[CourseQuizItem]
    total: int


# Student quiz list schema - extends CourseQuizItem with the course the quiz
# belongs to, so the student can see which course a quiz comes from across all
# their courses on the Available Quizzes page.
class StudentQuizItem(BaseModel):
    id: int
    title: str
    subject: Optional[str] = None
    course_id: Optional[int] = None
    course_name: Optional[str] = None
    question_count: int = 0
    created_at: str
    is_published: bool
    time_limit: Optional[int] = None
    difficulty: Optional[str] = None

    class Config:
        from_attributes = True


class StudentQuizListResponse(BaseModel):
    quizzes: List[StudentQuizItem]
    total: int


# ── Student course schemas ──────────────────────────────────────────
# Reused by the student "My Courses" page and the student course detail
# page. These only expose data the enrolled student is allowed to see;
# the backend always scopes rows to the authenticated user's enrollment,
# so no other student's data or private teacher controls are reachable.
class StudentCourseResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    short_name: Optional[str] = None
    course_code: str
    teacher_id: int
    teacher_name: Optional[str] = None
    created_at: str
    quiz_count: int = 0
    student_count: int = 0

    class Config:
        from_attributes = True


class StudentCourseDetailResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    short_name: Optional[str] = None
    course_code: str
    teacher_id: int
    teacher_name: Optional[str] = None
    created_at: str
    quiz_count: int = 0
    student_count: int = 0

    class Config:
        from_attributes = True


class StudentCourseListResponse(BaseModel):
    courses: List[StudentCourseResponse]
    total: int


class CourseJoinRequest(BaseModel):
    course_code: str


# ── Student results schemas ────────────────────────────────────────────
class StudentQuizResultItem(BaseModel):
    id: int
    quiz_id: int
    quiz_title: str
    course_name: Optional[str] = None
    score: float
    max_score: float
    percentage: float
    completed_at: str
    status: str  # "passed" | "failed"

    class Config:
        from_attributes = True


class StudentResultsListResponse(BaseModel):
    results: List[StudentQuizResultItem]
    total: int
    average_score: float
    highest_score: float
    passed_count: int
    pass_percentage: float
