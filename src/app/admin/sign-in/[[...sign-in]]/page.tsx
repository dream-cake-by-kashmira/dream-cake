import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SignIn } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { AdminSetupRequired } from '@/components/admin/admin-setup-required';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminSignInPage() {
  const hasClerk = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );

  if (!hasClerk) {
    return <AdminSetupRequired mode="sign-in" />;
  }

  const { userId } = await auth();
  if (userId) {
    redirect('/admin');
  }

  const ownerEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).split(',')[0]?.trim();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <BrandLogo href="/" size="md" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-foreground">
          Owner Studio Sign In
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in with your authorized owner email ({ownerEmail || DEFAULT_ADMIN_EMAIL}) to open Admin View
        </p>
      </div>

      <SignIn
        path="/admin/sign-in"
        routing="path"
        forceRedirectUrl="/admin"
        fallbackRedirectUrl="/admin"
        appearance={{
          elements: {
            rootBox: 'mx-auto',
            card: 'rounded-2xl border border-[#ecd9dd] shadow-xs bg-white',
            footerAction: 'hidden',
          },
        }}
      />

      <Link
        href="/"
        className="mt-6 inline-flex items-center text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
        Back to Public Website
      </Link>
    </div>
  );
}
