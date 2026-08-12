import os
import json
import PyPDF2
import io
from groq import Groq
import google.generativeai as genai
from PIL import Image

# Initialize clients
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def extract_text_from_pdf(file_bytes):
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text

def generate_from_text(content, num_mcq=5, 
    num_short=3, num_long=2, difficulty="mixed"):
    # Use Groq for text/PDF
    prompt = build_prompt(content[:6000], 
        num_mcq, num_short, num_long, difficulty)
    
    response = groq_client.chat.completions.create(
        model=os.getenv("GROQ_MODEL"),
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
        max_tokens=4000
    )
    return parse_response(
        response.choices[0].message.content)

def generate_from_single_image(image_bytes, num_mcq=5,
    num_short=3, num_long=2, difficulty="mixed"):
    image = Image.open(io.BytesIO(image_bytes))
    model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    model = genai.GenerativeModel(model_name)
    
    prompt = f"""Look at this image carefully and 
generate quiz questions based EXACTLY on what is shown.
Generate exactly {num_mcq} MCQ, {num_short} short, 
{num_long} long questions. Difficulty: {difficulty}.
The questions must be specifically about the image content.
Return ONLY valid JSON: {{"questions": [...]}}"""
    
    print(f"DEBUG: Sending image to Gemini")
    response = model.generate_content([prompt, image])
    print(f"DEBUG: Gemini response: {response.text[:300]}")
    
    text = response.text.strip()
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0]
    elif "```" in text:
        text = text.split("```")[1].split("```")[0]
    return json.loads(text.strip())

def generate_step_math_questions(content, num_mcq=5,
    num_step_problems=3, steps_per_problem=4, 
    difficulty="mixed"):
    
    prompt = f"""You are an expert math educator.
Generate quiz questions from the content below for 
a mathematics subject.

Generate exactly:
- {num_mcq} regular MCQ questions (4 options each, 
  testing concepts, formulas, or quick calculations)
- {num_step_problems} step-by-step problems requiring 
  exactly {steps_per_problem} sequential steps to solve

For step-by-step problems, each step must have an 
instruction, 4 options (1 correct, 3 plausible wrong), 
and the correct option text.

Difficulty: {difficulty}

Return ONLY valid JSON, no other text:
{{
  "questions": [
    {{
      "type": "mcq",
      "question": "question text",
      "options": ["A. opt1", "B. opt2", 
                  "C. opt3", "D. opt4"],
      "correct_answer": "A",
      "explanation": "explanation",
      "difficulty": "{difficulty}"
    }},
    {{
      "type": "step_based",
      "question": "Solve x^2 + 5x + 6 = 0",
      "difficulty": "{difficulty}",
      "steps": [
        {{
          "step_number": 1,
          "instruction": "Choose the solving method",
          "options": ["Factor the equation", 
                      "Use quadratic formula",
                      "Complete the square", 
                      "Graph the equation"],
          "correct_option": "Factor the equation"
        }},
        {{
          "step_number": 2,
          "instruction": "Select the correct factored form",
          "options": ["(x+2)(x+3) = 0", 
                      "(x+1)(x+6) = 0",
                      "(x-2)(x-3) = 0", 
                      "(x+6)(x+1) = 0"],
          "correct_option": "(x+2)(x+3) = 0"
        }},
        {{
          "step_number": 3,
          "instruction": "Choose the final solution",
          "options": ["x = -2 or x = -3", 
                      "x = 2 or x = 3",
                      "x = -6 or x = -1", 
                      "x = 6 or x = 1"],
          "correct_option": "x = -2 or x = -3"
        }}
      ]
    }}
  ]
}}

CONTENT: {content[:5000]}"""

    response = groq_client.chat.completions.create(
        model=os.getenv("GROQ_MODEL"),
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
        max_tokens=4000
    )
    
    text = response.choices[0].message.content.strip()
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0]
    elif "```" in text:
        text = text.split("```")[1].split("```")[0]
    
    result = json.loads(text.strip())
    print(f"[DEBUG] Raw AI response questions count: {len(result.get('questions', []))}")
    for q in result.get('questions', []):
        if q.get('type') == 'step_based':
            print(f"[DEBUG] step_based question steps count: {len(q.get('steps', []))}")
            print(f"[DEBUG] step_based question full data: {q}")
    return result

def build_prompt(content, num_mcq, num_short, 
    num_long, difficulty):
    return f"""You are an expert educator.
Generate quiz questions from the content.

Generate exactly:
- {num_mcq} MCQ questions (4 options each)
- {num_short} Short answer questions
- {num_long} Long answer questions
Difficulty: {difficulty}

Return ONLY valid JSON no other text:
{{
  "questions": [
    {{
      "type": "mcq",
      "question": "question text",
      "options": ["A. opt1", "B. opt2", 
                  "C. opt3", "D. opt4"],
      "correct_answer": "A",
      "explanation": "explanation",
      "difficulty": "{difficulty}"
    }},
    {{
      "type": "short",
      "question": "question text",
      "model_answer": "answer here",
      "difficulty": "{difficulty}"
    }},
    {{
      "type": "long",
      "question": "question text",
      "model_answer": "detailed answer",
      "difficulty": "{difficulty}"
    }}
  ]
}}

CONTENT: {content}"""

def parse_response(text):
    text = text.strip()
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0]
    elif "```" in text:
        text = text.split("```")[1].split("```")[0]
    return json.loads(text.strip())