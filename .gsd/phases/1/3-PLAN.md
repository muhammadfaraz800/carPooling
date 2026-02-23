---
phase: 1
plan: 3
wave: 2
---

# Plan 1.3: Authentication System

## Objective
Implement university email authentication with NextAuth.js — registration, email verification, login, and session management. Only `@isbstudent.comsats.edu.pk` emails allowed (extensible whitelist).

## Context
- .gsd/SPEC.md (Auth, Users sections)
- src/models/User.ts (from Plan 1.2)
- src/lib/db.ts (from Plan 1.2)

## Tasks

<task type="auto" effort="high">
  <name>Configure NextAuth.js with Credentials Provider</name>
  <files>src/lib/auth.ts, src/app/api/auth/[...nextauth]/route.ts</files>
  <action>
    **src/lib/auth.ts — NextAuth Configuration:**
    - Credentials provider (email + password)
    - On signIn: validate email domain against whitelist, check isVerified
    - JWT strategy with user ID, role, name in token
    - Session callback: expose user ID, role, name to client
    - Domain whitelist: `['isbstudent.comsats.edu.pk']` — easily extensible array
    
    **src/app/api/auth/[...nextauth]/route.ts:**
    - Export GET, POST handlers from NextAuth
    
    AVOID: Using database adapter for sessions (use JWT for stateless auth)
    USE: bcryptjs for password comparison
    USE: Email domain whitelist array (not hardcoded regex)
  </action>
  <verify>curl -s http://localhost:3000/api/auth/providers | node -e "process.stdin.on('data',d=>console.log(JSON.parse(d).credentials?'OK':'FAIL'))"</verify>
  <done>NextAuth credentials provider responds at /api/auth/providers</done>
</task>

<task type="auto" effort="high">
  <name>Create Registration API with Email Verification</name>
  <files>src/app/api/auth/register/route.ts, src/app/api/auth/verify/route.ts, src/lib/email.ts</files>
  <action>
    **POST /api/auth/register (src/app/api/auth/register/route.ts):**
    1. Accept: { email, password, name, phone }
    2. Validate email against domain whitelist
    3. Check if email already registered
    4. Hash password with bcryptjs (12 rounds)
    5. Generate 6-digit OTP verification token
    6. Set token expiry (15 minutes)
    7. Save user with isVerified: false
    8. Send verification email with OTP
    9. Return 201 with { message: "Verification email sent" }
    
    **POST /api/auth/verify (src/app/api/auth/verify/route.ts):**
    1. Accept: { email, token }
    2. Find user by email, check token matches and not expired
    3. Set isVerified: true, clear token
    4. Return 200 with { message: "Email verified" }
    
    **src/lib/email.ts — Email Utility:**
    - Send verification email using Nodemailer
    - HTML template with OTP code
    - For development: log OTP to console if EMAIL_SERVER not configured
    
    AVOID: Sending password in response
    AVOID: Revealing whether email exists on registration (generic error)
    Actually — DO reveal if email is taken (it's a university app, not secret)
    USE: 6-digit OTP (simpler for mobile than magic links)
  </action>
  <verify>
    # Test registration
    curl -X POST http://localhost:3000/api/auth/register \
      -H "Content-Type: application/json" \
      -d '{"email":"test@isbstudent.comsats.edu.pk","password":"Test1234!","name":"Test User","phone":"03001234567"}'
    
    # Test invalid domain
    curl -X POST http://localhost:3000/api/auth/register \
      -H "Content-Type: application/json" \
      -d '{"email":"test@gmail.com","password":"Test1234!","name":"Test","phone":"03001234567"}'
  </verify>
  <done>Registration creates user, rejects non-university emails, sends OTP (logged in dev)</done>
</task>

## Success Criteria
- [ ] Registration rejects non-`@isbstudent.comsats.edu.pk` emails with clear error
- [ ] Registration creates user with hashed password and verification token
- [ ] Verification OTP flow works (verify sets isVerified: true)
- [ ] Login works only for verified users
- [ ] JWT session contains user ID, role, name
- [ ] Domain whitelist is an array — adding a university is one line
