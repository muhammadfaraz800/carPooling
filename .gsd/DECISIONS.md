# DECISIONS.md — Architecture Decision Records

## ADR-001: Web-Only Platform
**Date**: 2026-03-25
**Status**: Accepted
**Context**: User lacks Android Studio setup; Play Store publishing adds cost.
**Decision**: Build mobile-first responsive web app. Consider PWA for installability.
**Consequences**: No native push notifications (web push instead), limited offline capability.

## ADR-002: Free Mapping Solution
**Date**: 2026-03-25
**Status**: Accepted
**Context**: Google Maps API has costs; project is budget-conscious.
**Decision**: Use Leaflet + OpenStreetMap for maps, Nominatim for geocoding.
**Consequences**: Slightly less polished routing than Google Maps, but zero cost.

## ADR-003: Cash on Delivery Payments
**Date**: 2026-03-25
**Status**: Accepted
**Context**: Digital payment integration adds complexity; EasyPaisa planned for v2.
**Decision**: v1 uses Cash on Delivery only. System calculates and displays cost.
**Consequences**: No payment disputes handling needed, but relies on trust between users.

## ADR-004: University Email Gating
**Date**: 2026-03-25
**Status**: Accepted
**Context**: Safety requires verified university students only.
**Decision**: Whitelist-based email domain verification, starting with `@isbstudent.comsats.edu.pk`.
**Consequences**: Extensible to other universities by adding domains to whitelist.
