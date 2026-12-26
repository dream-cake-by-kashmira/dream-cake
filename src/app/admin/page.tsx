import { redirect } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';
import { AdminDashboard, type AdminTab } from '@/components/admin/admin-dashboard';
import { AdminSetupRequired } from '@/components/admin/admin-setup-required';
import { AdminUnauthorized } from '@/components/admin/admin-unauthorized';
import {
  DEFAULT_ADMIN_EMAIL,
  extractPrimaryOrFirstEmail,
  extractVerifiedClerkEmails,
  isAuthorizedAdminAccount,
} from '@/lib/admin-auth';
import { isCloudinaryConfigured } from '@/lib/server/env';

export const dynamic = 'force-dynamic';

const VALID_TABS = new Set<AdminTab>(['dashboard', 'cakes', 'add', 'options', 'settings']);

interface AdminPageProps {
  searchParams?: Promise<{ tab?: string }>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const hasClerk = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );

  if (!hasClerk) {
    return <AdminSetupRequired mode="dashboard" />;
  }

  const user = await currentUser();
  if (!user) {
    redirect('/admin/sign-in');
  }

  const verifiedEmails = extractVerifiedClerkEmails(user.emailAddresses);
  const authorized = isAuthorizedAdminAccount({
    userId: user.id,
    verifiedEmails,
    allowedEmailsEnv: process.env.ADMIN_EMAIL,
    allowedUserIdsEnv: process.env.ADMIN_CLERK_USER_ID,
  });

  if (!authorized) {
    const signedInEmail = extractPrimaryOrFirstEmail(
      user.emailAddresses,
      user.primaryEmailAddressId
    );
    return (
      <AdminUnauthorized
        userId={user.id}
        email={signedInEmail}
        expectedEmail={(process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim()}
      />
    );
  }

  const resolvedParams = searchParams ? await searchParams : undefined;
  const requestedTab = resolvedParams?.tab as AdminTab | undefined;
  const initialTab: AdminTab =
    requestedTab && VALID_TABS.has(requestedTab) ? requestedTab : 'dashboard';

  return (
    <AdminDashboard
      initialTab={initialTab}
      authorizedEmailsEnv={process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL}
      cloudinaryEnabled={isCloudinaryConfigured()}
    />
  );
}
