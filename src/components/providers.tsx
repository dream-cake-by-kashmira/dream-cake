'use client';

import { Suspense } from 'react';
import { ClerkProvider } from '@clerk/nextjs';
import { ReactLenis } from 'lenis/react';
import { MotionConfig } from 'motion/react';
import { NavigationLoader } from '@/components/storefront/navigation-loader';
import { Toaster } from '@/components/ui/sonner';

interface ProvidersProps {
  children: React.ReactNode;
  clerkPublishableKey?: string;
}

export function Providers({ children, clerkPublishableKey }: ProvidersProps) {
  const content = (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.1,
        smoothWheel: true,
        anchors: true,
        allowNestedScroll: true,
      }}
    >
      <MotionConfig reducedMotion="user">
        <Suspense fallback={null}>
          <NavigationLoader />
        </Suspense>
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </MotionConfig>
    </ReactLenis>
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
