import asyncio, json
from playwright.async_api import async_playwright
U='http://127.0.0.1:8091'
R=[]; errs=[]
def ok(n,c,i=''): R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+(f'  [{i}]' if i!='' else ''))
EFF="""(t)=>{const el=[...document.querySelectorAll('div,span')].find(e=>e.childElementCount===0&&e.textContent.trim()===t);if(!el)return -1;let o=1,n=el;while(n){o*=parseFloat(getComputedStyle(n).opacity);n=n.parentElement}return Math.round(o*100)/100}"""
GLOW="""()=>{const g=[...document.querySelectorAll('radialGradient')].find(r=>r.id==='glow');if(!g)return -1;let n=g;while(n&&!(n.tagName==='DIV'&&n.style.opacity!==''))n=n.parentElement;return n?parseFloat(getComputedStyle(n).opacity):-2}"""
DRIFT="""()=>{const d=[...document.querySelectorAll('div')].filter(e=>e.style.transform&&e.style.transform.includes('translateX')&&e.querySelector('svg path'));return d.slice(0,2).map(e=>e.style.transform)}"""
BARS="""()=>[...document.querySelectorAll('div')].filter(e=>e.style.width==='14px'&&e.style.transform.includes('scaleY')).map(e=>e.style.transform.match(/scaleY\\(([\\d.]+)\\)/)[1]).map(Number)"""
state={"sessions":[{"id":"a","at":"2026-12-16T09:00:00","title":"Desk release","exerciseIds":["double-sigh"],"seconds":360,"before":6,"after":3},{"id":"b","at":"2026-12-15T09:00:00","title":"Stress reset","exerciseIds":["double-sigh"],"seconds":300,"before":8,"after":5}],"settings":{"onboarded":True,"reminderOn":False,"reminderHour":20,"reminderMinute":30,"haptics":True,"rateBefore":False,"favourites":[]}}
SAMPLER="""window.__minOp={};const __t0=performance.now();(function f(){for(const t of (window.__watch||[])){const el=[...document.querySelectorAll('div')].find(e=>e.childElementCount===0&&e.textContent.trim()===t);if(el){let o=1,n=el;while(n){o*=parseFloat(getComputedStyle(n).opacity);n=n.parentElement}window.__minOp[t]=Math.min(window.__minOp[t]??1,o)}}if(performance.now()-__t0<1500)requestAnimationFrame(f)})();"""
async def run(b, reduce):
    tag='reduce' if reduce else 'motion'
    ctx=await b.new_context(viewport={"width":390,"height":844},reduced_motion='reduce' if reduce else 'no-preference')
    pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(f'{tag}: {e}'))
    # Welcome stagger
    await pg.add_init_script("window.__watch=['Notice the change'];"+SAMPLER)
    await pg.goto(U+'/welcome'); await pg.wait_for_timeout(2100)
    early=round(await pg.evaluate("()=>window.__minOp['Notice the change']??1"),2); late=await pg.evaluate(EFF,'Notice the change')
    if reduce: ok(f'[{tag}] welcome: steps shown at once', early==1 and late==1, f'{early}->{late}')
    else: ok(f'[{tag}] welcome: step 3 fades in later', early<0.3 and late==1, f'{early}->{late}')
    await ctx.add_init_script(f"localStorage.setItem('settle.v1', {json.dumps(json.dumps(state))})")
    pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(f'{tag}: {e}'))
    # Today fade + card drift
    await pg.add_init_script("window.__watch=['More routines'];"+SAMPLER)
    await pg.goto(U+'/'); await pg.wait_for_timeout(1600)
    e1=round(await pg.evaluate("()=>window.__minOp['More routines']??1"),2); e2=await pg.evaluate(EFF,'More routines')
    ok(f'[{tag}] today: sections fade in' if not reduce else f'[{tag}] today: no fade', (e1<0.5 and e2==1) if not reduce else (e1==1), f'{e1}->{e2}')
    d1=await pg.evaluate(DRIFT); await pg.wait_for_timeout(2500); d2=await pg.evaluate(DRIFT)
    ok(f'[{tag}] routine card waves drift' if not reduce else f'[{tag}] routine card waves still', (d1!=d2 and len(d1)>0) if not reduce else d1==d2, f'{d1[:1]} -> {d2[:1]}')
    # Body map glow breathing
    await pg.goto(U+'/checkin'); await pg.wait_for_timeout(1200)
    fig=[s for s in await pg.query_selector_all('svg') if (await s.bounding_box() or {}).get('height',0)>300][-1]
    bb=await fig.bounding_box(); k=bb['width']/200
    await pg.mouse.click(bb['x']+100*k, bb['y']+100*k)
    vals=[]
    for _ in range(5):
        await pg.wait_for_timeout(550); vals.append(round(await pg.evaluate(GLOW),2))
    ok(f'[{tag}] body glow breathes' if not reduce else f'[{tag}] body glow steady', (max(vals)-min(vals)>0.08) if not reduce else (max(vals)-min(vals)<0.01), vals)
    ok(f'[{tag}] tapping still works through glow layer', await pg.get_by_text('Shoulders',exact=True).count())
    # Journal bars + count
    await pg.goto(U+'/progress'); await pg.get_by_text('This week').wait_for(state='attached'); await pg.wait_for_timeout(30)
    b1=await pg.evaluate(BARS); await pg.wait_for_timeout(1800); b2=await pg.evaluate(BARS)
    ok(f'[{tag}] journal bars grow' if not reduce else f'[{tag}] journal bars full at once', (min(b1)<0.5 and min(b2)==1) if not reduce else min(b1)==1, f'{b1[:4]} -> {b2[:4]}')
    await pg.wait_for_timeout(1200)
    ok(f'[{tag}] journal after-number lands on 4.0', await pg.get_by_text('4.0',exact=True).count())
    # Session step text fade + finish ripple/count
    await pg.goto(U+'/session?ids=jaw-soften&title=Jaw&before=7'); await pg.wait_for_timeout(900)
    await pg.get_by_label('Next step').click(); await pg.wait_for_timeout(60)
    t1=await pg.evaluate(EFF,'Place your fingertips on the muscles just in front of your ears'); await pg.wait_for_timeout(700)
    t2=await pg.evaluate(EFF,'Place your fingertips on the muscles just in front of your ears')
    ok(f'[{tag}] step text fades in' if not reduce else f'[{tag}] step text appears at once', (t1<0.8 and t2==1) if not reduce else t1==1, f'{t1}->{t2}')
    for _ in range(12):
        if await pg.get_by_text('And how tense do you feel now?').count(): break
        await pg.get_by_label('Next step').click(); await pg.wait_for_timeout(30)
    sl=pg.locator('[aria-label^="Tension from 0"]'); sb=await sl.bounding_box()
    await pg.mouse.click(sb['x']+sb['width']*0.2, sb['y']+sb['height']/2)
    await pg.get_by_text('Save',exact=True).click(); await pg.wait_for_timeout(500)
    mid=await pg.evaluate("()=>[...document.querySelectorAll('div')].filter(e=>e.childElementCount===0&&/^\\d+$/.test(e.textContent)).map(e=>e.textContent)")
    if not reduce: await pg.screenshot(path='/tmp/a_finish_mid.png')
    await pg.wait_for_timeout(2400)
    end=await pg.evaluate("()=>[...document.querySelectorAll('div')].filter(e=>e.childElementCount===0&&/^\\d+$/.test(e.textContent)).map(e=>e.textContent)")
    ok(f'[{tag}] finish: count 7 → 2', (end[-2:]==['7','2'] and (mid[-1]!='2')) if not reduce else (mid[-2:]==['7','2']), f'mid {mid[-2:]} end {end[-2:]}')
    rings=await pg.evaluate("()=>[...document.querySelectorAll('div')].filter(e=>e.style.borderRadius==='55px'&&e.style.borderWidth==='2px').length")
    ok(f'[{tag}] finish ripple rings' , rings==(0 if reduce else 3), rings)
    if not reduce: await pg.screenshot(path='/tmp/a_finish_end.png')
    await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    await run(b, False); await run(b, True)
    await b.close()
  print(f"\n==== {sum(c for _,c in R)}/{len(R)} animation checks passed · page errors: {len(errs)}")
  for e in errs[:5]: print('  ',e[:200])
asyncio.run(main())
