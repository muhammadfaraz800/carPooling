# SPEC.md — Project Specification

> **Status**: `FINALIZED`

## Vision

**UniRide** — A fair-cost, university-exclusive carpooling web app where drivers and passengers traveling the same route share fuel costs equitably. Unlike Uber/Careem, the passenger isn't hiring a driver — they're joining an existing trip. Cost is calculated transparently using distance (km), configurable fuel price, maintenance, and a small driver incentive. The platform prioritizes safety (SOS, anti-fraud location tracking) and trust (university-verified emails).

## Goals
1. **Fair Cost Sharing** — Transparent formula: (distance × fuel rate + maintenance) ÷ passengers, with a small driver offset — significantly cheaper than ride-hailing apps
2. **University-Only Access** — Email verification restricted to `@isbstudent.comsats.edu.pk`, extensible to other university domains
3. **Smart Route Matching** — Match passengers to drivers whose route passes within ±10% of the driver's total distance from the passenger's destination
4. **Real-Time Location Sharing** — Between matched driver/passengers during active rides, plus continuous tracking to company for anti-fraud
5. **Anti-Fraud System** — Detect drivers/passengers who disable location/internet to avoid ride logging
6. **SOS Emergency** — One-tap button that immediately shares live location of all ride participants with the company
7. **Mobile-First Web App** — Responsive, PWA-capable web app optimized for mobile browsers

## Non-Goals (Out of Scope)
- Native mobile apps (Android/iOS) — v1 is web only
- In-app digital payments — v1 is Cash on Delivery only (EasyPaisa integration planned for v2)
- Inter-city rides — v1 focuses on daily university commutes
- Multi-university platform — v1 is COMSATS ISB only (architecture supports expansion)
- AI-based route optimization
- Chat/messaging between users (v2 candidate)

## Users

### Passengers (Students)
- Search for rides by entering source and destination
- See matching drivers with route, time, cost breakdown
- Accept a ride and share location during trip
- Rate drivers after ride completion

### Drivers (Students with vehicles)
- Post rides with route, departure time, available seats
- Review and accept/reject passenger requests
- Share location during active ride
- Receive fair compensation reducing their fuel burden

### Admin (Platform Operator / Startup)
- Configure fuel price per liter
- Monitor all active rides (anti-fraud)
- Receive SOS alerts with live locations
- Manage university email domain whitelist
- View analytics dashboard

## Cost Formula

```
Base Cost = (Distance in km × Fuel Price per km) + Maintenance Cost per km
Fuel Price per km = (Fuel Price per Liter) / (Vehicle Avg km/L)
Per Passenger Cost = Base Cost / (Number of Passengers + 1)
Driver Benefit = Base Cost - (Per Passenger Cost × Number of Passengers)
```

**Key Principles:**
- Driver pays their share too (they were driving anyway)
- Total collected from passengers < total trip cost (driver subsidizes)
- More passengers = cheaper for everyone
- Fuel price is admin-configurable (API integration planned)
- Maintenance cost is a small fixed rate per km (admin-configurable)

## Constraints
- **Platform**: Responsive web app (mobile-first), no native apps
- **Payment**: Cash on Delivery only in v1
- **Auth Domain**: `@isbstudent.comsats.edu.pk` initially, extensible
- **Maps**: Free/open-source mapping (Leaflet + OpenStreetMap) to avoid API costs
- **Budget**: Minimize third-party paid services
- **Timeline**: MVP within reasonable scope — focus on core ride flow first

## Tech Stack (Recommended)

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | Next.js 14+ (App Router) + TypeScript | SSR, SEO, React ecosystem, mobile-first |
| UI Framework | Tailwind CSS + shadcn/ui | Rapid, consistent, mobile-responsive UI |
| Backend | Next.js API Routes + Express (WebSocket server) | Unified stack, real-time capability |
| Database | MongoDB + Mongoose | Flexible schema, geospatial indexes for route matching |
| Real-Time | Socket.IO | Live location sharing, ride status updates |
| Maps | Leaflet + OpenStreetMap + Nominatim | Free, no API costs, geocoding |
| Auth | NextAuth.js + custom email verification | University email gating, JWT sessions |
| Hosting | Vercel (frontend) + Railway/Render (WebSocket) | Free tiers available |

## Success Criteria
- [ ] Students can sign up with university email and verify
- [ ] Drivers can post rides with route, time, seats, and see cost calculation
- [ ] Passengers can search rides by route and see matching drivers within ±10% distance
- [ ] Cost is transparently calculated and displayed before ride acceptance
- [ ] Real-time location is shared between matched participants during ride
- [ ] Location data streams to company dashboard for anti-fraud
- [ ] SOS button shares immediate location of all ride participants to admin
- [ ] App is fully functional on mobile browsers (responsive, touch-friendly)
- [ ] Admin can configure fuel price and maintenance rate

If you need any app to be installed use winget in terminal.