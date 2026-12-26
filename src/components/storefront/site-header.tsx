'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { LayoutDashboard, Lock, Menu, MessageCircle, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DEFAULT_ADMIN_EMAIL,
  extractVerifiedClerkEmails,
  isAuthorizedAdminAccount,
} from '@/lib/admin-auth';
import { isClerkEnabled, siteConfig } from '@/lib/config';
import { cn } from '@/lib/utils';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Top Cakes', href: '/#top-cakes' },
  { label: 'All Cakes', href: '/cakes' },
  { label: 'Contact', href: '/#contact' },
];

interface SiteHeaderProps {
  authorizedEmailsEnv?: string;
}

function ClerkHeaderAdminStatus({
  authorizedEmailsEnv = DEFAULT_ADMIN_EMAIL,
  mobile,
  onNavigate,
}: {
  authorizedEmailsEnv?: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const { user, isLoaded } = useUser();

  const isSignedIn = Boolean(isLoaded && user);
  const authorized = isSignedIn
    ? isAuthorizedAdminAccount({
        userId: user?.id,
        verifiedEmails: extractVerifiedClerkEmails(user?.emailAddresses),
        allowedEmailsEnv: authorizedEmailsEnv,
      })
    : false;

  if (mobile) {
    return (
      <Link
        href="/admin"
        onClick={onNavigate}
        className={cn(
          'flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-medium transition-colors hover:bg-secondary',
          authorized ? 'text-[#7a5422]' : isSignedIn ? 'text-destructive' : 'text-[#9e7339]'
        )}
      >
        {authorized ? (
          <>
            <LayoutDashboard className="h-4 w-4" />
            Admin View
          </>
        ) : isSignedIn ? (
          <>
            <ShieldAlert className="h-4 w-4" />
            Admin (Unauthorized)
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            Admin Login
          </>
        )}
      </Link>
    );
  }

  if (authorized) {
    return (
      <Link
        href="/admin"
        data-testid="header-admin-view-btn"
        className={cn(
          buttonVariants({ variant: 'outline' }),
          'h-9 rounded-lg border-[#d9b88c] bg-[#fbf5ec] px-3 text-xs font-semibold text-[#7a5422] transition-colors hover:bg-[#f4e8d6] whitespace-nowrap shrink-0 sm:h-10 sm:px-3.5'
        )}
      >
        <LayoutDashboard className="mr-1.5 h-3.5 w-3.5 text-[#9e7339]" />
        Admin View
      </Link>
    );
  }

  if (isSignedIn) {
    return (
      <Link
        href="/admin"
        data-testid="header-admin-unauthorized-btn"
        className={cn(
          buttonVariants({ variant: 'outline' }),
          'h-9 rounded-lg border-destructive/30 bg-destructive/5 px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 whitespace-nowrap shrink-0 sm:h-10 sm:px-3.5'
        )}
      >
        <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
        Unauthorized
      </Link>
    );
  }

  return (
    <Link
      href="/admin"
      className={cn(
        buttonVariants({ variant: 'outline' }),
        'h-9 rounded-lg border-[#e0c8c4] bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary whitespace-nowrap shrink-0 sm:h-10 sm:px-3.5'
      )}
    >
      <Lock className="mr-1.5 h-3.5 w-3.5 text-[#9e7339]" />
      Admin
    </Link>
  );
}

export function SiteHeader({ authorizedEmailsEnv }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const whatsappUrl = buildGeneralWhatsAppUrl(siteConfig.whatsappNumber);
  const clerkEnabled = isClerkEnabled();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:gap-8 sm:px-6">
        <BrandLogo href="/" size="sm" showTextLockup />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {clerkEnabled ? (
            <ClerkHeaderAdminStatus authorizedEmailsEnv={authorizedEmailsEnv} />
          ) : (
            <Link
              href="/admin"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-9 rounded-lg border-[#e0c8c4] bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary whitespace-nowrap shrink-0 sm:h-10 sm:px-3.5'
              )}
            >
              <Lock className="mr-1.5 h-3.5 w-3.5 text-[#9e7339]" />
              Admin
            </Link>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'hidden h-10 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex whitespace-nowrap shrink-0'
            )}
          >
            <MessageCircle className="mr-1.5 h-4 w-4" />
            WhatsApp
          </a>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 border-border bg-card md:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] bg-background">
              <SheetHeader className="border-b border-border pb-4 text-left">
                <SheetTitle className="font-serif text-xl font-semibold text-foreground">
                  Dream Cake by Kashmira
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-2" aria-label="Mobile Navigation">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    {item.label}
                  </Link>
                ))}
                {clerkEnabled ? (
                  <ClerkHeaderAdminStatus
                    authorizedEmailsEnv={authorizedEmailsEnv}
                    mobile
                    onNavigate={() => setMobileOpen(false)}
                  />
                ) : (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-medium text-[#9e7339] transition-colors hover:bg-secondary"
                  >
                    <Lock className="h-4 w-4" />
                    Admin Login
                  </Link>
                )}
                <div className="mt-4 border-t border-border pt-4">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      buttonVariants({ variant: 'default' }),
                      'h-11 w-full bg-primary text-primary-foreground hover:bg-primary/90'
                    )}
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Order on WhatsApp
                  </a>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
