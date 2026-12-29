import type { SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  onOpenAdmin: () => void;
  onJumpToCatalog: () => void;
}

export function Footer({
  settings,
  onOpenAdmin,
  onJumpToCatalog,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-stone-100 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-stone-200">
          <div className="md:col-span-7">
            <p className="text-lg font-bold text-stone-900 mb-2">
              {settings.storeName}
            </p>
            <p className="text-xs text-stone-600 leading-relaxed max-w-xl">
              {settings.affiliateDisclosure}
            </p>
          </div>
          <div className="md:col-span-5 flex flex-col sm:flex-row md:justify-end gap-6 text-sm text-stone-600">
            <button
              type="button"
              onClick={onJumpToCatalog}
              className="hover:text-stone-900 text-left cursor-pointer whitespace-nowrap self-start"
            >
              সব পণ্য
            </button>
            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="hover:text-stone-900 whitespace-nowrap self-start"
              >
                যোগাযোগ
              </a>
            )}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-emerald-800 text-left cursor-pointer whitespace-nowrap self-start"
            >
              অ্যাডমিন প্যানেল
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-500">
          <p>
            © {year} {settings.storeName}। সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p>Amazon · JVZoo · AdCombo · WarriorPlus</p>
        </div>
      </div>
    </footer>
  );
}
