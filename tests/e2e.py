import asyncio, json, time
from playwright.async_api import async_playwright
U='http://127.0.0.1:8091'
results=[]; errors=[]
def ok(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ')+name+(f'  [{info}]' if info else ''))
async def store(pg): return json.loads(await pg.evaluate("localStorage.getItem('settle.v1')") or '{}')
async def fast_forward(pg, max_clicks=200):
    # tap "Next step" until the after-rating screen shows
    for i in range(max_clicks):
        if await pg.get_by_text('And how tense do you feel now?').count(): return i
        await pg.get_by_label('Next step').click(); await pg.wait_for_timeout(15)
    return -1
async def slide(pg, frac):
    sl=pg.locator('[aria-label^="Tension from 0"]'); bb=await sl.bounding_box()
    await pg.mouse.click(bb['x']+bb['width']*frac, bb['y']+bb['height']/2); await pg.wait_for_timeout(150)

async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for dark in (False, True):
      mode='dark' if dark else 'light'
      ctx=await b.new_context(viewport={"width":390,"height":844},color_scheme=mode)
      pg=await ctx.new_page()
      pg.on('pageerror', lambda e, m=mode: errors.append(f'{m} pageerror: {e}'))
      pg.on('console', lambda m, md=mode: errors.append(f'{md} console.{m.type}: {m.text}') if m.type=='error' else None)

      # 1. First launch -> welcome
      await pg.goto(U+'/'); await pg.wait_for_timeout(2000)
      ok(f'[{mode}] welcome shows on first launch', await pg.get_by_text('Get started').count())
      await pg.get_by_text('Get started').click(); await pg.wait_for_timeout(800)
      ok(f'[{mode}] onboarding saved', (await store(pg)).get('settings',{}).get('onboarded') is True)
      await pg.reload(); await pg.wait_for_timeout(1500)
      ok(f'[{mode}] welcome not shown again after reload', await pg.get_by_text('Get started').count()==0)

      # 2. Check-in -> session -> save
      await pg.get_by_text('Where do you feel tense?').first.click(); await pg.wait_for_timeout(1000)
      fig=[s for s in await pg.query_selector_all('svg') if (await s.bounding_box() or {}).get('height',0)>300][0]
      bb=await fig.bounding_box(); k=bb['width']/200
      await pg.mouse.click(bb['x']+100*k, bb['y']+100*k); await pg.wait_for_timeout(200)
      ok(f'[{mode}] body map: shoulders selected', await pg.get_by_text('Shoulders', exact=True).count())
      await pg.get_by_text('Back', exact=True).click(); await pg.wait_for_timeout(200)
      fig=[s for s in await pg.query_selector_all('svg') if (await s.bounding_box() or {}).get('height',0)>300][0]
      bb=await fig.bounding_box(); await pg.mouse.click(bb['x']+100*k, bb['y']+192*k); await pg.wait_for_timeout(200)
      ok(f'[{mode}] body map: back view adds lower back', await pg.get_by_text('Shoulders · Lower back').count())
      await pg.mouse.click(bb['x']+100*k, bb['y']+192*k); await pg.wait_for_timeout(200)
      ok(f'[{mode}] body map: tap again removes it', await pg.get_by_text('Shoulders · Lower back').count()==0)
      await slide(pg, 0.7)
      ok(f'[{mode}] slider sets 7', await pg.get_by_text('Tense', exact=True).count() and await pg.get_by_text('7', exact=True).count())
      await pg.get_by_text('Show my practice').click(); await pg.wait_for_timeout(500)
      ok(f'[{mode}] plan screen lists practices', await pg.get_by_text('Made for you').count() and await pg.get_by_text('Shoulder melt').count())
      await pg.get_by_text('Begin', exact=True).click(); await pg.wait_for_timeout(1200)
      ok(f'[{mode}] session skips before-rating (check-in gave it)', await pg.get_by_label('Pause').count())
      # timer really advances
      first=await pg.locator('text=/left$/').inner_text(); await pg.wait_for_timeout(2600)
      second=await pg.locator('text=/left$/').inner_text()
      ok(f'[{mode}] timer counts down', first!=second, f'{first} -> {second}')
      await pg.get_by_label('Pause').click(); await pg.wait_for_timeout(1200)
      p1=await pg.locator('text=/left$/').inner_text(); await pg.wait_for_timeout(1500); p2=await pg.locator('text=/left$/').inner_text()
      ok(f'[{mode}] pause stops timer', p1==p2 and await pg.get_by_text('Paused').count(), p1)
      await pg.get_by_label('Resume').click()
      n=await fast_forward(pg)
      ok(f'[{mode}] reaches after-rating', n>0, f'{n} steps')
      ok(f'[{mode}] after screen remembers before (7)', await pg.get_by_text('You started at 7.').count())
      await slide(pg, 0.3)
      await pg.get_by_text('Save', exact=True).click(); await pg.wait_for_timeout(600)
      ok(f'[{mode}] done screen shows change', await pg.get_by_text('Tension went from 7 to 3.').count())
      st=await store(pg); s0=(st.get('sessions') or [{}])[0]
      ok(f'[{mode}] session saved with before/after/areas', s0.get('before')==7 and s0.get('after')==3 and s0.get('areas')==['shoulders'], json.dumps({k:s0.get(k) for k in ('title','before','after','areas','seconds')}))
      await pg.get_by_text('Done', exact=True).click(); await pg.wait_for_timeout(800)
      ok(f'[{mode}] back on Today with streak', await pg.get_by_text('Done for today').count())

      # 3. Routine, end early (<60s) -> nothing saved
      await pg.get_by_text('Stress reset').first.click(); await pg.wait_for_timeout(800)
      ok(f'[{mode}] routine page lists 4 practices', await pg.get_by_text('4 practices').count())
      await pg.get_by_text('Begin · 4 practices').click(); await pg.wait_for_timeout(1000)
      ok(f'[{mode}] routine starts straight away (rateBefore off)', await pg.get_by_label('Pause').count())
      await pg.get_by_label('Close').click(); await pg.wait_for_timeout(800)
      ok(f'[{mode}] early exit saves nothing', len((await store(pg)).get('sessions',[]))==1)

      # 4. Library filters + favourite
      await pg.goto(U+'/library'); await pg.wait_for_timeout(1200)
      counts={}
      for f in ['Calm','Release','Ground','Wake up','Sleep','All']:
          await pg.get_by_text(f, exact=True).first.click(); await pg.wait_for_timeout(200)
          counts[f]=await pg.locator('text=/ · \\d+ (sec|min)$/').count()
      ok(f'[{mode}] library filters', counts['All']==21 and sum(counts[c] for c in ['Calm','Release','Ground','Wake up','Sleep'])==21, json.dumps(counts))
      await pg.get_by_text('Jaw soften').click(); await pg.wait_for_timeout(700)
      await pg.get_by_label('Save').click(); await pg.wait_for_timeout(300)
      ok(f'[{mode}] favourite saved', 'jaw-soften' in (await store(pg))['settings']['favourites'])
      await pg.go_back(); await pg.wait_for_timeout(600)
      await pg.get_by_text('Saved', exact=True).click(); await pg.wait_for_timeout(300)
      ok(f'[{mode}] Saved filter shows it', await pg.get_by_text('Jaw soften').count()==1 and await pg.locator('text=/ · \\d+ (sec|min)$/').count()==1)

      # 5. Settings: rate before ON -> routine asks first
      await pg.goto(U+'/settings'); await pg.wait_for_timeout(1000)
      sw=pg.locator('input[type=checkbox], [role=switch]')
      nsw=await sw.count()
      await sw.nth(nsw-1).click(); await pg.wait_for_timeout(300)
      ok(f'[{mode}] rateBefore toggled on', (await store(pg))['settings'].get('rateBefore') is True, f'{nsw} switches')
      await pg.goto(U+'/session?ids=body-scan&title=Body%20scan'); await pg.wait_for_timeout(1200)
      ok(f'[{mode}] session now asks before-rating', await pg.get_by_text('How tense do you feel right now?').count())
      await pg.get_by_text('Skip', exact=True).click(); await pg.wait_for_timeout(500)
      ok(f'[{mode}] skip goes to session', await pg.get_by_label('Pause').count())

      # 6. Partial save after >=60s (web saves on close)
      await pg.wait_for_timeout(61500)
      await pg.get_by_label('Close').click(); await pg.wait_for_timeout(800)
      st=await store(pg)
      ok(f'[{mode}] stop after 1 min saves partial session', len(st['sessions'])==2 and st['sessions'][0]['seconds']>=60, f"{st['sessions'][0].get('title')} {st['sessions'][0].get('seconds')}s")

      # 7. Journal reflects data
      await pg.goto(U+'/progress'); await pg.wait_for_timeout(1200)
      ok(f'[{mode}] journal shows 2 sessions and before→after', await pg.get_by_text('sessions', exact=True).count() and await pg.get_by_text('7.0').count() and await pg.get_by_text('3.0').count())

      # 8. Every route renders
      for r in ['/','/library','/progress','/settings','/routine/wind-down','/routine/back-ease','/exercise/body-scan','/exercise/nope','/pro','/welcome']:
          await pg.goto(U+r); await pg.wait_for_timeout(700)
          txt=(await pg.inner_text('body')).strip()
          ok(f'[{mode}] route {r} renders', len(txt)>5)
      # 9. Persistence across reload
      await pg.reload(); await pg.wait_for_timeout(1000)
      ok(f'[{mode}] data survives reload', len((await store(pg)).get('sessions',[]))==2)
      await ctx.close()
    await b.close()
  print('\n==== SUMMARY ====')
  print(f"{sum(1 for r in results if r[1])}/{len(results)} passed")
  for r in results:
      if not r[1]: print('FAILED:', r[0], r[2])
  print('console/page errors:', len(errors))
  for e in errors[:15]: print('  ', e[:220])
asyncio.run(main())
