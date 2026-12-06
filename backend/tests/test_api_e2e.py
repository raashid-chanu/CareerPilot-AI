import io
import unittest

from docx import Document
from fastapi.testclient import TestClient

from app.database.database import SessionLocal
from app.main import app
from app.models.user import User

TEST_EMAIL = "e2e_verify_student@example.com"


def _build_sample_docx_bytes() -> bytes:
    doc = Document()
    doc.add_heading("Verification Student", 0)
    doc.add_paragraph(
        "Email: e2e@example.com | Phone: +91 9876543210 | github.com/verify"
    )
    doc.add_heading("Education", 1)
    doc.add_paragraph("B.Tech Computer Science, NIT Surathkal, CGPA 8.8/10")
    doc.add_heading("Technical Skills", 1)
    doc.add_paragraph("Python, FastAPI, React, PostgreSQL, Docker, Git")
    doc.add_heading("Projects", 1)
    doc.add_paragraph(
        "Built a placement tracking portal serving 500+ students with 35% faster API response."
    )
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.getvalue()


class CareerPilotE2ETests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)
        cls._cleanup_test_user()

    @classmethod
    def tearDownClass(cls) -> None:
        cls._cleanup_test_user()

    @classmethod
    def _cleanup_test_user(cls) -> None:
        db = SessionLocal()
        try:
            db.query(User).filter(User.email == TEST_EMAIL).delete()
            db.commit()
        finally:
            db.close()

    def test_full_platform_workflow(self) -> None:
        # 1. Health check
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)

        # 2. Register & login & /me
        reg = self.client.post(
            "/api/auth/register",
            json={
                "full_name": "E2E Student",
                "email": TEST_EMAIL,
                "college": "NIT Surathkal",
                "branch": "Computer Science",
                "semester": 6,
                "password": "Password123!",
            },
        )
        self.assertEqual(reg.status_code, 200, reg.text)
        token = reg.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        me = self.client.get("/api/auth/me", headers=headers)
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["email"], TEST_EMAIL)

        # 3. Profile & Dashboard summary
        upd_profile = self.client.put(
            "/api/dashboard/profile",
            headers=headers,
            json={
                "target_role": "Backend Engineer",
                "headline": "CS Junior",
                "bio": "Building scalable APIs",
                "skills": ["Python", "FastAPI", "PostgreSQL"],
                "cgpa": 8.8,
                "graduation_year": 2027,
                "github_url": "https://github.com/example",
                "linkedin_url": "",
                "portfolio_url": "",
                "preferred_locations": ["Bengaluru"],
            },
        )
        self.assertEqual(upd_profile.status_code, 200)

        # 4. Resume upload + transparent breakdown + history + delete
        docx_bytes = _build_sample_docx_bytes()
        res_up = self.client.post(
            "/api/resume/upload",
            headers=headers,
            files={
                "file": (
                    "e2e_resume.docx",
                    docx_bytes,
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
            data={
                "target_role": "Backend Engineer",
                "job_description": "Python, FastAPI, PostgreSQL, Docker",
            },
        )
        self.assertEqual(res_up.status_code, 200, res_up.text)
        res_data = res_up.json()
        self.assertEqual(
            res_data["ats_score"],
            sum(item["score"] for item in res_data["score_breakdown"]),
        )
        del_res = self.client.delete(
            f"/api/resume/{res_data['id']}", headers=headers
        )
        self.assertEqual(del_res.status_code, 200)

        # 5. Mock Interview (start -> answer -> complete)
        iv_start = self.client.post(
            "/api/interviews/start",
            headers=headers,
            json={
                "mode": "text",
                "domain": "Backend & System Design",
                "difficulty": "Intermediate",
                "question_count": 3,
            },
        )
        self.assertEqual(iv_start.status_code, 200, iv_start.text)
        session_id = iv_start.json()["id"]

        iv_ans = self.client.post(
            f"/api/interviews/{session_id}/answer",
            headers=headers,
            json={
                "question_index": 0,
                "answer_text": "I use connection pooling, proper indexes, and Redis caching to reduce database latency.",
                "delivery_metrics": {"mode": "text", "word_count": 13},
            },
        )
        self.assertEqual(iv_ans.status_code, 200, iv_ans.text)

        iv_comp = self.client.post(
            f"/api/interviews/{session_id}/complete", headers=headers
        )
        self.assertEqual(iv_comp.status_code, 200, iv_comp.text)
        self.assertEqual(iv_comp.json()["status"], "completed")

        # 6. Coding Practice (problems + submit)
        problems = self.client.get("/api/coding/problems", headers=headers)
        self.assertEqual(problems.status_code, 200)
        self.assertGreaterEqual(len(problems.json()), 5)

        coding_sub = self.client.post(
            "/api/coding/submit",
            headers=headers,
            json={
                "problem_id": "two-sum",
                "problem_title": "Two Sum",
                "difficulty": "Easy",
                "language": "javascript",
                "code": "function solve(input){ const m=new Map(); for(let i=0;i<input.nums.length;i++){ const d=input.target-input.nums[i]; if(m.has(d)) return [m.get(d), i]; m.set(input.nums[i], i); } return []; }",
                "passed_tests": 4,
                "total_tests": 4,
            },
        )
        self.assertEqual(coding_sub.status_code, 200, coding_sub.text)
        self.assertEqual(coding_sub.json()["status"], "passed")

        # 7. Skill Gap (analyze + toggle)
        sg = self.client.post(
            "/api/skills/analyze",
            headers=headers,
            json={
                "target_role": "Backend Developer",
                "current_skills": ["Python", "SQL"],
            },
        )
        self.assertEqual(sg.status_code, 200, sg.text)
        sg_data = sg.json()
        if sg_data["missing_skills"]:
            tog = self.client.patch(
                f"/api/skills/assessments/{sg_data['id']}/toggle",
                headers=headers,
                json={"skill": sg_data["missing_skills"][0]},
            )
            self.assertEqual(tog.status_code, 200)

        # 8. Career Roadmap (generate + toggle milestone)
        rm = self.client.post(
            "/api/roadmaps/generate",
            headers=headers,
            json={
                "target_career": "Backend Engineer",
                "experience_level": "Beginner",
                "timeframe_weeks": 8,
            },
        )
        self.assertEqual(rm.status_code, 200, rm.text)
        rm_data = rm.json()
        first_milestone_id = rm_data["stages"][0]["milestones"][0]["id"]
        rm_tog = self.client.patch(
            f"/api/roadmaps/{rm_data['id']}/milestones/{first_milestone_id}",
            headers=headers,
        )
        self.assertEqual(rm_tog.status_code, 200)
        self.assertGreater(rm_tog.json()["progress_percent"], 0)

        # 9. Internships CRUD
        intern_create = self.client.post(
            "/api/internships",
            headers=headers,
            json={
                "company": "Acme Tech",
                "role": "Backend Intern",
                "location": "Bengaluru",
                "stipend": "40000",
                "status": "applied",
                "deadline": "2026-12-30",
            },
        )
        self.assertEqual(intern_create.status_code, 201, intern_create.text)
        intern_id = intern_create.json()["id"]

        intern_upd = self.client.put(
            f"/api/internships/{intern_id}",
            headers=headers,
            json={"status": "interview"},
        )
        self.assertEqual(intern_upd.status_code, 200)
        self.assertEqual(intern_upd.json()["status"], "interview")

        # 10. AI Assistant
        chat = self.client.post(
            "/api/assistant/chat",
            headers=headers,
            json={"message": "Give me 2 tips for a backend internship interview."},
        )
        self.assertEqual(chat.status_code, 200, chat.text)
        self.assertTrue(len(chat.json()["reply"]) > 5)

        # 11. Final Dashboard check reflects live records
        summary = self.client.get("/api/dashboard/summary", headers=headers)
        self.assertEqual(summary.status_code, 200)
        s_json = summary.json()
        self.assertEqual(s_json["interviews"]["completed_sessions"], 1)
        self.assertEqual(s_json["coding"]["solved_count"], 1)
        self.assertEqual(s_json["internships"]["interview_count"], 1)


if __name__ == "__main__":
    unittest.main()
