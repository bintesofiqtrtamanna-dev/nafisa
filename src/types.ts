export type AffiliateNetwork =
  | 'Amazon'
  | 'JVZoo'
  | 'AdCombo'
  | 'WarriorPlus'
  | 'Other';

export type CurrencySymbol = '$' | '৳' | '€' | '£';

export const AFFILIATE_NETWORKS: AffiliateNetwork[] = [
  'Amazon',
  'JVZoo',
  'AdCombo',
  'WarriorPlus',
  'Other',
];

export const CURRENCY_SYMBOLS: CurrencySymbol[] = ['$', '৳', '€', '£'];

export const VALIDATION_LIMITS = {
  titleMin: 2,
  titleMax: 140,
  shortDescriptionMin: 5,
  shortDescriptionMax: 260,
  descriptionMin: 10,
  descriptionMax: 2000,
  categoryMin: 2,
  categoryMax: 60,
  urlMin: 10,
  urlMax: 1000,
  highlightsMaxCount: 6,
  highlightMaxLength: 160,
  maxPrice: 1000000,
  storeNameMax: 80,
  heroTitleMax: 160,
  heroSubtitleMax: 360,
  bannerTextMax: 160,
  disclosureMax: 600,
  contactEmailMax: 120,
} as const;

export interface Product {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  network: AffiliateNetwork;
  category: string;
  price: number;
  originalPrice?: number;
  currency: CurrencySymbol;
  affiliateUrl: string;
  imageUrl: string;
  rating?: number;
  featured: boolean;
  isActive: boolean;
  highlights: string[];
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductInput {
  title: string;
  shortDescription: string;
  description: string;
  network: AffiliateNetwork;
  category: string;
  price: number;
  originalPrice?: number;
  currency: CurrencySymbol;
  affiliateUrl: string;
  imageUrl: string;
  rating?: number;
  featured: boolean;
  isActive: boolean;
  highlights: string[];
}

export interface AffiliateClick {
  id: string;
  productId: string;
  network: AffiliateNetwork;
  createdAt?: unknown;
}

export interface SiteSettings {
  storeName: string;
  heroTitle: string;
  heroSubtitle: string;
  bannerText: string;
  affiliateDisclosure: string;
  contactEmail: string;
  updatedAt?: unknown;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  storeName: 'নাফিসা সিলেক্ট',
  heroTitle: 'প্রতিদিনের সেরা ও বিশ্বস্ত প্রোডাক্ট, এক জায়গায়।',
  heroSubtitle:
    'Amazon, JVZoo, AdCombo এবং WarriorPlus থেকে যাচাইকৃত গ্যাজেট, ডিজিটাল সফটওয়্যার ও লাইফস্টাইল প্রোডাক্টের বাছাইকৃত সংগ্রহ।',
  bannerText: '',
  affiliateDisclosure:
    'নাফিসা সিলেক্ট একটি এফিলিয়েট মার্কেটিং স্টোর। এই ওয়েবসাইটের লিংকের মাধ্যমে আপনি কোনো পণ্য কিনলে, আপনার অতিরিক্ত কোনো খরচ ছাড়াই আমরা সামান্য কমিশন পেতে পারি।',
  contactEmail: 'bintesofiqtrtamanna@gmail.com',
};
