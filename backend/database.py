"""
Database Layer for Openings, Applications, and Audit Records
Uses SQLite with Write-Ahead Logging (WAL) for high concurrency.
Zero simulation, zero legal slop, 100% persistent real data.
"""

import sqlite3
import json
import os
import uuid
import hashlib
import hmac
import secrets
from datetime import datetime
from typing import List, Dict, Any, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "screener_audit.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH, timeout=20.0)
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA synchronous = NORMAL")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    with conn:
        # 1. Job Openings Table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS job_openings (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                department TEXT NOT NULL,
                location TEXT NOT NULL,
                employment_type TEXT NOT NULL,
                start_date TEXT NOT NULL,
                end_date TEXT NOT NULL,
                target_hires INTEGER NOT NULL DEFAULT 1,
                filled_hires INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'Active',
                description TEXT NOT NULL,
                must_have_skills TEXT NOT NULL,
                nice_to_have_skills TEXT NOT NULL,
                min_experience_years REAL NOT NULL DEFAULT 0.0,
                bento_config TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        # 2. Candidate Applications Table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS candidate_applications (
                id TEXT PRIMARY KEY,
                opening_id TEXT NOT NULL,
                candidate_id TEXT NOT NULL,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT,
                address TEXT,
                college TEXT,
                degree TEXT,
                cgpa_raw TEXT,
                normalized_cgpa REAL DEFAULT 0.0,
                portfolio_url TEXT,
                github_url TEXT,
                cover_letter TEXT,
                resume_filename TEXT NOT NULL,
                applied_at TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Applied',
                profile_json TEXT DEFAULT '{}',
                raw_text TEXT DEFAULT '',
                FOREIGN KEY (opening_id) REFERENCES job_openings(id)
            )
        """)

        # 3. Cached Candidate Rankings Table (High-Speed Verification Cache)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS cached_rankings (
                opening_id TEXT PRIMARY KEY,
                applicant_count INTEGER NOT NULL,
                last_computed_at TEXT NOT NULL,
                ranking_data_json TEXT NOT NULL
            )
        """)

        # Add profile_json and raw_text columns if they don't exist yet
        try:
            conn.execute("ALTER TABLE candidate_applications ADD COLUMN profile_json TEXT DEFAULT '{}'")
        except Exception:
            pass
        try:
            conn.execute("ALTER TABLE candidate_applications ADD COLUMN raw_text TEXT DEFAULT ''")
        except Exception:
            pass

        # 4. Company Profile & Recruiter Credentials Table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS company_profile (
                id TEXT PRIMARY KEY,
                company_name TEXT NOT NULL,
                tagline TEXT DEFAULT '',
                industry TEXT DEFAULT '',
                website TEXT DEFAULT '',
                hq_location TEXT DEFAULT '',
                about TEXT DEFAULT '',
                logo_data_url TEXT DEFAULT '',
                brand_color TEXT DEFAULT '#0f7466',
                recruiter_email TEXT NOT NULL DEFAULT 'lead.recruiter@axis.ai',
                recruiter_password_hash TEXT DEFAULT '',
                credentials_configured INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL
            )
        """)

        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) FROM company_profile WHERE id = 'default'")
        if cur.fetchone()[0] == 0:
            conn.execute("""
                INSERT INTO company_profile (
                    id, company_name, tagline, industry, website, hq_location,
                    about, logo_data_url, brand_color, recruiter_email,
                    recruiter_password_hash, credentials_configured, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                "default",
                "AXIS 360",
                "Enterprise AI Talent Acquisition",
                "Technology & Software",
                "",
                "Remote / Global",
                "We evaluate every candidate fairly using explainable skills and project intelligence.",
                "",
                "#0f7466",
                "lead.recruiter@axis.ai",
                "",
                0,
                datetime.utcnow().isoformat()
            ))

    conn.close()

# Initialize immediately on import
init_db()

class OpeningsRepo:
    @classmethod
    def list_openings(cls) -> List[Dict[str, Any]]:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT * FROM job_openings ORDER BY created_at DESC")
        rows = cur.fetchall()
        openings = []
        for r in rows:
            app_cur = conn.cursor()
            app_cur.execute("SELECT COUNT(*) FROM candidate_applications WHERE opening_id = ?", (r["id"],))
            applicant_count = app_cur.fetchone()[0]

            openings.append({
                "id": r["id"],
                "title": r["title"],
                "department": r["department"],
                "location": r["location"],
                "employment_type": r["employment_type"],
                "start_date": r["start_date"],
                "end_date": r["end_date"],
                "target_hires": r["target_hires"],
                "filled_hires": r["filled_hires"],
                "applicant_count": applicant_count,
                "status": r["status"],
                "description": r["description"],
                "must_have_skills": json.loads(r["must_have_skills"]),
                "nice_to_have_skills": json.loads(r["nice_to_have_skills"]),
                "min_experience_years": r["min_experience_years"],
                "bento_config": json.loads(r["bento_config"]),
                "created_at": r["created_at"]
            })
        conn.close()
        return openings

    @classmethod
    def get_opening(cls, opening_id: str) -> Optional[Dict[str, Any]]:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT * FROM job_openings WHERE id = ?", (opening_id,))
        r = cur.fetchone()
        if not r:
            conn.close()
            return None

        app_cur = conn.cursor()
        app_cur.execute("SELECT COUNT(*) FROM candidate_applications WHERE opening_id = ?", (opening_id,))
        applicant_count = app_cur.fetchone()[0]
        conn.close()

        return {
            "id": r["id"],
            "title": r["title"],
            "department": r["department"],
            "location": r["location"],
            "employment_type": r["employment_type"],
            "start_date": r["start_date"],
            "end_date": r["end_date"],
            "target_hires": r["target_hires"],
            "filled_hires": r["filled_hires"],
            "applicant_count": applicant_count,
            "status": r["status"],
            "description": r["description"],
            "must_have_skills": json.loads(r["must_have_skills"]),
            "nice_to_have_skills": json.loads(r["nice_to_have_skills"]),
            "min_experience_years": r["min_experience_years"],
            "bento_config": json.loads(r["bento_config"]),
            "created_at": r["created_at"]
        }

    @classmethod
    def create_opening(cls, data: Dict[str, Any]) -> Dict[str, Any]:
        opening_id = str(uuid.uuid4())[:8].upper()
        now = datetime.now().isoformat()
        bento_cfg = data.get("bento_config", {
            "require_cgpa": True,
            "require_college": True,
            "require_address": False,
            "require_portfolio": True,
            "require_cover_letter": False
        })

        conn = get_connection()
        with conn:
            conn.execute("""
                INSERT INTO job_openings (
                    id, title, department, location, employment_type,
                    start_date, end_date, target_hires, filled_hires,
                    status, description, must_have_skills, nice_to_have_skills,
                    min_experience_years, bento_config, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                opening_id,
                data.get("title", "Untitled Role"),
                data.get("department", "Engineering"),
                data.get("location", "Remote / Hybrid"),
                data.get("employment_type", "Full-time"),
                data.get("start_date", datetime.now().strftime("%Y-%m-%d")),
                data.get("end_date", "2026-12-31"),
                data.get("target_hires", 1),
                data.get("filled_hires", 0),
                data.get("status", "Active"),
                data.get("description", ""),
                json.dumps(data.get("must_have_skills", [])),
                json.dumps(data.get("nice_to_have_skills", [])),
                float(data.get("min_experience_years", 0.0)),
                json.dumps(bento_cfg),
                now
            ))
        conn.close()
        return cls.get_opening(opening_id)

    @classmethod
    def update_opening_status(cls, opening_id: str, status: str) -> Optional[Dict[str, Any]]:
        conn = get_connection()
        with conn:
            conn.execute("UPDATE job_openings SET status = ? WHERE id = ?", (status, opening_id))
        conn.close()
        return cls.get_opening(opening_id)

    @classmethod
    def add_application(cls, app_data: Dict[str, Any]) -> str:
        app_id = str(uuid.uuid4())[:10]
        now = datetime.now().isoformat()

        conn = get_connection()
        with conn:
            conn.execute("""
                INSERT INTO candidate_applications (
                    id, opening_id, candidate_id, full_name, email,
                    phone, address, college, degree, cgpa_raw,
                    normalized_cgpa, portfolio_url, github_url,
                    cover_letter, resume_filename, applied_at, status,
                    profile_json, raw_text
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                app_id,
                app_data["opening_id"],
                app_data["candidate_id"],
                app_data["full_name"],
                app_data["email"],
                app_data.get("phone", ""),
                app_data.get("address", ""),
                app_data.get("college", ""),
                app_data.get("degree", ""),
                app_data.get("cgpa_raw", ""),
                float(app_data.get("normalized_cgpa") or 0.0),
                app_data.get("portfolio_url", ""),
                app_data.get("github_url", ""),
                app_data.get("cover_letter", ""),
                app_data.get("resume_filename", "resume.pdf"),
                now,
                "Applied",
                json.dumps(app_data.get("profile", {})),
                app_data.get("raw_text", "")
            ))
        conn.close()
        cls.invalidate_cache(app_data["opening_id"])
        return app_id

    @classmethod
    def list_applications_for_opening(cls, opening_id: str) -> List[Dict[str, Any]]:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT * FROM candidate_applications WHERE opening_id = ? ORDER BY applied_at DESC", (opening_id,))
        rows = cur.fetchall()
        apps = []
        for r in rows:
            d = dict(r)
            try:
                d["profile"] = json.loads(d.get("profile_json") or "{}")
            except Exception:
                d["profile"] = {}
            apps.append(d)
        conn.close()
        return apps

    @classmethod
    def get_cached_ranking(cls, opening_id: str, current_applicant_count: int) -> Optional[Dict[str, Any]]:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT applicant_count, ranking_data_json, last_computed_at FROM cached_rankings WHERE opening_id = ?", (opening_id,))
        row = cur.fetchone()
        conn.close()
        if not row:
            return None
        # Cache is valid if application count hasn't changed
        if row["applicant_count"] == current_applicant_count:
            try:
                data = json.loads(row["ranking_data_json"])
                data["last_computed_at"] = row["last_computed_at"]
                return data
            except Exception:
                return None
        return None

    @classmethod
    def save_cached_ranking(cls, opening_id: str, applicant_count: int, ranking_data: Dict[str, Any]):
        conn = get_connection()
        now = datetime.now().isoformat()
        with conn:
            conn.execute("""
                INSERT INTO cached_rankings (opening_id, applicant_count, last_computed_at, ranking_data_json)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(opening_id) DO UPDATE SET
                    applicant_count = excluded.applicant_count,
                    last_computed_at = excluded.last_computed_at,
                    ranking_data_json = excluded.ranking_data_json
            """, (opening_id, applicant_count, now, json.dumps(ranking_data)))
        conn.close()

    @classmethod
    def invalidate_cache(cls, opening_id: str):
        conn = get_connection()
        with conn:
            conn.execute("DELETE FROM cached_rankings WHERE opening_id = ?", (opening_id,))
        conn.close()

    @classmethod
    def clear_all_cache(cls):
        conn = get_connection()
        with conn:
            conn.execute("DELETE FROM cached_rankings")
        conn.close()

    @classmethod
    def list_all_applications(cls) -> List[Dict[str, Any]]:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT * FROM candidate_applications ORDER BY applied_at DESC")
        rows = cur.fetchall()
        apps = []
        for r in rows:
            d = dict(r)
            try:
                d["profile"] = json.loads(d.get("profile_json") or "{}")
            except Exception:
                d["profile"] = {}
            apps.append(d)
        conn.close()
        return apps

    @classmethod
    def purge_all_candidates(cls) -> Dict[str, Any]:
        """Purge all candidate applications, screening runs, rankings, and audit logs."""
        conn = get_connection()
        with conn:
            cur = conn.cursor()
            cur.execute("SELECT COUNT(*) FROM candidate_applications")
            app_count = cur.fetchone()[0]
            
            conn.execute("DELETE FROM candidate_applications")
            conn.execute("DELETE FROM cached_rankings")
            conn.execute("DELETE FROM screening_runs")
            conn.execute("DELETE FROM unmask_audit")
            conn.execute("DELETE FROM gdpr_erasure_audit")
            conn.execute("UPDATE job_openings SET filled_hires = 0")
        conn.close()
        return {
            "purged_candidates": app_count,
            "scope": "candidates",
            "status": "success",
            "timestamp": datetime.utcnow().isoformat()
        }

    @classmethod
    def purge_opening_candidates(cls, opening_id: str) -> Dict[str, Any]:
        """Purge all candidate applications for a specific opening."""
        conn = get_connection()
        with conn:
            cur = conn.cursor()
            cur.execute("SELECT COUNT(*) FROM candidate_applications WHERE opening_id = ?", (opening_id,))
            app_count = cur.fetchone()[0]

            cur.execute("SELECT title FROM job_openings WHERE id = ?", (opening_id,))
            op_row = cur.fetchone()
            job_title = op_row[0] if op_row else None
            
            conn.execute("DELETE FROM candidate_applications WHERE opening_id = ?", (opening_id,))
            conn.execute("DELETE FROM cached_rankings WHERE opening_id = ?", (opening_id,))
            if job_title:
                conn.execute("DELETE FROM screening_runs WHERE job_title = ?", (job_title,))
            conn.execute("UPDATE job_openings SET filled_hires = 0 WHERE id = ?", (opening_id,))
        conn.close()
        return {
            "opening_id": opening_id,
            "purged_candidates": app_count,
            "status": "success",
            "timestamp": datetime.utcnow().isoformat()
        }

    @classmethod
    def factory_reset_all(cls) -> Dict[str, Any]:
        """Factory reset: purge all candidate data and all job openings."""
        conn = get_connection()
        with conn:
            cur = conn.cursor()
            cur.execute("SELECT COUNT(*) FROM candidate_applications")
            app_count = cur.fetchone()[0]
            cur.execute("SELECT COUNT(*) FROM job_openings")
            op_count = cur.fetchone()[0]
            
            conn.execute("DELETE FROM candidate_applications")
            conn.execute("DELETE FROM cached_rankings")
            conn.execute("DELETE FROM screening_runs")
            conn.execute("DELETE FROM unmask_audit")
            conn.execute("DELETE FROM gdpr_erasure_audit")
            conn.execute("DELETE FROM job_openings")
        conn.close()
        return {
            "purged_candidates": app_count,
            "purged_openings": op_count,
            "scope": "all",
            "status": "success",
            "timestamp": datetime.utcnow().isoformat()
        }

    @classmethod
    def delete_opening(cls, opening_id: str) -> Dict[str, Any]:
        """Delete an individual job opening and its associated candidate data."""
        conn = get_connection()
        with conn:
            cur = conn.cursor()
            cur.execute("SELECT title FROM job_openings WHERE id = ?", (opening_id,))
            op_row = cur.fetchone()
            job_title = op_row[0] if op_row else None

            conn.execute("DELETE FROM candidate_applications WHERE opening_id = ?", (opening_id,))
            conn.execute("DELETE FROM cached_rankings WHERE opening_id = ?", (opening_id,))
            if job_title:
                conn.execute("DELETE FROM screening_runs WHERE job_title = ?", (job_title,))
            conn.execute("DELETE FROM job_openings WHERE id = ?", (opening_id,))
        conn.close()
        return {
            "opening_id": opening_id,
            "status": "deleted",
            "timestamp": datetime.utcnow().isoformat()
        }


def _hash_password(password: str, salt: Optional[str] = None) -> str:
    """Hash a password using PBKDF2-HMAC-SHA256 with a random 16-byte salt."""
    salt_hex = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_hex.encode("utf-8"), 120_000)
    return f"{salt_hex}${dk.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    """Constant-time verification against a stored PBKDF2-HMAC-SHA256 hash."""
    if not stored_hash or "$" not in stored_hash:
        return False
    salt_hex, expected_hex = stored_hash.split("$", 1)
    candidate_hash = _hash_password(password, salt=salt_hex)
    _, candidate_hex = candidate_hash.split("$", 1)
    return hmac.compare_digest(candidate_hex, expected_hex)


class CompanyProfileRepo:
    @classmethod
    def get_profile(cls) -> Dict[str, Any]:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("""
            SELECT id, company_name, tagline, industry, website, hq_location,
                   about, logo_data_url, brand_color, recruiter_email,
                   credentials_configured, updated_at
            FROM company_profile WHERE id = 'default'
        """)
        row = cur.fetchone()
        conn.close()
        if not row:
            return {
                "id": "default",
                "company_name": "AXIS 360",
                "tagline": "Enterprise AI Talent Acquisition",
                "industry": "Technology & Software",
                "website": "",
                "hq_location": "Remote / Global",
                "about": "",
                "logo_data_url": "",
                "brand_color": "#0f7466",
                "recruiter_email": "lead.recruiter@axis.ai",
                "credentials_configured": False,
                "updated_at": datetime.utcnow().isoformat(),
            }
        d = dict(row)
        d["credentials_configured"] = bool(d.get("credentials_configured", 0))
        return d

    @classmethod
    def update_profile(cls, data: Dict[str, Any]) -> Dict[str, Any]:
        now = datetime.utcnow().isoformat()
        conn = get_connection()
        with conn:
            conn.execute("""
                UPDATE company_profile
                SET company_name = ?,
                    tagline = ?,
                    industry = ?,
                    website = ?,
                    hq_location = ?,
                    about = ?,
                    logo_data_url = ?,
                    brand_color = ?,
                    updated_at = ?
                WHERE id = 'default'
            """, (
                (data.get("company_name") or "AXIS 360").strip(),
                (data.get("tagline") or "").strip(),
                (data.get("industry") or "").strip(),
                (data.get("website") or "").strip(),
                (data.get("hq_location") or "").strip(),
                (data.get("about") or "").strip(),
                data.get("logo_data_url") or "",
                (data.get("brand_color") or "#0f7466").strip(),
                now,
            ))
        conn.close()
        return cls.get_profile()

    @classmethod
    def update_credentials(
        cls,
        new_email: str,
        new_password: Optional[str] = None,
        current_password: Optional[str] = None,
    ) -> Dict[str, Any]:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(
            "SELECT recruiter_email, recruiter_password_hash, credentials_configured FROM company_profile WHERE id = 'default'"
        )
        row = cur.fetchone()
        if not row:
            conn.close()
            raise ValueError("Company profile record missing.")

        is_configured = bool(row["credentials_configured"])
        stored_hash = row["recruiter_password_hash"] or ""

        if is_configured:
            if not current_password or not _verify_password(current_password, stored_hash):
                conn.close()
                raise PermissionError("Current password is incorrect.")

        updated_hash = _hash_password(new_password) if new_password else stored_hash
        if not updated_hash:
            conn.close()
            raise ValueError("A password of at least 6 characters is required.")

        now = datetime.utcnow().isoformat()
        with conn:
            conn.execute("""
                UPDATE company_profile
                SET recruiter_email = ?,
                    recruiter_password_hash = ?,
                    credentials_configured = 1,
                    updated_at = ?
                WHERE id = 'default'
            """, (new_email.strip().lower(), updated_hash, now))
        conn.close()
        return cls.get_profile()

    @classmethod
    def verify_login(cls, email: str, password: str) -> bool:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(
            "SELECT recruiter_email, recruiter_password_hash, credentials_configured FROM company_profile WHERE id = 'default'"
        )
        row = cur.fetchone()
        conn.close()
        if not row or not bool(row["credentials_configured"]):
            return True
        if email.strip().lower() != (row["recruiter_email"] or "").strip().lower():
            return False
        return _verify_password(password, row["recruiter_password_hash"] or "")
