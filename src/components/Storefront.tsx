import { ArrowDown, ArrowUpRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HERO_IMAGE } from '../lib/media';
import { formatPrice } from '../lib/validation';
import {
  AFFILIATE_NETWORKS,
  type AffiliateNetwork,
  type Product,
  type SiteSettings,
} from '../types';
import { ProductDetailModal } from './ProductDetailModal';
import { ProductImage } from './ProductImage';

interface StorefrontProps {
  products: Product[];
  settings: SiteSettings;
  loading: boolean;
  onAffiliateClick: (product: Product) => void;
}

const NETWORK_TABS: ('All' | AffiliateNetwork)[] = [
  'All',
  ...AFFILIATE_NETWORKS,
];

const NETWORK_NOTES: { name: AffiliateNetwork; label: string; desc: string }[] = [
  {
    name: 'Amazon',
    label: 'Amazon Associates',
    desc: 'দৈনন্দিন ব্যবহারের বিশ্বস্ত গ্যাজেট, ইলেকট্রনিক্স এবং লাইফস্টাইল পণ্য।',
  },
  {
    name: 'JVZoo',
    label: 'JVZoo',
    desc: 'মার্কেটিং অটোমেশন, ওয়েব টুলস এবং অনলাইন ব্যবসার ডিজিটাল সফটওয়্যার।',
  },
  {
    name: 'AdCombo',
    label: 'AdCombo',
    desc: 'বিউটি, হেলথ ও কেয়ার ক্যাটাগরির যাচাইকৃত ক্যাশ-অন-ডেলিভারি অফার।',
  },
  {
    name: 'WarriorPlus',
    label: 'WarriorPlus',
    desc: 'এফিলিয়েট গাইড, প্র্যাকটিক্যাল কোর্স এবং কনটেন্ট টেমপ্লেট বান্ডেল।',
  },
];

export function Storefront({
  products,
  settings,
  loading,
  onAffiliateClick,
}: StorefrontProps) {
  const [selectedNetwork, setSelectedNetwork] = useState<'All' | AffiliateNetwork>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedNetwork !== 'All' && p.network !== selectedNetwork) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (q) {
        const hay = `${p.title} ${p.shortDescription} ${p.category} ${p.network}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'featured') {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  }, [products, selectedNetwork, selectedCategory, searchQuery, sortBy]);

  const handleSelectNetworkAndScroll = (network: AffiliateNetwork) => {
    setSelectedNetwork(network);
    const el = document.getElementById('catalog');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="flex-1">
      {/* Optional Slim Dismissible Top Notice Banner (<= 40px) */}
      {settings.bannerText && !bannerDismissed && (
        <div className="bg-emerald-950 text-emerald-50 text-xs px-5 py-2.5 flex items-center justify-center relative">
          <p className="text-center pr-8 truncate">{settings.bannerText}</p>
          <button
            type="button"
            aria-label="নোটিশ বন্ধ করুন"
            onClick={() => setBannerDismissed(true)}
            className="absolute right-4 p-1 text-emerald-200 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Section 1: Editorial Storefront Hero */}
      <section
        id="hero"
        className="border-b border-stone-200/80 bg-stone-50"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium text-emerald-800 tracking-wide mb-4">
                কিউরেটেড এফিলিয়েট সংগ্রহ
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-bold text-stone-900 leading-[1.2] tracking-tight mb-5">
                {settings.heroTitle}
              </h1>
              <p className="text-base text-stone-600 leading-relaxed mb-8 max-w-lg">
                {settings.heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-5">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>প্রোডাক্ট দেখুন</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
                <a
                  href="#networks"
                  className="text-sm font-medium text-stone-700 hover:text-stone-950 underline underline-offset-4 decoration-stone-300 hover:decoration-stone-800 transition-colors whitespace-nowrap shrink-0"
                >
                  পার্টনার নেটওয়ার্ক
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px] rounded-2xl overflow-hidden bg-stone-200 border border-stone-200/80">
                <img
                  src={HERO_IMAGE}
                  alt="নাফিসা সিলেক্ট বাছাইকৃত প্রোডাক্ট সংগ্রহ"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Curated Product Catalog */}
      <section id="catalog" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              বাছাইকৃত প্রোডাক্ট সমূহ
            </h2>
            <p className="text-sm text-stone-600 mt-1.5">
              যে কোনো প্রোডাক্টে ক্লিক করে বিস্তারিত জানুন অথবা সরাসরি অফিশিয়াল অফার পেজে যান।
            </p>
          </div>
          <p className="text-sm text-stone-500 tabular-nums whitespace-nowrap shrink-0">
            মোট {filteredProducts.length}টি পণ্য
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-stone-200">
          {/* Interactive Network Segmented Tabs */}
          <div
            role="tablist"
            aria-label="নেটওয়ার্ক ফিল্টার"
            className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto max-w-full"
          >
            {NETWORK_TABS.map((tab) => {
              const active = selectedNetwork === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedNetwork(tab)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab === 'All' ? 'সব নেটওয়ার্ক' : tab}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-60">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="পণ্য খুঁজুন..."
                aria-label="পণ্য খুঁজুন"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-emerald-800 transition-colors"
              />
            </div>

            {/* Category Select */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="ক্যাটাগরি নির্বাচন করুন"
              className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:border-emerald-800 cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'সব ক্যাটাগরি' : cat}
                </option>
              ))}
            </select>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
              }
              aria-label="সাজানোর ধরন"
              className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:border-emerald-800 cursor-pointer"
            >
              <option value="featured">বাছাইকৃত আগে</option>
              <option value="price-asc">দাম: কম থেকে বেশি</option>
              <option value="price-desc">দাম: বেশি থেকে কম</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-stone-200/70" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-stone-200 rounded" />
                  <div className="h-5 w-3/4 bg-stone-200 rounded" />
                  <div className="h-3 w-full bg-stone-100 rounded" />
                  <div className="h-9 w-full bg-stone-100 rounded mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center bg-white border border-stone-200 rounded-xl px-6">
            <h3 className="text-lg font-semibold text-stone-900 mb-2">
              এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি
            </h3>
            <p className="text-sm text-stone-600 mb-5">
              অন্য কোনো নেটওয়ার্ক বা সার্চ শব্দ ব্যবহার করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedNetwork('All');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-sm font-medium text-emerald-800 border border-emerald-800/30 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              সব ফিল্টার মুছুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {filteredProducts.map((product) => {
              const hasDiscount =
                typeof product.originalPrice === 'number' &&
                product.originalPrice > product.price;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Image Slot */}
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="aspect-[4/3] w-full bg-stone-100 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-800"
                    aria-label={`${product.title} বিস্তারিত দেখুন`}
                  >
                    <ProductImage
                      imageUrl={product.imageUrl}
                      title={product.title}
                      network={product.network}
                      category={product.category}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Card Body */}
                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-stone-500 mb-2">
                        <span className="font-medium text-emerald-800">
                          {product.network}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{product.category}</span>
                        {product.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-stone-700 font-medium shrink-0">
                              বিশেষ বাছাই
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="text-left w-full cursor-pointer"
                      >
                        <h3 className="text-base font-semibold text-stone-900 group-hover:text-emerald-900 transition-colors leading-snug mb-1.5 line-clamp-2">
                          {product.title}
                        </h3>
                      </button>

                      <p className="text-sm text-stone-600 leading-relaxed line-clamp-2">
                        {product.shortDescription}
                      </p>
                    </div>

                    {/* Price & Action Baseline */}
                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-lg font-semibold text-stone-900 tabular-nums font-display">
                          {formatPrice(product.price, product.currency)}
                        </span>
                        {hasDiscount && product.originalPrice && (
                          <span className="text-xs text-stone-400 line-through tabular-nums">
                            {formatPrice(product.originalPrice, product.currency)}
                          </span>
                        )}
                      </div>

                      <a
                        href={product.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        onClick={() => onAffiliateClick(product)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>অফার দেখুন</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Partner Networks & Selection Methodology */}
      <section
        id="networks"
        className="border-t border-stone-200 bg-white"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mb-3">
              যেসব এফিলিয়েট নেটওয়ার্ক থেকে পণ্য বাছাই করা হয়
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              প্রতিটি নেটওয়ার্কে আলাদা আলাদা খুঁজে সময় নষ্ট করার বদলে, এখানে শুধু নির্ভরযোগ্য ও কার্যকর অফারগুলো একত্রে সাজিয়ে রাখা হয়।
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-16 border-b border-stone-200">
            {NETWORK_NOTES.map((net) => (
              <div key={net.name} className="flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-stone-900 mb-2">
                    {net.label}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {net.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectNetworkAndScroll(net.name)}
                  className="text-xs font-medium text-emerald-800 hover:text-emerald-950 underline underline-offset-4 self-start cursor-pointer"
                >
                  {net.name} পণ্য দেখুন
                </button>
              </div>
            ))}
          </div>

          <div
            id="methodology"
            className="pt-16 grid grid-cols-1 md:grid-cols-3 gap-10"
          >
            <div>
              <p className="text-xs font-mono text-stone-400 mb-2">01.</p>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                মান ও রিভিউ যাচাই
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                শুধুমাত্র ভালো ব্যবহারকারী রেটিং, পরিষ্কার রিফান্ড নীতি এবং কার্যকর সাপোর্ট থাকা প্রোডাক্টগুলো তালিকায় যোগ করা হয়।
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-stone-400 mb-2">02.</p>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                সরাসরি অফিশিয়াল লিংক
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                কোনো মধ্যস্থতাকারী চেকআউট নয় — প্রতিটি বাটন আপনাকে সরাসরি মূল বিক্রেতার নিরাপদ HTTPS পেজে নিয়ে যাবে।
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-stone-400 mb-2">03.</p>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                স্বচ্ছ এফিলিয়েট নীতি
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {settings.affiliateDisclosure}
              </p>
            </div>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={activeProduct}
        disclosureText={settings.affiliateDisclosure}
        onClose={() => setActiveProduct(null)}
        onAffiliateClick={onAffiliateClick}
      />
    </main>
  );
}
