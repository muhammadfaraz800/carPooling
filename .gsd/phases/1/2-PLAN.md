---
phase: 1
plan: 2
wave: 1
---

# Plan 1.2: MongoDB Schemas & Database Connection

## Objective
Create Mongoose models for User, Ride, and Vehicle with proper schemas, indexes (including geospatial for location queries), and a reusable MongoDB connection utility.

## Context
- .gsd/SPEC.md (Users, Cost Formula, Anti-Fraud sections)
- .gsd/ROADMAP.md (Phase 1)
- src/lib/db.ts
- src/models/

## Tasks

<task type="auto" effort="medium">
  <name>Create MongoDB Connection Utility</name>
  <files>src/lib/db.ts, .env.example</files>
  <action>
    Create `src/lib/db.ts`:
    - Singleton connection pattern (avoid multiple connections in dev with HMR)
    - Cache connection on global object in development
    - Read MONGODB_URI from env
    - Export `connectDB()` async function
    
    Create `.env.example` (template, NOT .env):
    ```
    MONGODB_URI=mongodb://localhost:27017/uniride
    NEXTAUTH_SECRET=your-secret-here
    NEXTAUTH_URL=http://localhost:3000
    EMAIL_SERVER_HOST=smtp.example.com
    EMAIL_SERVER_PORT=587
    EMAIL_SERVER_USER=
    EMAIL_SERVER_PASSWORD=
    EMAIL_FROM=noreply@uniride.com
    ```
    
    AVOID: Creating .env file (user will create from .env.example)
    USE: Global caching pattern for Next.js HMR compatibility
  </action>
  <verify>npx ts-node --skip-project -e "import('./src/lib/db').then(m => console.log(typeof m.connectDB))"</verify>
  <done>connectDB() function exports correctly, .env.example has all required vars</done>
</task>

<task type="auto" effort="high">
  <name>Create Mongoose Models</name>
  <files>src/models/User.ts, src/models/Ride.ts, src/models/Vehicle.ts, src/types/index.ts</files>
  <action>
    **User Model (src/models/User.ts):**
    ```typescript
    {
      email: String (unique, required, match: /@isbstudent\.comsats\.edu\.pk$/)
      password: String (hashed with bcrypt)
      name: String (required)
      phone: String (required)
      role: enum ['passenger', 'driver', 'admin'] (default: 'passenger')
      isVerified: Boolean (default: false)
      verificationToken: String
      verificationExpiry: Date
      profileImage: String (optional)
      rating: { average: Number, count: Number }
      universityDomain: String (for future multi-uni support)
      createdAt, updatedAt: timestamps
    }
    ```
    
    **Vehicle Model (src/models/Vehicle.ts):**
    ```typescript
    {
      owner: ObjectId (ref: User, required)
      make: String (e.g., "Toyota")
      model: String (e.g., "Corolla")
      year: Number
      color: String
      licensePlate: String (unique)
      fuelType: enum ['petrol', 'diesel', 'cng', 'electric']
      avgKmPerLiter: Number (required, for cost calculation)
      seats: Number (total available seats, required)
      createdAt, updatedAt: timestamps
    }
    ```
    
    **Ride Model (src/models/Ride.ts):**
    ```typescript
    {
      driver: ObjectId (ref: User, required)
      vehicle: ObjectId (ref: Vehicle, required)
      source: {
        address: String
        coordinates: { type: 'Point', coordinates: [lng, lat] }
      }
      destination: {
        address: String
        coordinates: { type: 'Point', coordinates: [lng, lat] }
      }
      route: {  // for matching
        distanceKm: Number
        estimatedDuration: Number (minutes)
      }
      departureTime: Date (required)
      availableSeats: Number
      passengers: [{
        user: ObjectId (ref: User)
        pickupLocation: { address: String, coordinates: {...} }
        dropoffLocation: { address: String, coordinates: {...} }
        distanceKm: Number
        cost: Number (calculated)
        status: enum ['requested', 'accepted', 'rejected', 'completed', 'cancelled']
        requestedAt: Date
        respondedAt: Date
      }]
      status: enum ['scheduled', 'active', 'completed', 'cancelled']
      costPerKm: Number (snapshot at creation time)
      fuelPricePerLiter: Number (snapshot from admin config)
      maintenanceCostPerKm: Number (snapshot from admin config)
      sosTriggered: Boolean (default: false)
      locationHistory: [{ userId: ObjectId, coordinates: [lng, lat], timestamp: Date }]
      createdAt, updatedAt: timestamps
    }
    ```
    
    Add 2dsphere index on source.coordinates, destination.coordinates.
    Add index on status + departureTime for active ride queries.
    
    **Types (src/types/index.ts):**
    Export TypeScript interfaces for all models.
    
    USE: Mongoose discriminators or virtuals where sensible
    AVOID: Storing cost formula in the model — calculate dynamically
    USE: Snapshot fuel/maintenance prices at ride creation (so historical rides show correct cost)
  </action>
  <verify>npx tsc --noEmit src/models/*.ts</verify>
  <done>All 3 models compile, have proper indexes, types exported</done>
</task>

## Success Criteria
- [ ] MongoDB connection works with singleton pattern
- [ ] User model validates `@isbstudent.comsats.edu.pk` email
- [ ] Ride model has geospatial indexes for location queries
- [ ] Vehicle model stores fuel efficiency for cost calculation
- [ ] All TypeScript types exported from src/types/index.ts
