interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  otp?: string;
  name?: string;
}

/**
 * Send OTP email via Google Apps Script endpoint.
 * Falls back to console logging if OTP_SCRIPT_URL is not set.
 */
export async function sendEmail({ to, subject, html, otp, name }: EmailOptions): Promise<boolean> {
  const scriptUrl = process.env.OTP_SCRIPT_URL;
  const apiKey = process.env.OTP_SCRIPT_API_KEY;

  // Dev fallback — log to console
  if (!scriptUrl || !apiKey) {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 DEV MODE — No OTP_SCRIPT_URL configured');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    if (otp) console.log(`🔑 OTP: ${otp}`);
    console.log(`Body:\n${html}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    return true;
  }

  try {
    const res = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        to,
        otp: otp || '',
        name: name || 'Student',
      }),
      // Apps Script redirects — follow them
      redirect: 'follow',
    });

    const data = await res.json();

    if (data.statusCode === 200) {
      console.log(`✅ OTP email sent to ${to}`);
      return true;
    }

    console.error(`❌ Apps Script error: ${data.error || 'Unknown'}`);
    return false;
  } catch (error) {
    console.error('Failed to send OTP via Apps Script:', error);
    return false;
  }
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getVerificationEmailHTML(otp: string, name: string): string {
  // This is only used as a fallback when logging to console
  return `OTP: ${otp} for ${name}`;
}
