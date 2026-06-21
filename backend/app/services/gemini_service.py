import google.generativeai as genai
import os
import json
import re
import PyPDF2
import io

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def extract_text_from_pdf(file_bytes):
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    return text

def generate_questions(content, num_mcq=5, num_short=3, 
                       num_long=2, difficulty="mixed"):
    model = genai.GenerativeModel("gemini-1.5-flash-latest")
    
    prompt = f"""
You are an expert educator. Generate quiz questions from 
the provided content.

Generate exactly:
- {num_mcq} MCQ questions (4 options each)
- {num_short} Short answer questions
- {num_long} Long answer questions
Difficulty: {difficulty}

Return ONLY valid JSON in this exact format:
{{
  "questions": [
    {{
      "type": "mcq",
      "question": "question text here",
      "options": ["A. option1", "B. option2", 
                  "C. option3", "D. option4"],
      "correct_answer": "A",
      "explanation": "explanation here",
      "difficulty": "{difficulty}"
    }},
    {{
      "type": "short",
      "question": "question text here",
      "model_answer": "answer here",
      "difficulty": "{difficulty}"
    }},
    {{
      "type": "long",
      "question": "question text here", 
      "model_answer": "detailed answer here",
      "difficulty": "{difficulty}"
    }}
  ]
}}
"""
    
    response = model.generate_content(
        prompt + f"\n\nCONTENT:\n{content[:8000]}")
    
    text = response.text.strip()
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
        text = text.strip()
    
    return json.loads(text)

def evaluate_answer(question: str, student_answer: str, model_answer: str, question_type: str = "short") -> dict:
    """Evaluate student answer using Gemini AI and return score (0-10) and feedback."""
    model = genai.GenerativeModel("gemini-1.5-flash-latest")
    
    if student_answer is None:
        return {
            "score": 0,
            "feedback": "No answer was provided for this question."
        }
    cleaned = student_answer.strip()
    if cleaned == "" or cleaned.lower() == "no answer provided":
        return {
            "score": 0,
            "feedback": "No answer was provided for this question."
        }
    if len(cleaned) < 3:
        return {
            "score": 0,
            "feedback": "Answer too short to evaluate."
        }
    words = re.findall(r'[a-zA-Z]{2,}', cleaned)
    if len(words) < 2:
        return {
            "score": 0,
            "feedback": "Answer does not contain meaningful content."
        }
    
    prompt = f"""
You are a strict academic evaluator. Evaluate this student answer critically and accurately.

Question: {question}
Student Answer: {student_answer}
Model Answer: {model_answer}

IMPORTANT RULES:
- If the student's answer is empty, blank, just punctuation, or completely irrelevant to the question, give a score of 0.
- If the answer shows no understanding of the topic, give a score of 0-2.
- If the answer is partially correct but missing key points, give a score of 3-6.
- If the answer is mostly correct with minor gaps, give a score of 7-8.
- Only give 9-10 if the answer is fully correct and comprehensive, matching the depth of the model answer.
- Do NOT give credit for effort, length, or confidence - only for actual correct content.
- Be strict and objective. Do not be lenient.

Return ONLY valid JSON:
{{"score": <integer 0-10>, "feedback": "brief specific feedback explaining the score"}}
"""
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
            text = text.strip()
        result = json.loads(text)
        score = max(0, min(10, float(result.get("score", 0))))
        feedback = result.get("feedback", "")
        return {"score": score, "feedback": feedback}
    except Exception as e:
        return {
            "score": 0,
            "feedback": "AI evaluation failed due to invalid response."
        }