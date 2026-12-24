import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="msedge", headless=True)
        context = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await context.new_page()

        # 1. Login session setup
        await page.goto("http://localhost:3000/login", wait_until="networkidle")
        await page.evaluate("""() => {
            const user = {
                email: 'recruiter@axis.com',
                role: 'Lead Recruiter',
                token: 'axis_jwt_recruiter_supertoken_production',
                authenticatedAt: new Date().toISOString()
            };
            const jsonStr = JSON.stringify(user);
            localStorage.setItem('axis_recruiter_auth_v1', jsonStr);
            document.cookie = `axis_recruiter_auth_v1=${encodeURIComponent(jsonStr)}; path=/; max-age=2592000; SameSite=Lax`;
        }""")

        # 2. Candidate Cards with ATS Score
        await page.goto("http://localhost:3000/openings/C3115CF5/review", wait_until="networkidle")
        await page.wait_for_timeout(2000)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\ats_candidate_cards.png")
        print("Captured ats_candidate_cards.png")

        # 3. Open Slide-Over Drawer: Mode 1 (Scorecard & ATS)
        inspect_btn = page.locator("button:has-text('Inspect Dossier & Resume')").first
        await inspect_btn.click()
        await page.wait_for_timeout(1500)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\ats_drawer_scorecard.png")
        print("Captured ats_drawer_scorecard.png")

        # 4. Switch to Mode 2: Role Deep Analysis
        analysis_btn = page.locator("button:has-text('Role Deep Analysis')")
        await analysis_btn.click()
        await page.wait_for_timeout(1500)
        await page.screenshot(path=r"C:\Users\ipsha\.gemini\antigravity\brain\cf0c12ba-e894-4fa9-97bc-0d62865d8eee\role_deep_analysis_drawer.png")
        print("Captured role_deep_analysis_drawer.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
