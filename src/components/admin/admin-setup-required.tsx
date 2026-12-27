import Link from 'next/link';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AdminSetupRequiredProps {
  mode?: 'dashboard' | 'sign-in';
}

export function AdminSetupRequired({ mode = 'dashboard' }: AdminSetupRequiredProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-5">
          <BrandLogo href="/" size="sm" />
          <ShieldCheck className="h-5 w-5 text-[#9e7339]" />
        </div>

        <div className="mt-6">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9e7339]">
            <KeyRound className="h-4 w-4" />
            <span>Owner Authentication Setup Required</span>
          </div>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">
            {mode === 'sign-in' ? 'Admin Sign-In Not Yet Configured' : 'Configure Clerk for Admin Access'}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The Dream Cake by Kashmira owner dashboard uses Clerk authentication and Next.js server verification. Add the required variables to your hosting provider&apos;s environment settings (or your root .env file locally), then redeploy before signing in.
          </p>

          <div className="mt-6 space-y-3 rounded-xl border border-border bg-background p-4 text-xs text-foreground">
            <p className="font-semibold">Required Authentication Environment Variables</p>
            <ul className="space-y-1.5 font-mono text-muted-foreground">
              <li>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</li>
              <li>CLERK_SECRET_KEY</li>
              <li>ADMIN_EMAIL</li>
            </ul>
            <p className="pt-2 font-semibold">Optional Cloud Database &amp; Media Variables</p>
            <ul className="space-y-1.5 font-mono text-muted-foreground">
              <li>MONGODB_URI</li>
              <li>CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET</li>
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 border-border bg-background text-xs font-medium'
              )}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
