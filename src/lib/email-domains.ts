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
