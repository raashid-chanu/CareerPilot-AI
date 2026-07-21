import os
import re
from pathlib import Path
from typing import Any

from docx import Document
import PyPDF2


class ResumeParser:
    def __init__(self, upload_dir: Path | None = None) -> None:
        self.upload_dir = upload_dir or Path(__file__).resolve().parent.parent.parent / "uploads"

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
        return "\n".join(text_parts)

    def _extract_from_docx(self, file_path: Path) -> str:
        document = Document(str(file_path))
        paragraphs = [paragraph.text for paragraph in document.paragraphs if paragraph.text.strip()]
        return "\n".join(paragraphs)
