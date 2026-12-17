# Settle — Somatic Exercises (iOS)

Expo SDK 58 · Expo Router · offline · bundle `com.rickyazwan.settle`

## What's inside
- **Today** – greeting, "Where do you feel tension?" check-in, a "Right now" routine that changes with the time of day, routines, one-minute resets
- **Body check-in** – front/back body map + 0–10 tension scale → a ~5-minute custom flow
- **Session player** – breathing orb (grows on inhale, shrinks on exhale), step text, haptics between steps, pause/skip/back, screen kept awake, before/after rating
- **Library** – 21 practices, filter by type and body area, save favourites
- **Journal** – streak, sessions, minutes, 7-day chart, average tension before → after, where you hold tension
- **Settings** – daily reminder, haptics, safety note, privacy, clear history
- **Settle Pro** – $7.99/month or $39.99/year with a 7-day free trial via RevenueCat. 6 practices free, 15 Pro. App Store Connect steps in `store/APP_STORE.md`

## Run
```bash
npm install
npx expo start          # press w for web preview; native modules need a dev build
npx tsc --noEmit
```

## Ship to TestFlight (Codemagic, same as Freezer Reminder)
1. Create the GitHub repo `ARNA-Tech20/settle` and push this folder to `main`.
2. App Store Connect → New App → bundle ID `com.rickyazwan.settle`, SKU `SETTLE001`. Put its Apple ID number in `codemagic.yaml` → `APP_STORE_APPLE_ID`.
3. Codemagic → Add application → the repo → it picks up `codemagic.yaml`. Reuses the `FreezerReminderASC` API key integration.
4. Push to `main` → signed build lands in TestFlight. Test, then submit from App Store Connect.
5. Publish `site/` with GitHub Pages (Settings → Pages → main / `site` folder, or copy into a `docs/` folder) so the privacy and support URLs work.

## Tests
```bash
npx tsx tests/datacheck.ts                      # every exercise/routine is valid
npx expo export --platform web
python3 tests/serve.py dist &                    # serves on 127.0.0.1:8091
python3 tests/e2e.py                             # 76 end-to-end checks, light + dark (needs Playwright)
python3 tests/anim.py                            # 20 animation checks, normal + Reduce Motion
python3 tests/paywall.py                         # 19 Pro/paywall checks (web preview of locks and sample prices)
```
