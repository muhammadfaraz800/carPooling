---
phase: 2
plan: 1
wave: 1
depends_on: []
files_modified: ["src/models/Ride.ts"]
autonomous: true

must_haves:
  truths:
    - "Ride schema supports GeoJSON points for proximity searching"
  artifacts:
    - "src/models/Ride.ts"
---

# Plan 2.1: Geospatial Ride Schema

<objective>
To establish the core MongoDB foundation for geospatial ride matching.
</objective>

<context>
Load for context:
- .gsd/ROADMAP.md
- src/models/User.ts
</context>

<tasks>

<task type="auto">
  <name>Create Ride Schema</name>
  <files>src/models/Ride.ts</files>
  <action>
    Export Mongoose Ride schema connecting a Driver to their Vehicle route.
    Crucially, add `origin` and `destination` fields using GeoJSON format: `{ type: "Point", coordinates: [lng, lat], address: String }`.
    Add a `2dsphere` index to `origin` for native `$near` MongoDB geographic search capabilities.
    Track `price`, `availableSeats`, `departureTime`, and `status`.
  </action>
  <verify>grep "2dsphere" src/models/Ride.ts</verify>
  <done>Ride schema exists with 2dsphere indexing and GeoJSON points</done>
</task>

</tasks>

<verification>
After all tasks, verify:
- [ ] Schema is exported properly for Next.js caching constraints.
</verification>

<success_criteria>
- [ ] Ride model created with pure GeoJSON Point support to handle geographic mapping calculation.
</success_criteria>
