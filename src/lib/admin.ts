export function getAdminEmails(): string[] {
  const raw = import.meta.env.VITE_ADMIN_EMAILS ?? '';
  return raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }

  const allowed = getAdminEmails();
  if (allowed.length === 0) {
    return false;
  }

  return allowed.includes(email.trim().toLowerCase());
}

export function isAdminUser(
  email: string | null | undefined,
  emailVerified: boolean | undefined,
): boolean {
  return emailVerified === true && isAllowedAdminEmail(email);
}
