# STATE.md — Project Memory

> **Last Updated**: 2026-03-25
> **Current Phase**: 1 (Foundation & Auth)
> **Session**: 1

## Current Position
- Phase 1 planned with 4 PLAN.md files across 2 waves
- Awaiting user approval to begin execution

## Phase 1 Plans
| Plan | Name | Wave | Tasks | Status |
|------|------|------|-------|--------|
| 1.1 | Project Scaffolding | 1 | 3 | Ready |
| 1.2 | MongoDB Schemas & DB Connection | 1 | 2 | Ready |
| 1.3 | Authentication System | 2 | 2 | Ready |
| 1.4 | Auth UI Pages (Mobile-First) | 2 | 3 | Ready |

## Key Decisions Made
- Tech Stack: Next.js 14+ / TypeScript / MongoDB / Socket.IO / Leaflet
- Auth: University email gating (`@isbstudent.comsats.edu.pk`) with OTP
- Payments: Cash on Delivery (v1)
- Maps: Leaflet + OpenStreetMap (free)
- Platform: Mobile-first responsive web app
- UI: Tailwind CSS + shadcn/ui
- Auth type: 6-digit OTP (better for mobile than magic links)

## Notes
- User wants Stitch MCP for UI design after each task completion
- Anti-fraud is core: location streaming to company for all active rides
- `.agent/` added to .gitignore per user preference
