from pathlib import Path
import os
import re

from docx import Document
import PyPDF2


class ResumeParser:
    def __init__(self, upload_dir: Path | None = None) -> None:
        default_dir = (
            Path("/tmp/careerpilot_uploads")
            if os.getenv("VERCEL")
            else Path(__file__).resolve().parent.parent.parent / "uploads"
        )
        self.upload_dir = upload_dir or default_dir

    def extract_text(self, filename: str) -> str:
        file_path = self.upload_dir / filename
        if not file_path.exists():
            raise FileNotFoundError(f"Resume file not found: {filename}")

        suffix = file_path.suffix.lower()
        if suffix == ".pdf":
            return self._extract_from_pdf(file_path)
        if suffix == ".docx":
            return self._extract_from_docx(file_path)
        raise ValueError("Unsupported resume format")

    def _extract_from_pdf(self, file_path: Path) -> str:
        reader = PyPDF2.PdfReader(str(file_path))
        text_parts = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(part for part in text_parts if part.strip())

    def _extract_from_docx(self, file_path: Path) -> str:
        document = Document(str(file_path))
        parts: list[str] = [
            paragraph.text.strip()
            for paragraph in document.paragraphs
            if paragraph.text.strip()
        ]
        for table in document.tables:
            for row in table.rows:
                row_text = " | ".join(
                    cell.text.strip() for cell in row.cells if cell.text.strip()
                )
                if row_text:
                    parts.append(row_text)
        return "\n".join(parts)

    @staticmethod
    def extract_deterministic_signals(resume_text: str) -> dict[str, object]:
        """Extract objective, verifiable signals from resume text for transparent ATS scoring."""
        lower = resume_text.lower()
        words = re.findall(r"\b\w+\b", resume_text)
        has_email = bool(re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", resume_text))
        has_phone = bool(re.search(r"(\+?\d[\d\s\-()]{8,}\d)", resume_text))
        has_links = any(k in lower for k in ["github.com", "linkedin.com", "portfolio", "http://", "https://"])
        has_metrics = bool(re.search(r"(\d+%|\d+x|\$\d+|\d+\+)", resume_text))

        sections_found = [
            sec
            for sec in ["education", "skills", "projects", "experience", "internship", "certification"]
            if sec in lower
        ]
        return {
            "word_count": len(words),
            "has_email": has_email,
            "has_phone": has_phone,
            "has_profile_links": has_links,
            "has_quantified_metrics": has_metrics,
            "sections_detected": sections_found,
        }
