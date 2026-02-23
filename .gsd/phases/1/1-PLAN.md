---
phase: 1
plan: 1
wave: 1
---

# Plan 1.1: Project Scaffolding

## Objective
Scaffold the Next.js 14+ project with TypeScript, Tailwind CSS, and shadcn/ui. Establish the project foundation that all subsequent plans build on.

## Context
- .gsd/SPEC.md
- .gsd/ROADMAP.md (Phase 1)

## Tasks

<task type="auto" effort="medium">
  <name>Scaffold Next.js Project</name>
  <files>d:\CarPooling\</files>
  <action>
    Run: `npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm` (non-interactive)
    
    AVOID: Using `--no-tailwind` (we need Tailwind for mobile-first responsive UI)
    AVOID: Pages router (use App Router for modern patterns)
    USE: `--src-dir` to keep project organized
    USE: `--app` for App Router
  </action>
  <verify>npm run build && echo "Build successful"</verify>
  <done>Next.js app builds without errors with TypeScript + Tailwind + App Router</done>
</task>

<task type="auto" effort="low">
  <name>Install Core Dependencies and Configure shadcn/ui</name>
  <files>package.json, components.json, src/lib/utils.ts</files>
  <action>
    1. Initialize shadcn/ui: `npx -y shadcn@latest init --defaults`
    2. Install database deps: `npm install mongoose mongodb`
    3. Install auth deps: `npm install next-auth@beta @auth/mongodb-adapter`
    4. Install real-time deps: `npm install socket.io socket.io-client`
    5. Install map deps: `npm install leaflet react-leaflet @types/leaflet`
    6. Install utility deps: `npm install bcryptjs jsonwebtoken nodemailer`
    7. Install type deps: `npm install -D @types/bcryptjs @types/jsonwebtoken @types/nodemailer`
    8. Add commonly used shadcn components: `npx shadcn@latest add button card input label form toast dialog sheet avatar badge separator`
    
    AVOID: Installing payment SDKs (v1 is Cash on Delivery)
    AVOID: Google Maps SDK (using free Leaflet + OpenStreetMap)
  </action>
  <verify>npm ls mongoose next-auth socket.io leaflet && echo "All deps installed"</verify>
  <done>All core dependencies installed and listed in package.json</done>
</task>

<task type="auto" effort="low">
  <name>Create Project Directory Structure</name>
  <files>src/</files>
  <action>
    Create the following directory structure inside src/:
    ```
    src/
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── (dashboard)/
    │   │   ├── rides/page.tsx
    │   │   ├── profile/page.tsx
    │   │   └── layout.tsx
    │   ├── admin/
    │   │   └── page.tsx
    │   ├── api/
    │   │   ├── auth/[...nextauth]/route.ts
    │   │   ├── rides/route.ts
    │   │   └── users/route.ts
    │   ├── layout.tsx
    │   ├── page.tsx
    │   └── globals.css
    ├── components/
    │   ├── ui/ (shadcn components auto-generated)
    │   ├── layout/
    │   │   ├── Navbar.tsx
    │   │   ├── MobileNav.tsx
    │   │   └── Footer.tsx
    │   ├── auth/
    │   │   ├── LoginForm.tsx
    │   │   └── RegisterForm.tsx
    │   └── map/
    │       └── MapView.tsx
    ├── lib/
    │   ├── db.ts (MongoDB connection)
    │   ├── auth.ts (NextAuth config)
    │   └── utils.ts (shadcn utils)
    ├── models/
    │   ├── User.ts
    │   ├── Ride.ts
    │   └── Vehicle.ts
    ├── types/
    │   └── index.ts
    └── hooks/
        └── useLocation.ts
    ```
    
    Create placeholder files with minimal exports in each.
    USE: Route groups `(auth)` and `(dashboard)` for layout separation.
  </action>
  <verify>Get-ChildItem -Recurse src/ -Include "*.ts","*.tsx" | Measure-Object | Select-Object -ExpandProperty Count</verify>
  <done>All directories and placeholder files exist with valid TypeScript exports</done>
</task>

## Success Criteria
- [ ] `npm run dev` starts without errors
- [ ] Project has TypeScript, Tailwind CSS, App Router
- [ ] All core dependencies installed
- [ ] Directory structure matches architecture plan
