"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Listing photo that degrades gracefully: if the image URL fails to load
 * (dead / old disk-path reference), renders `fallback` instead of a
 * broken-image glyph.
 */
export function ListingPhoto({
  src,
  alt,
  sizes,
  className,
  fallback,
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) return <>{fallback}</>;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      onError={() => setFailed(true)}
      className={className}
      sizes={sizes}
    />
  );
}
