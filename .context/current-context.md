# Current Context — MHS2

## Current Goal
Completing the MHS2 Medical Hospital System — a white-label Hospital ERP with 4 panels (Super Admin, Admin, Staff, Customer).

## Current Task
Sprint 7 (Bug Fix Sprint): Fixing active bug #28 (Logo/Favicon Upload) and verifying 6 previously fixed bugs.

## Active Stack
- Backend: Express 4, TypeScript, Mongoose 8, MongoDB 7.0
- Frontend: React 18, Vite 5, Tailwind CSS 3, Zustand, React Router v6
- Infra: pnpm workspaces, Turborepo, Docker
- Testing: Jest (ts-jest), Playwright

## Current Problems
- Active Bug #28: Logo/Favicon Upload — URL input fallback when no file selected (In Progress)
- 6 bugs fixed but pending QA verification
- Staff Panel ~25% complete (most clinical features not built)
- Admin Panel ~50% complete (many shallow shells)
- Staff + Customer use cdn.tailwindcss (needs PostCSS migration)
- No tsconfig.json files at package level (TypeScript relies on defaults)

## Next Steps
1. Complete Bug #28 fix + verification
2. Run QA verification on all 6 pending bugs (B01-1 through B01-6)
3. Sprint 14: Playwright fixes (T01-T05) + Quick Wins (QW01-QW10)
4. Sprint 15: Staff Clinical Core — most critical gap
5. Sprint 18: Admin Data Sharing + Bed Occupancy + Analytics
