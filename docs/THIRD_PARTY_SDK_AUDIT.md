# Third-Party SDK & Dependency Audit

> **Date:** 2026-10-17
> **Scope:** All runtime dependencies across `server`, `packages/*`
> **Purpose:** Confirm no unnecessary third-party SDKs, trackers, or data-exfiltrating libraries are in use.

## 1. Summary

**No analytics, advertising, or tracking SDKs are present.** The platform does not load
Google Analytics, Facebook Pixel, hotjar, or any similar tracker. The only third-party
integrations are:

| Integration | Where | Purpose | Data accessed | Notes |
|---|---|---|---|---|
| Firebase Admin | `server` (Super Admin auth) | Super Admin credential verification via Remote Config | None (credential check only) | Apache-2.0 |
| Twilio (SMS) | `server` (OTP service, config only) | Send login OTP via SMS | Phone number (transient) | No SDK imported yet — config + log stub |
| SendGrid (Email) | `server` (OTP service, config only) | Send login OTP via email | Email (transient) | No SDK imported yet — config + log stub |

## 2. Server dependencies (`server/package.json`)

| Package | Purpose | Risk |
|---|---|---|
| `express` | HTTP framework | Low |
| `mongoose` | MongoDB ODM | Low |
| `jsonwebtoken` | JWT auth | Low |
| `bcryptjs` | Password hashing | Low |
| `helmet` | Security headers | Low (hardening) |
| `cors` | Cross-origin config | Low |
| `express-rate-limit` | Brute-force protection | Low (hardening) |
| `zod` | Input validation | Low (hardening) |
| `firebase-admin` | Super Admin auth | Low |
| `morgan`, `dotenv`, `cookie-parser`, `multer` | Logging / config / uploads | Low |

## 3. Client dependencies (`packages/*`)

| Package | Purpose | Data accessed | Risk |
|---|---|---|---|
| `react`, `react-dom` | UI | none | Low |
| `react-router-dom` | Routing | none | Low |
| `zustand` | Client state | in-memory only | Low |
| `axios` | HTTP client | sends only to our API | Low |
| `lucide-react` | Icons (ISC license) | none | Low |
| `tailwindcss`, `postcss`, `autoprefixer` | Styling (build-time) | none | Low |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Class utilities (build-time) | none | Low |

## 4. Consent & data minimization

- The cookie consent banner gates any optional storage/analytics. There are currently
  **no optional analytics scripts**, so "Accept all" vs "Essential only" is forward-compatible.
- The only client-side storage used is the JWT session token (`customer_token`) and the
  consent preference (`mhs_cookie_consent`).
- The service worker explicitly **never caches `/api/*`** responses, so no patient data is
  persisted to the client.

## 5. Verdict

✅ **Compliant** — no unnecessary or non-consented third-party SDKs. Add any future SDK
(e.g., analytics) only behind an explicit, revocable consent gate.
