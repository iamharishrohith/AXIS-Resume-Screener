"""
Activity & Evaluation Logging Subsystem
Maintains an immutable record of candidate unmasking actions,
screening runs, and data purge operations.
"""
import sqlite3
import json
import os
from datetime import datetime
from typing import List, Dict, Any, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "screener_audit.db")

class AuditLogger:
    def __init__(self, db_path: str = DB_PATH):
        self.db_path = db_path
        self._init_db()

    def _init_db(self):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            # 1. Candidate identity reveal events table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS unmask_audit (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    candidate_id TEXT NOT NULL,
                    real_name TEXT NOT NULL,
                    recruiter_id TEXT NOT NULL,
                    justification TEXT NOT NULL,
                    score REAL
                )
            """)
            # 2. Screening execution history
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS screening_runs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    job_title TEXT NOT NULL,
                    candidate_count INTEGER NOT NULL,
                    min_exp REAL,
                    weights_json TEXT,
                    top_candidate_id TEXT,
                    top_score REAL
                )
            """)
            # 3. Data Erasure events
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS gdpr_erasure_audit (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    candidate_id TEXT NOT NULL,
                    reason TEXT NOT NULL
                )
            """)
            conn.commit()

    def log_unmask(self, candidate_id: str, real_name: str, recruiter_id: str, justification: str, score: float = 0.0):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO unmask_audit (timestamp, candidate_id, real_name, recruiter_id, justification, score) VALUES (?, ?, ?, ?, ?, ?)",
                (datetime.utcnow().isoformat() + "Z", candidate_id, real_name, recruiter_id, justification, score)
            )
            conn.commit()

    def log_screening_run(self, job_title: str, candidate_count: int, min_exp: float, weights: Dict[str, float], top_candidate_id: str, top_score: float):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO screening_runs (timestamp, job_title, candidate_count, min_exp, weights_json, top_candidate_id, top_score) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (datetime.utcnow().isoformat() + "Z", job_title, candidate_count, min_exp, json.dumps(weights), top_candidate_id, top_score)
            )
            conn.commit()

    def log_gdpr_erasure(self, candidate_id: str, reason: str = "Candidate right to be forgotten request"):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO gdpr_erasure_audit (timestamp, candidate_id, reason) VALUES (?, ?, ?)",
                (datetime.utcnow().isoformat() + "Z", candidate_id, reason)
            )
            conn.commit()

    def get_recent_unmask_logs(self, limit: int = 50) -> List[Dict[str, Any]]:
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM unmask_audit ORDER BY id DESC LIMIT ?", (limit,))
            rows = cursor.fetchall()
            return [dict(row) for row in rows]

    def get_screening_history(self, limit: int = 20) -> List[Dict[str, Any]]:
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM screening_runs ORDER BY id DESC LIMIT ?", (limit,))
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
