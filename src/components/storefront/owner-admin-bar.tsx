'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useClerk, useUser } from '@clerk/nextjs';
import {
  LayoutDashboard,
  Loader2,
  LogOut,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DEFAULT_ADMIN_EMAIL,
  extractPrimaryOrFirstEmail,
  extractVerifiedClerkEmails,
  isAuthorizedAdminAccount,
} from '@/lib/admin-auth';
import { isClerkEnabled } from '@/lib/config';
import { cn } from '@/lib/utils';

interface OwnerAdminBarProps {
  authorizedEmailsEnv?: string;
}

function ClerkOwnerAdminBar({
  authorizedEmailsEnv = DEFAULT_ADMIN_EMAIL,
}: OwnerAdminBarProps) {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async (redirectUrl: string) => {
    setIsSigningOut(true);
    try {
      await signOut({ redirectUrl });
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isLoaded || !user) {
    return null;
  }

  const verifiedEmails = extractVerifiedClerkEmails(user.emailAddresses);
  const authorized = isAuthorizedAdminAccount({
    userId: user.id,
    verifiedEmails,
    allowedEmailsEnv: authorizedEmailsEnv,
  });
  const signedInEmail =
    extractPrimaryOrFirstEmail(user.emailAddresses, user.primaryEmailAddressId) || 'your account';

  if (authorized) {
    return (
      <section
        aria-label="Admin Quick Access"
        data-testid="owner-admin-bar"
        className="border-b border-[#e5d2b5] bg-[#fbf6ef]"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 text-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dec7a4] bg-white text-[#8c622a]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="font-medium text-foreground">
                Admin View Unlocked{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  · {signedInEmail}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin"
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'h-9 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary/90'
              )}
            >
              <LayoutDashboard className="mr-1.5 h-3.5 w-3.5" />
              Open Admin View
            </Link>
            <Link
              href="/admin?tab=add"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'h-9 rounded-lg border-[#e0c8c4] bg-white px-3 text-xs font-medium text-foreground hover:bg-secondary'
              )}
            >
              <PlusCircle className="mr-1.5 h-3.5 w-3.5 text-[#9e7339]" />
              Add Item
            </Link>
            <Link
              href="/admin?tab=options"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'h-9 rounded-lg border-[#e0c8c4] bg-white px-3 text-xs font-medium text-foreground hover:bg-secondary'
              )}
            >
              <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5 text-[#9e7339]" />
              Option Lists
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleSignOut('/')}
              disabled={isSigningOut}
              className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              {isSigningOut ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="mr-1.5 h-3.5 w-3.5" />
              )}
              {isSigningOut ? 'Signing out...' : 'Sign Out'}
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Unauthorized Account Notice"
      data-testid="unauthorized-email-bar"
      className="border-b border-destructive/20 bg-destructive/5"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <ShieldAlert className="h-4 w-4 shrink-0 text-destructive" />
          <p className="text-foreground">
            Signed in as <strong className="font-semibold">{signedInEmail}</strong> — Unauthorized for
            Admin View (only {DEFAULT_ADMIN_EMAIL} is permitted).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleSignOut('/admin/sign-in')}
          disabled={isSigningOut}
          className="h-8 border-destructive/30 bg-white px-3 text-xs text-destructive hover:bg-destructive/10"
        >
          {isSigningOut ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
          )}
          {isSigningOut ? 'Signing out...' : 'Sign Out'}
        </Button>
      </div>
    </section>
  );
}

export function OwnerAdminBar({ authorizedEmailsEnv }: OwnerAdminBarProps) {
  if (!isClerkEnabled()) {
    return null;
  }
  return <ClerkOwnerAdminBar authorizedEmailsEnv={authorizedEmailsEnv} />;
}
