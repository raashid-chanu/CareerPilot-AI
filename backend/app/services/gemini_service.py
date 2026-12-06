import json
import os
import re
from typing import Any

from dotenv import load_dotenv
from google import genai

load_dotenv()


class GeminiService:
    """Wrapper around Google Gemini SDK with structured JSON parsing and model fallback."""

    def __init__(self) -> None:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.client = (
            genai.Client(api_key=api_key, http_options={"timeout": 30000})
            if api_key
            else None
        )
        primary_model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
        self.models = [primary_model, "gemini-3.5-flash", "gemini-flash-latest"]

    def _extract_json(self, raw_text: str) -> Any:
        text = raw_text.strip()
        if "```" in text:
            text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
            text = re.sub(r"\s*```$", "", text)
            text = text.strip()

        try:
            return json.loads(text)
        except json.JSONDecodeError:
            obj_match = re.search(r"(\{.*\}|\[.*\])", text, flags=re.DOTALL)
            if obj_match:
                return json.loads(obj_match.group(1))
            raise

    def generate_json(self, prompt: str) -> dict[str, Any]:
        if not self.client:
            raise RuntimeError("GEMINI_API_KEY is not configured on the server.")

        last_error: Exception | None = None
        seen: set[str] = set()
        for model_name in self.models:
            if not model_name or model_name in seen:
                continue
            seen.add(model_name)
            try:
                response = self.client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                if not response or not getattr(response, "text", None):
                    raise ValueError(f"Empty response from model {model_name}")
                parsed = self._extract_json(response.text)
                if isinstance(parsed, dict):
                    return parsed
                return {"items": parsed}
            except Exception as exc:  # noqa: BLE001
                last_error = exc
                continue

        raise RuntimeError(f"Gemini generation failed: {last_error}")

    def analyze_resume(
        self,
        resume_text: str,
        target_role: str = "Software Engineer",
        job_description: str = "",
        deterministic_signals: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        signals_block = json.dumps(deterministic_signals or {}, indent=2)
        jd_block = job_description.strip() or "No specific job description provided. Evaluate against industry standards for the target role."

        prompt = f"""
You are a senior ATS recruiter and technical hiring manager.

Evaluate the resume below for the target role: "{target_role}".

Transparent ATS Scoring Rubric (total 100 points):
1. Format & Section Structure (max 15): clear sections, clean layout, scannable bullet points.
2. Contact & Profile Completeness (max 10): email, phone, GitHub/LinkedIn/portfolio links.
3. Education & Academic Clarity (max 10): degree, institution, graduation timeline/GPA.
4. Technical Skills Coverage (max 20): relevant languages, frameworks, tools, databases.
5. Projects & Quantified Impact (max 20): concrete projects with measurable results or technical depth.
6. Work / Internship Experience (max 10): internships, freelance, open-source, or practical experience.
7. Certifications & Achievements (max 5): relevant certifications, hackathons, awards.
8. Job & Role Keyword Alignment (max 10): overlap with target role and job description keywords.

Deterministic parser signals observed from the resume text:
{signals_block}

Job Description:
{jd_block}

Resume Text:
{resume_text[:14000]}

Rules:
- Score each of the 8 rubric criteria honestly using integers within [0, max_score].
- Do NOT invent fake experience or random scores; ground every reason in the actual resume text.
- If a Job Description is provided, compute matched_keywords and missing_keywords directly against it.
- Return ONLY valid JSON with no markdown or code fences.

Return this exact JSON structure:
{{
  "score_breakdown": [
    {{"criterion": "Format & Section Structure", "score": 0, "max_score": 15, "reason": ""}},
    {{"criterion": "Contact & Profile Completeness", "score": 0, "max_score": 10, "reason": ""}},
    {{"criterion": "Education & Academic Clarity", "score": 0, "max_score": 10, "reason": ""}},
    {{"criterion": "Technical Skills Coverage", "score": 0, "max_score": 20, "reason": ""}},
    {{"criterion": "Projects & Quantified Impact", "score": 0, "max_score": 20, "reason": ""}},
    {{"criterion": "Work / Internship Experience", "score": 0, "max_score": 10, "reason": ""}},
    {{"criterion": "Certifications & Achievements", "score": 0, "max_score": 5, "reason": ""}},
    {{"criterion": "Job & Role Keyword Alignment", "score": 0, "max_score": 10, "reason": ""}}
  ],
  "resume_summary": "",
  "technical_skills": [],
  "soft_skills": [],
  "missing_skills": [],
  "suggested_improvements": [],
  "recommended_certifications": [],
  "keyword_match_details": {{
    "matched_keywords": [],
    "missing_keywords": [],
    "match_percentage": 0
  }}
}}
"""
        return self.generate_json(prompt)
