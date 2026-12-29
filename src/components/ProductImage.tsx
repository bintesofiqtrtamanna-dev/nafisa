import { useState } from 'react';
import { Package } from 'lucide-react';
import { resolveProductImage } from '../lib/media';
import type { AffiliateNetwork } from '../types';

interface ProductImageProps {
  imageUrl?: string;
  title: string;
  network: AffiliateNetwork;
  category: string;
  className?: string;
}

export function ProductImage({
  imageUrl,
  title,
  network,
  category,
  className = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveProductImage(imageUrl);

  if (!resolved || failed) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-stone-100 via-stone-200/70 to-emerald-50/70 ${className}`}
      >
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="editorial-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="#1c1917"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#editorial-grid)" />
        </svg>
        <div className="relative flex flex-col items-center gap-2.5 max-w-[220px]">
          <Package className="w-6 h-6 text-emerald-900/70" strokeWidth={1.5} />
          <p className="text-xs font-medium text-stone-500">
            {network} · {category}
          </p>
          <p className="text-sm font-semibold text-stone-800 line-clamp-2 leading-snug">
            {title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
      loading="lazy"
    />
  );
}
