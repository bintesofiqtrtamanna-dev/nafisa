import {
  AFFILIATE_NETWORKS,
  CURRENCY_SYMBOLS,
  VALIDATION_LIMITS,
  type AffiliateNetwork,
  type CurrencySymbol,
  type ProductInput,
  type SiteSettings,
} from '../types';

export function isValidSafeHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length < VALIDATION_LIMITS.urlMin || trimmed.length > VALIDATION_LIMITS.urlMax) {
    return false;
  }
  return /^https:\/\/.+/.test(trimmed);
}

export function isValidImageUrlValue(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.length > VALIDATION_LIMITS.urlMax) return false;
  return /^(https:\/\/|asset:).+/.test(trimmed);
}

export function sanitizeProductInput(raw: ProductInput): {
  valid: boolean;
  error?: string;
  data?: ProductInput;
} {
  const title = raw.title.trim();
  const shortDescription = raw.shortDescription.trim();
  const description = raw.description.trim();
  const category = raw.category.trim();
  const affiliateUrl = raw.affiliateUrl.trim();
  const imageUrl = raw.imageUrl.trim();

  if (title.length < VALIDATION_LIMITS.titleMin || title.length > VALIDATION_LIMITS.titleMax) {
    return { valid: false, error: 'প্রোডাক্টের নাম ২ থেকে ১৪০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (
    shortDescription.length < VALIDATION_LIMITS.shortDescriptionMin ||
    shortDescription.length > VALIDATION_LIMITS.shortDescriptionMax
  ) {
    return { valid: false, error: 'সংক্ষিপ্ত বিবরণ ৫ থেকে ২৬০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (
    description.length < VALIDATION_LIMITS.descriptionMin ||
    description.length > VALIDATION_LIMITS.descriptionMax
  ) {
    return { valid: false, error: 'বিস্তারিত বিবরণ ১০ থেকে ২০০০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (!AFFILIATE_NETWORKS.includes(raw.network as AffiliateNetwork)) {
    return { valid: false, error: 'একটি সঠিক এফিলিয়েট নেটওয়ার্ক নির্বাচন করুন।' };
  }
  if (
    category.length < VALIDATION_LIMITS.categoryMin ||
    category.length > VALIDATION_LIMITS.categoryMax
  ) {
    return { valid: false, error: 'ক্যাটাগরির নাম ২ থেকে ৬০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (!CURRENCY_SYMBOLS.includes(raw.currency as CurrencySymbol)) {
    return { valid: false, error: 'একটি সঠিক মুদ্রা নির্বাচন করুন।' };
  }
  if (!Number.isFinite(raw.price) || raw.price < 0 || raw.price > VALIDATION_LIMITS.maxPrice) {
    return { valid: false, error: 'সঠিক মূল্য লিখুন (০ থেকে ১০,০০,০০০)।' };
  }
  if (
    raw.originalPrice !== undefined &&
    (!Number.isFinite(raw.originalPrice) ||
      raw.originalPrice < 0 ||
      raw.originalPrice > VALIDATION_LIMITS.maxPrice)
  ) {
    return { valid: false, error: 'পূর্বের মূল্য সঠিক নয়।' };
  }
  if (!isValidSafeHttpsUrl(affiliateUrl)) {
    return {
      valid: false,
      error: 'এফিলিয়েট লিংক অবশ্যই https:// দিয়ে শুরু হতে হবে।',
    };
  }
  if (!isValidImageUrlValue(imageUrl)) {
    return {
      valid: false,
      error: 'ছবির লিংক https:// দিয়ে শুরু হতে হবে অথবা নিচের স্টুডিও ছবি নির্বাচন করুন।',
    };
  }
  if (
    raw.rating !== undefined &&
    (!Number.isFinite(raw.rating) || raw.rating < 0 || raw.rating > 5)
  ) {
    return { valid: false, error: 'রেটিং ০ থেকে ৫ এর মধ্যে হতে হবে।' };
  }

  const highlights = raw.highlights
    .map((h) => h.trim())
    .filter((h) => h.length > 0)
    .slice(0, VALIDATION_LIMITS.highlightsMaxCount)
    .map((h) => h.slice(0, VALIDATION_LIMITS.highlightMaxLength));

  const data: ProductInput = {
    title,
    shortDescription,
    description,
    network: raw.network,
    category,
    price: Number(raw.price),
    currency: raw.currency,
    affiliateUrl,
    imageUrl,
    featured: Boolean(raw.featured),
    isActive: Boolean(raw.isActive),
    highlights,
  };

  if (raw.originalPrice !== undefined && raw.originalPrice > 0) {
    data.originalPrice = Number(raw.originalPrice);
  }
  if (raw.rating !== undefined && raw.rating > 0) {
    data.rating = Number(raw.rating);
  }

  return { valid: true, data };
}

export function sanitizeSiteSettings(raw: SiteSettings): {
  valid: boolean;
  error?: string;
  data?: Omit<SiteSettings, 'updatedAt'>;
} {
  const storeName = raw.storeName.trim();
  const heroTitle = raw.heroTitle.trim();
  const heroSubtitle = raw.heroSubtitle.trim();
  const bannerText = raw.bannerText.trim();
  const affiliateDisclosure = raw.affiliateDisclosure.trim();
  const contactEmail = raw.contactEmail.trim();

  if (storeName.length < 2 || storeName.length > VALIDATION_LIMITS.storeNameMax) {
    return { valid: false, error: 'স্টোরের নাম ২ থেকে ৮০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (heroTitle.length < 4 || heroTitle.length > VALIDATION_LIMITS.heroTitleMax) {
    return { valid: false, error: 'মূল শিরোনাম ৪ থেকে ১৬০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (heroSubtitle.length < 10 || heroSubtitle.length > VALIDATION_LIMITS.heroSubtitleMax) {
    return { valid: false, error: 'উপশিরোনাম ১০ থেকে ৩৬০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (bannerText.length > VALIDATION_LIMITS.bannerTextMax) {
    return { valid: false, error: 'ব্যানার টেক্সট সর্বোচ্চ ১৬০ অক্ষর হতে পারে।' };
  }
  if (
    affiliateDisclosure.length < 10 ||
    affiliateDisclosure.length > VALIDATION_LIMITS.disclosureMax
  ) {
    return { valid: false, error: 'ডিসক্লোজার টেক্সট ১০ থেকে ৬০০ অক্ষরের মধ্যে হতে হবে।' };
  }
  if (contactEmail.length > VALIDATION_LIMITS.contactEmailMax) {
    return { valid: false, error: 'যোগাযোগের ইমেইল সর্বোচ্চ ১২০ অক্ষর হতে পারে।' };
  }

  return {
    valid: true,
    data: {
      storeName,
      heroTitle,
      heroSubtitle,
      bannerText,
      affiliateDisclosure,
      contactEmail,
    },
  };
}

export function formatPrice(amount: number, currency: CurrencySymbol): string {
  const formatted = Number.isInteger(amount)
    ? amount.toLocaleString('en-US')
    : amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${currency}${formatted}`;
}
