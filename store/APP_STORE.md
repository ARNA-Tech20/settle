# Settle — App Store Connect listing (US English)

| Field | Value | Limit |
|---|---|---|
| Name | Settle Body: Somatic Exercises | 30 / 30 |
| Subtitle | Release Tension & Stress | 24 / 30 |
| Bundle ID | com.rickyazwan.settle | |
| Apple ID | 6848449599 | |
| Subscription group | Settle Pro (22716911) — yearly 6848449849 (level 1), monthly 6848451793 (level 2) | |
| SKU | SETTLE001 | |
| Primary category | Health & Fitness | |
| Secondary category | Lifestyle | |
| Price | Free with in-app purchase (Settle Pro: $7.99/month or $39.99/year, 7-day free trial) | |
| Age rating | 4+ | |
| Copyright | 2026 Ricky Azwan | |
| Support URL | https://arna-tech20.github.io/settle/support.html | |
| Privacy Policy URL | https://arna-tech20.github.io/settle/privacy.html | |
| App Privacy | Purchases → Purchase History (RevenueCat): App Functionality, not linked to identity, not used for tracking | |

## Keywords (100 characters)

```
somatic,workout,nervous,system,vagus,relax,anxiety,calm,breathwork,mindful,stretch,shaking,tension
```

"Settle: Somatic Exercises" was already taken on the App Store, so the name is "Settle Body: Somatic Exercises". Words already in the name and subtitle (settle, body, somatic exercises, release, tension, stress) are not repeated, except "somatic" as a stand-alone term.

## Promotional text (170)

```
Feel tight, wired or heavy? Tap where you feel it, follow the breathing orb for a few minutes, and notice the difference. No account, no ads.
```

## Description

```
Settle guides you through gentle somatic exercises — slow movement, breathing and body awareness — to help you release everyday tension and feel more at ease in your body.

CHECK IN WITH YOUR BODY
Tap where you feel tight, tense or heavy on a simple body map — jaw, neck, shoulders, chest, back, hips or legs. Settle builds a short practice for those places.

FOLLOW THE ORB
Every practice is guided step by step. The orb grows as you breathe in, softens as you breathe out, and a gentle vibration tells you when to move on. Pause, skip or go back any time.

21 GENTLE PRACTICES
Shoulder melt, jaw soften, neck ease, voo breath, double-inhale sigh, butterfly hug, grounded feet, shake it out, pelvic clock, constructive rest, body scan and more. Most take one or two minutes.

ROUTINES FOR YOUR DAY
Gentle wake-up, Desk release, Stress reset, Lower back ease and Wind down for sleep — and a "Right now" pick that changes with the time of day.

NOTICE THE CHANGE
Rate your tension before and after. Your journal shows your streak, minutes this week, your average before-and-after and where you hold tension most.

A DAILY NUDGE
Choose a time and Settle will remind you to take a few minutes for yourself.

PRIVATE BY DESIGN
No account. No ads. No tracking. Your check-ins and journal stay on your iPhone.

SETTLE PRO
Settle Pro is an optional auto-renewable subscription: $7.99 per month or $39.99 per year, with a 7-day free trial for new subscribers. Payment is charged to your Apple Account. It renews automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel any time in your App Store account settings.

Settle is for everyday relaxation and wellbeing. It is not a medical device and does not diagnose or treat any condition. Move gently, stay in a comfortable range and stop if anything hurts. If you are pregnant, injured or have a health condition, check with your doctor first.

Terms of Use (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Privacy Policy: https://arna-tech20.github.io/settle/privacy.html
```

## What's New (1.0.0)

```
Welcome to Settle.
```

## App Review notes

```
Settle has no login. All features are available without an account.
To try it: tap "Get started", then "Where do you feel tense?" on the Today tab, tap the shoulders on the body map, then "Show my practice" and "Begin".
Settle offers general relaxation exercises only. It makes no medical claims and is not a regulated medical device.
```

## Screenshots (6.9" — 1290 x 2796, files in store/screenshots/)

1. Today — "Gentle somatic exercises for everyday tension"
2. Body check-in — "Tap where you feel it"
3. Session orb — "Follow the orb, one breath at a time"
4. Library — "21 practices, most under two minutes"
5. Journal — "See your tension go down"
6. Routine — "Routines for morning, desk and bedtime"

## Settle Pro — App Store Connect setup (do this once)

RevenueCat is set up (app "Settle (iOS)" app006af6a370, entitlement `settle_pro`, offering `settle`, In-App Purchase key copied from Freezer Reminder).

**Status 17 Dec 2026, 12:50 MYT:** version 1.0.0 (build 1), the Settle Pro subscription group and both subscriptions were SUBMITTED for App Review. Release is MANUAL, so approval does not publish the app. Screenshots: 6.3in (1206x2622) on the version page, 6.9in also in Asset Library. Medical device declared: No. China mainland not included.


1. **Monetization → Subscriptions → Create subscription group:** `Settle Pro` (display name "Settle Pro").
2. **Create two subscriptions in that group** (Product IDs must match exactly):

| Reference name | Product ID | Duration | Price (US base) | Introductory offer |
|---|---|---|---|---|
| Settle Pro Yearly | `settle_pro_yearly` | 1 year | $39.99 | Free trial · 1 week · all new subscribers |
| Settle Pro Monthly | `settle_pro_monthly` | 1 month | $7.99 | Free trial · 1 week · all new subscribers |

Set the yearly plan to **level 1** and monthly to **level 2** in the group (so moving monthly → yearly counts as an upgrade).

3. **Localization (English US)** for each:
   - Yearly — Display name: `Settle Pro Yearly` · Description: `All 21 practices and every routine, billed yearly.`
   - Monthly — Display name: `Settle Pro Monthly` · Description: `All 21 practices and every routine, billed monthly.`
4. **Review information:** screenshot of the Pro screen (take it on TestFlight, or use `store/iap-review-pro.png`) and the note: `Tap any practice marked PRO, or Settings → See Settle Pro.`
5. Subscription group localization: `Settle Pro`.
6. When you submit version 1.0.0, tick both subscriptions under **In-App Purchases and Subscriptions** on the version page so they are reviewed together.

**Free (6):** Double-inhale sigh, Shoulder melt, Neck ease, Grounded feet, Wake-up tapping, 4–6 breathing.
**Pro (15):** everything else.

To ship without Pro: set `IOS_KEY = ''` in `src/purchases.ts` — every practice unlocks and no Pro screens appear.


17 Dec 2026, 17:51: rejected automatically because the description had no Terms of Use (EULA) link. Link and subscription terms added; resubmitted at 19:00 MYT, status Waiting for Review.
