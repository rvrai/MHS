# Fonts & Images — Licenses Used

> **Date:** 2026-10-17
> **Purpose:** Record the licenses of every font, image, and icon asset shipped with MHS.

## 1. Fonts

| Font | License | Use | Source |
|---|---|---|---|
| **Inter** | SIL Open Font License 1.1 | Primary UI typeface (`font-family: 'Inter', system-ui, …`) | Referenced in `theme/tailwind.config.ts` and panel `index.css`. Falls back to system fonts when not locally bundled. |
| System UI stack (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`) | OS-native, no separate license required | Fallback typefaces | OS |

> Inter is available under the **SIL Open Font License 1.1** and may be self-hosted or
> served from Google Fonts (see CSP `fontSrc: https://fonts.gstatic.com`).

## 2. Icons

| Icon set | License | Use |
|---|---|---|
| **Lucide** (`lucide-react`) | ISC License | All UI icons across the 4 panels |

## 3. Images

| Asset | License | Author | Use |
|---|---|---|---|
| `packages/customer/public/favicon.svg` | Proprietary (MHS) | In-house | Site favicon |
| `packages/customer/public/og-image.svg` | Proprietary (MHS) | In-house | Open Graph / link-preview image |
| `packages/*/public/favicon.svg` (admin, staff, super-admin) | Proprietary (MHS) | In-house | Panel favicons |
| Hospital/patient reference images under `.train/reference-projects/**` | Varies (reference-only) | Third-party reference projects | **Not shipped** — development reference material only |

## 4. Open-source libraries (aggregate)

All runtime libraries (`react`, `express`, `mongoose`, `tailwindcss`, `lucide-react`, etc.)
are used under their respective open-source licenses (MIT / ISC / Apache-2.0 / SIL OFL 1.1).
See `packages/*/package.json` and `server/package.json` for the exact version list, and
`THIRD_PARTY_SDK_AUDIT.md` for the purpose/risk review.
