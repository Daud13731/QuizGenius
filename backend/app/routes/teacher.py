from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional, Dict
from app.database import get_db
from app.models import User, Quiz, QuizAttempt, StudentAnswer, Question
from app.schemas import QuizCreate, QuizResponse, QuizListResponse, QuestionCreate, TeacherMetrics, QuizGenAICreate, StudentResultResponse, StudentsListResponse
from app.utils.auth import get_current_user, get_current_teacher
from app.services.quiz_service import extract_text_from_pdf, generate_from_text, generate_from_single_image, generate_step_math_questions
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
    # Count unique students who attempted teacher's quizzes
    student_ids = db.query(QuizAttempt.student_id).join(Quiz).filter(
        Quiz.creator_id == current_user.id
    ).distinct().all()
    active_students = len(student_ids)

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

    return TeacherMetrics(
        total_quizzes=total_quizzes,
        active_students=active_students,
        avg_score_week=round(avg_score, 1),
        pending_reviews=pending_reviews
    )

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
        quiz = Quiz(
            title=quiz_data.title,
            description=quiz_data.description or f"AI-generated {quiz_data.difficulty} quiz",
            subject=quiz_data.subject,
            difficulty=quiz_data.difficulty,
            creator_id=current_user.id,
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
@router.get("/analytics")
def get_teacher_analytics(
    quiz_id: Optional[int] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: User = Depends(get_current_teacher),
    db: Session = Depends(get_db)
):
    base_query = db.query(Quiz).filter(Quiz.creator_id == current_user.id)
    if quiz_id:
        base_query = base_query.filter(Quiz.id == quiz_id)

    quizzes = base_query.all()
    quiz_data = []

    for quiz in quizzes:
        attempts = db.query(QuizAttempt).filter(
            QuizAttempt.quiz_id == quiz.id,
            QuizAttempt.is_completed == True
        ).all()
        if attempts:
            avg_score = sum(a.score or 0 for a in attempts) / len(attempts)
        else:
            avg_score = 0

        quiz_data.append({
            "title": quiz.title,
            "avg_score": round(avg_score, 1),
            "attempts": len(attempts)
        })

    difficulty_query = db.query(Question.difficulty, db.func.count(Question.id)).join(Quiz).filter(
        Quiz.creator_id == current_user.id
    ).group_by(Question.difficulty).all()

    difficulty_data = [{"difficulty": d[0], "count": d[1]} for d in difficulty_query]

    return {
        "quiz_performance": quiz_data,
        "difficulty_distribution": difficulty_data,
        "total_quizzes": len(quizzes)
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