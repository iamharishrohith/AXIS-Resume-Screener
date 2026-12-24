"""
AI Resume Screener — Master Launcher
Starts the FastAPI Backend (Port 8000) and Next.js Frontend (Port 3000) concurrently.
"""
import subprocess
import sys
import os
import time

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")

    print("=" * 65)
    print("  AI RESUME SCREENER — ENTERPRISE RECRUITER SYSTEM")
    print("  100% Free & Open-Source (Zero Cloud / Paid API Dependencies)")
    print("=" * 65)
    print("\n[1/2] Starting FastAPI Backend on http://localhost:8001 ...")

    backend_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8001", "--reload"],
        cwd=backend_dir
    )

    time.sleep(1.5)

    print("[2/2] Starting Next.js Frontend on http://localhost:3000 ...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    frontend_proc = subprocess.Popen(
        [npm_cmd, "run", "dev"],
        cwd=frontend_dir
    )

    print("\n" + "-" * 65)
    print("  SYSTEM READY:")
    print("  -> Recruiter Dashboard (Next.js): http://localhost:3000")
    print("  -> API Documentation (Swagger):   http://localhost:8001/docs")
    print("  -> Press Ctrl+C to terminate both services.")
    print("-" * 65 + "\n")

    try:
        backend_proc.wait()
        frontend_proc.wait()
    except KeyboardInterrupt:
        print("\n[SHUTDOWN] Stopping services...")
        backend_proc.terminate()
        frontend_proc.terminate()
        print("[SHUTDOWN] Done.")

if __name__ == "__main__":
    main()
