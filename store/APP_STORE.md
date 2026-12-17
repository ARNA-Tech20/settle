# Settle — App Store Connect listing (US English)

| Field | Value | Limit |
|---|---|---|
| Name | Settle: Somatic Exercises | 25 / 30 |
| Subtitle | Release Tension & Stress | 24 / 30 |
| Bundle ID | com.rickyazwan.settle | |
| SKU | SETTLE001 | |
| Primary category | Health & Fitness | |
| Secondary category | Lifestyle | |
| Price | Free (Settle Pro subscription optional, added later) | |
| Age rating | 4+ | |
| Copyright | 2026 Ricky Azwan | |
| Support URL | https://arna-tech20.github.io/settle/support.html | |
| Privacy Policy URL | https://arna-tech20.github.io/settle/privacy.html | |
| App Privacy | Data Not Collected | |

## Keywords (100 characters)

```
somatic,workout,nervous,system,vagus,body,relax,anxiety,calm,breathwork,mindful,stretch,shaking,yoga
```

Words already in the name and subtitle (settle, somatic exercises, release, tension, stress) are not repeated, except "somatic" as a stand-alone term.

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
No account. No ads. No tracking. Everything stays on your iPhone.

Settle is for everyday relaxation and wellbeing. It is not a medical device and does not diagnose or treat any condition. Move gently, stay in a comfortable range and stop if anything hurts. If you are pregnant, injured or have a health condition, check with your doctor first.
```

## What's New (1.0.0)

```
Welcome to Settle.
```

## App Review notes

```
Settle has no login. All features are available without an account.
To try it: tap "Get started", then "Where do you feel tension?" on the Today tab, tap the shoulders on the body map, then "Show my practice" and "Begin".
Settle offers general relaxation exercises only. It makes no medical claims and is not a regulated medical device.
```

## Screenshots (6.9" — 1320 x 2868)

1. Today — "Gentle somatic exercises for everyday tension"
2. Body check-in — "Tap where you feel it"
3. Session orb — "Follow the orb, one breath at a time"
4. Library — "21 practices, most under two minutes"
5. Journal — "See your tension go down"
6. Routine — "Routines for morning, desk and bedtime"

## Settle Pro (later, optional)

While `IOS_KEY` in `src/purchases.ts` is empty, every practice is free and no Pro screen appears.
To turn Pro on: create products `settle_pro_monthly` and `settle_pro_yearly` in App Store Connect (one subscription group "Settle Pro"), connect them in RevenueCat to entitlement `settle_pro` and offering `settle` (monthly + annual packages), then paste the RevenueCat iOS public key into `IOS_KEY`.
Free: 10 practices. Pro: 11 more (arch and flatten, pelvic clock, knee sway, seated wave, side reach, shake it out, eye palming, hand on heart, gentle rocking, constructive rest, body scan).
