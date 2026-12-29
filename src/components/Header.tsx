import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  storeName: string;
  activeView: 'store' | 'admin';
  onNavigateView: (view: 'store' | 'admin') => void;
  onJumpToSection: (sectionId: string) => void;
}

export function Header({
  storeName,
  activeView,
  onNavigateView,
  onJumpToSection,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (activeView !== 'store') {
      onNavigateView('store');
      setTimeout(() => {
        onJumpToSection(sectionId);
      }, 60);
    } else {
      onJumpToSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-stone-50/95 backdrop-blur-sm border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigateView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 rounded-sm"
        >
          {storeName}
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('hero')}
            className="hover:text-stone-900 hover:underline underline-offset-8 decoration-stone-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            হোম
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('catalog')}
            className="hover:text-stone-900 hover:underline underline-offset-8 decoration-stone-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            সব পণ্য
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('networks')}
            className="hover:text-stone-900 hover:underline underline-offset-8 decoration-stone-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            নেটওয়ার্ক
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('methodology')}
            className="hover:text-stone-900 hover:underline underline-offset-8 decoration-stone-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            নির্বাচন পদ্ধতি
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateView(activeView === 'admin' ? 'store' : 'admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${
              activeView === 'admin'
                ? 'bg-stone-900 text-white hover:bg-stone-800'
                : 'bg-emerald-800 text-white hover:bg-emerald-900'
            }`}
          >
            {activeView === 'admin' ? 'স্টোর দেখুন' : 'অ্যাডমিন'}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-stone-700 hover:text-stone-900 rounded-lg cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-5 py-3 flex flex-col gap-1">
          {[
            { id: 'hero', label: 'হোম' },
            { id: 'catalog', label: 'সব পণ্য' },
            { id: 'networks', label: 'নেটওয়ার্ক' },
            { id: 'methodology', label: 'নির্বাচন পদ্ধতি' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="w-full text-left py-2.5 text-sm font-medium text-stone-700 hover:text-emerald-900 border-b border-stone-100 last:border-none cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
