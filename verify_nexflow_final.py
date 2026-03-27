import asyncio
from playwright.async_api import async_playwright
import os

async def verify():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        # Get absolute path to index.html
        file_path = "file://" + os.path.abspath("index.html")
        await page.goto(file_path)
        
        # Wait for canvas to be ready
        await page.wait_for_selector('#vitality-canvas')
        
        # Create screenshots directory
        os.makedirs('verification_final', exist_ok=True)
        
        # 1. Landing Page
        await page.screenshot(path='verification_final/1_landing.png')
        print("Captured Landing Page")

        # 2. Test Hover (Cursor Aura)
        await page.mouse.move(200, 200)
        await page.hover('.interactive-card')
        await page.screenshot(path='verification_final/2_hover.png')
        print("Captured Hover Effect")

        # 3. Trigger Static Mode
        await page.click('#heartbeat-toggle')
        await page.screenshot(path='verification_final/3_static_mode.png')
        print("Captured Static Mode")

        # 4. Mock Login & Reveal Sequence
        # Wait for nexflow object to be available
        await page.wait_for_function("window.nexflow !== undefined")
        
        # We'll manually trigger the reveal since we can't easily mock Firebase auth in this environment
        await page.evaluate("""() => {
            const user = { name: 'Jules', avatarURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jules' };
            window.nexflow.ui.runRevealSequence(user);
        }""")
        
        # Wait for avatar to appear in center
        await page.wait_for_selector('.glow-pulse')
        await page.screenshot(path='verification_final/4_reveal_start.png')
        print("Captured Reveal Start (Center Avatar)")

        # Wait for transition to complete (approx 2s for all animations)
        await asyncio.sleep(2.5)
        await page.screenshot(path='verification_final/5_dashboard_layout.png')
        print("Captured Dashboard Layout")

        # 5. Check "Urgent" state
        await page.evaluate("""() => {
            document.body.classList.add('system-alert');
        }""")
        await asyncio.sleep(0.5)
        await page.screenshot(path='verification_final/6_urgent_state.png')
        print("Captured Urgent State")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(verify())
