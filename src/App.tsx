import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Storefront } from './components/Storefront';
import { PREVIEW_PRODUCTS } from './data/starterProducts';
import { auth, db, isPermissionDeniedError, testConnection } from './firebase';
import {
  DEFAULT_SITE_SETTINGS,
  type Product,
  type SiteSettings,
} from './types';

function readInitialView(): 'store' | 'admin' {
  if (typeof window === 'undefined') return 'store';
  return window.location.hash === '#/admin' ? 'admin' : 'store';
}

export default function App() {
  const [activeView, setActiveView] = useState<'store' | 'admin'>(readInitialView);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [usingLiveFirestore, setUsingLiveFirestore] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const navigateView = useCallback((view: 'store' | 'admin') => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.location.hash = view === 'admin' ? '#/admin' : '#/';
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(readInitialView());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    testConnection().catch(() => {});
    return unsub;
  }, []);

  const loadStoreData = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const settingsSnap = await getDoc(doc(db, 'siteSettings', 'config'));
      if (settingsSnap.exists()) {
        const data = settingsSnap.data() as Partial<SiteSettings>;
        setSettings({
          storeName: data.storeName || DEFAULT_SITE_SETTINGS.storeName,
          heroTitle: data.heroTitle || DEFAULT_SITE_SETTINGS.heroTitle,
          heroSubtitle: data.heroSubtitle || DEFAULT_SITE_SETTINGS.heroSubtitle,
          bannerText: data.bannerText ?? '',
          affiliateDisclosure:
            data.affiliateDisclosure || DEFAULT_SITE_SETTINGS.affiliateDisclosure,
          contactEmail: data.contactEmail ?? DEFAULT_SITE_SETTINGS.contactEmail,
        });
      }
    } catch (err) {
      if (!isPermissionDeniedError(err)) {
        console.warn('Settings fetch fallback:', err);
      }
    }

    try {
      const q = query(
        collection(db, 'products'),
        where('isActive', '==', true),
        limit(60)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const list: Product[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        setProducts(list);
        setUsingLiveFirestore(true);
      } else {
        setProducts(PREVIEW_PRODUCTS);
        setUsingLiveFirestore(false);
      }
    } catch (err) {
      if (!isPermissionDeniedError(err)) {
        console.warn('Products fetch fallback:', err);
      }
      setProducts(PREVIEW_PRODUCTS);
      setUsingLiveFirestore(false);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    loadStoreData();
  }, [loadStoreData]);

  const handleAffiliateClick = useCallback(
    (product: Product) => {
      if (!usingLiveFirestore) return;
      const clickId = `clk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      setDoc(doc(db, 'affiliateClicks', clickId), {
        productId: product.id,
        network: product.network,
        createdAt: serverTimestamp(),
      }).catch(() => {
        // Never block outbound affiliate navigation if logging fails
      });
    },
    [usingLiveFirestore]
  );

  const handleJumpToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
        <Header
          storeName={settings.storeName}
          activeView={activeView}
          onNavigateView={navigateView}
          onJumpToSection={handleJumpToSection}
        />

        {activeView === 'admin' ? (
          <AdminPanel
            user={user}
            authReady={authReady}
            settings={settings}
            onSettingsUpdated={setSettings}
            onProductsChanged={loadStoreData}
          />
        ) : (
          <Storefront
            products={products}
            settings={settings}
            loading={loadingProducts}
            onAffiliateClick={handleAffiliateClick}
          />
        )}

        <Footer
          settings={settings}
          onOpenAdmin={() => {
            navigateView('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onJumpToCatalog={() => {
            if (activeView !== 'store') {
              navigateView('store');
              setTimeout(() => handleJumpToSection('catalog'), 80);
            } else {
              handleJumpToSection('catalog');
            }
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
