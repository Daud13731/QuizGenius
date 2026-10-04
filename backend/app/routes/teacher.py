from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from typing import List, Optional, Dict
from app.database import get_db
from app.models import User, UserRole, Quiz, QuizAttempt, StudentAnswer, Question, Course, CourseEnrollment
from app.schemas import QuizCreate, QuizResponse, QuizListResponse, QuizCourseAssign, QuestionCreate, TeacherMetrics, QuizGenAICreate, StudentResultResponse, StudentsListResponse, CourseCreate, CourseResponse, CoursesListResponse, CourseEnrollmentCreate, CourseEnrollmentItem, CourseEnrollmentsListResponse, StudentLookupResponse, CourseQuizItem, CourseQuizListResponse
from app.utils.auth import get_current_user, get_current_teacher
from app.services.quiz_service import extract_text_from_pdf, generate_from_text, generate_from_single_image, generate_step_math_questions
from app.services.usage import check_quota, lock_and_check_quota
from datetime import datetime, timedelta
import json
import random
import string
import tempfile
import hashlib
import time

router = APIRouter(prefix="/api/v1/teacher", tags=["Teacher"])

# Store uploaded file content by file_id (in-memory for demo, use Redis/DB in production)
_uploaded_files: Dict[str, dict] = {}

def _generate_file_id() -> str:
    return hashlib.md5(f"{datetime.utcnow().isoformat()}{random.random()}".encode()).hexdigest()

def generate_join_code() -> str:
    chars = string.ascii_uppercase + string.digits
    return 'QZ-' + ''.join(random.choice(chars) for _ in range(4))

# Readable alphabet for course codes (no ambiguous characters like O/0 or I/1)
_COURSE_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

def _generate_course_code(db: Session) -> str:
    for _ in range(20):
        code = 'QG-' + ''.join(random.choice(_COURSE_CODE_CHARS) for _ in range(5))
        exists = db.query(Course).filter(Course.course_code == code).first()
        if not exists:
            return code
    raise HTTPException(status_code=500, detail="Could not generate a unique course code")

def _serialize_course(course: Course) -> dict:
    return {
        "id": course.id,
        "name": course.name,
        "description": course.description,
        "short_name": course.short_name,
        "course_code": course.course_code,
        "teacher_id": course.teacher_id,
        "created_at": course.created_at.strftime("%Y-%m-%d") if course.created_at else "",
        # Real enrollment count for this specific course
        "student_count": len(course.enrollments),
        # Real number of quizzes assigned to this course
        "quiz_count": len(course.quizzes),
    }

def _serialize_enrollment(enrollment: CourseEnrollment) -> dict:
    student = enrollment.student
    return {
        "enrollment_id": enrollment.id,
        "course_id": enrollment.course_id,
        "student_id": (student.student_id or f"STU-{student.id:04d}") if student else "",
        "full_name": student.full_name if student else "",
        "email": student.email if student else "",
        "university": student.university if student else None,
        "department": student.department if student else None,
        "joined_at": enrollment.joined_at.strftime("%Y-%m-%d") if enrollment.joined_at else "",
    }

def _get_owned_course(db: Session, course_id: int, teacher: User) -> Course:
    """Return the course only when it belongs to the signed-in teacher.

    A teacher must never be able to read or change another teacher's course,
    so an unowned course is reported as not found.
    """
    course = db.query(Course).filter(Course.id == course_id).first()
    if course is None or course.teacher_id != teacher.id:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

def _get_owned_quiz(db: Session, quiz_id: int, teacher: User) -> Quiz:
    """Return the quiz only when the signed-in teacher created it.

    A teacher must never be able to read or change another teacher's quiz,
    so an unowned quiz is reported as not found.
    """
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if quiz is None or quiz.creator_id != teacher.id:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz

def _find_student_by_code(db: Session, raw_student_id: str) -> User:
    """Look up a registered student account by its student ID."""
    code = (raw_student_id or "").strip().upper()
    if not code:
        raise HTTPException(status_code=400, detail="Student ID is required")

    student = db.query(User).filter(func.upper(User.student_id) == code).first()

    # Fallback for legacy accounts without a stored student ID (STU-0002 style)
    if student is None and code.startswith("STU-") and code[4:].isdigit():
        student = db.query(User).filter(User.id == int(code[4:])).first()

    if student is None:
        raise HTTPException(status_code=404, detail="Student not found.")
    if student.role != UserRole.STUDENT:
        raise HTTPException(status_code=400, detail="This account is not a student.")
    return student

def _quiz_marks_payload(quiz_data):
    fallback = getattr(quiz_data, "points_per_question", None) or 1
    return {
        "mcq_marks": float(getattr(quiz_data, "mcq_marks", fallback) or fallback),
        "short_question_marks": float(getattr(quiz_data, "short_question_marks", fallback) or fallback),
        "long_question_marks": float(getattr(quiz_data, "long_question_marks", fallback) or fallback),
        "step_question_marks": float(getattr(quiz_data, "step_question_marks", fallback) or fallback),
    }

def _marks_for_question_type(quiz_data, question_type):
    marks = _quiz_marks_payload(quiz_data)
    if question_type in ["mcq", "true_false"]:
        return marks["mcq_marks"]
    if question_type in ["short", "short_answer"]:
        return marks["short_question_marks"]
    if question_type in ["long", "long_answer"]:
        return marks["long_question_marks"]
    if question_type in ["step_based"]:
        return marks.get("step_question_marks", marks["mcq_marks"])
    return marks["mcq_marks"]

def _serialize_question(q, default_difficulty="medium"):
    steps = json.loads(q.steps) if q.steps else []
    print(f"[DEBUG] Returning question id={q.id} type={q.question_type} steps_raw={q.steps} steps_parsed={steps}")
    return {
        "id": q.id,
        "quiz_id": q.quiz_id,
        "text": q.text,
        "question_type": q.question_type.value,
        "options": json.loads(q.options) if q.options else [],
        "correct_answer": q.correct_answer,
        "explanation": q.explanation,
        "points": q.points,
        "difficulty": q.difficulty.value if q.difficulty else default_difficulty,
        "order": q.order,
        "steps": steps
    }

def _serialize_quiz(quiz, default_difficulty="medium"):
    return {
        "id": quiz.id,
        "title": quiz.title,
        "description": quiz.description,
        "subject": quiz.subject,
        "difficulty": quiz.difficulty.value if quiz.difficulty else default_difficulty,
        "creator_id": quiz.creator_id,
        "course_id": quiz.course_id,
        "created_at": quiz.created_at,
        "time_limit": quiz.time_limit,
        "is_published": quiz.is_published,
        "join_code": quiz.join_code,
        "mcq_marks": quiz.mcq_marks,
        "short_question_marks": quiz.short_question_marks,
        "long_question_marks": quiz.long_question_marks,
        "step_question_marks": quiz.step_question_marks,
        "total_score": quiz.calculate_max_score(),
        "questions": [_serialize_question(q, default_difficulty) for q in quiz.questions]
    }

def _store_file_content(content: str, filename: str, file_type: str, raw_bytes: Optional[bytes] = None) -> str:
    file_id = _generate_file_id()
    _uploaded_files[file_id] = {
        "content": content,
        "filename": filename,
        "file_type": file_type,
        "uploaded_at": time.time(),
        "raw_bytes": raw_bytes.hex() if file_type == "pdf" and raw_bytes else None
    }
    # Clean up old files after 1 hour
    cutoff = time.time() - 3600
    expired = [k for k, v in _uploaded_files.items() if v["uploaded_at"] < cutoff]
    for k in expired:
        del _uploaded_files[k]
    return file_id

def _get_file_content(file_id: str) -> Optional[dict]:
    return _uploaded_files.get(file_id)

# Dashboard metrics
@router.get("/dashboard/metrics", response_model=TeacherMetrics)
def get_teacher_metrics(current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    total_quizzes = db.query(Quiz).filter(Quiz.creator_id == current_user.id).count()
    # Unique students enrolled in this teacher's courses (a student enrolled in
    # two of the teacher's courses is counted once)
    enrolled_student_ids = db.query(CourseEnrollment.student_id).join(Course).filter(
        Course.teacher_id == current_user.id
    ).distinct().all()
    active_students = len(enrolled_student_ids)

    # Average score this week
    week_ago = datetime.utcnow() - timedelta(days=7)
    attempts_this_week = db.query(QuizAttempt).join(Quiz).filter(
        Quiz.creator_id == current_user.id,
        QuizAttempt.started_at >= week_ago,
        QuizAttempt.is_completed == True
    ).all()
    avg_score = sum(a.score or 0 for a in attempts_this_week) / len(attempts_this_week) if attempts_this_week else 0

    # Pending reviews (assuming we have a review field)
    pending_reviews = 0  # Implement based on your model

    total_courses = db.query(Course).filter(Course.teacher_id == current_user.id).count()

    return TeacherMetrics(
        total_quizzes=total_quizzes,
        active_students=active_students,
        avg_score_week=round(avg_score, 1),
        pending_reviews=pending_reviews,
        total_courses=total_courses
    )


# ── Courses ────────────────────────────────────────────────────────────────
@router.get("/courses", response_model=CoursesListResponse)
def list_courses(current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    """List only the courses owned by the signed-in teacher."""
    courses = db.query(Course).filter(Course.teacher_id == current_user.id).order_by(Course.created_at.desc()).all()
    return CoursesListResponse(
        courses=[_serialize_course(c) for c in courses],
        total=len(courses),
    )


@router.post("/courses", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    course_data: CourseCreate,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """Create a course owned by the signed-in teacher with a unique course code."""
    name = (course_data.name or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="Course name is required")

    course = Course(
        name=name,
        description=(course_data.description or "").strip() or None,
        short_name=(course_data.short_name or "").strip() or None,
        course_code=_generate_course_code(db),
        teacher_id=current_user.id,
    )
    db.add(course)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Could not generate a unique course code, please try again")
    db.refresh(course)
    return _serialize_course(course)

@router.get("/courses/{course_id}", response_model=CourseResponse)
def get_course(
    course_id: int,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """Course details for a course owned by the signed-in teacher."""
    course = _get_owned_course(db, course_id, current_user)
    return _serialize_course(course)

@router.get("/courses/{course_id}/quizzes", response_model=CourseQuizListResponse)
def list_course_quizzes(
    course_id: int,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """Only the quizzes assigned to this specific course.

    Older quizzes created before courses existed have no course_id and are
    intentionally not listed here; they stay visible in My Quizzes.
    """
    course = _get_owned_course(db, course_id, current_user)
    quizzes = (
        db.query(Quiz)
        .filter(Quiz.course_id == course.id)
        .order_by(Quiz.created_at.desc(), Quiz.id.desc())
        .all()
    )

    items = []
    for quiz in quizzes:
        question_count = db.query(func.count(Question.id)).filter(Question.quiz_id == quiz.id).scalar() or 0
        items.append({
            "id": quiz.id,
            "title": quiz.title,
            "subject": quiz.subject,
            "course_id": quiz.course_id,
            "question_count": question_count,
            "created_at": quiz.created_at.strftime("%Y-%m-%d") if quiz.created_at else "",
            "is_published": bool(quiz.is_published),
        })
    return CourseQuizListResponse(quizzes=items, total=len(items))

@router.get("/courses/{course_id}/students", response_model=CourseEnrollmentsListResponse)
def list_course_students(
    course_id: int,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """Only the students enrolled in this specific course."""
    course = _get_owned_course(db, course_id, current_user)
    enrollments = (
        db.query(CourseEnrollment)
        .filter(CourseEnrollment.course_id == course.id)
        .order_by(CourseEnrollment.joined_at.desc(), CourseEnrollment.id.desc())
        .all()
    )
    students = [_serialize_enrollment(e) for e in enrollments]
    return CourseEnrollmentsListResponse(students=students, total=len(students))

@router.get("/courses/{course_id}/students/lookup", response_model=StudentLookupResponse)
def lookup_course_student(
    course_id: int,
    student_id: str,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """Find a registered student account by student ID (no enrollment yet)."""
    course = _get_owned_course(db, course_id, current_user)
    student = _find_student_by_code(db, student_id)
    already_enrolled = db.query(CourseEnrollment).filter(
        CourseEnrollment.course_id == course.id,
        CourseEnrollment.student_id == student.id,
    ).first() is not None
    return StudentLookupResponse(
        student_id=student.student_id or f"STU-{student.id:04d}",
        full_name=student.full_name,
        email=student.email,
        already_enrolled=already_enrolled,
    )

@router.post("/courses/{course_id}/students", response_model=CourseEnrollmentItem, status_code=status.HTTP_201_CREATED)
def enroll_course_student(
    course_id: int,
    enrollment_data: CourseEnrollmentCreate,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """Enroll a registered student into one of the signed-in teacher's courses."""
    course = _get_owned_course(db, course_id, current_user)
    student = _find_student_by_code(db, enrollment_data.student_id)

    duplicate = db.query(CourseEnrollment).filter(
        CourseEnrollment.course_id == course.id,
        CourseEnrollment.student_id == student.id,
    ).first()
    if duplicate:
        raise HTTPException(status_code=409, detail="This student is already enrolled in this course.")

    enrollment = CourseEnrollment(course_id=course.id, student_id=student.id)
    db.add(enrollment)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="This student is already enrolled in this course.")
    db.refresh(enrollment)
    return _serialize_enrollment(enrollment)

@router.delete("/courses/{course_id}/students/{enrollment_id}")
def remove_course_student(
    course_id: int,
    enrollment_id: int,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """Remove only the course <-> student relationship.

    The student account and any quiz attempts or results are left untouched.
    """
    course = _get_owned_course(db, course_id, current_user)
    enrollment = db.query(CourseEnrollment).filter(
        CourseEnrollment.id == enrollment_id,
        CourseEnrollment.course_id == course.id,
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="This student is not enrolled in this course")

    db.delete(enrollment)
    db.commit()
    return {"message": "Student removed from course successfully."}

# PDF Upload and AI Processing
@router.post("/upload-pdf")
async def upload_pdf(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    """Upload PDF or image file, extract text (for PDF) or store bytes (for image), and store content."""
    
    print(f"DEBUG: File received: {file.filename}")
    print(f"DEBUG: Content type: {file.content_type}")
    contents = await file.read()
    print(f"DEBUG: File size: {len(contents)} bytes")
    
    is_image = file.content_type.startswith('image/')
    print(f"DEBUG: Is image: {is_image}")
    
    # Validate file type
    if file.content_type not in ["application/pdf", "image/jpeg", "image/png"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a PDF, JPEG, or PNG file."
        )
    
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    
    if file_size > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds 10MB limit"
        )
    
    file_content = contents
    
    # Determine file type and process accordingly
    if file.content_type == "application/pdf":
        # Process PDF: extract text
        try:
            extracted_text = extract_text_from_pdf(file_content)
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Failed to extract text from PDF: {str(e)}"
            )
        file_type = "pdf"
        stored_content = extracted_text
        text_length = len(extracted_text)
    else:
        # Process image: store as base64
        import base64
        stored_content = base64.b64encode(file_content).decode('utf-8')
        extracted_text = ""  # No extracted text for images
        file_type = "image"
        text_length = 0
    
    # Store content for later retrieval
    if file_type == "pdf":
        file_id = _store_file_content(stored_content, file.filename, file_type, raw_bytes=file_content)
    else:
        file_id = _store_file_content(stored_content, file.filename, file_type)
    
    return {
        "message": "File uploaded successfully",
        "file_id": file_id,
        "filename": file.filename,
        "file_type": file_type,
        "extracted_text": extracted_text,
        "text_length": text_length
    }

# AI Quiz Generation
@router.post("/generate-quiz", response_model=QuizResponse)
def generate_ai_quiz(
    quiz_data: QuizGenAICreate,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    """Generate a quiz using appropriate AI based on file type."""
    
    file_id = quiz_data.file_id if hasattr(quiz_data, 'file_id') else None

    # When generating from inside a course, the teacher must own that course.
    course_id = getattr(quiz_data, 'course_id', None)
    course = None
    if course_id is not None:
        course = _get_owned_course(db, course_id, current_user)

    # Get content from file_id
    if not file_id:
        raise HTTPException(
            status_code=400,
            detail="file_id is required to generate quiz"
        )
    
    file_info = _get_file_content(file_id)
    if not file_info:
        raise HTTPException(
            status_code=404,
            detail="Uploaded file not found. Please upload the file again."
        )
    
    content = file_info["content"]
    file_type = file_info.get("file_type", "pdf")  # default to pdf for backward compatibility
    question_format = getattr(quiz_data, 'question_format', 'theory') or 'theory'
    
    if question_format == "math":
        total_questions = quiz_data.num_mcq + quiz_data.num_step_problems
        if total_questions == 0:
            raise HTTPException(
                status_code=400,
                detail="At least one question must be generated"
            )
    else:
        total_questions = quiz_data.num_mcq + quiz_data.num_short + quiz_data.num_long
        if total_questions == 0:
            raise HTTPException(
                status_code=400,
                detail="At least one question must be generated"
            )
    
    # Monthly quiz-generation quota. Checked before any AI work so an
    # over-quota teacher is rejected immediately instead of after a long
    # generation. This check consumes nothing: usage is only ever counted from
    # a Quiz row that exists because generation actually succeeded.
    check_quota(db, current_user)
    # Release the read transaction so no lock is held during generation.
    db.commit()

    try:
        if question_format == "math":
            print(f"[DEBUG] Generating Math quiz from {file_type}. File: {file_info['filename']}")
            result = generate_step_math_questions(
                content,
                num_mcq=quiz_data.num_mcq,
                num_step_problems=quiz_data.num_step_problems,
                steps_per_problem=quiz_data.steps_per_problem,
                difficulty=quiz_data.difficulty
            )
        elif file_type == "pdf":
            print(f"[DEBUG] Generating quiz from PDF text. File: {file_info['filename']}")
            result = generate_from_text(
                content,
                num_mcq=quiz_data.num_mcq,
                num_short=quiz_data.num_short,
                num_long=quiz_data.num_long,
                difficulty=quiz_data.difficulty
            )
        elif file_type == "image":
            image_bytes = bytes.fromhex(file_info["raw_bytes"]) if file_info.get("raw_bytes") else content.encode("utf-8")
            result = generate_from_single_image(
                image_bytes=image_bytes,
                num_mcq=quiz_data.num_mcq,
                num_short=quiz_data.num_short,
                num_long=quiz_data.num_long,
                difficulty=quiz_data.difficulty
            )
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type: {file_type}"
            )
        
        questions_data = result.get("questions", [])
        
        if len(questions_data) < total_questions:
            raise HTTPException(
                status_code=500,
                detail=f"Expected {total_questions} questions but got {len(questions_data)}"
            )
        
        marks = _quiz_marks_payload(quiz_data)

        # Authoritative quota check: this is the point where usage is about to
        # be consumed. The user's row is locked so two simultaneous requests
        # cannot both pass, and the check shares the transaction that inserts
        # the Quiz row below - so a request that fails here consumes nothing.
        try:
            lock_and_check_quota(db, current_user)
        except HTTPException:
            # Release the row lock taken by the check before surfacing the error.
            db.rollback()
            raise

        quiz = Quiz(
            title=quiz_data.title,
            description=quiz_data.description or f"AI-generated {quiz_data.difficulty} quiz",
            subject=quiz_data.subject,
            difficulty=quiz_data.difficulty,
            creator_id=current_user.id,
            course_id=course.id if course else None,
            time_limit=quiz_data.time_limit,
            is_published=False,
            mcq_marks=marks["mcq_marks"],
            short_question_marks=marks["short_question_marks"],
            long_question_marks=marks["long_question_marks"],
            step_question_marks=marks["step_question_marks"]
        )
        db.add(quiz)
        db.commit()
        db.refresh(quiz)
        
        for idx, q_data in enumerate(questions_data[:total_questions]):
            q_type = q_data.get("type", "mcq")
            
            if q_type == "mcq":
                db_type = "mcq"
            elif q_type == "true_false":
                db_type = "true_false"
            elif q_type == "short":
                db_type = "short_answer"
            elif q_type == "long":
                db_type = "long_answer"
            elif q_type == "step_based":
                db_type = "step_based"
            else:
                db_type = "mcq"
            
            options_json = json.dumps(q_data.get("options", []))
            correct_answer = q_data.get("correct_answer", "")
            explanation = q_data.get("explanation", "")
            model_answer = q_data.get("model_answer", "")
            steps_json = json.dumps(q_data.get("steps", [])) if q_type == "step_based" else None
            
            print(f"[DEBUG] Saving question type={q_type} has_steps={('steps' in q_data)} steps_value={q_data.get('steps')}")
            print(f"[DEBUG] steps_json for DB: {steps_json}")
            
            if q_type in ["short", "long"]:
                explanation = model_answer
            
            question = Question(
                text=q_data["question"],
                question_type=db_type,
                options=options_json,
                correct_answer=correct_answer,
                explanation=explanation,
                steps=steps_json,
                points=_marks_for_question_type(quiz_data, q_type),
                difficulty=q_data.get("difficulty", quiz_data.difficulty),
                quiz_id=quiz.id,
                order=idx
            )
            db.add(question)
        
        db.commit()
        db.refresh(quiz)
        
        db.commit()
        db.refresh(quiz)
        
        serialized = _serialize_quiz(quiz, quiz_data.difficulty)
        print(f"[DEBUG] Final serialized response questions[1] keys: {list(serialized['questions'][1].keys()) if len(serialized['questions']) > 1 else 'N/A'}")
        print(f"[DEBUG] Final serialized response questions[1] steps: {serialized['questions'][1].get('steps') if len(serialized['questions']) > 1 else 'N/A'}")
        return serialized
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Quiz generation failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate quiz: {str(e)}"
        )

# Quiz CRUD
@router.post("/quizzes", response_model=QuizResponse)
def create_quiz(quiz_data: QuizCreate, current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    # Creating a quiz is also a quiz generation, so it draws from the same
    # monthly quota. Enforced here as well so the AI route cannot be bypassed
    # by calling this endpoint directly.
    try:
        lock_and_check_quota(db, current_user)
    except HTTPException:
        db.rollback()
        raise

    marks = _quiz_marks_payload(quiz_data)
    quiz = Quiz(
        title=quiz_data.title,
        description=quiz_data.description,
        subject=quiz_data.subject,
        difficulty=quiz_data.difficulty,
        creator_id=current_user.id,
        time_limit=quiz_data.time_limit,
        is_published=False,
        mcq_marks=marks["mcq_marks"],
        short_question_marks=marks["short_question_marks"],
        long_question_marks=marks["long_question_marks"]
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    for idx, q in enumerate(quiz_data.questions):
        question = Question(
            text=q.text,
            question_type=q.question_type,
            options=json.dumps(q.options),
            correct_answer=q.correct_answer,
            explanation=q.explanation,
            points=q.points,
            difficulty=q.difficulty,
            quiz_id=quiz.id,
            order=idx
        )
        db.add(question)

    db.commit()
    db.refresh(quiz)
    return quiz

@router.get("/quizzes", response_model=QuizListResponse)
def list_quizzes(
    skip: int = 0,
    limit: int = 10,
    search: str = "",
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    query = db.query(Quiz).filter(Quiz.creator_id == current_user.id)
    if search:
        query = query.filter(Quiz.title.contains(search))

    total = query.count()
    quizzes = query.order_by(Quiz.created_at.desc()).offset(skip).limit(limit).all()

    # Manually serialize to ensure proper JSON for options
    quiz_list = []
    for quiz in quizzes:
        quiz_list.append(_serialize_quiz(quiz))

    return QuizListResponse(quizzes=quiz_list, total=total)

@router.get("/quizzes/{quiz_id}", response_model=QuizResponse)
def get_quiz(quiz_id: int, current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.creator_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz

@router.patch("/quizzes/{quiz_id}/course", response_model=QuizResponse)
def assign_quiz_course(
    quiz_id: int,
    payload: QuizCourseAssign,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    """Assign an existing quiz to one of the teacher's own courses.

    Quizzes created before courses existed have no course_id. They are never
    guessed automatically - the teacher picks the course explicitly here.
    Only course_id changes: questions, attempts and results are untouched.
    """
    quiz = _get_owned_quiz(db, quiz_id, current_user)
    course = _get_owned_course(db, payload.course_id, current_user)

    quiz.course_id = course.id
    db.commit()
    db.refresh(quiz)
    return _serialize_quiz(quiz)

@router.put("/quizzes/{quiz_id}", response_model=QuizResponse)
def update_quiz(
    quiz_id: int,
    quiz_data: QuizCreate,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.creator_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    marks = _quiz_marks_payload(quiz_data)
    quiz.title = quiz_data.title
    quiz.description = quiz_data.description
    quiz.subject = quiz_data.subject
    quiz.difficulty = quiz_data.difficulty
    quiz.time_limit = quiz_data.time_limit
    quiz.mcq_marks = marks["mcq_marks"]
    quiz.short_question_marks = marks["short_question_marks"]
    quiz.long_question_marks = marks["long_question_marks"]

    db.query(Question).filter(Question.quiz_id == quiz.id).delete()

    for idx, q in enumerate(quiz_data.questions):
        question = Question(
            text=q.text,
            question_type=q.question_type,
            options=json.dumps(q.options),
            correct_answer=q.correct_answer,
            explanation=q.explanation,
            points=q.points,
            difficulty=q.difficulty,
            quiz_id=quiz.id,
            order=idx
        )
        db.add(question)

    db.commit()
    db.refresh(quiz)
    return quiz

@router.delete("/quizzes/{quiz_id}")
def delete_quiz(quiz_id: int, current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.creator_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    db.query(QuizAttempt).filter(QuizAttempt.quiz_id == quiz_id).delete(synchronize_session=False)
    db.delete(quiz)
    db.commit()
    return {"message": "Quiz deleted successfully"}

@router.post("/quizzes/{quiz_id}/publish")
def publish_quiz(quiz_id: int, current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.creator_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    if not quiz.join_code:
        code = generate_join_code()
        while db.query(Quiz).filter(Quiz.join_code == code).first():
            code = generate_join_code()
        quiz.join_code = code
    
    quiz.is_published = True
    db.commit()
    return {"message": "Quiz published successfully", "join_code": quiz.join_code}

@router.post("/quizzes/{quiz_id}/unpublish")
def unpublish_quiz(quiz_id: int, current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.creator_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    quiz.is_published = False
    db.commit()
    return {"message": "Quiz unpublished successfully"}

# Question Bank
@router.get("/questions")
def get_question_bank(
    subject: Optional[str] = None,
    difficulty: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    query = db.query(Question).join(Quiz).filter(Quiz.creator_id == current_user.id)
    if subject:
        query = query.filter(Quiz.subject == subject)
    if difficulty:
        query = query.filter(Question.difficulty == difficulty)

    questions = query.offset(skip).limit(limit).all()
    return {"questions": questions}

# Analytics
# Pass mark used across QuizGenius (same rule as /student-results)
PASS_PERCENTAGE = 50.0
_ANALYTICS_PERIODS = {"7d": 7, "30d": 30, "all": None}


def _attempt_percentage(attempt) -> Optional[float]:
    """Percentage score of an attempt, or None when it cannot be calculated."""
    if attempt.max_score is None or attempt.max_score <= 0:
        return None
    return round((attempt.score or 0) / attempt.max_score * 100, 1)


def _parse_period_start(period: str, start_date: Optional[str], end_date: Optional[str]):
    """Resolve the inclusive start datetime for the requested period."""
    if start_date:
        try:
            return datetime.strptime(start_date, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(status_code=400, detail="start_date must be YYYY-MM-DD")
    days = _ANALYTICS_PERIODS.get(period)
    if days is None:
        return None
    return datetime.utcnow() - timedelta(days=days)


# Analytics: everything is derived from the signed-in teacher's own courses,
# quizzes, enrollments and attempts. No value is estimated or hard-coded.
@router.get("/analytics")
def get_teacher_analytics(
    quiz_id: Optional[int] = None,
    course_id: Optional[int] = None,
    period: str = "30d",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    if period not in _ANALYTICS_PERIODS:
        raise HTTPException(status_code=400, detail="period must be one of 7d, 30d, all")

    if course_id is not None:
        # 404 for another teacher's course - never expose it.
        _get_owned_course(db, course_id, current_user)

    period_start = _parse_period_start(period, start_date, end_date)
    period_end: Optional[datetime] = None
    if end_date:
        try:
            period_end = datetime.strptime(end_date, "%Y-%m-%d") + timedelta(days=1)
        except ValueError:
            raise HTTPException(status_code=400, detail="end_date must be YYYY-MM-DD")

    teacher_courses = db.query(Course).filter(Course.teacher_id == current_user.id).order_by(Course.name).all()
    course_name_by_id = {course.id: course.name for course in teacher_courses}

    # Quizzes in scope: owned by this teacher, optionally limited to one course.
    quiz_query = db.query(Quiz).filter(Quiz.creator_id == current_user.id)
    if course_id is not None:
        quiz_query = quiz_query.filter(Quiz.course_id == course_id)
    if quiz_id is not None:
        quiz_query = quiz_query.filter(Quiz.id == quiz_id)
    quizzes = quiz_query.order_by(Quiz.created_at.desc()).all()
    quizzes_by_id = {quiz.id: quiz for quiz in quizzes}

    # Enrolled students (optionally limited to the selected course).
    enrollment_query = db.query(CourseEnrollment).join(Course).filter(
        Course.teacher_id == current_user.id
    )
    if course_id is not None:
        enrollment_query = enrollment_query.filter(CourseEnrollment.course_id == course_id)
    enrollments = enrollment_query.all()
    enrolled_course_by_student = {}
    for enrollment in enrollments:
        enrolled_course_by_student.setdefault(enrollment.student_id, set()).add(enrollment.course_id)
    enrolled_student_ids = set(enrolled_course_by_student.keys())

    attempt_query = db.query(QuizAttempt).join(Quiz, QuizAttempt.quiz_id == Quiz.id).filter(
        Quiz.creator_id == current_user.id
    )
    if course_id is not None:
        attempt_query = attempt_query.filter(Quiz.course_id == course_id)
    if quiz_id is not None:
        attempt_query = attempt_query.filter(Quiz.id == quiz_id)
    if period_start is not None:
        attempt_query = attempt_query.filter(QuizAttempt.started_at >= period_start)
    if period_end is not None:
        attempt_query = attempt_query.filter(QuizAttempt.started_at < period_end)

    attempts = attempt_query.order_by(QuizAttempt.started_at).all()

    total_attempts = len(attempts)
    completed = [a for a in attempts if a.is_completed and _attempt_percentage(a) is not None]
    completed_attempts = len(completed)

    percentages = [p for p in (_attempt_percentage(a) for a in completed) if p is not None]
    average_score = round(sum(percentages) / len(percentages), 1) if percentages else None
    pass_rate = (
        round(sum(1 for p in percentages if p >= PASS_PERCENTAGE) / len(percentages) * 100, 1)
        if percentages else None
    )

    # Active students: enrolled students who actually attempted a quiz in range.
    active_student_ids = {
        attempt.student_id for attempt in attempts
        if attempt.student_id in enrolled_student_ids
    }

    # Per-quiz performance from real attempts.
    attempts_by_quiz = {}
    for attempt in attempts:
        attempts_by_quiz.setdefault(attempt.quiz_id, []).append(attempt)

    quiz_performance = []
    for quiz in quizzes:
        quiz_attempts = attempts_by_quiz.get(quiz.id, [])
        quiz_percentages = [
            p for p in (_attempt_percentage(a) for a in quiz_attempts if a.is_completed)
            if p is not None
        ]
        course_name = course_name_by_id.get(quiz.course_id) if quiz.course_id else None
        entry = {
            "quiz_id": quiz.id,
            "title": quiz.title,
            "course_name": course_name,
            "attempts": len(quiz_attempts),
            "completed_attempts": len(quiz_percentages),
            "average_score": round(sum(quiz_percentages) / len(quiz_percentages), 1) if quiz_percentages else None,
            "highest_score": max(quiz_percentages) if quiz_percentages else None,
            "lowest_score": min(quiz_percentages) if quiz_percentages else None,
            # kept for backwards compatibility with the previous response shape
            "avg_score": round(sum(a.score or 0 for a in quiz_attempts if a.is_completed) / len(quiz_attempts), 1)
            if quiz_attempts and any(a.is_completed for a in quiz_attempts) else 0,
        }
        quiz_performance.append(entry)

    # Question difficulty is stored per question when quizzes are generated.
    difficulty_rows = db.query(Question.difficulty, func.count(Question.id)).join(
        Quiz, Question.quiz_id == Quiz.id
    ).filter(Quiz.creator_id == current_user.id)
    if course_id is not None:
        difficulty_rows = difficulty_rows.filter(Quiz.course_id == course_id)
    if quiz_id is not None:
        difficulty_rows = difficulty_rows.filter(Quiz.id == quiz_id)
    difficulty_data = [
        {
            "difficulty": (row[0].value if hasattr(row[0], "value") else (row[0] or "medium")).capitalize(),
            "count": row[1],
        }
        for row in difficulty_rows.group_by(Question.difficulty).all()
    ]

    # Engagement over time: attempts bucketed per day (7d/30d) or per month (all).
    bucket_counts = {}
    bucket_students = {}
    for attempt in attempts:
        started_at = attempt.started_at
        if started_at is None:
            continue
        bucket = started_at.strftime("%Y-%m-%d") if period in ("7d", "30d") else started_at.strftime("%Y-%m")
        bucket_counts[bucket] = bucket_counts.get(bucket, 0) + 1
        bucket_students.setdefault(bucket, set()).add(attempt.student_id)

    engagement = []
    if bucket_counts:
        if period in ("7d", "30d"):
            span_days = _ANALYTICS_PERIODS[period] or 30
            today = datetime.utcnow().date()
            for offset in range(span_days - 1, -1, -1):
                day = today - timedelta(days=offset)
                key = day.strftime("%Y-%m-%d")
                engagement.append({
                    "bucket": key,
                    "label": day.strftime("%b %d"),
                    "attempts": bucket_counts.get(key, 0),
                    "students": len(bucket_students.get(key, set())),
                })
        else:
            for key in sorted(bucket_counts.keys()):
                year, month = key.split("-")
                engagement.append({
                    "bucket": key,
                    "label": datetime.strptime(key, "%Y-%m").strftime("%b %Y"),
                    "attempts": bucket_counts[key],
                    "students": len(bucket_students.get(key)),
                })

    # Student performance: only students enrolled in this teacher's courses.
    attempts_by_student = {}
    for attempt in attempts:
        if attempt.student_id not in enrolled_student_ids:
            continue
        attempts_by_student.setdefault(attempt.student_id, []).append(attempt)

    student_performance = []
    if attempts_by_student:
        student_ids = list(attempts_by_student.keys())
        student_rows = db.query(User).filter(User.id.in_(student_ids)).all()
        students_by_id = {student.id: student for student in student_rows}
        for student_id, student_attempts in attempts_by_student.items():
            student = students_by_id.get(student_id)
            if student is None:
                continue
            student_percentages = [
                p for p in (_attempt_percentage(a) for a in student_attempts if a.is_completed)
                if p is not None
            ]
            course_names = sorted(
                course_name_by_id.get(course, "")
                for course in enrolled_course_by_student.get(student_id, set())
                if course_name_by_id.get(course)
            )
            student_performance.append({
                "student_id": student_id,
                "name": student.full_name,
                "email": student.email,
                "courses": course_names,
                "quizzes_attempted": len({a.quiz_id for a in student_attempts}),
                "average_score": round(sum(student_percentages) / len(student_percentages), 1)
                if student_percentages else None,
            })
        student_performance.sort(key=lambda row: (row["average_score"] is None, -(row["average_score"] or 0)))

    return {
        "period": period,
        "course_id": course_id,
        "courses": [{"id": course.id, "name": course.name} for course in teacher_courses],
        "totals": {
            "total_attempts": total_attempts,
            "completed_attempts": completed_attempts,
            "average_score": average_score,
            "pass_rate": pass_rate,
            "pass_percentage": PASS_PERCENTAGE,
            "active_students": len(active_student_ids),
            "enrolled_students": len(enrolled_student_ids),
            "total_quizzes": len(quizzes),
            "total_courses": len(teacher_courses),
        },
        "quiz_performance": quiz_performance,
        "difficulty_distribution": difficulty_data,
        "engagement": engagement,
        "student_performance": student_performance,
        "total_quizzes": len(quizzes),
    }

# Student Results
@router.get("/student-results", response_model=StudentResultResponse)
def get_student_results(
    quiz_id: Optional[int] = None,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    query = db.query(
        QuizAttempt.id,
        User.full_name.label("student_name"),
        User.email.label("student_email"),
        Quiz.id.label("quiz_id"),
        Quiz.title.label("quiz_title"),
        Quiz.subject,
        QuizAttempt.score,
        QuizAttempt.max_score,
        QuizAttempt.completed_at,
    ).join(Quiz, QuizAttempt.quiz_id == Quiz.id)\
     .join(User, QuizAttempt.student_id == User.id)\
     .filter(
        Quiz.creator_id == current_user.id,
        QuizAttempt.is_completed == True,
        QuizAttempt.completed_at != None
    )

    if quiz_id:
        query = query.filter(Quiz.id == quiz_id)

    results = query.order_by(QuizAttempt.completed_at.desc()).all()

    attempts = []
    for r in results:
        percentage = round((r.score / r.max_score * 100), 1) if r.max_score and r.max_score > 0 else 0
        attempts.append({
            "attempt_id": r.id,
            "student_name": r.student_name,
            "student_email": r.student_email,
            "quiz_id": r.quiz_id,
            "quiz_title": r.quiz_title,
            "subject": r.subject or "",
            "score": r.score or 0,
            "total": r.max_score or 0,
            "percentage": percentage,
            "passed": percentage >= 50,
            "attempted_at": r.completed_at.strftime("%Y-%m-%d %H:%M") if r.completed_at else "",
        })

    return {"attempts": attempts}


@router.get("/student-results/{attempt_id}/details")
def get_student_result_details(
    attempt_id: int,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    attempt = db.query(QuizAttempt).join(Quiz, QuizAttempt.quiz_id == Quiz.id).filter(
        QuizAttempt.id == attempt_id,
        Quiz.creator_id == current_user.id,
        QuizAttempt.is_completed == True
    ).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")

    quiz = db.query(Quiz).filter(Quiz.id == attempt.quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    answers = db.query(StudentAnswer).filter(StudentAnswer.attempt_id == attempt.id).order_by(StudentAnswer.id).all()
    question_details = []
    for answer in answers:
        question = db.query(Question).filter(
            Question.id == answer.question_id,
            Question.quiz_id == quiz.id
        ).first()
        if not question:
            continue

        question_details.append({
            "question_id": question.id,
            "text": question.text,
            "question_type": question.question_type.value,
            "options": json.loads(question.options) if question.options else [],
            "correct_answer": question.correct_answer,
            "explanation": question.explanation,
            "student_answer": answer.student_answer,
            "is_correct": answer.is_correct,
            "points_earned": answer.points_earned,
            "total_points": question.points,
            "feedback": answer.feedback
        })

    percentage = round(((attempt.score or 0) / attempt.max_score * 100), 1) if attempt.max_score and attempt.max_score > 0 else 0
    return {
        "attempt_id": attempt.id,
        "student_name": attempt.student.full_name,
        "student_email": attempt.student.email,
        "quiz_id": quiz.id,
        "quiz_title": quiz.title,
        "subject": quiz.subject or "",
        "score": attempt.score or 0,
        "max_score": attempt.max_score or 0,
        "percentage": percentage,
        "passed": percentage >= 50,
        "attempted_at": attempt.completed_at.strftime("%Y-%m-%d %H:%M") if attempt.completed_at else "",
        "questions": question_details
    }

@router.get("/students", response_model=StudentsListResponse)
def list_students(current_user: User = Depends(get_current_teacher), db: Session = Depends(get_db)):
    students = db.query(User).filter(User.role == "student", User.is_active == True).all()
    result = []
    for s in students:
        attempts = db.query(QuizAttempt).filter(QuizAttempt.student_id == s.id, QuizAttempt.is_completed == True).all()
        total_quizzes = len(attempts)
        if total_quizzes > 0:
            total_score = sum(a.score or 0 for a in attempts)
            total_max = sum(a.max_score or 0 for a in attempts)
            avg_perf = round((total_score / total_max * 100), 1) if total_max > 0 else 0.0
        else:
            avg_perf = 0.0
        result.append({
            "id": s.id,
            "student_id": s.student_id or f"STU-{s.id:04d}",
            "full_name": s.full_name,
            "email": s.email,
            "total_quizzes_attempted": total_quizzes,
            "average_performance": avg_perf,
            "university": s.university,
            "department": s.department,
            "created_at": s.created_at.strftime("%Y-%m-%d") if s.created_at else "",
        })
    result.sort(key=lambda x: x["full_name"].lower())
    return {"students": result}