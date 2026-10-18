# Web Compliance, Accessibility & Trust Audit

> **Date:** 2026-10-17
> **Scope:** Public/customer-facing surface + shared UI
> **Covers:** Dark patterns, hidden fees, fake reviews, data minimization, accessibility, contrast, keyboard navigation, alt text.

## 1. Dark Patterns — ✅ None

| Check | Status |
|---|---|
| Fake countdown timers / urgency | None |
| Pre-checked consent boxes | None — all consents opt-in and unchecked by default |
| Misleading buttons ("Cancel" that subscribes, etc.) | None |
| Hidden unsubscribe | N/A (no marketing list) |
| Bait-and-switch pricing | None |
| Forced continuity / unstated auto-renew | None (subscriptions are explicit in Super Admin) |

## 2. Hidden Fees — ✅ None

| Check | Status |
|---|---|
| Surprise charges at checkout | None — consultation/billing fees are shown before payment |
| Unstated service fees | None |
| Currency obfuscation | None |
| "Free" claims with hidden costs | None |

The Refund Policy (`/refunds`) explicitly states there are no hidden fees.

## 3. Fake Reviews — ✅ None

The platform has **no public review/testimonial feature**. No fabricated reviews or
testimonials are displayed. If a review feature is added later, it must only show
genuine, verifiable patient/hospital feedback.

## 4. Data Minimization — ✅ Applied

| Area | Practice |
|---|---|
| Contact form | Collects only name, email, subject, message + explicit consents + age confirmation |
| Cookie consent | Essential-only by default; no optional trackers loaded without consent |
| Service worker | Never caches `/api/*` (no patient data persisted client-side) |
| Server site-data | Served with `Cache-Control: no-store` |

## 5. Accessibility — ✅ Applied (a11y text, contrast, keyboard, alt text)

| Requirement | Implementation |
|---|---|
| Skip link | `Skip to main content` link before navigation (all panels' `App.tsx` pattern) |
| Semantic landmarks | `<main id="main-content">`, `<header>`, `<nav>`, `<footer>`, `<fieldset>`/`<legend>` |
| Form labels | Every input has an associated `<label htmlFor>` + required indicator |
| Error announcements | `role="alert"` on inline errors and toasts |
| Dialogs | `role="dialog"`, `aria-modal`, `aria-labelledby`, Escape-to-close, focus moved into dialog |
| Keyboard navigation | Focus-visible ring styles, skip link, Escape handling, all controls are native buttons/links |
| Color contrast | `accessibleTextColor()` + `contrastRatio()` helpers in `@mhs/shared`; primary text `#F1F5F9` on `#0A0E17` ≈ 16:1; secondary `#94A3B8` on `#0A0E17` ≈ 7.4:1 (AA ✅) |
| Alt text | All decorative icons `aria-hidden`; the OG preview image carries `role="img"` + `aria-label`; any future `<img>` must include descriptive `alt` |

## 6. SEO & Shareability — ✅ Applied

| Requirement | Implementation |
|---|---|
| Per-section titles | `usePageTitle()` (dynamic `<title>` + `og:title`) |
| Meta description file | `packages/shared/src/site/siteData.ts` + `server/data/site-data.json` (single source of truth) |
| Link-preview image | `og-image.svg` + Open Graph / Twitter card tags |
| Sitemap | `sitemap.xml` covering every section |
| Custom 404 | `NotFoundPage` at `*` route |
| Canonical + robots | `<link rel="canonical">`, `robots.txt` |
