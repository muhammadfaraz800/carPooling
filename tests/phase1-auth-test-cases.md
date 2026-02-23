# Test Cases: Phase 1 — Foundation & Authentication

## Overview
- **Feature**: User registration, OTP verification, login, profile management, vehicle CRUD
- **Requirements Source**: Codebase analysis of Phase 1 source files
- **Test Coverage**: 6 API endpoints, 3 auth pages, 1 profile page, email domain gating, session management
- **Last Updated**: 2026-03-25

---

## Test Case Categories

### 1. Functional Tests

#### TC-F-001: Successful Registration (Passenger)
- **Requirement**: Users can register with university email as passenger
- **Priority**: High
- **Preconditions**:
  - No existing account with the email
  - App is running with MongoDB connected
- **Test Steps**:
  1. Navigate to `/register`
  2. Enter name: `Test User`
  3. Enter email: `testuser@isbstudent.comsats.edu.pk`
  4. Enter phone: `03001234567`
  5. Enter password: `Test@1234`
  6. Confirm password: `Test@1234`
  7. Select role: `Find Rides` (passenger)
  8. Click `Create Account`
- **Expected Results**:
  - API returns `201` with `success: true`
  - User created in DB with `isVerified: false`, `role: passenger`
  - Password stored as bcrypt hash (not plaintext)
  - OTP generated (6 digits) and stored in `verificationToken`
  - `verificationExpiry` set to 15 minutes from now
  - OTP logged to console (dev mode) or sent via Apps Script
  - User redirected to `/verify?email=testuser@isbstudent.comsats.edu.pk`
- **Postconditions**: User exists in DB, unverified

#### TC-F-002: Successful Registration (Driver)
- **Requirement**: Users can register as driver
- **Priority**: High
- **Preconditions**: Same as TC-F-001
- **Test Steps**:
  1. Same as TC-F-001 but select role: `Offer Rides` (driver)
- **Expected Results**:
  - User created with `role: driver`
  - All other results same as TC-F-001
- **Postconditions**: User exists in DB as driver, unverified

#### TC-F-003: Successful OTP Verification
- **Requirement**: Users verify email using 6-digit OTP
- **Priority**: High
- **Preconditions**:
  - User registered but not verified
  - Valid OTP exists, not expired
- **Test Steps**:
  1. Navigate to `/verify?email=testuser@isbstudent.comsats.edu.pk`
  2. Enter the 6-digit OTP from console/email
  3. Click `Verify Email`
- **Expected Results**:
  - API `POST /api/auth/verify` returns `200` with `success: true`
  - User's `isVerified` set to `true`
  - `verificationToken` and `verificationExpiry` cleared (undefined)
  - Success message: "Email verified successfully!"
  - Auto-redirect to `/login` after 2 seconds
- **Postconditions**: User is verified and can log in

#### TC-F-004: Successful Login
- **Requirement**: Verified users can log in with credentials
- **Priority**: High
- **Preconditions**:
  - User registered and verified (`isVerified: true`)
- **Test Steps**:
  1. Navigate to `/login`
  2. Enter email: `testuser@isbstudent.comsats.edu.pk`
  3. Enter password: `Test@1234`
  4. Click `Log In`
- **Expected Results**:
  - NextAuth `signIn` returns success
  - JWT session created (7-day expiry)
  - Session contains `id`, `email`, `name`, `role`
  - User redirected to `/rides`
- **Postconditions**: User is authenticated with active session

#### TC-F-005: Get User Profile
- **Requirement**: Authenticated users can view their profile
- **Priority**: High
- **Preconditions**: User logged in
- **Test Steps**:
  1. Navigate to `/profile`
  2. Observe profile data displayed
- **Expected Results**:
  - `GET /api/users` returns `200` with user data
  - Response excludes `password`, `verificationToken`, `verificationExpiry`
  - Name, email, phone, role badge displayed correctly
  - Vehicle data included if user is driver, `null` otherwise
- **Postconditions**: None

#### TC-F-006: Update User Profile
- **Requirement**: Authenticated users can edit name and phone
- **Priority**: Medium
- **Preconditions**: User logged in
- **Test Steps**:
  1. Navigate to `/profile`
  2. Click `Edit Profile`
  3. Change name to `Updated Name`
  4. Change phone to `03009876543`
  5. Click `Save`
- **Expected Results**:
  - `PUT /api/users` returns `200` with `success: true`
  - User's name and phone updated in DB
  - Success message displayed
  - Edit form closes, updated values shown
- **Postconditions**: User profile updated

#### TC-F-007: Register Vehicle (Become Driver)
- **Requirement**: Users can register a vehicle and become a driver
- **Priority**: High
- **Preconditions**: User logged in (any role)
- **Test Steps**:
  1. Navigate to `/profile`
  2. Click `Add Vehicle`
  3. Fill fields: Make=Toyota, Model=Corolla, Year=2020, Color=White, Plate=ISB-1234, Fuel=Petrol, km/L=12, Seats=3
  4. Click `Save Vehicle`
- **Expected Results**:
  - `POST /api/users/vehicle` returns `200` with `success: true`
  - Vehicle created in DB with `licensePlate` uppercased
  - User's `role` updated to `driver`
  - Success message: "Vehicle registered successfully"
  - Vehicle details shown on profile
- **Postconditions**: User is now a driver with vehicle

#### TC-F-008: Update Existing Vehicle
- **Requirement**: Drivers can update their vehicle
- **Priority**: Medium
- **Preconditions**: User logged in, vehicle already registered
- **Test Steps**:
  1. Navigate to `/profile`
  2. Click `Edit Vehicle`
  3. Change color from White to Black
  4. Click `Save Vehicle`
- **Expected Results**:
  - Existing vehicle updated (not duplicated)
  - Response message: "Vehicle updated successfully"
- **Postconditions**: Vehicle updated in DB

#### TC-F-009: Resend OTP
- **Requirement**: Unverified users can request new OTP
- **Priority**: Medium
- **Preconditions**: User registered, not verified
- **Test Steps**:
  1. Navigate to `/verify?email=testuser@isbstudent.comsats.edu.pk`
  2. Click `Resend code`
- **Expected Results**:
  - `PUT /api/auth/verify` returns `200`
  - New OTP generated and stored
  - New OTP expiry set (15 minutes)
  - Old OTP invalidated (replaced)
  - 60-second cooldown timer starts on UI
  - Success message: "New code sent!"
- **Postconditions**: New OTP active, old one replaced

#### TC-F-010: OTP Paste Support
- **Requirement**: Users can paste a 6-digit OTP
- **Priority**: Low
- **Preconditions**: On `/verify` page
- **Test Steps**:
  1. Copy string `297299` to clipboard
  2. Click on the first OTP input
  3. Paste (Ctrl+V)
- **Expected Results**:
  - All 6 digits distributed across the 6 input boxes
  - Focus moves to the last filled input
- **Postconditions**: None

#### TC-F-011: Dashboard Auth Guard
- **Requirement**: Dashboard routes require authentication
- **Priority**: High
- **Preconditions**: User NOT logged in
- **Test Steps**:
  1. Navigate directly to `/profile`
  2. Navigate directly to `/rides`
- **Expected Results**:
  - Both routes redirect to `/login`
- **Postconditions**: None

#### TC-F-012: Logout
- **Requirement**: Users can log out
- **Priority**: Medium
- **Preconditions**: User logged in, on desktop view (≥768px)
- **Test Steps**:
  1. Click `Log Out` in navbar
- **Expected Results**:
  - Session destroyed
  - Redirected to `/` (landing page)
- **Postconditions**: User is unauthenticated

---

### 2. Edge Case Tests

#### TC-E-001: Register with Email Case Sensitivity
- **Requirement**: Email normalization
- **Priority**: Medium
- **Preconditions**: None
- **Test Steps**:
  1. Register with email `TestUser@ISBstudent.COMSATS.edu.pk`
- **Expected Results**:
  - Email stored as `testuser@isbstudent.comsats.edu.pk` (lowercase)
  - Domain validation passes
- **Postconditions**: User created with normalized email

#### TC-E-002: Register with Email Leading/Trailing Spaces
- **Requirement**: Email trimming
- **Priority**: Low
- **Test Steps**:
  1. Register with email `  testuser@isbstudent.comsats.edu.pk  `
- **Expected Results**:
  - Spaces trimmed, email stored correctly
- **Postconditions**: User created

#### TC-E-003: Password Exactly 8 Characters
- **Requirement**: Minimum password length boundary
- **Priority**: Medium
- **Test Steps**:
  1. Register with password `Abcd@123` (exactly 8 chars)
- **Expected Results**:
  - Registration succeeds (password accepted)
- **Postconditions**: User created

#### TC-E-004: Password Strength Indicator Levels
- **Requirement**: UI shows password strength
- **Priority**: Low
- **Test Steps**:
  1. On `/register`, type password `abc` → Weak (red)
  2. Type `abcd1234` → Fair (amber)
  3. Type `Abcd1234` → Good (green)
  4. Type `Abcd@1234` → Strong (green)
- **Expected Results**:
  - Progress bar changes width (25%, 50%, 75%, 100%)
  - Color changes: red → amber → green → green
  - Label changes: Weak → Fair → Good → Strong
- **Postconditions**: None

#### TC-E-005: OTP Input Only Accepts Digits
- **Requirement**: OTP input validation
- **Priority**: Medium
- **Test Steps**:
  1. On `/verify`, type letter `a` in OTP input
  2. Type special char `@`
- **Expected Results**:
  - Input rejects non-digit characters
  - Only numbers 0-9 accepted
- **Postconditions**: None

#### TC-E-006: OTP Auto-Focus Next Input
- **Requirement**: UX convenience
- **Priority**: Low
- **Test Steps**:
  1. On `/verify`, type `2` in first OTP box
- **Expected Results**:
  - Focus automatically moves to second box
  - Continues for each subsequent digit
- **Postconditions**: None

#### TC-E-007: OTP Backspace Moves Focus Back
- **Requirement**: UX convenience
- **Priority**: Low
- **Test Steps**:
  1. On `/verify`, with cursor in second (empty) OTP box, press Backspace
- **Expected Results**:
  - Focus moves back to first OTP box
- **Postconditions**: None

#### TC-E-008: Vehicle License Plate Uppercased
- **Requirement**: License plate normalization
- **Priority**: Medium
- **Test Steps**:
  1. Register vehicle with plate `isb-1234`
- **Expected Results**:
  - Stored as `ISB-1234` in DB
- **Postconditions**: Vehicle created with uppercased plate

#### TC-E-009: Vehicle Year at Boundary Values
- **Requirement**: Year validation (min 1990, max current+1)
- **Priority**: Medium
- **Test Steps**:
  1. Try year `1990` → should pass
  2. Try year `2027` (current+1) → should pass
  3. Try year `1989` → should fail (Mongoose validation)
- **Expected Results**:
  - Years at boundaries accepted, below minimum rejected
- **Postconditions**: Varies

#### TC-E-010: Profile GET Returns Vehicle Only for Drivers
- **Requirement**: Vehicle included in profile only for driver role
- **Priority**: Medium
- **Preconditions**: Passenger user logged in
- **Test Steps**:
  1. `GET /api/users`
- **Expected Results**:
  - `data.vehicle` is `null`
  - No vehicle query executed for passengers
- **Postconditions**: None

---

### 3. Error Handling Tests

#### TC-ERR-001: Register with Non-University Email
- **Requirement**: University email domain restriction
- **Priority**: High
- **Test Steps**:
  1. Register with email `user@gmail.com`
- **Expected Results**:
  - `400` with error: "Only university emails are allowed: @isbstudent.comsats.edu.pk"
  - User NOT created
- **Postconditions**: No user in DB

#### TC-ERR-002: Register with Missing Required Fields
- **Requirement**: Input validation
- **Priority**: High
- **Test Steps**:
  1. `POST /api/auth/register` with `{ email: "test@isbstudent.comsats.edu.pk" }` (no name, phone, password)
- **Expected Results**:
  - `400` with error: "All fields are required (email, password, name, phone)"
- **Postconditions**: None

#### TC-ERR-003: Register with Short Password
- **Requirement**: Password minimum length
- **Priority**: High
- **Test Steps**:
  1. Register with password `Short1!` (7 characters)
- **Expected Results**:
  - `400` with error: "Password must be at least 8 characters"
- **Postconditions**: None

#### TC-ERR-004: Register with Duplicate Email
- **Requirement**: Email uniqueness
- **Priority**: High
- **Preconditions**: User with `test@isbstudent.comsats.edu.pk` already exists
- **Test Steps**:
  1. Register again with same email
- **Expected Results**:
  - `409` with error: "An account with this email already exists"
- **Postconditions**: No duplicate user

#### TC-ERR-005: Login with Unverified Email
- **Requirement**: Verification required before login
- **Priority**: High
- **Preconditions**: User registered but `isVerified: false`
- **Test Steps**:
  1. Login with valid credentials
- **Expected Results**:
  - Login fails with: "Please verify your email before logging in"
- **Postconditions**: No session created

#### TC-ERR-006: Login with Wrong Password
- **Requirement**: Credential validation
- **Priority**: High
- **Preconditions**: Verified user exists
- **Test Steps**:
  1. Login with correct email but wrong password
- **Expected Results**:
  - Error: "Invalid email or password"
  - Generic message (no email/password distinction for security)
- **Postconditions**: No session

#### TC-ERR-007: Login with Non-Existent Email
- **Requirement**: Credential validation
- **Priority**: High
- **Test Steps**:
  1. Login with email not in DB
- **Expected Results**:
  - Error: "Invalid email or password" (same generic error)
- **Postconditions**: None

#### TC-ERR-008: Login with Non-University Email
- **Requirement**: Domain check at login too
- **Priority**: High
- **Test Steps**:
  1. Login with `user@gmail.com`
- **Expected Results**:
  - Error: "Only university emails are allowed"
  - DB query NOT executed (early return)
- **Postconditions**: None

#### TC-ERR-009: Verify with Wrong OTP
- **Requirement**: OTP validation
- **Priority**: High
- **Preconditions**: User registered with OTP `297299`
- **Test Steps**:
  1. Submit OTP `000000`
- **Expected Results**:
  - `400` with error: "Invalid verification code"
  - User remains unverified
- **Postconditions**: User still `isVerified: false`

#### TC-ERR-010: Verify with Expired OTP
- **Requirement**: OTP expiry (15 minutes)
- **Priority**: High
- **Preconditions**: User registered, `verificationExpiry` is in the past
- **Test Steps**:
  1. Submit the correct OTP after 15+ minutes
- **Expected Results**:
  - `400` with error: "Verification code has expired. Please request a new one."
- **Postconditions**: User still unverified

#### TC-ERR-011: Verify with Missing Fields
- **Requirement**: Input validation
- **Priority**: Medium
- **Test Steps**:
  1. `POST /api/auth/verify` with `{}` (empty body)
- **Expected Results**:
  - `400` with error: "Email and verification code are required"
- **Postconditions**: None

#### TC-ERR-012: Resend OTP for Nonexistent Email
- **Requirement**: User existence check
- **Priority**: Medium
- **Test Steps**:
  1. `PUT /api/auth/verify` with `{ email: "ghost@isbstudent.comsats.edu.pk" }`
- **Expected Results**:
  - `404` with error: "No account found with this email"
- **Postconditions**: None

#### TC-ERR-013: Resend OTP for Already Verified User
- **Requirement**: Prevent unnecessary OTP sends
- **Priority**: Medium
- **Preconditions**: User is already verified
- **Test Steps**:
  1. `PUT /api/auth/verify` with verified user's email
- **Expected Results**:
  - `400` with error: "Email is already verified"
- **Postconditions**: None

#### TC-ERR-014: Access Profile Without Authentication
- **Requirement**: Auth guard on API routes
- **Priority**: High
- **Preconditions**: No active session
- **Test Steps**:
  1. `GET /api/users` (no session cookie)
- **Expected Results**:
  - `401` with error: "Not authenticated"
- **Postconditions**: None

#### TC-ERR-015: Access Vehicle API Without Authentication
- **Requirement**: Auth guard on vehicle routes
- **Priority**: High
- **Test Steps**:
  1. `POST /api/users/vehicle` without session
  2. `GET /api/users/vehicle` without session
- **Expected Results**:
  - Both return `401` with error: "Not authenticated"
- **Postconditions**: None

#### TC-ERR-016: Register Vehicle with Missing Fields
- **Requirement**: Vehicle field validation
- **Priority**: Medium
- **Preconditions**: Authenticated user
- **Test Steps**:
  1. `POST /api/users/vehicle` with `{ make: "Toyota" }` (missing other fields)
- **Expected Results**:
  - `400` with error: "All vehicle fields are required"
- **Postconditions**: No vehicle created

#### TC-ERR-017: Register Vehicle with Duplicate License Plate
- **Requirement**: License plate uniqueness
- **Priority**: High
- **Preconditions**: Vehicle with plate `ISB-1234` exists (owned by another user)
- **Test Steps**:
  1. Another user tries to register vehicle with plate `ISB-1234`
- **Expected Results**:
  - `409` with error: "A vehicle with this license plate already exists"
- **Postconditions**: No duplicate vehicle

#### TC-ERR-018: Resend OTP Cooldown (UI)
- **Requirement**: Prevent OTP spam from UI
- **Priority**: Medium
- **Preconditions**: On `/verify` page
- **Test Steps**:
  1. Click `Resend code`
  2. Immediately try to click again
- **Expected Results**:
  - Button shows countdown: "Resend code in 60s"
  - Button is disabled during cooldown
  - Second click has no effect
- **Postconditions**: None

---

### 4. State Transition Tests

#### TC-ST-001: User State — Unregistered → Registered (Unverified) → Verified
- **Requirement**: Complete registration flow
- **Priority**: High
- **Test Steps**:
  1. Register new user → State: `isVerified: false`, `verificationToken: exists`
  2. Submit correct OTP → State: `isVerified: true`, `verificationToken: undefined`
  3. Login → Session created
- **Expected Results**:
  - Each state transition happens atomically
  - User cannot login between steps 1 and 2
  - After step 2, OTP fields are cleared
- **Postconditions**: User fully authenticated

#### TC-ST-002: User Role — Passenger → Driver (via Vehicle Registration)
- **Requirement**: Vehicle registration upgrades role
- **Priority**: High
- **Preconditions**: Logged in as passenger
- **Test Steps**:
  1. Verify user role is `passenger`
  2. Register a vehicle via `/profile`
  3. Check user role in DB
- **Expected Results**:
  - Before: `role: passenger`
  - After: `role: driver`
  - Role badge on profile changes from "🧑‍🎓 Passenger" to "🚗 Driver"
- **Postconditions**: User is a driver

#### TC-ST-003: OTP State — Active → Replaced (via Resend)
- **Requirement**: Resend replaces old OTP
- **Priority**: Medium
- **Test Steps**:
  1. Register user, note OTP (e.g., `111111`)
  2. Resend OTP, note new OTP (e.g., `222222`)
  3. Try to verify with old OTP `111111`
  4. Verify with new OTP `222222`
- **Expected Results**:
  - Step 3: Fails — "Invalid verification code"
  - Step 4: Succeeds — user verified
- **Postconditions**: User verified with new OTP only

#### TC-ST-004: Session State — Active → Expired
- **Requirement**: JWT session expires after 7 days
- **Priority**: Low
- **Test Steps**:
  1. Login and note session creation
  2. After 7 days, attempt to access `/profile`
- **Expected Results**:
  - JWT token expired, session invalid
  - User redirected to `/login`
- **Postconditions**: User must re-login

---

## Test Coverage Matrix

| Requirement | Test Cases | Coverage |
|---|---|---|
| Registration (valid) | TC-F-001, TC-F-002 | ✓ Complete |
| Email domain gating | TC-F-001, TC-ERR-001, TC-ERR-008, TC-E-001 | ✓ Complete |
| Password validation | TC-F-001, TC-E-003, TC-ERR-003 | ✓ Complete |
| Duplicate email check | TC-ERR-004 | ✓ Complete |
| OTP generation + send | TC-F-001, TC-F-009, TC-ST-003 | ✓ Complete |
| OTP verification | TC-F-003, TC-ERR-009, TC-ERR-010, TC-ERR-011 | ✓ Complete |
| OTP resend | TC-F-009, TC-ERR-012, TC-ERR-013, TC-ERR-018 | ✓ Complete |
| Login (valid) | TC-F-004 | ✓ Complete |
| Login (invalid) | TC-ERR-005, TC-ERR-006, TC-ERR-007, TC-ERR-008 | ✓ Complete |
| Get profile | TC-F-005, TC-E-010 | ✓ Complete |
| Update profile | TC-F-006 | ✓ Complete |
| Vehicle CRUD | TC-F-007, TC-F-008, TC-ERR-016, TC-ERR-017 | ✓ Complete |
| Role upgrade | TC-ST-002 | ✓ Complete |
| Auth guards (API) | TC-ERR-014, TC-ERR-015 | ✓ Complete |
| Auth guards (pages) | TC-F-011 | ✓ Complete |
| Logout | TC-F-012 | ✓ Complete |
| Input normalization | TC-E-001, TC-E-002, TC-E-008 | ✓ Complete |
| OTP UI behavior | TC-F-010, TC-E-005, TC-E-006, TC-E-007 | ✓ Complete |
| Password strength UI | TC-E-004 | ✓ Complete |
| Session lifecycle | TC-F-004, TC-F-012, TC-ST-004 | ✓ Complete |
| State transitions | TC-ST-001, TC-ST-002, TC-ST-003, TC-ST-004 | ✓ Complete |

---

## Notes
- **DB dependency**: All API tests require MongoDB connection. Use the Atlas URI in `.env`.
- **OTP in dev**: Without `OTP_SCRIPT_URL`, OTP is logged to terminal console. Check server output.
- **No search page yet**: `/search` returns 404 — this is expected (Phase 2).
- **Mobile nav**: Bottom nav only visible at `<768px` viewport. Test on mobile or responsive mode.
- **Password not exposed**: `GET /api/users` uses `.select('-password')` — verify no password leak.
