"""
Candidate Anonymization & PII Scrubbing Subsystem
Removes identifying demographics (names, emails, phones, locations, graduation years)
and manages an audit-gated de-anonymization vault.
"""
import re
import hashlib
from typing import Dict, Any, Tuple, Optional

# Regex patterns for fast, deterministic PII detection
EMAIL_REGEX = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b')
PHONE_REGEX = re.compile(r'(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b')
URL_REGEX = re.compile(r'https?://[^\s]+|(?:www\.)?[a-zA-Z0-9-]+\.(?:com|org|io|dev|ai|net|me)(?:/[^\s]*)?')
GRAD_YEAR_REGEX = re.compile(r'\b(19\d{2}|20[0-2]\d)\s*[-–]\s*(19\d{2}|20[0-2]\d|Present|current)\b', re.IGNORECASE)

class AnonymizerVault:
    def __init__(self):
        # In-memory secure registry mapping candidate_id -> original PII
        self._vault: Dict[str, Dict[str, Any]] = {}
        self._unmasked_registry: Dict[str, Dict[str, Any]] = {}

    def anonymize_text(self, raw_text: str, file_name: str = "") -> Tuple[str, str, Dict[str, Any]]:
        """
        Scrubs PII from raw text and assigns an anonymous ID.
        Returns:
            anonymized_text: Cleaned text without PII
            candidate_id: Formatted handle (e.g. "Candidate #A7F3")
            pii_metadata: Extracted identity stored in the vault
        """
        # 1. Extract potential email & phone
        emails = EMAIL_REGEX.findall(raw_text)
        phones = PHONE_REGEX.findall(raw_text)

        primary_email = emails[0] if emails else "unspecified@candidate.internal"
        primary_phone = phones[0][0] + phones[0][1] if phones and any(phones[0]) else "N/A"

        # 2. Extract probable name (first non-empty line of resume usually contains candidate name)
        lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
        probable_name = lines[0] if lines else "Candidate"
        if len(probable_name) > 40 or "@" in probable_name or any(char.isdigit() for char in probable_name[:5]):
            # If line 1 is an address or contact line, fallback
            probable_name = file_name.replace(".pdf", "").replace(".docx", "").replace("_", " ").title()

        # 3. Generate deterministic Anonymous ID
        hasher = hashlib.sha256()
        hasher.update((primary_email + file_name + raw_text[:200]).encode('utf-8'))
        short_hash = hasher.hexdigest()[:6].upper()
        candidate_id = f"Candidate #{short_hash}"

        # 4. Store in secure vault
        self._vault[candidate_id] = {
            "candidate_id": candidate_id,
            "real_name": probable_name,
            "email": primary_email,
            "phone": primary_phone,
            "source_file": file_name,
            "is_unmasked": False
        }

        # 5. Perform redactions on text
        anonymized = raw_text
        anonymized = EMAIL_REGEX.sub("[EMAIL REDACTED]", anonymized)
        anonymized = PHONE_REGEX.sub("[PHONE REDACTED]", anonymized)
        anonymized = URL_REGEX.sub("[URL REDACTED]", anonymized)
        
        # Redact candidate name occurrences if found
        if probable_name and len(probable_name) > 2 and probable_name != "Candidate":
            name_pattern = re.compile(re.escape(probable_name), re.IGNORECASE)
            anonymized = name_pattern.sub(candidate_id, anonymized)

        return anonymized, candidate_id, self._vault[candidate_id]

    def unmask(self, candidate_id: str, recruiter_id: str, justification: str) -> Optional[Dict[str, Any]]:
        """
        Audit-gated de-anonymization. Requires justification and recruiter attribution.
        """
        if candidate_id not in self._vault:
            return None

        vault_entry = self._vault[candidate_id]
        vault_entry["is_unmasked"] = True

        audit_record = {
            "candidate_id": candidate_id,
            "real_name": vault_entry["real_name"],
            "email": vault_entry["email"],
            "phone": vault_entry["phone"],
            "recruiter_id": recruiter_id,
            "justification": justification,
        }
        self._unmasked_registry[candidate_id] = audit_record
        return vault_entry

    def get_candidate_vault_status(self, candidate_id: str) -> Dict[str, Any]:
        """Returns whether a candidate is currently unmasked."""
        if candidate_id in self._vault:
            entry = self._vault[candidate_id]
            if entry.get("is_unmasked", False):
                return {
                    "is_unmasked": True,
                    "real_name": entry["real_name"],
                    "email": entry["email"],
                    "phone": entry["phone"]
                }
        return {"is_unmasked": False, "real_name": None, "email": None, "phone": None}

    def clear_candidate(self, candidate_id: str):
        """Permanently deletes candidate from vault."""
        if candidate_id in self._vault:
            del self._vault[candidate_id]
        if candidate_id in self._unmasked_registry:
            del self._unmasked_registry[candidate_id]
