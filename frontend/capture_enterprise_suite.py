import asyncio
import json
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="msedge", headless=True)
        context = await browser.new_context(viewport={"width": 1280, "height": 850})
        
        session = {
            "email": "recruiter@axis.com",
            "role": "Lead Recruiter",
            "token": "demo-jwt-axis-2026"
        }
        session_json = json.dumps(session)
        
        page = await context.new_page()
        await page.goto("http://localhost:3000/login", wait_until="networkidle")
        await page.evaluate(f"""() => {{
            localStorage.setItem("axis_recruiter_auth_v1", '{session_json}');
            document.cookie = 'axis_recruiter_auth_v1=' + encodeURIComponent('{session_json}') + '; path=/; SameSite=Lax';
        }}""")

        # 1. Master Analytics Dashboard
        await page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        await page.wait_for_timeout(1000)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\master_analytics_dashboard.png")
        print("1. Master Analytics Dashboard captured")

        # 2. All Jobs Status Page
        await page.goto("http://localhost:3000/openings/status", wait_until="networkidle")
        await page.wait_for_timeout(1000)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\all_jobs_status_page.png")
        print("2. All Jobs Status captured")

        # 3. All Jobs Review Hub
        await page.goto("http://localhost:3000/openings/review", wait_until="networkidle")
        await page.wait_for_timeout(1000)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\all_jobs_review_hub.png")
        print("3. All Jobs Review Hub captured")

        # 4. Single Job Status Page
        await page.goto("http://localhost:3000/openings/C3115CF5/status", wait_until="networkidle")
        await page.wait_for_timeout(1000)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\single_job_status_page.png")
        print("4. Single Job Status captured")

        # 5. Single Job Review Page (Analytics Board + Simplified Cards)
        await page.goto("http://localhost:3000/openings/C3115CF5/review", wait_until="networkidle")
        await page.wait_for_timeout(1000)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\single_job_review_page.png")
        print("5. Single Job Review Board captured")

        # 6. Open Candidate Drawer - Scorecard & Easy Resume
        inspect_btn = page.locator("text=Inspect Dossier & Resume").first
        if await inspect_btn.count() > 0:
            await inspect_btn.click()
            await page.wait_for_timeout(1000)
            await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\drawer_scorecard_mode.png")
            print("6. Drawer Scorecard Mode captured")

            resume_btn = page.locator("text=Easy Resume").first
            if await resume_btn.count() > 0:
                await resume_btn.click()
                await page.wait_for_timeout(1000)
                await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\drawer_easy_resume_mode.png")
                print("7. Drawer Easy Resume Mode captured")

        await browser.close()

asyncio.run(run())
