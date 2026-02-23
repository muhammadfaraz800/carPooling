// University email domain whitelist
// Add new university domains here to expand access
export const ALLOWED_EMAIL_DOMAINS: string[] = [
  'isbstudent.comsats.edu.pk',
];

export function isAllowedEmailDomain(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.includes(domain);
}

export function getEmailDomainError(): string {
  const domains = ALLOWED_EMAIL_DOMAINS.map((d) => `@${d}`).join(', ');
  return `Only university emails are allowed: ${domains}`;
}

export function isValidRegistrationNumber(email: string): boolean {
  const regNum = email.split('@')[0];
  if (!regNum) return false;
  // Format: 2 letters, 2 digits, hyphen, 3 letters, hyphen, 3 digits (e.g. FA23-BSC-001)
  const regex = /^[a-z]{2}\d{2}-[a-z]{3}-\d{3}$/i;
  return regex.test(regNum);
}
