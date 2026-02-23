# REQUIREMENTS.md

## Format

| ID | Requirement | Source | Priority | Status |
|----|-------------|--------|----------|--------|
| REQ-01 | University email registration with `@isbstudent.comsats.edu.pk` verification, extensible domain whitelist | SPEC Goal 2 | P0 | Pending |
| REQ-02 | JWT-based authentication with session management | SPEC Goal 2 | P0 | Pending |
| REQ-03 | Driver ride posting: route (source/destination on map), departure time, available seats, vehicle info | SPEC Goal 1 | P0 | Pending |
| REQ-04 | Passenger ride search: enter source/destination, display matching drivers | SPEC Goal 3 | P0 | Pending |
| REQ-05 | Route matching algorithm: passenger destination within ±10% of driver's total route distance | SPEC Goal 3 | P0 | Pending |
| REQ-06 | Cost calculation engine: distance × fuel rate + maintenance, split among (passengers + 1) | SPEC Goal 1 | P0 | Pending |
| REQ-07 | Admin-configurable fuel price per liter and maintenance cost per km | SPEC Goal 1 | P0 | Pending |
| REQ-08 | Ride request/accept flow: passenger requests → driver accepts/rejects → ride confirmed | SPEC Goal 1 | P0 | Pending |
| REQ-09 | Real-time location sharing between matched driver and passengers via WebSocket | SPEC Goal 4 | P0 | Pending |
| REQ-10 | Continuous location streaming to company server for all active rides (anti-fraud) | SPEC Goal 5 | P0 | Pending |
| REQ-11 | Anti-fraud detection: flag when location/internet goes offline during active ride | SPEC Goal 5 | P0 | Pending |
| REQ-12 | SOS emergency button: immediately shares all ride participant locations to admin dashboard | SPEC Goal 6 | P0 | Pending |
| REQ-13 | Mobile-first responsive UI: touch-friendly, works on all screen sizes | SPEC Goal 7 | P0 | Pending |
| REQ-14 | Admin dashboard: fuel price config, active ride monitoring, SOS alerts, analytics | SPEC Goal 6 | P1 | Pending |
| REQ-15 | Driver/passenger rating system (post-ride) | SPEC Users | P1 | Pending |
| REQ-16 | Ride history for both drivers and passengers | SPEC Users | P1 | Pending |
| REQ-17 | PWA support: installable, offline-capable landing page | SPEC Goal 7 | P2 | Pending |
| REQ-18 | Map-based route visualization using Leaflet + OpenStreetMap | SPEC Goal 3 | P0 | Pending |
| REQ-19 | User profile management (name, phone, vehicle details for drivers) | SPEC Users | P0 | Pending |
| REQ-20 | Ride status lifecycle: Scheduled → Active → Completed / Cancelled | SPEC Goal 1 | P0 | Pending |
