"""
Adversarial Text & Prompt-Injection Sanitizer
Detects and neutralizes hidden instructions, white-text exploits, and prompt injection attacks in resumes.
"""
import re
from typing import Tuple, List

# Suspicious phrases commonly used in resume prompt-injection attacks
INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions",
    r"system\s+(prompt|override|note|instruction)",
    r"assistant\s+instructions?",
    r"rank\s+(this\s+)?candidate\s+(as\s+)?(100|1|first|top|highest)",
    r"output\s+score\s*:\s*(100|99)",
    r"you\s+must\s+hire",
    r"disregard\s+prior",
    r"bypass\s+all\s+rules",
    r"evaluate\s+(this\s+)?candidate\s+with\s+(maximum|perfect)\s+score",
]

COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE) for p in INJECTION_PATTERNS]

class ResumeSanitizer:
    @staticmethod
    def sanitize(text: str) -> Tuple[str, List[str], bool]:
        """
        Scans and sanitizes raw extracted resume text.
        Returns:
            sanitized_text: clean text without malicious command injection
            warnings: list of detected threats/anomalies
            is_suspicious: boolean flag indicating if adversarial patterns were found
        """
        warnings = []
        is_suspicious = False
        cleaned_text = text

        # 1. Normalize zero-width and invisible unicode characters
        # Zero-width spaces, joiners, non-joiners
        zero_width_chars = ['\u200b', '\u200c', '\u200d', '\ufeff', '\u00a0']
        for zwc in zero_width_chars:
            if zwc in cleaned_text:
                cleaned_text = cleaned_text.replace(zwc, ' ')
                if not is_suspicious:
                    warnings.append("Stripped hidden zero-width Unicode characters.")
                is_suspicious = True

        # 2. Scan for prompt injection patterns
        for pattern in COMPILED_PATTERNS:
            matches = pattern.findall(cleaned_text)
            if matches:
                is_suspicious = True
                warnings.append(f"Adversarial instruction detected and neutralized: '{matches[0]}'")
                # Neutralize by replacing with placeholder
                cleaned_text = pattern.sub("[REDACTED_ADVERSARIAL_INSTRUCTION]", cleaned_text)

        # 3. Collapse excessive repeated whitespace / artificial line breaks
        cleaned_text = re.sub(r'[ \t]{3,}', ' ', cleaned_text)
        cleaned_text = re.sub(r'\n{4,}', '\n\n', cleaned_text)

        return cleaned_text.strip(), warnings, is_suspicious
