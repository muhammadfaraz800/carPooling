import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

function createTransporter() {
  const host = process.env.EMAIL_SERVER_HOST;
  const port = parseInt(process.env.EMAIL_SERVER_PORT || '587');
  const user = process.env.EMAIL_SERVER_USER;
  const pass = process.env.EMAIL_SERVER_PASSWORD;

  if (!host || !user || !pass) {
    // Development mode — log emails to console
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
  const transporter = createTransporter();

  if (!transporter) {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 DEV MODE — Email not sent (no SMTP configured)');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${html}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    return true;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@uniride.com',
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getVerificationEmailHTML(otp: string, name: string): string {
  return `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #0a0a0a; color: #fafafa; border-radius: 16px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #22c55e; font-size: 28px; margin: 0;">🚗 UniRide</h1>
        <p style="color: #a3a3a3; margin-top: 4px;">University Carpooling</p>
      </div>
      <h2 style="font-size: 20px; margin-bottom: 8px;">Hey ${name}! 👋</h2>
      <p style="color: #d4d4d4; line-height: 1.6;">
        Welcome to UniRide! Use the code below to verify your email:
      </p>
      <div style="background: #171717; border: 1px solid #22c55e33; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
        <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #22c55e;">${otp}</span>
      </div>
      <p style="color: #a3a3a3; font-size: 14px;">
        This code expires in <strong>15 minutes</strong>. Don't share it with anyone.
      </p>
      <hr style="border: none; border-top: 1px solid #262626; margin: 24px 0;" />
      <p style="color: #737373; font-size: 12px; text-align: center;">
        If you didn't sign up for UniRide, you can safely ignore this email.
      </p>
    </div>
  `;
}
