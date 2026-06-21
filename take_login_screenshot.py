import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1280, 'height': 800})
        page = await context.new_page()
        
        print('1. Navigating to /login')
        await page.goto('http://localhost:3000/login')
        
        await page.wait_for_load_state('networkidle')
        
        print('2. Taking screenshot')
        await page.screenshot(path='login_design_proof.png', full_page=True)
        print('Screenshot saved to login_design_proof.png')
        
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
