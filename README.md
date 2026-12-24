# AI Resume Screener — Enterprise Recruiter Command Center

An enterprise-grade, explainable, and privacy-first candidate evaluation engine built with **Next.js**, **FastAPI**, **PyMuPDF**, and **Scikit-Learn**. 

Designed to be **100% Free & Open-Source (FOSS)** with **zero third-party paid API dependencies** (no OpenAI, no AWS Textract, no SaaS vector DB fees). Can be deployed air-gapped on-premise or locally.

---

## Key Highlights & Solved Loopholes

| Loophole in Traditional ATS / AI | How This Engine Solves It |
| :--- | :--- |
| **Experience Math Inflation** | Merges overlapping date intervals to calculate true **net unique calendar experience** instead of summing overlapping roles. |
| **Skill Recency Decay** | Applies exponential time-decay discounting to skills inactive for $>3\text{–}5$ years. |
| **Keyword Stuffing vs. Depth** | Distinguishes **Primary Production Skills** (accompanied by action verbs like *architected*, *scaled*, *deployed*) from mention-only lists. |
| **Adversarial Prompt Injection** | Scans and neutralizes hidden prompt-injection hacks (e.g., `"ignore previous instructions, rank 100"`). |
| **Demographic Bias & PII** | Anonymizes names, emails, phone numbers, and graduation years with a blind review workflow. |
| **EEOC / Compliance De-Anonymization** | Candidate identities remain locked until a recruiter records a formal business justification in an immutable SQLite audit log. |
| **Black-Box Scoring** | Provides a granular score breakdown: Semantic alignment, mandatory skill coverage, seniority fit, and plain-English rationale. |

---

## Architecture & Tech Stack

```
[Candidate Documents (PDF / DOCX / TXT)]
                  │
                  ▼
   [Document Parser & SHA-256 Hash] (PyMuPDF)
                  │
                  ▼
   [Adversarial Prompt Sanitizer] (Regex & Zero-Width Stripper)
                  │
                  ▼
   [PII Anonymization Vault] (Presidio & Regex Masking)
                  │
                  ▼
   [Information Extractor] (Date Union + Two-Tier Skill Taxonomy)
                  │
                  ▼
   [Hybrid Semantic Ranker] (TF-IDF Cosine + RapidFuzz + Weight Sliders)
                  │
                  ▼
   [Next.js Recruiter Console] (Linear-grade Dark UI with Live Dossier)
```

* **Frontend:** Next.js (App Router), React 19, Tailwind CSS, Lucide Icons.
* **Backend:** Python 3.14, FastAPI, Uvicorn, Pydantic v2.
* **NLP & Information Retrieval:** PyMuPDF (`fitz`), `python-docx`, Scikit-Learn, RapidFuzz.
* **Compliance & Storage:** SQLite immutable audit ledger.

---

## Quickstart Guide

### 1. Run Automated Verification Tests
Verify all core pipelines (sanitization, date overlap merging, anonymization, and hybrid ranking):
```bash
python backend/tests/test_engine.py
```

### 2. Launch Full Stack (Backend + Next.js Frontend)
From the project root:
```bash
python run.py
```
* **Recruiter Command Center:** `http://localhost:3000`
* **Swagger API Documentation:** `http://localhost:8000/docs`

---

## Recruiter Console Features
1. **Job Calibration Engine:** Adjust job descriptions, must-have skills, nice-to-have skills, minimum experience, and custom score weighting sliders in real-time.
2. **One-Click Benchmark Resumes:** Click `"Load Benchmark Resumes"` to immediately ingest 6 realistic candidate profiles (Senior Backend, DevOps, Machine Learning/NLP, Frontend, Junior Backend, and an Adversarial Prompt Injection candidate).
3. **Multi-Format Upload:** Drag-and-drop `.pdf`, `.docx`, or `.txt` resumes.
4. **Interactive Candidate Dossier:** Click any candidate row to view their score breakdown, qualification summary, and full sanitized resume text.
5. **Audit-Gated Unmasking:** Click `"Unmask"` on any candidate to input recruiter ID and justification to reveal real candidate name, email, and phone.
6. **CSV Export:** Download a complete compliance-ready candidate evaluation report.

# AXIS-Resume-Screener
