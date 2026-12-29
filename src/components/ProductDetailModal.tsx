import { ArrowUpRight, Check, X } from 'lucide-react';
import { useEffect } from 'react';
import { formatPrice } from '../lib/validation';
import type { Product } from '../types';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  disclosureText: string;
  onClose: () => void;
  onAffiliateClick: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  disclosureText,
  onClose,
  onAffiliateClick,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const hasDiscount =
    typeof product.originalPrice === 'number' &&
    product.originalPrice > product.price;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-stone-200 shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-white/90 text-stone-700 hover:text-stone-950 border border-stone-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Product Image */}
        <div className="aspect-[4/3] md:aspect-auto md:min-h-[420px] bg-stone-100 overflow-hidden">
          <ProductImage
            imageUrl={product.imageUrl}
            title={product.title}
            network={product.network}
            category={product.category}
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-3">
              <span className="font-medium text-emerald-800">{product.network}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              {typeof product.rating === 'number' && product.rating > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums font-mono text-stone-700">
                    {product.rating.toFixed(1)} / 5.0
                  </span>
                </>
              )}
            </div>

            <h2
              id="pdp-modal-title"
              className="text-2xl font-bold text-stone-900 leading-snug mb-3"
            >
              {product.title}
            </h2>

            <div className="flex items-baseline gap-3 mb-5 pb-5 border-b border-stone-100">
              <span className="text-2xl font-semibold text-stone-900 tabular-nums font-display">
                {formatPrice(product.price, product.currency)}
              </span>
              {hasDiscount && product.originalPrice && (
                <span className="text-sm text-stone-400 line-through tabular-nums">
                  {formatPrice(product.originalPrice, product.currency)}
                </span>
              )}
              {product.featured && (
                <span className="ml-auto text-xs font-medium text-emerald-800">
                  বিশেষ বাছাই
                </span>
              )}
            </div>

            <p className="text-sm sm:text-base text-stone-600 leading-relaxed mb-5">
              {product.description}
            </p>

            {product.highlights.length > 0 && (
              <div className="space-y-2 mb-6">
                <h3 className="text-xs font-semibold text-stone-900">
                  প্রধান বৈশিষ্ট্য
                </h3>
                <ul className="space-y-2">
                  {product.highlights.map((item, idx) => (
                    <li
                      key={`${product.id}-hl-${idx}`}
                      className="flex items-start gap-2.5 text-sm text-stone-700"
                    >
                      <Check
                        className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5"
                        strokeWidth={2}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-stone-100">
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() => onAffiliateClick(product)}
              className="w-full py-3.5 px-5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span>{product.network}-এ অফার দেখুন</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <p className="text-xs text-stone-500 leading-relaxed">
              {disclosureText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
