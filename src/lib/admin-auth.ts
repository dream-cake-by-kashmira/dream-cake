export const DEFAULT_ADMIN_EMAIL = 'dreamcake032@gmail.com';

export interface ClerkEmailEntry {
  emailAddress?: string | null;
  verification?: {
    status?: string | null;
  } | null;
}

export function parseCsvAllowlist(raw: string | undefined, lowercase = false): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => {
      const trimmed = entry.trim();
      return lowercase ? trimmed.toLowerCase() : trimmed;
    })
    .filter(Boolean);
}

export function getAuthorizedAdminEmails(envOverride?: string): string[] {
  const configured = parseCsvAllowlist(envOverride, true);
  if (configured.length > 0) {
    return configured;
  }
  return [DEFAULT_ADMIN_EMAIL];
}

export function extractVerifiedClerkEmails(
  emailAddresses: readonly ClerkEmailEntry[] | null | undefined
): string[] {
  if (!Array.isArray(emailAddresses)) {
    return [];
  }

  return emailAddresses
    .filter((entry) => entry?.verification?.status === 'verified' && Boolean(entry.emailAddress))
    .map((entry) => String(entry.emailAddress).trim().toLowerCase())
    .filter(Boolean);
}

export function extractPrimaryOrFirstEmail(
  emailAddresses: readonly ClerkEmailEntry[] | null | undefined,
  primaryEmailId?: string | null
): string | null {
  if (!Array.isArray(emailAddresses) || emailAddresses.length === 0) {
    return null;
  }

  const withId = emailAddresses as ReadonlyArray<ClerkEmailEntry & { id?: string | null }>;
  if (primaryEmailId) {
    const primary = withId.find((entry) => entry.id === primaryEmailId && entry.emailAddress);
    if (primary?.emailAddress) {
      return primary.emailAddress.trim();
    }
  }

  const first = emailAddresses.find((entry) => Boolean(entry.emailAddress));
  return first?.emailAddress?.trim() || null;
}

export function isAuthorizedAdminAccount(params: {
  userId: string | null | undefined;
  verifiedEmails: readonly string[];
  allowedEmailsEnv?: string;
  allowedUserIdsEnv?: string;
}): boolean {
  const userId = params.userId?.trim();
  if (!userId) {
    return false;
  }

  const allowedUserIds = parseCsvAllowlist(params.allowedUserIdsEnv, false);
  if (allowedUserIds.includes(userId)) {
    return true;
  }

  const allowedEmails = getAuthorizedAdminEmails(params.allowedEmailsEnv);
  const normalizedVerified = params.verifiedEmails
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return normalizedVerified.some((email) => allowedEmails.includes(email));
}
