---
phase: 2
plan: 2
wave: 2
depends_on: [1]
files_modified: ["package.json", "src/components/maps/LocationPicker.tsx"]
autonomous: true

must_haves:
  truths:
    - "Leaflet and free Nominatim search are integrated natively into Next.js"
  artifacts:
    - "src/components/maps/LocationPicker.tsx"
---

# Plan 2.2: Free Map Engine & Nominatim Setup

<objective>
To implement map infrastructure using completely free OpenStreetMap boundaries and an integrated zero-cost geocoding search Engine (Nominatim) without Google APIs.
</objective>

<context>
Load for context:
- .gsd/ROADMAP.md
</context>

<tasks>

<task type="auto">
  <name>Install Map Stack</name>
  <files>package.json</files>
  <action>
    Add `leaflet`, `react-leaflet`, and `leaflet-defaulticon-compatibility`. 
    These generate HTML5 maps natively using OpenStreetMap tiles.
  </action>
  <verify>cat package.json | grep leaflet</verify>
  <done>Package dependencies injected</done>
</task>

<task type="auto">
  <name>Build Location Picker Map Widget</name>
  <files>src/components/maps/LocationPicker.tsx</files>
  <action>
    Create a `use client` component wrapper for `<MapContainer>`.
    Add a text `input` UI on top of the map.
    When a user types a landmark (e.g. "Library"), fetch `https://nominatim.openstreetmap.org/search?q=Library&format=json` (100% free external REST API) and move the map marker to the returned coordinates dynamically.
    Allow the pin to be manually dragged for precision.
  </action>
  <verify>grep "nominatim" src/components/maps/LocationPicker.tsx</verify>
  <done>Search bar automatically centers map drop-pins using free REST data.</done>
</task>

</tasks>

<verification>
After all tasks, verify:
- [ ] Next.js SSR Webpack errors are bypassed for leaflet components.
</verification>

<success_criteria>
- [ ] Users can type locations instead of just blindly dragging map coordinates.
</success_criteria>
