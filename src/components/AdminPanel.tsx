import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { STARTER_PRODUCTS } from '../data/starterProducts';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isPermissionDeniedError,
  isVerifiedAdminEmail,
  OperationType,
} from '../firebase';
import { FIRESTORE_RULES_TEXT } from '../lib/firestoreRulesText';
import { formatPrice, sanitizeSiteSettings } from '../lib/validation';
import {
  AFFILIATE_NETWORKS,
  VALIDATION_LIMITS,
  type AffiliateClick,
  type Product,
  type ProductInput,
  type SiteSettings,
} from '../types';
import { AdminProductForm } from './AdminProductForm';
import { ProductImage } from './ProductImage';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  settings: SiteSettings;
  onSettingsUpdated: (next: SiteSettings) => void;
  onProductsChanged: () => void;
}

export function AdminPanel({
  user,
  authReady,
  settings,
  onSettingsUpdated,
  onProductsChanged,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'settings' | 'setup'>('products');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [clicks, setClicks] = useState<AffiliateClick[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedRules, setCopiedRules] = useState(false);

  // Settings form state
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const isAuthorized = isVerifiedAdminEmail(user);

  const loadAdminData = useCallback(async () => {
    if (!isAuthorized) return;
    setDataLoading(true);
    setDataError('');
    try {
      const productsSnap = await getDocs(
        query(collection(db, 'products'), limit(100))
      );
      const list: Product[] = productsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Product, 'id'>),
      }));
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
      setAdminProducts(list);

      try {
        const clicksSnap = await getDocs(
          query(collection(db, 'affiliateClicks'), limit(200))
        );
        const clickList: AffiliateClick[] = clicksSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AffiliateClick, 'id'>),
        }));
        setClicks(clickList);
      } catch (clickErr) {
        if (!isPermissionDeniedError(clickErr)) {
          console.error('Click analytics fetch failed:', clickErr);
        }
        setClicks([]);
      }
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        setDataError(
          'ফায়ারবেস Firestore রুলস এখনো সেট করা হয়নি বা পারমিশন পাওয়া যায়নি। "ফায়ারবেস ও GitHub সেটআপ" ট্যাব থেকে রুলস কপি করে আপনার Firebase Console-এ Publish করুন।'
        );
      } else {
        setDataError('ডাটা লোড করতে সমস্যা হয়েছে। আপনার ইন্টারনেট সংযোগ ও Firebase কনফিগারেশন যাচাই করুন।');
      }
    } finally {
      setDataLoading(false);
    }
  }, [isAuthorized]);

  useEffect(() => {
    if (authReady && isAuthorized) {
      loadAdminData();
    }
  }, [authReady, isAuthorized, loadAdminData]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('লগইন পপআপটি বন্ধ করা হয়েছে। আবার চেষ্টা করুন।');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'এই ডোমেইনটি Firebase Authentication -> Authorized domains তালিকায় যোগ করা হয়নি।'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Firebase Console-এ Google Sign-In প্রোভাইডারটি এখনো চালু (Enable) করা হয়নি।'
        );
      } else {
        setAuthError('Google লগইন সম্পন্ন করা যায়নি। দয়া করে আবার চেষ্টা করুন।');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAdminProducts([]);
    setClicks([]);
    setDataError('');
  };

  const handleSaveProduct = async (data: ProductInput, existingId?: string) => {
    if (!user || !isAuthorized) return;
    setSaving(true);
    try {
      if (existingId) {
        const ref = doc(db, 'products', existingId);
        const payload: Record<string, unknown> = {
          title: data.title,
          shortDescription: data.shortDescription,
          description: data.description,
          network: data.network,
          category: data.category,
          price: data.price,
          currency: data.currency,
          affiliateUrl: data.affiliateUrl,
          imageUrl: data.imageUrl,
          featured: data.featured,
          isActive: data.isActive,
          highlights: data.highlights,
          updatedAt: serverTimestamp(),
        };
        if (data.originalPrice !== undefined) {
          payload.originalPrice = data.originalPrice;
        }
        if (data.rating !== undefined) {
          payload.rating = data.rating;
        }
        await updateDoc(ref, payload);
        showToast('success', 'প্রোডাক্ট সফলভাবে আপডেট হয়েছে।');
      } else {
        const newId = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const ref = doc(db, 'products', newId);
        const payload: Record<string, unknown> = {
          title: data.title,
          shortDescription: data.shortDescription,
          description: data.description,
          network: data.network,
          category: data.category,
          price: data.price,
          currency: data.currency,
          affiliateUrl: data.affiliateUrl,
          imageUrl: data.imageUrl,
          featured: data.featured,
          isActive: data.isActive,
          highlights: data.highlights,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (data.originalPrice !== undefined) {
          payload.originalPrice = data.originalPrice;
        }
        if (data.rating !== undefined) {
          payload.rating = data.rating;
        }
        await setDoc(ref, payload);
        showToast('success', 'নতুন প্রোডাক্ট সফলভাবে যোগ করা হয়েছে।');
      }

      setFormOpen(false);
      setEditingProduct(null);
      await loadAdminData();
      onProductsChanged();
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        showToast(
          'error',
          'অনুমতি নেই। Firestore Rules সঠিকভাবে Publish করা হয়েছে কিনা যাচাই করুন।'
        );
      } else {
        showToast('error', 'সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।');
      }
      handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'products');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    if (!isAuthorized) return;
    try {
      await updateDoc(doc(db, 'products', product.id), {
        isActive: !product.isActive,
        updatedAt: serverTimestamp(),
      });
      showToast(
        'success',
        !product.isActive ? 'প্রোডাক্ট স্টোরে প্রকাশিত হয়েছে।' : 'প্রোডাক্টটি ড্রাফট করা হয়েছে।'
      );
      await loadAdminData();
      onProductsChanged();
    } catch (error) {
      showToast('error', 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
      handleFirestoreError(error, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!isAuthorized) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      setConfirmDeleteId(null);
      showToast('success', 'প্রোডাক্ট মুছে ফেলা হয়েছে।');
      await loadAdminData();
      onProductsChanged();
    } catch (error) {
      showToast('error', 'প্রোডাক্ট মুছে ফেলা যায়নি।');
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const handleSeedStarterProducts = async () => {
    if (!user || !isAuthorized) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      STARTER_PRODUCTS.forEach((item) => {
        const ref = doc(db, 'products', item.slug);
        const payload: Record<string, unknown> = {
          title: item.title,
          shortDescription: item.shortDescription,
          description: item.description,
          network: item.network,
          category: item.category,
          price: item.price,
          currency: item.currency,
          affiliateUrl: item.affiliateUrl,
          imageUrl: item.imageUrl,
          featured: item.featured,
          isActive: item.isActive,
          highlights: item.highlights,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (item.originalPrice !== undefined) {
          payload.originalPrice = item.originalPrice;
        }
        if (item.rating !== undefined) {
          payload.rating = item.rating;
        }
        batch.set(ref, payload);
      });
      await batch.commit();
      showToast('success', '৬টি নমুনা প্রোডাক্ট সফলভাবে Firestore-এ যোগ করা হয়েছে।');
      await loadAdminData();
      onProductsChanged();
    } catch (error) {
      showToast(
        'error',
        'নমুনা প্রোডাক্ট যোগ করা যায়নি। Firestore Rules Publish করা আছে কিনা যাচাই করুন।'
      );
      console.error(error);
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) return;
    const validation = sanitizeSiteSettings(draftSettings);
    if (!validation.valid || !validation.data) {
      showToast('error', validation.error || 'তথ্যগুলো সঠিকভাবে পূরণ করুন।');
      return;
    }

    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'siteSettings', 'config'), {
        ...validation.data,
        updatedAt: serverTimestamp(),
      });
      onSettingsUpdated(validation.data);
      showToast('success', 'স্টোর সেটিংস সফলভাবে সংরক্ষণ হয়েছে।');
    } catch (error) {
      showToast('error', 'সেটিংস সংরক্ষণ করা যায়নি। Firestore Rules যাচাই করুন।');
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/config');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_TEXT);
      setCopiedRules(true);
      showToast('success', 'Firestore Rules ক্লিপবোর্ডে কপি করা হয়েছে।');
      window.setTimeout(() => setCopiedRules(false), 2500);
    } catch {
      showToast('error', 'কপি করা যায়নি। নিচের বক্স থেকে ম্যানুয়ালি সিলেক্ট করে কপি করুন।');
    }
  };

  const handleDownloadRules = () => {
    const blob = new Blob([FIRESTORE_RULES_TEXT], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'firestore.rules';
    a.click();
    URL.revokeObjectURL(url);
  };

  const clicksByProduct = useMemo(() => {
    const map: Record<string, number> = {};
    clicks.forEach((c) => {
      map[c.productId] = (map[c.productId] || 0) + 1;
    });
    return map;
  }, [clicks]);

  const networkBreakdown = useMemo(() => {
    const map: Record<string, { products: number; clicks: number }> = {};
    AFFILIATE_NETWORKS.forEach((net) => {
      map[net] = { products: 0, clicks: 0 };
    });
    adminProducts.forEach((p) => {
      if (map[p.network]) map[p.network].products += 1;
    });
    clicks.forEach((c) => {
      if (map[c.network]) map[c.network].clicks += 1;
    });
    return AFFILIATE_NETWORKS.map((net) => ({
      network: net,
      products: map[net].products,
      clicks: map[net].clicks,
    })).filter((row) => row.products > 0 || row.clicks > 0 || row.network !== 'Other');
  }, [adminProducts, clicks]);

  const activeCount = adminProducts.filter((p) => p.isActive).length;
  const maxNetworkCount = Math.max(
    1,
    ...networkBreakdown.map((n) => n.products)
  );

  // Loading auth state
  if (!authReady) {
    return (
      <main className="flex-1 flex items-center justify-center py-24 px-6">
        <p className="text-sm text-stone-500">অ্যাডমিন সেশন যাচাই করা হচ্ছে...</p>
      </main>
    );
  }

  // Not signed in -> Calm Google Sign-In Gate
  if (!user) {
    return (
      <main className="flex-1 flex items-center justify-center py-20 px-5">
        <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-8">
          <p className="text-xs font-medium text-emerald-800 mb-2">
            সংরক্ষিত অ্যাডমিন এলাকা
          </p>
          <h1 className="text-2xl font-bold text-stone-900 mb-3">
            অ্যাডমিন প্যানেলে লগইন করুন
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed mb-6">
            নিরাপত্তার জন্য এই অ্যাডমিন প্যানেলটি শুধুমাত্র অনুমোদিত Gmail অ্যাকাউন্ট (
            <span className="font-mono text-xs text-stone-800">{ADMIN_EMAIL}</span>
            ) দিয়ে প্রবেশ করা যাবে। অন্য কোনো অ্যাকাউন্ট থেকে প্রোডাক্ট বা সেটিংস দেখা যাবে না।
          </p>

          {authError && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="w-full py-3 px-5 bg-stone-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {signingIn ? 'লগইন হচ্ছে...' : 'Google দিয়ে লগইন করুন'}
          </button>
        </div>
      </main>
    );
  }

  // Signed in with WRONG or unverified Gmail -> Strict Access Denied Screen
  if (!isAuthorized) {
    return (
      <main className="flex-1 flex items-center justify-center py-20 px-5">
        <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center text-red-700">
            <ShieldAlert className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <h1 className="text-xl font-bold text-stone-900 mb-2">
            প্রবেশাধিকার সংরক্ষিত
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed mb-5">
            আপনি <span className="font-mono text-xs text-stone-900">{user.email}</span> দিয়ে লগইন করেছেন। এই অ্যাডমিন প্যানেলটি শুধুমাত্র নির্ধারিত মালিকের ভেরিফায়েড Gmail অ্যাকাউন্টের জন্য সীমাবদ্ধ।
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>লগআউট করুন</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-10 lg:py-12">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-stone-200">
        <div>
          <p className="text-xs font-medium text-emerald-800 mb-1">
            অ্যাডমিন ড্যাশবোর্ড · {user.email}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
            স্টোর ব্যবস্থাপনা
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'products' && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন প্রোডাক্ট</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-stone-300 text-stone-700 hover:bg-stone-100 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>লগআউট</span>
          </button>
        </div>
      </div>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`mb-6 px-4 py-3 rounded-lg border text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Admin Segmented Tabs */}
      <div
        role="tablist"
        aria-label="অ্যাডমিন সেকশন"
        className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg mb-8 overflow-x-auto max-w-full"
      >
        {[
          { id: 'products', label: 'প্রোডাক্টসমূহ' },
          { id: 'settings', label: 'স্টোর সেটিংস' },
          { id: 'setup', label: 'ফায়ারবেস ও GitHub সেটআপ' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as 'products' | 'settings' | 'setup')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Products Management */}
      {activeTab === 'products' && (
        <div className="space-y-8">
          {/* 4-Column KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs text-stone-500 mb-1.5">মোট প্রোডাক্ট</p>
              <p className="text-2xl font-bold text-stone-900 tabular-nums font-display">
                {adminProducts.length}
              </p>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs text-stone-500 mb-1.5">স্টোরে প্রকাশিত</p>
              <p className="text-2xl font-bold text-emerald-800 tabular-nums font-display">
                {activeCount}
              </p>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs text-stone-500 mb-1.5">মোট অফার ক্লিক</p>
              <p className="text-2xl font-bold text-stone-900 tabular-nums font-display">
                {clicks.length}
              </p>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs text-stone-500 mb-1.5">নেটওয়ার্ক সংখ্যা</p>
              <p className="text-2xl font-bold text-stone-900 tabular-nums font-display">
                {new Set(adminProducts.map((p) => p.network)).size}
              </p>
            </div>
          </div>

          {dataError && (
            <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="leading-relaxed">{dataError}</p>
              <button
                type="button"
                onClick={() => setActiveTab('setup')}
                className="px-4 py-2 bg-amber-900 text-white text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                রুলস দেখুন
              </button>
            </div>
          )}

          {/* Product Table */}
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            {dataLoading ? (
              <div className="p-10 text-center text-sm text-stone-500">
                Firestore থেকে প্রোডাক্ট লোড হচ্ছে...
              </div>
            ) : adminProducts.length === 0 ? (
              <div className="p-10 text-center space-y-4">
                <h2 className="text-lg font-semibold text-stone-900">
                  এখনো Firestore-এ কোনো প্রোডাক্ট যোগ করা হয়নি
                </h2>
                <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                  আপনি সরাসরি নতুন এফিলিয়েট প্রোডাক্ট যোগ করতে পারেন, অথবা এক ক্লিকে ৬টি নমুনা প্রোডাক্ট ইমপোর্ট করে পরে নিজের এফিলিয়েট লিংক বসিয়ে নিতে পারেন।
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedStarterProducts}
                    className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-medium rounded-lg cursor-pointer"
                  >
                    {seeding ? 'যোগ হচ্ছে...' : '৬টি নমুনা প্রোডাক্ট যোগ করুন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setFormOpen(true);
                    }}
                    className="px-4 py-2.5 border border-stone-300 text-stone-800 hover:bg-stone-50 text-sm font-medium rounded-lg cursor-pointer"
                  >
                    নিজে প্রোডাক্ট লিখুন
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-600">
                      <th className="py-3.5 px-5">প্রোডাক্ট</th>
                      <th className="py-3.5 px-4">নেটওয়ার্ক</th>
                      <th className="py-3.5 px-4">মূল্য</th>
                      <th className="py-3.5 px-4">ক্লিক</th>
                      <th className="py-3.5 px-4">অবস্থা</th>
                      <th className="py-3.5 px-5 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-sm">
                    {adminProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-stone-50/70 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5 min-w-[220px]">
                            <div className="w-12 h-10 rounded-md overflow-hidden bg-stone-100 shrink-0">
                              <ProductImage
                                imageUrl={product.imageUrl}
                                title={product.title}
                                network={product.network}
                                category={product.category}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-stone-900 truncate max-w-[260px]">
                                {product.title}
                              </p>
                              <p className="text-xs text-stone-500 truncate max-w-[260px]">
                                {product.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                          {product.network}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-stone-900 tabular-nums whitespace-nowrap">
                          {formatPrice(product.price, product.currency)}
                        </td>
                        <td className="py-3.5 px-4 text-stone-700 tabular-nums font-mono text-xs whitespace-nowrap">
                          {clicksByProduct[product.id] ?? 0}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(product)}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                              product.isActive ? 'text-emerald-800' : 'text-stone-500'
                            }`}
                          >
                            {product.isActive ? (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>প্রকাশিত</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>ড্রাফট</span>
                              </>
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={product.affiliateUrl}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              title="লিংক যাচাই করুন"
                              className="p-2 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <button
                              type="button"
                              title="এডিট করুন"
                              onClick={() => {
                                setEditingProduct(product);
                                setFormOpen(true);
                              }}
                              className="p-2 text-stone-500 hover:text-emerald-800 rounded-lg hover:bg-stone-100 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteId === product.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="px-2.5 py-1 bg-red-700 text-white text-xs font-medium rounded cursor-pointer"
                                >
                                  মুছুন
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 text-stone-600 text-xs hover:text-stone-900 cursor-pointer"
                                >
                                  না
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                title="মুছে ফেলুন"
                                onClick={() => setConfirmDeleteId(product.id)}
                                className="p-2 text-stone-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Network Distribution Breakdown */}
          {adminProducts.length > 0 && (
            <div className="bg-white border border-stone-200 rounded-xl p-6">
              <h2 className="text-base font-semibold text-stone-900 mb-5">
                নেটওয়ার্ক অনুযায়ী প্রোডাক্ট ও ক্লিক পরিসংখ্যান
              </h2>
              <div className="space-y-4">
                {networkBreakdown.map((item) => (
                  <div key={item.network} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-stone-800">{item.network}</span>
                      <span className="text-xs text-stone-500 tabular-nums font-mono">
                        {item.products} পণ্য · {item.clicks} ক্লিক
                      </span>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-800 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.round((item.products / maxNetworkCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Store Settings */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-2xl bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-lg font-bold text-stone-900 pb-3 border-b border-stone-100">
            স্টোরের লেখা ও এফিলিয়েট ডিসক্লোজার
          </h2>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              স্টোরের নাম
            </label>
            <input
              type="text"
              required
              maxLength={VALIDATION_LIMITS.storeNameMax}
              value={draftSettings.storeName}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, storeName: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              হিরো মূল শিরোনাম
            </label>
            <input
              type="text"
              required
              maxLength={VALIDATION_LIMITS.heroTitleMax}
              value={draftSettings.heroTitle}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, heroTitle: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              হিরো উপশিরোনাম
            </label>
            <textarea
              rows={3}
              required
              maxLength={VALIDATION_LIMITS.heroSubtitleMax}
              value={draftSettings.heroSubtitle}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, heroSubtitle: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              উপরের নোটিশ ব্যানার (ঐচ্ছিক — ফাঁকা রাখলে দেখাবে না)
            </label>
            <input
              type="text"
              maxLength={VALIDATION_LIMITS.bannerTextMax}
              value={draftSettings.bannerText}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, bannerText: e.target.value })
              }
              placeholder="যেমন: নতুন Amazon ও JVZoo অফার যোগ করা হয়েছে।"
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              এফিলিয়েট ডিসক্লোজার (Amazon Associates-এর জন্য গুরুত্বপূর্ণ)
            </label>
            <textarea
              rows={3}
              required
              maxLength={VALIDATION_LIMITS.disclosureMax}
              value={draftSettings.affiliateDisclosure}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  affiliateDisclosure: e.target.value,
                })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              যোগাযোগের ইমেইল
            </label>
            <input
              type="email"
              maxLength={VALIDATION_LIMITS.contactEmailMax}
              value={draftSettings.contactEmail}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, contactEmail: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-emerald-800"
            />
          </div>

          <div className="pt-3 flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {savingSettings ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ করুন'}
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Firebase Rules & GitHub Pages Hosting Setup */}
      {activeTab === 'setup' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
              <h2 className="text-base font-bold text-stone-900">
                ১. Firebase সেটআপ চেকলিস্ট (nafisa-fe3d1)
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-stone-700 leading-relaxed">
                <li>
                  Firebase Console-এ গিয়ে <strong>Authentication → Sign-in method</strong> থেকে <strong>Google</strong> প্রোভাইডার চালু (Enable) করুন।
                </li>
                <li>
                  <strong>Authentication → Settings → Authorized domains</strong>-এ আপনার GitHub Pages ডোমেইন (<code className="font-mono text-xs">username.github.io</code>) যোগ করুন।
                </li>
                <li>
                  <strong>Firestore Database</strong> তৈরি করে <strong>Rules</strong> ট্যাবে নিচের রুলস পেস্ট করে <strong>Publish</strong> বাটনে ক্লিক করুন।
                </li>
                <li>
                  এই রুলস শুধুমাত্র ভেরিফায়েড Gmail <code className="font-mono text-xs">{ADMIN_EMAIL}</code>-কে লেখা/এডিটের অনুমতি দেয়।
                </li>
              </ol>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
              <h2 className="text-base font-bold text-stone-900">
                ২. GitHub Pages হোস্টিং গাইড
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-stone-700 leading-relaxed">
                <li>
                  আপনার এই প্রোজেক্টটি একটি নতুন GitHub Repository-তে পুশ করুন। প্রোজেক্টে ইতিমধ্যে <code className="font-mono text-xs">.github/workflows/deploy.yml</code> ফাইল প্রস্তুত করা আছে।
                </li>
                <li>
                  GitHub Repository-তে <strong>Settings → Pages</strong>-এ যান এবং <strong>Source</strong> হিসেবে <strong>GitHub Actions</strong> নির্বাচন করুন।
                </li>
                <li>
                  <code className="font-mono text-xs">main</code> ব্রাঞ্চে যেকোনো পরিবর্তন পুশ করলেই ওয়েবসাইটটি স্বয়ংক্রিয়ভাবে বিল্ড হয়ে লাইভ হয়ে যাবে।
                </li>
                <li>
                  Firebase Console-এ লাইভ ডোমেইনটি Authorized Domains-এ যুক্ত করতে ভুলবেন না।
                </li>
              </ol>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  নিরাপদ firestore.rules ফাইল
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  মালিকের Gmail ({ADMIN_EMAIL}) ছাড়া অন্য কেউ প্রোডাক্ট বা সেটিংস পরিবর্তন করতে পারবে না।
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyRules}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  {copiedRules ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRules ? 'কপি হয়েছে' : 'কপি করুন'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadRules}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ডাউনলোড</span>
                </button>
              </div>
            </div>
            <pre className="p-6 text-xs font-mono text-stone-200 bg-stone-950 overflow-x-auto max-h-[480px] leading-relaxed">
              <code>{FIRESTORE_RULES_TEXT}</code>
            </pre>
          </div>
        </div>
      )}

      {formOpen && (
        <AdminProductForm
          initialProduct={editingProduct}
          saving={saving}
          onClose={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
        />
      )}
    </main>
  );
}
