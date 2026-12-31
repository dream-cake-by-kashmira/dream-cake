'use client';

import Link from 'next/link';
import { useClerk } from '@clerk/nextjs';
import { Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/admin-auth';
import { cn } from '@/lib/utils';

interface AdminUnauthorizedProps {
  userId: string;
  email?: string | null;
  expectedEmail?: string;
}

export function AdminUnauthorized({
  userId,
  email,
  expectedEmail = DEFAULT_ADMIN_EMAIL,
}: AdminUnauthorizedProps) {
  const { signOut } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut({ redirectUrl: '/admin/sign-in' });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background px-4"
      data-testid="admin-unauthorized-view"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-xs">
        <ShieldAlert className="h-9 w-9 text-destructive" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-foreground">
          Unauthorized Account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This account is not authorized to view or manage the Dream Cake admin dashboard. Only the
          verified owner account ({expectedEmail}) can unlock Admin View.
        </p>

        <div className="mt-5 space-y-3 rounded-xl border border-border bg-background p-4">
          {email && (
            <div>
              <p className="text-xs font-medium text-muted-foreground">Signed-in Email</p>
              <p className="mt-0.5 break-all text-sm font-semibold text-destructive">{email}</p>
            </div>
          )}
          <div>
            <p className="text-xs font-medium text-muted-foreground">Clerk User ID</p>
            <p className="mt-0.5 break-all font-mono text-xs font-semibold text-foreground">
              {userId}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
            className="h-10 bg-primary"
          >
            {isSigningOut ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="mr-2 h-4 w-4" />
            )}
            {isSigningOut ? 'Signing out...' : 'Sign Out & Switch Account'}
          </Button>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-10 border-border bg-background'
            )}
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
