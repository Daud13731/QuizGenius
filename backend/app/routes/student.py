from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import json
import re
from app.database import get_db
from app.models import User, Quiz, QuizAttempt, StudentAnswer, Question
from app.schemas import QuizResponse, QuizAttemptResponse, StudentAnswerCreate
from app.utils.auth import get_current_user, get_current_student
from app.services.gemini_service import evaluate_answer
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/v1/student", tags=["Student"])

def is_answer_invalid(student_answer):
    if student_answer is None:
        return True
    cleaned = student_answer.strip()
    if cleaned == "" or cleaned.lower() == "no answer provided":
        return True
    if len(cleaned) < 3:
        return True
    words = re.findall(r'[a-zA-Z]{2,}', cleaned)
    if len(words) < 2:
        return True
    return False

@router.get("/dashboard")
def get_student_dashboard(current_user: User = Depends(get_current_student), db: Session = Depends(get_db)):
    # Get available quizzes (published quizzes not yet attempted)
    available_quizzes = db.query(Quiz).filter(
        Quiz.is_published == True
    ).all()

    # Filter out quizzes already attempted by this student
    attempted_quiz_ids = [
        a.quiz_id for a in db.query(QuizAttempt).filter(
            QuizAttempt.student_id == current_user.id
        ).all()
    ]

    available_list = []
    for quiz in available_quizzes:
        if quiz.id not in attempted_quiz_ids:
            available_list.append({
                "id": quiz.id,
                "title": quiz.title,
                "subject": quiz.subject,
                "questions": len(quiz.questions),
                "timeLimit": quiz.time_limit or 30,
                "difficulty": quiz.difficulty.value if quiz.difficulty else "medium"
            })

    # Get recent results
    recent_attempts = db.query(QuizAttempt).filter(
        QuizAttempt.student_id == current_user.id,
        QuizAttempt.is_completed == True
    ).order_by(QuizAttempt.completed_at.desc()).limit(5).all()

    recent_list = []
    for attempt in recent_attempts:
        quiz = db.query(Quiz).filter(Quiz.id == attempt.quiz_id).first()
        recent_list.append({
            "id": attempt.id,
            "title": quiz.title if quiz else "Unknown Quiz",
            "score": attempt.score or 0,
            "max_score": attempt.max_score or 0,
            "completed_at": attempt.completed_at
        })

    # Calculate metrics
    quizzes_completed = len(recent_list)
    total_attempts = db.query(QuizAttempt).filter(
        QuizAttempt.student_id == current_user.id
    ).count()
    avg_score = 0
    if total_attempts > 0:
        attempts = db.query(QuizAttempt).filter(
            QuizAttempt.student_id == current_user.id,
            QuizAttempt.is_completed == True
        ).all()
        avg_score = sum(a.score or 0 for a in attempts) / len(attempts) if attempts else 0

    return {
        "available_quizzes": available_list,
        "recent_results": recent_list,
        "metrics": {
            "quizzes_available": len(available_list),
            "quizzes_completed": quizzes_completed,
            "avg_score": round(avg_score, 1)
        }
    }

@router.get("/quizzes", response_model=List[QuizResponse])
def list_available_quizzes(current_user: User = Depends(get_current_student), db: Session = Depends(get_db)):
    quizzes = db.query(Quiz).filter(Quiz.is_published == True).all()
    return quizzes

@router.get("/quizzes/{quiz_id}", response_model=QuizResponse)
def get_quiz(quiz_id: int, current_user: User = Depends(get_current_student), db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.is_published == True).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    # Manually build response to ensure proper JSON formatting (especially options)
    questions_list = []
    for q in quiz.questions:
        steps_parsed = json.loads(q.steps) if q.steps else []
        print(f"[DEBUG] Returning question id={q.id} type={q.question_type} steps_raw={q.steps} steps_parsed={steps_parsed}")
        questions_list.append({
            "id": q.id,
            "quiz_id": q.quiz_id,
            "text": q.text,
            "question_type": q.question_type.value,
            "options": json.loads(q.options) if q.options else [],
            "correct_answer": q.correct_answer,
            "explanation": q.explanation,
            "steps": steps_parsed,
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
        "mcq_marks": quiz.mcq_marks,
        "short_question_marks": quiz.short_question_marks,
        "long_question_marks": quiz.long_question_marks,
        "total_score": quiz.calculate_max_score(),
        "questions": questions_list
    }

@router.post("/quizzes/{quiz_id}/start", response_model=QuizAttemptResponse)
def start_quiz(quiz_id: int, current_user: User = Depends(get_current_student), db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.is_published == True).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    # Check if already attempted
    existing = db.query(QuizAttempt).filter(
        QuizAttempt.quiz_id == quiz_id,
        QuizAttempt.student_id == current_user.id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already attempted this quiz")

    attempt = QuizAttempt(
        student_id=current_user.id,
        quiz_id=quiz_id,
        started_at=datetime.utcnow(),
        is_completed=False
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt

@router.post("/attempt/submit")
def submit_quiz_attempt(
    submission: dict,
    current_user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    attempt_id = submission.get("attempt_id")
    answers_data = submission.get("answers", [])
    
    if not attempt_id:
        raise HTTPException(status_code=400, detail="attempt_id is required")
    
    # Get the attempt
    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == attempt_id,
        QuizAttempt.student_id == current_user.id
    ).first()
    
    if not attempt:
        raise HTTPException(status_code=404, detail="Quiz attempt not found")
    
    if attempt.is_completed:
        raise HTTPException(status_code=400, detail="Quiz attempt already completed")
    
    # Get the quiz
    quiz = db.query(Quiz).filter(Quiz.id == attempt.quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    # Initialize Groq client for AI evaluation
    import os
    from groq import Groq
    groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    
    # Calculate score and save answers
    answer_map = {}
    for answer_data in answers_data:
        q_id = answer_data.get("question_id")
        if q_id is None:
            continue
        answer_map[int(q_id)] = {
            "answer": answer_data.get("answer", ""),
            "type": answer_data.get("type", ""),
            "step_answers": answer_data.get("step_answers", [])
        }
    
    total_points = quiz.calculate_max_score()
    earned_points = 0
    
    for question in quiz.questions:
        answer_data = answer_map.get(question.id, {"answer": "", "type": "", "step_answers": []})
        student_answer = answer_data["answer"]
        answer_type = answer_data.get("type", "")
        step_answers = answer_data.get("step_answers", [])
        
        # Check answer based on type
        is_correct = False
        points = 0
        feedback_text = None
        
        if question.question_type.value in ["mcq", "true_false"]:
            # Extract first letter from student answer for MCQ comparison
            cleaned_mcq = (student_answer or "").strip()
            if not cleaned_mcq:
                is_correct = False
                points = 0
            else:
                student_letter = cleaned_mcq[0].upper()
                correct_letter = question.correct_answer.strip()[0].upper() if question.correct_answer.strip() else ""
                is_correct = student_letter == correct_letter
                points = question.points if is_correct else 0
            feedback_text = ""
        elif question.question_type.value == "step_based":
            # Evaluate step-based questions
            try:
                steps = json.loads(question.steps) if question.steps else []
                
                correct_steps = 0
                total_steps = len(steps)
                
                for i, step in enumerate(steps):
                    if i < len(step_answers):
                        student_step_answer = step_answers[i]
                        correct_option = step.get("correct_option", "")
                        if student_step_answer == correct_option:
                            correct_steps += 1
                
                if total_steps > 0:
                    is_correct = correct_steps == total_steps
                    points = (correct_steps / total_steps) * question.points
                else:
                    is_correct = False
                    points = 0
                feedback_text = f"{correct_steps} out of {total_steps} steps correct"
            except Exception as e:
                print(f"[ERROR] Step-based evaluation failed: {str(e)}")
                is_correct = False
                points = 0
                feedback_text = "Evaluation failed for step-based question."
        elif question.question_type.value in ["short_answer", "long_answer"]:
            debug_path = None
            if is_answer_invalid(student_answer):
                debug_path = "BLANK_CHECK"
                is_correct = False
                points = 0
                feedback_text = "No answer was provided for this question."
            else:
                try:
                    prompt = f"""You are a strict academic evaluator. Evaluate this student answer critically and accurately.

Question: {question.text}
Model/Correct Answer: {question.correct_answer}
Student's Answer: {student_answer}

IMPORTANT RULES:
- If the student's answer is empty, blank, just punctuation, or completely irrelevant to the question, give a score of 0.
- If the answer shows no understanding of the topic, give a score of 0-2.
- If the answer is partially correct but missing key points, give a score of 3-6.
- If the answer is mostly correct with minor gaps, give a score of 7-8.
- Only give 9-10 if the answer is fully correct and comprehensive, matching the depth of the model answer.
- Do NOT give credit for effort, length, or confidence - only for actual correct content.
- Be strict and objective. Do not be lenient.

Return ONLY valid JSON:
{{"score": number (0-10), "feedback": "brief specific feedback explaining the score"}}"""

                    response = groq_client.chat.completions.create(
                        model=os.getenv("GROQ_MODEL"),
                        messages=[{"role": "user", "content": prompt}],
                        temperature=0.3,
                        max_tokens=500
                    )

                    result_text = response.choices[0].message.content.strip()

                    if "```json" in result_text:
                        result_text = result_text.split("```json")[1].split("```")[0]
                    elif "```" in result_text:
                        result_text = result_text.split("```")[1].split("```")[0]

                    import json as json_module
                    result = json_module.loads(result_text.strip())
                    score = max(0, min(10, float(result.get("score", 0))))
                    feedback_text = result.get("feedback", "")
                    points = min((score / 10) * question.points, question.points)
                    is_correct = score >= 5
                    debug_path = "AI_SUCCESS"
                except Exception as e:
                    debug_path = "FALLBACK_AFTER_VALID"
                    print(f"[DEBUG] Q{question.id} path={debug_path} error={e}")
                    is_correct = False
                    points = 0
                    feedback_text = "AI evaluation failed; marked as incorrect."

            print(f"[DEBUG] Q{question.id} answer={repr(student_answer)} path={debug_path} score={points}/{question.points} feedback={repr(feedback_text)}")
            
            # Safety clamp on points
            if points > question.points:
                print(f"[DEBUG] Q{question.id} CLAMPED points from {points} to {question.points}")
                points = question.points
        
        # Save student answer
        answer_to_store = student_answer
        if question.question_type.value == "step_based" and step_answers:
            answer_to_store = json.dumps(step_answers)
        
        student_answer_record = StudentAnswer(
            attempt_id=attempt.id,
            question_id=question.id,
            student_answer=answer_to_store,
            is_correct=is_correct,
            points_earned=points,
            feedback=feedback_text
        )
        db.add(student_answer_record)
        earned_points += points
    
    # Update attempt
    attempt.completed_at = datetime.utcnow()
    attempt.is_completed = True
    attempt.score = earned_points
    attempt.max_score = total_points
    
    db.commit()
    db.refresh(attempt)
    
    return {
        "attempt_id": attempt.id,
        "score": earned_points,
        "max_score": total_points,
        "percentage": round((earned_points / total_points * 100) if total_points > 0 else 0, 1)
    }

@router.get("/results/{attempt_id}")
def get_quiz_results(attempt_id: int, current_user: User = Depends(get_current_student), db: Session = Depends(get_db)):
    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == attempt_id,
        QuizAttempt.student_id == current_user.id
    ).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")

    quiz = db.query(Quiz).filter(Quiz.id == attempt.quiz_id).first()
    answers = db.query(StudentAnswer).filter(StudentAnswer.attempt_id == attempt_id).all()

    # Build detailed results
    question_details = []
    for answer in answers:
        question = db.query(Question).filter(Question.id == answer.question_id).first()
        question_details.append({
            "question_id": question.id,
            "text": question.text,
            "question_type": question.question_type.value,
            "options": json.loads(question.options) if question.options else [],
            "correct_answer": question.correct_answer,
            "explanation": question.explanation,
            "steps": json.loads(question.steps) if question.steps else None,
            "student_answer": answer.student_answer,
            "is_correct": answer.is_correct,
            "points_earned": answer.points_earned,
            "total_points": question.points,
            "feedback": answer.feedback
        })

    return {
        "quiz_title": quiz.title,
        "score": attempt.score,
        "max_score": attempt.max_score,
        "percentage": round((attempt.score / attempt.max_score * 100) if attempt.max_score else 0, 1),
        "completed_at": attempt.completed_at,
        "questions": question_details
    }
