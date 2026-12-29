import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { BUNDLED_IMAGE_PRESETS } from '../lib/media';
import { sanitizeProductInput } from '../lib/validation';
import {
  AFFILIATE_NETWORKS,
  CURRENCY_SYMBOLS,
  VALIDATION_LIMITS,
  type AffiliateNetwork,
  type CurrencySymbol,
  type Product,
  type ProductInput,
} from '../types';

interface AdminProductFormProps {
  initialProduct: Product | null;
  saving: boolean;
  onClose: () => void;
  onSave: (data: ProductInput, existingId?: string) => Promise<void>;
}

export function AdminProductForm({
  initialProduct,
  saving,
  onClose,
  onSave,
}: AdminProductFormProps) {
  const [title, setTitle] = useState(initialProduct?.title ?? '');
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription ?? ''
  );
  const [description, setDescription] = useState(initialProduct?.description ?? '');
  const [network, setNetwork] = useState<AffiliateNetwork>(
    initialProduct?.network ?? 'Amazon'
  );
  const [category, setCategory] = useState(initialProduct?.category ?? '');
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ''
  );
  const [originalPrice, setOriginalPrice] = useState(
    initialProduct?.originalPrice ? String(initialProduct.originalPrice) : ''
  );
  const [currency, setCurrency] = useState<CurrencySymbol>(
    initialProduct?.currency ?? '$'
  );
  const [affiliateUrl, setAffiliateUrl] = useState(
    initialProduct?.affiliateUrl ?? ''
  );
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.imageUrl ?? 'asset:amazon_audio'
  );
  const [rating, setRating] = useState(
    initialProduct?.rating ? String(initialProduct.rating) : ''
  );
  const [highlightsText, setHighlightsText] = useState(
    initialProduct?.highlights?.join('\n') ?? ''
  );
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedPrice = Number(price);
    const parsedOriginalPrice =
      originalPrice.trim() !== '' ? Number(originalPrice) : undefined;
    const parsedRating = rating.trim() !== '' ? Number(rating) : undefined;
    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const validation = sanitizeProductInput({
      title,
      shortDescription,
      description,
      network,
      category,
      price: parsedPrice,
      originalPrice: parsedOriginalPrice,
      currency,
      affiliateUrl,
      imageUrl,
      rating: parsedRating,
      featured,
      isActive,
      highlights,
    });

    if (!validation.valid || !validation.data) {
      setFormError(validation.error || 'তথ্যগুলো সঠিকভাবে পূরণ করুন।');
      return;
    }

    await onSave(validation.data, initialProduct?.id);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-stone-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h2 id="product-form-title" className="text-lg font-bold text-stone-900">
            {initialProduct ? 'প্রোডাক্ট এডিট করুন' : 'নতুন এফিলিয়েট প্রোডাক্ট যোগ করুন'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-2 text-stone-500 hover:text-stone-900 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {formError && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                প্রোডাক্টের নাম *
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.titleMax}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: Sony WH-1000XM5 হেডফোন"
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                এফিলিয়েট নেটওয়ার্ক *
              </label>
              <select
                value={network}
                onChange={(e) => setNetwork(e.target.value as AffiliateNetwork)}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-emerald-800"
              >
                {AFFILIATE_NETWORKS.map((net) => (
                  <option key={net} value={net}>
                    {net}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                ক্যাটাগরি *
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.categoryMax}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="যেমন: অডিও ও গ্যাজেট"
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                মূল্য ও মুদ্রা *
              </label>
              <div className="flex gap-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencySymbol)}
                  className="px-3 py-2.5 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-emerald-800"
                >
                  {CURRENCY_SYMBOLS.map((sym) => (
                    <option key={sym} value={sym}>
                      {sym}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  max={VALIDATION_LIMITS.maxPrice}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="99"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:border-emerald-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  পূর্বের মূল্য
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  max={VALIDATION_LIMITS.maxPrice}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="ঐচ্ছিক"
                  className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:border-emerald-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  রেটিং (০-৫)
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  placeholder="4.8"
                  className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:border-emerald-800"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                এফিলিয়েট লিংক (অবশ্যই https:// দিয়ে শুরু) *
              </label>
              <input
                type="url"
                required
                maxLength={VALIDATION_LIMITS.urlMax}
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
                placeholder="https://amzn.to/... অথবা https://jvz..."
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                সংক্ষিপ্ত বিবরণ (কার্ডে দেখা যাবে) *
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.shortDescriptionMax}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="এক বা দুই লাইনের স্পষ্ট সারাংশ..."
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                বিস্তারিত বিবরণ *
              </label>
              <textarea
                required
                rows={4}
                maxLength={VALIDATION_LIMITS.descriptionMax}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="প্রোডাক্টটির সুবিধা, কার জন্য উপযোগী এবং ব্যবহারের বিবরণ..."
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                প্রধান বৈশিষ্ট্যসমূহ (প্রতি লাইনে একটি, সর্বোচ্চ ৬টি)
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={'দীর্ঘ ব্যাটারি লাইফ\n১ বছরের ওয়ারেন্টি\nসহজ সেটআপ'}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                ছবির লিংক (https://...) অথবা নিচের বিল্ট-ইন স্টুডিও ছবি বেছে নিন
              </label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.urlMax}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... অথবা ফাঁকা রাখুন"
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300 rounded-lg mb-2.5 focus:outline-none focus:border-emerald-800"
              />
              <div className="flex flex-wrap gap-2">
                {BUNDLED_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => setImageUrl(preset.key)}
                    className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                      imageUrl === preset.key
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-900 font-medium'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                    imageUrl === ''
                      ? 'bg-emerald-50 border-emerald-700 text-emerald-900 font-medium'
                      : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  ছবি ছাড়া কার্ড
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-emerald-800"
                />
                <span>স্টোরে প্রকাশ করুন (Active)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-emerald-800"
                />
                <span>বিশেষ বাছাই হিসেবে দেখান (Featured)</span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {saving
                ? 'সংরক্ষণ হচ্ছে...'
                : initialProduct
                  ? 'পরিবর্তন সংরক্ষণ করুন'
                  : 'প্রোডাক্ট যোগ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
