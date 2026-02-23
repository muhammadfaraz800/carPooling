// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// UniRide OTP Email Sender — Google Apps Script
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
// SETUP INSTRUCTIONS:
// 1. Go to https://script.google.com/ and create a new project
// 2. Name it "UniRide OTP Sender"
// 3. Paste this ENTIRE script into Code.gs (replace all existing code)
// 4. Click ⚙️ Project Settings → Script Properties → Add:
//      Property: API_KEY
//      Value:    (generate a strong random key — use the one in your .env)
// 5. Click Deploy → New Deployment
//      Type: Web app
//      Execute as: Me
//      Who has access: Anyone
// 6. Copy the deployment URL → paste into your .env as OTP_SCRIPT_URL
// 7. IMPORTANT: Each time you edit & save, you must Deploy → Manage Deployments
//    → Edit (pencil icon) → Version: New → Deploy
//
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ─── CONFIG ──────────────────────────────────────────────────────────
const ALLOWED_DOMAINS = [
  'isbstudent.comsats.edu.pk',
  // Add more university domains here in the future
];

const RATE_LIMIT_SECONDS = 30; // Min seconds between emails to same address
const SENDER_NAME = 'UniRide';

// ─── MAIN HANDLER ────────────────────────────────────────────────────
function doPost(e) {
  try {
    // Parse request
    const data = JSON.parse(e.postData.contents);
    const { apiKey, to, otp, name } = data;

    // 1. Verify API key
    const storedKey = PropertiesService.getScriptProperties().getProperty('API_KEY');
    if (!apiKey || apiKey !== storedKey) {
      return jsonResponse(401, { error: 'Unauthorized: Invalid API key' });
    }

    // 2. Validate required fields
    if (!to || !otp || !name) {
      return jsonResponse(400, { error: 'Missing required fields: to, otp, name' });
    }

    // 3. Validate email domain
    const domain = to.split('@')[1]?.toLowerCase();
    if (!ALLOWED_DOMAINS.includes(domain)) {
      return jsonResponse(403, { 
        error: 'Forbidden: Email domain not allowed',
        allowedDomains: ALLOWED_DOMAINS 
      });
    }

    // 4. Validate OTP format (must be 6 digits)
    if (!/^\d{6}$/.test(otp)) {
      return jsonResponse(400, { error: 'OTP must be exactly 6 digits' });
    }

    // 5. Rate limiting (per email address)
    const cache = CacheService.getScriptCache();
    const cacheKey = 'otp_' + to.toLowerCase();
    const lastSent = cache.get(cacheKey);
    
    if (lastSent) {
      return jsonResponse(429, { 
        error: 'Too many requests. Please wait before requesting another OTP.',
        retryAfterSeconds: RATE_LIMIT_SECONDS
      });
    }

    // 6. Build email HTML
    const htmlBody = buildEmailHTML(otp, name);

    // 7. Send email
    GmailApp.sendEmail(to, 'UniRide — Verify Your Email', '', {
      htmlBody: htmlBody,
      name: SENDER_NAME,
      noReply: true,
    });

    // 8. Set rate limit cache
    cache.put(cacheKey, Date.now().toString(), RATE_LIMIT_SECONDS);

    // 9. Log for monitoring (optional — visible in Apps Script Executions tab)
    console.log(`OTP sent to ${maskEmail(to)} at ${new Date().toISOString()}`);

    return jsonResponse(200, { 
      success: true, 
      message: 'OTP email sent successfully' 
    });

  } catch (error) {
    console.error('OTP send error:', error.message);
    return jsonResponse(500, { error: 'Internal server error' });
  }
}

// ─── Handle GET requests (health check) ──────────────────────────────
function doGet() {
  return jsonResponse(200, { 
    status: 'ok', 
    service: 'UniRide OTP Sender',
    timestamp: new Date().toISOString()
  });
}

// ─── EMAIL TEMPLATE ─────────────────────────────────────────────────
function buildEmailHTML(otp, name) {
  return `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"></head>
  <body style="margin: 0; padding: 0; background: #050505; font-family: 'Segoe UI', Arial, sans-serif;">
    <div style="max-width: 480px; margin: 0 auto; padding: 40px 24px;">
      <div style="background: #0a0a0a; border: 1px solid #1a1a1a; border-radius: 16px; padding: 32px; text-align: center;">
        
        <!-- Logo -->
        <div style="margin-bottom: 24px;">
          <span style="font-size: 40px;">🚗</span>
          <h1 style="color: #22c55e; font-size: 28px; margin: 8px 0 4px; font-weight: 800;">UniRide</h1>
          <p style="color: #737373; font-size: 13px; margin: 0;">University Carpooling</p>
        </div>
        
        <!-- Greeting -->
        <h2 style="color: #fafafa; font-size: 20px; margin: 0 0 8px; font-weight: 600;">Hey ${name}! 👋</h2>
        <p style="color: #a3a3a3; font-size: 14px; line-height: 1.6; margin: 0 0 24px;">
          Use the code below to verify your email address:
        </p>
        
        <!-- OTP Box -->
        <div style="background: #171717; border: 1px solid rgba(34,197,94,0.2); border-radius: 12px; padding: 24px; margin: 0 0 24px;">
          <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #22c55e;">${otp}</span>
        </div>
        
        <!-- Expiry Notice -->
        <p style="color: #a3a3a3; font-size: 13px; margin: 0 0 24px;">
          This code expires in <strong style="color: #fafafa;">15 minutes</strong>. Don't share it with anyone.
        </p>
        
        <!-- Divider -->
        <hr style="border: none; border-top: 1px solid #262626; margin: 0 0 16px;">
        
        <!-- Footer -->
        <p style="color: #525252; font-size: 11px; margin: 0;">
          If you didn't sign up for UniRide, you can safely ignore this email.
        </p>
      </div>
    </div>
  </body>
  </html>`;
}

// ─── HELPERS ─────────────────────────────────────────────────────────
function jsonResponse(statusCode, data) {
  return ContentService
    .createTextOutput(JSON.stringify({ ...data, statusCode }))
    .setMimeType(ContentService.MimeType.JSON);
}

function maskEmail(email) {
  const [user, domain] = email.split('@');
  const masked = user.substring(0, 2) + '***';
  return masked + '@' + domain;
}
