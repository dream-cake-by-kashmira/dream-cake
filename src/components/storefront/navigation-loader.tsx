'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const currentRoute = search ? `${pathname}?${search}` : pathname;
  const [pendingNavigationFrom, setPendingNavigationFrom] = useState<string | null>(null);
  const isPending = pendingNavigationFrom === currentRoute;

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest('a[href]');
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.hasAttribute('download') ||
        (link.target && link.target !== '_self')
      ) {
        return;
      }

      const destination = new URL(link.href, window.location.href);
      if (
        destination.origin !== window.location.origin ||
        (destination.pathname === window.location.pathname &&
          destination.search === window.location.search)
      ) {
        return;
      }

      setPendingNavigationFrom(currentRoute);
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [currentRoute]);

  useEffect(() => {
    if (!isPending) return;

    const timeout = window.setTimeout(() => setPendingNavigationFrom(null), 10000);
    return () => window.clearTimeout(timeout);
  }, [isPending]);

  return (
    <AnimatePresence>
      {isPending && (
        <motion.div
          key="navigation-loader"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, x: 28, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: 28, y: -8, scale: 0.96 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="pointer-events-none fixed right-5 top-20 z-[100] flex min-w-52 items-center gap-3 rounded-xl border border-[#e7cfc9] bg-card px-4 py-3 text-foreground shadow-lg sm:right-8"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#faf0ef]">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#9e7339] motion-reduce:animate-none" />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-semibold">Loading page</span>
            <span className="text-xs text-muted-foreground">Just a moment...</span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
