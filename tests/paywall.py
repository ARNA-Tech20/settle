import asyncio, json
from playwright.async_api import async_playwright
U='http://127.0.0.1:8091'; R=[]; errs=[]
def ok(n,c,i=''): R.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n+(f'  [{i}]' if i!='' else ''))
state={"sessions":[],"settings":{"onboarded":True,"reminderOn":False,"reminderHour":20,"reminderMinute":30,"haptics":True,"rateBefore":False,"favourites":[]}}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={"width":390,"height":844})
    await ctx.add_init_script(f"localStorage.setItem('settle.v1', {json.dumps(json.dumps(state))}); localStorage.setItem('settle.previewPro','1');")
    pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(U+'/library'); await pg.wait_for_timeout(1500)
    pro=await pg.get_by_text('PRO',exact=True).count()
    ok('library: 15 practices marked PRO', pro==15, pro)
    for name in ['Double-inhale sigh','Shoulder melt','Neck ease','Grounded feet','Wake-up tapping','4–6 breathing']:
        await pg.goto(U+'/library'); await pg.wait_for_timeout(700)
        await pg.get_by_text(name,exact=True).click(); await pg.wait_for_timeout(600)
        ok(f'free: {name} can Begin', await pg.get_by_text('Begin',exact=True).count())
    await pg.goto(U+'/exercise/jaw-soften'); await pg.wait_for_timeout(900)
    ok('locked: Jaw soften asks for Pro', await pg.get_by_text('Unlock with Settle Pro').count())
    await pg.get_by_text('Unlock with Settle Pro').click(); await pg.wait_for_timeout(1200)
    ok('paywall opens', await pg.get_by_text('The whole library, every routine.').count())
    ok('paywall lists 21/15/6 correctly', await pg.get_by_text('All 21 practices — 15 more than the free 6').count())
    ok('paywall: no plans on web -> clear message', await pg.get_by_text("Plans couldn't be loaded. Check your connection and try again.").count())
    cont=pg.get_by_text('Continue',exact=True)
    disabled=await pg.evaluate("()=>{const t=[...document.querySelectorAll('div')].find(e=>e.textContent==='Continue'&&e.childElementCount===0);let n=t;while(n&&n.getAttribute('role')!=='button')n=n.parentElement;return n?n.getAttribute('aria-disabled'):null}")
    ok('paywall: Continue disabled without a plan', disabled=='true', disabled)
    ok('paywall: Terms + Privacy links', await pg.get_by_text('Terms of Use').count() and await pg.get_by_text('Privacy Policy').count())
    await pg.screenshot(path='/tmp/pw_paywall.png')
    await pg.goto(U+'/routine/stress-reset'); await pg.wait_for_timeout(900)
    ok('routine with 2 free of 4 -> Begin · 2 practices', await pg.get_by_text('Begin · 2 practices').count())
    await pg.goto(U+'/routine/back-ease'); await pg.wait_for_timeout(900)
    ok('all-Pro routine -> Unlock button', await pg.get_by_text('Unlock with Settle Pro').count())
    await pg.goto(U+'/checkin'); await pg.wait_for_timeout(1200)
    fig=[s for s in await pg.query_selector_all('svg') if (await s.bounding_box() or {}).get('height',0)>300][-1]
    bb=await fig.bounding_box(); k=bb['width']/200
    await pg.mouse.click(bb['x']+100*k, bb['y']+50*k); await pg.wait_for_timeout(200)
    await pg.get_by_text('Show my practice').click(); await pg.wait_for_timeout(600)
    ok('check-in jaw only -> free fallback + honest note', await pg.get_by_text('are in Settle Pro', exact=False).count())
    beginDisabled=await pg.evaluate("()=>{const t=[...document.querySelectorAll('div')].find(e=>e.textContent==='Begin'&&e.childElementCount===0);let n=t;while(n&&n.getAttribute('role')!=='button')n=n.parentElement;return n?n.getAttribute('aria-disabled'):null}")
    ok('check-in fallback Begin works', beginDisabled!='true', beginDisabled)
    await pg.get_by_text('Begin',exact=True).click(); await pg.wait_for_timeout(900)
    ok('fallback session starts', await pg.get_by_label('Pause').count())
    await pg.goto(U+'/settings'); await pg.wait_for_timeout(900)
    ok('settings shows Settle Pro + Restore', await pg.get_by_text('See Settle Pro').count() and await pg.get_by_text('Restore purchase').count())
    await b.close()
  print(f'\n==== {sum(R)}/{len(R)} paywall checks · page errors {len(errs)}'); [print('  ',e[:200]) for e in errs[:5]]
asyncio.run(main())
