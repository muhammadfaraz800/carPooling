# ROADMAP.md

> **Current Phase**: Not started
> **Milestone**: v1.0 — MVP

## Must-Haves (from SPEC)
- [ ] University email authentication (COMSATS ISB)
- [ ] Driver ride posting with route, time, seats
- [ ] Passenger ride search with smart route matching (+10% if driver's destnation is 5KM then he can accept rides upto 5KM+10%)
- [ ] Transparent cost calculation with admin-configurable fuel price. Ask review/rating after ride.
- [ ] Real-time location sharing (matched participants)
- [ ] Anti-fraud location tracking to company
- [ ] SOS emergency button
- [ ] Mobile-first responsive web UI

## Phases

### Phase 1: Foundation & Auth
**Status**: ⬜ Not Started
**Objective**: Project scaffolding, database schema, university email authentication system
**Requirements**: REQ-01, REQ-02, REQ-19
**Deliverables**:
- Next.js 14+ project with TypeScript, Tailwind CSS, shadcn/ui
- MongoDB connection with Mongoose schemas (User, Ride, Vehicle)
- Email registration restricted to `@isbstudent.comsats.edu.pk`
- Email verification flow (OTP or magic link)
- JWT session management via NextAuth.js
- User profile (name, phone, role: driver/passenger)
- Driver vehicle details form
- Login/Register/Profile pages (mobile-first)

### Phase 2: Ride Posting & Search
**Status**: ⬜ Not Started
**Objective**: Drivers post rides, passengers search and find matching rides
**Requirements**: REQ-03, REQ-04, REQ-05, REQ-18, REQ-20
**Deliverables**:
- Map-based ride creation (pick source/destination on Leaflet map)
- Departure time, available seats, route preview
- Passenger search: enter source/destination, see matching drivers
- Route matching algorithm (±10% of driver's total distance)
- Ride listing with distance, time, cost preview
- Ride status lifecycle (Scheduled → Active → Completed/Cancelled)

### Phase 3: Cost Engine & Ride Flow
**Status**: ⬜ Not Started
**Objective**: Fair cost calculation, ride request/accept workflow, cash payment tracking
**Requirements**: REQ-06, REQ-07, REQ-08
**Deliverables**:
- Cost calculation engine with transparent formula
- Admin panel: fuel price & maintenance rate configuration
- Ride request flow: passenger requests → driver accepts/rejects
- Ride confirmation with cost breakdown display
- Payment status tracking (Cash on Delivery)
- Ride summary after completion

### Phase 4: Real-Time Location & Safety
**Status**: ⬜ Not Started
**Objective**: Live location sharing, anti-fraud tracking, SOS emergency system
**Requirements**: REQ-09, REQ-10, REQ-11, REQ-12
**Deliverables**:
- Socket.IO server for real-time communication
- Live location sharing between matched driver/passengers
- Continuous location streaming to company server
- Anti-fraud: detect location/internet disconnect during active ride
- SOS button: immediate location broadcast to admin
- Active ride map view with all participant positions

### Phase 5: Admin Dashboard & Polish
**Status**: ⬜ Not Started
**Objective**: Admin monitoring, ratings, ride history, final polish
**Requirements**: REQ-14, REQ-15, REQ-16, REQ-13, REQ-17
**Deliverables**:
- Admin dashboard: active rides map, SOS alerts, analytics
- Driver/passenger rating system (post-ride stars + comment)
- Ride history page for all users
- UI/UX polish: animations, transitions, loading states
- PWA manifest for installability
- Performance optimization
- Stitch MCP design system integration
