'use client';

import { ClerkProvider } from '@clerk/nextjs';
import { MotionConfig } from 'motion/react';
import { Toaster } from '@/components/ui/sonner';

interface ProvidersProps {
  children: React.ReactNode;
  clerkPublishableKey?: string;
}

export function Providers({ children, clerkPublishableKey }: ProvidersProps) {
  const content = (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster position="bottom-right" richColors closeButton />
    </MotionConfig>
  );

  if (clerkPublishableKey) {
    return (
      <ClerkProvider
        publishableKey={clerkPublishableKey}
        signInUrl="/admin/sign-in"
        afterSignOutUrl="/admin/sign-in"
      >
        {content}
      </ClerkProvider>
    );
  }

  return content;
}
