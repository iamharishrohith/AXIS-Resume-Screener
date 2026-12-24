"""
Multi-Format Document Parser Subsystem
Extracts structural text from PDF, DOCX, and TXT files with layout preservation,
deduplication hashing, and adversarial text sanitization.
"""
import io
import hashlib
from typing import Tuple, Dict, Any, List
import pymupdf  # PyMuPDF
import docx
from sanitizer import ResumeSanitizer

class DocumentParser:
    @staticmethod
    def compute_sha256(file_bytes: bytes) -> str:
        return hashlib.sha256(file_bytes).hexdigest()

    @classmethod
    def parse_bytes(cls, file_bytes: bytes, file_name: str) -> Dict[str, Any]:
        """
        Parses raw uploaded document bytes.
        Returns:
            Dictionary with parsed_text, warnings, sha256, is_scanned, file_type
        """
        sha256_hash = cls.compute_sha256(file_bytes)
        file_lower = file_name.lower()
        raw_text = ""
        is_scanned = False
        warnings = []

        try:
            if file_lower.endswith('.pdf'):
                doc = pymupdf.open(stream=file_bytes, filetype="pdf")
                pages_text = []
                for page_idx in range(len(doc)):
                    page = doc[page_idx]
                    page_str = page.get_text("text")
                    pages_text.append(page_str)
                doc.close()
                raw_text = "\n".join(pages_text)

                # Check if text is sparse (indicative of scanned / image-only PDF)
                if len(raw_text.strip()) < 60:
                    is_scanned = True
                    warnings.append("Low character density detected; document may be a scanned image.")

            elif file_lower.endswith(('.docx', '.doc')):
                doc_stream = io.BytesIO(file_bytes)
                doc = docx.Document(doc_stream)
                paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
                # Also extract table text
                for table in doc.tables:
                    for row in table.rows:
                        row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                        if row_text:
                            paragraphs.append(row_text)
                raw_text = "\n".join(paragraphs)

            elif file_lower.endswith('.txt') or file_lower.endswith('.md'):
                raw_text = file_bytes.decode('utf-8', errors='replace')

            else:
                raise ValueError(f"Unsupported document format: {file_name}")

        except Exception as e:
            warnings.append(f"Parser error while reading {file_name}: {str(e)}")
            raw_text = ""

        # Run through adversarial text sanitizer
        sanitized_text, sanitizer_warnings, is_suspicious = ResumeSanitizer.sanitize(raw_text)
        warnings.extend(sanitizer_warnings)

        return {
            "file_name": file_name,
            "sha256": sha256_hash,
            "raw_text": sanitized_text,
            "character_count": len(sanitized_text),
            "is_scanned": is_scanned,
            "is_suspicious": is_suspicious,
            "warnings": warnings
        }
