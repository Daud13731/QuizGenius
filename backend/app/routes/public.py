from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Quiz, Question
import random
import string
import json

router = APIRouter(prefix="/api/v1", tags=["Public"])

def generate_join_code() -> str:
    chars = string.ascii_uppercase + string.digits
    return 'QZ-' + ''.join(random.choice(chars) for _ in range(4))

@router.get("/quiz/join/{code}")
def join_quiz_by_code(code: str, db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.join_code == code, Quiz.is_published == True).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Invalid or expired quiz code")
    
    questions_list = []
    for q in quiz.questions:
        questions_list.append({
            "id": q.id,
            "quiz_id": q.quiz_id,
            "text": q.text,
            "question_type": q.question_type.value,
            "options": json.loads(q.options) if q.options else [],
            "correct_answer": q.correct_answer,
            "explanation": q.explanation,
            "points": q.points,
            "difficulty": q.difficulty.value if q.difficulty else "medium",
            "order": q.order
        })
    
    return {
        "id": quiz.id,
        "title": quiz.title,
        "description": quiz.description,
        "subject": quiz.subject,
        "difficulty": quiz.difficulty.value if quiz.difficulty else "medium",
        "creator_id": quiz.creator_id,
        "created_at": quiz.created_at,
        "time_limit": quiz.time_limit,
        "is_published": quiz.is_published,
        "join_code": quiz.join_code,
        "mcq_marks": quiz.mcq_marks,
        "short_question_marks": quiz.short_question_marks,
        "long_question_marks": quiz.long_question_marks,
        "total_score": quiz.calculate_max_score(),
        "questions": questions_list
    }
