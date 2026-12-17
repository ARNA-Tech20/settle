import asyncio, json, datetime, random
from playwright.async_api import async_playwright
U = 'http://127.0.0.1:8091'
OUT = '/home/claude/shots'

def seed():
    now = datetime.datetime.now()
    titles = [('Stress reset', ['double-sigh', 'shoulder-melt']), ('Wind down', ['long-exhale']),
              ('Desk release', ['neck-ease', 'shoulder-melt']), ('Grounding', ['grounded-feet'])]
    random.seed(4)
    s = []
    for d in range(9):
        t, ids = titles[d % len(titles)]
        b = random.randint(6, 8)
        s.append({'id': f's{d}', 'at': (now - datetime.timedelta(days=d, hours=2)).isoformat(),
                  'title': t, 'exerciseIds': ids, 'seconds': 300 + 60 * (d % 3),
                  'before': b, 'after': b - random.randint(3, 4), 'areas': ['shoulders', 'neck']})
    return {'sessions': s, 'settings': {'onboarded': True, 'reminderOn': True, 'reminderHour': 20,
            'reminderMinute': 30, 'haptics': True, 'rateBefore': False, 'favourites': ['shoulder-melt']}}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3)
        pg = await ctx.new_page()
        await pg.goto(U + '/welcome'); await pg.wait_for_timeout(500)
        await pg.evaluate("d => { localStorage.setItem('settle.v1', d); localStorage.setItem('settle.previewPro','1'); localStorage.setItem('settle.previewPlans','1'); }", json.dumps(seed()))

        async def shot(path, name, wait=2200):
            await pg.goto(U + path); await pg.wait_for_timeout(wait)
            await pg.screenshot(path=f'{OUT}/{name}.png')

        await shot('/', '1-today')
        # check-in with areas chosen
        await pg.goto(U + '/checkin'); await pg.wait_for_timeout(1500)
        fig = [s for s in await pg.query_selector_all('svg') if (await s.bounding_box() or {}).get('height', 0) > 300][0]
        bb = await fig.bounding_box(); k = bb['width'] / 200
        for x, y in [(100, 100), (62, 112), (138, 112)]:
            await pg.mouse.click(bb['x'] + x * k, bb['y'] + y * k); await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/2-checkin.png')
        await pg.goto(U + '/session?ids=double-sigh&title=Double%20sigh'); await pg.wait_for_timeout(3200)
        await pg.screenshot(path=f'{OUT}/3-session.png')
        await shot('/library', '4-library')
        await shot('/progress', '5-journal', 3500)
        await shot('/exercise/shoulder-melt', '6-exercise')
        await shot('/pro', 'review-paywall')
        await b.close()

asyncio.run(main())
