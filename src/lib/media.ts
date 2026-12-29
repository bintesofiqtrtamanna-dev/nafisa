import heroCuratedDesk from '../assets/images/hero_curated_desk_1798565267583.jpg';
import amazonAudio from '../assets/images/product_amazon_audio_1798565267688.jpg';
import amazonSmartwatch from '../assets/images/product_amazon_smartwatch_1798565267525.jpg';
import jvzooSoftware from '../assets/images/product_jvzoo_software_1798565266432.jpg';
import adcomboSkincare from '../assets/images/product_adcombo_skincare_1798565268724.jpg';
import warriorplusGuide from '../assets/images/product_warriorplus_guide_1798565267607.jpg';

export const HERO_IMAGE = heroCuratedDesk;

export const BUNDLED_IMAGE_PRESETS = [
  { key: 'asset:amazon_audio', label: 'ওয়্যারলেস হেডফোন', src: amazonAudio },
  { key: 'asset:amazon_smartwatch', label: 'স্মার্টওয়াচ', src: amazonSmartwatch },
  { key: 'asset:jvzoo_software', label: 'সফটওয়্যার ল্যাপটপ', src: jvzooSoftware },
  { key: 'asset:adcombo_skincare', label: 'স্কিনকেয়ার সিরাম', src: adcomboSkincare },
  { key: 'asset:warriorplus_guide', label: 'গাইড ও প্লেবুক', src: warriorplusGuide },
  { key: 'asset:hero_desk', label: 'লাইফস্টাইল ডেস্ক', src: heroCuratedDesk },
] as const;

const ASSET_MAP: Record<string, string> = Object.fromEntries(
  BUNDLED_IMAGE_PRESETS.map((item) => [item.key, item.src])
);

export function resolveProductImage(imageUrl: string | undefined): string | null {
  if (!imageUrl) return null;
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('asset:')) {
    return ASSET_MAP[trimmed] ?? null;
  }
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  return null;
}
