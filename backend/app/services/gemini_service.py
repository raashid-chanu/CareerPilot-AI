import json
import os

from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


class GeminiService:
    def analyze_resume(self, resume_text: str):
        prompt = f"""
You are a senior ATS recruiter and AI/ML hiring manager.

Evaluate the following resume for an AI/ML internship or software engineering role.

Score the resume out of 100 using these criteria:

1. Resume Format & ATS Compatibility (10)
2. Contact Information (5)
3. Education (10)
4. Technical Skills (20)
5. Projects (20)
6. Work Experience (10)
7. Certifications (10)
8. Soft Skills & Leadership (5)
9. AI/ML Job Keyword Match (10)

Rules:
- Be fair and realistic.
- Reward strong academic performance and relevant projects.
- Do not give an extremely low score unless the resume lacks essential information.
- Return ONLY valid JSON.
- Do not include markdown, explanations, or code fences.

Resume:
{resume_text}

Return this JSON exactly:

{{
  "ats_score": 0,
  "resume_summary": "",
  "missing_skills": [],
  "suggested_improvements": [],
  "technical_skills": [],
  "soft_skills": [],
  "recommended_certifications": []
}}
"""

        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )

        text = response.text.strip()

        if text.startswith("```json"):
            text = text.replace("```json", "").replace("```", "").strip()

        return json.loads(text)