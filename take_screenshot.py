import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1280, 'height': 800})
        page = await context.new_page()
        
        print('1. Navigating to /login')
        await page.goto('http://localhost:3000/login')
        
        print('2. Filling credentials')
        await page.fill('input[type="email"]', 'admin@aiworkforce.io')
        await page.fill('input[type="password"]', 'admin123')
        
        print('3. Submitting form')
        await page.click('button[type="submit"]')
        
        print('4. Waiting for dashboard navigation')
        await page.wait_for_url('**/dashboard', timeout=10000)
        
        await page.wait_for_load_state('networkidle')
        
        print(f'5. Current URL: {page.url}')
        
        print('6. Taking screenshot')
        await page.screenshot(path='dashboard_proof.png', full_page=True)
        print('Screenshot saved to dashboard_proof.png')
        
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
