'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CakeSlice } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafeCakeImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export function SafeCakeImage({
  src,
  alt,
  fill = false,
  width = 800,
  height = 600,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  className = 'object-cover',
}: SafeCakeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#fdf4f5] via-[#f8e7ea] to-[#f4dce1] p-6 text-center text-[#7d5d5a]"
        role="img"
        aria-label={alt}
      >
        <CakeSlice className="h-8 w-8 text-[#b68b4c]" strokeWidth={1.5} />
        <span className="font-serif text-base font-medium text-[#2e201e]">{alt}</span>
      </div>
    );
  }

  const isInlineOrBlob = src.startsWith('data:') || src.startsWith('blob:');

  if (isInlineOrBlob) {
    /* eslint-disable @next/next/no-img-element */
    return (
      <img
        src={src}
        alt={alt}
        loading="eager"
        className={cn(fill ? 'h-full w-full' : '', className)}
        onError={() => setFailedSrc(src)}
      />
    );
    /* eslint-enable @next/next/no-img-element */
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        className={className}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
