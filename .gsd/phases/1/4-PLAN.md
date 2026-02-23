---
phase: 1
plan: 4
wave: 2
---

# Plan 1.4: Auth UI Pages (Mobile-First)

## Objective
Build the Login, Register, Email Verification, and Profile pages with mobile-first responsive design using shadcn/ui components. Design must be premium and visually stunning.

## Context
- .gsd/SPEC.md (Mobile-first, Users sections)
- src/app/api/auth/* (from Plan 1.3)
- src/components/ui/* (shadcn components from Plan 1.1)

## Tasks

<task type="auto" effort="medium">
  <name>Create Auth Pages (Login, Register, Verify OTP)</name>
  <files>
    src/app/(auth)/login/page.tsx
    src/app/(auth)/register/page.tsx
    src/app/(auth)/verify/page.tsx
    src/app/(auth)/layout.tsx
    src/components/auth/LoginForm.tsx
    src/components/auth/RegisterForm.tsx
    src/components/auth/VerifyOTPForm.tsx
  </files>
  <action>
    **Auth Layout (src/app/(auth)/layout.tsx):**
    - Full-screen centered layout
    - UniRide branding/logo at top
    - Gradient background (dark theme with accent colors)
    - Mobile-optimized padding and sizing
    
    **Login Page:**
    - Email + password fields (shadcn Input)
    - "Login" button (shadcn Button)
    - Link to Register page
    - Form validation (client-side + server errors)
    - Call NextAuth signIn() on submit
    - Redirect to /rides on success
    
    **Register Page:**
    - Name, email, phone, password, confirm password fields
    - Email hint: "Use your @isbstudent.comsats.edu.pk email"
    - Password strength indicator
    - Role selection: "I'm a Driver" / "I'm a Passenger" toggle
    - Call /api/auth/register on submit
    - Redirect to /verify on success
    
    **Verify OTP Page:**
    - 6-digit OTP input (individual digit boxes, auto-focus next)
    - "Resend OTP" button with 60s cooldown timer
    - Call /api/auth/verify on submit
    - Redirect to login on success
    
    USE: shadcn/ui form components with react-hook-form
    USE: Framer Motion or CSS animations for page transitions
    USE: Dark theme with vibrant accent colors (green/teal for UniRide brand)
    AVOID: Plain white backgrounds on auth pages
    AVOID: Generic unstyled forms
  </action>
  <verify>Navigate to http://localhost:3000/login and http://localhost:3000/register in browser, verify responsive layout</verify>
  <done>Auth pages render correctly on mobile viewport (375px) and desktop, forms submit correctly</done>
</task>

<task type="auto" effort="medium">
  <name>Create User Profile Page and Navbar</name>
  <files>
    src/app/(dashboard)/profile/page.tsx
    src/app/(dashboard)/layout.tsx
    src/components/layout/Navbar.tsx
    src/components/layout/MobileNav.tsx
  </files>
  <action>
    **Dashboard Layout (src/app/(dashboard)/layout.tsx):**
    - Protected route — redirect to /login if not authenticated
    - Navbar at top (desktop) / bottom nav (mobile)
    - Main content area with padding
    
    **Navbar (src/components/layout/Navbar.tsx):**
    - UniRide logo/name on left
    - Nav links: Rides, Profile
    - User avatar + name on right
    - Logout button
    - Responsive: hidden on mobile (use MobileNav)
    
    **Mobile Bottom Nav (src/components/layout/MobileNav.tsx):**
    - Fixed bottom bar with icons: Home, Rides, Profile
    - Active state indicator
    - Only visible on mobile (< 768px)
    
    **Profile Page:**
    - Display user info (name, email, phone, role, rating)
    - Edit profile form (name, phone)
    - If driver: show vehicle details section
    - Vehicle form: make, model, year, color, license plate, fuel type, avg km/L, seats
    - Save vehicle to /api/users/vehicle endpoint
    
    USE: Bottom navigation pattern (mobile-native feel)
    USE: shadcn Sheet for mobile menu if needed
    AVOID: Hamburger menu (use bottom nav instead for key actions)
  </action>
  <verify>Navigate to http://localhost:3000/profile in browser while logged in</verify>
  <done>Profile page shows user info, vehicle form for drivers, bottom nav works on mobile</done>
</task>

<task type="auto" effort="low">
  <name>Create User Profile API</name>
  <files>src/app/api/users/route.ts, src/app/api/users/vehicle/route.ts</files>
  <action>
    **GET /api/users (profile):**
    - Return current authenticated user's profile
    - Include vehicle details if driver
    
    **PUT /api/users (update profile):**
    - Update name, phone
    - Validate inputs
    
    **POST /api/users/vehicle:**
    - Create/update vehicle for current user
    - Set user role to 'driver' if not already
    - Validate all vehicle fields
    
    **GET /api/users/vehicle:**
    - Return current user's vehicle details
    
    All endpoints require authentication (check session).
    
    AVOID: Allowing email changes (university identity)
    AVOID: Allowing role downgrade from driver to passenger if active rides exist
  </action>
  <verify>curl -s http://localhost:3000/api/users -H "Cookie: next-auth.session-token=..." | node -e "process.stdin.on('data',d=>console.log(JSON.parse(d)))"</verify>
  <done>Profile CRUD works, vehicle creation sets role to driver</done>
</task>

## Success Criteria
- [ ] Login page: email/password form, calls NextAuth, redirects on success
- [ ] Register page: validates university email, shows role toggle, submits to API
- [ ] Verify page: 6-digit OTP boxes with resend timer
- [ ] Profile page: shows user info, edit form, vehicle section for drivers
- [ ] Mobile bottom nav with Home/Rides/Profile icons
- [ ] All pages responsive (tested at 375px, 768px, 1024px+)
- [ ] Dark theme with premium design aesthetics
