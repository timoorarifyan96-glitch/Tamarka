import { useState, useEffect } from 'react';
import {
  Sparkles,
  Clock,
  ChevronLeft,
  ShieldCheck,
  Smartphone,
  Handshake,
  ArrowDownLeft,
  Flame,
  ArrowLeft,
} from 'lucide-react';
import CategoryGrid from '../components/CategoryGrid';
import ProductCard, { ProductListItem } from '../components/ProductCard';
import { CATEGORIES, PRODUCTS, FEATURED_ADS } from '../lib/data';
import type { CategoryId, Product } from '../lib/types';

interface HomeViewProps {
  onOpenCategory: (id: CategoryId) => void;
  onOpenProduct: (p: Product) => void;
  onOpenSeller: (sellerName: string) => void;
}

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onViewAll?: () => void;
}

const PROMO_SLIDES = [
  {
    id: 1,
    badge: 'فرصت ویژه',
    title: 'تخفیف ویژه موبایل و لوازم برقی',
    subtitle: 'جدیدترین گوشی‌های آکبند با گارانتی معتبر در تامارکا',
    buttonText: 'مشاهده اجناس',
    category: 'electronics' as CategoryId,
    gradient: 'from-blue-900 via-indigo-800 to-amber-600',
    icon: Smartphone,
  },
  {
    id: 2,
    badge: 'ویژه دکان‌داران و شرکت‌ها',
    title: 'جایگاه تبلیغاتی کسب‌وکار شما در تامارکا',
    subtitle: 'محصولات خود را به هزاران خریدار در سراسر افغانستان معرفی کنید',
    buttonText: 'ثبت تبلیغ ویژه',
    category: null,
    gradient: 'from-emerald-900 via-teal-800 to-emerald-600',
    icon: Sparkles,
  },
  {
    id: 3,
    badge: 'خرید مطمئن',
    title: 'پرداخت امن و تحویل در سراسر ولایات',
    subtitle: 'پول شما تا زمان تحویل و تایید سالم بودن جنس نزد تامارکا امانت می‌ماند',
    buttonText: 'شروع خرید مطمئن',
    category: null,
    gradient: 'from-slate-900 via-purple-900 to-indigo-800',
    icon: ShieldCheck,
  },
];

function Section({ title, icon, children, onViewAll }: SectionProps) {
  return (
    <section className="animate-fade-up">
      <div className="flex items-center justify-between mb-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <span className="text-amberish-500">{icon}</span>
          {title}
        </h2>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="flex items-center gap-0.5 text-xs font-bold text-pine-600 hover:text-pine-700"
          >
            مشاهده همه
            <ChevronLeft size={14} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
export default function HomeView({ onOpenCategory, onOpenProduct, onOpenSeller }: HomeViewProps) {
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = PROMO_SLIDES[slideIndex];
  const SlideIcon = currentSlide.icon;

  const isAdFeatured = (p: Product) => p.featured || FEATURED_ADS.includes(p.title);

  const featured = PRODUCTS.filter(isAdFeatured);
  const latest = [...PRODUCTS].sort((a, b) => {
    const aFeat = isAdFeatured(a) ? 1 : 0;
    const bFeat = isAdFeatured(b) ? 1 : 0;
    if (bFeat !== aFeat) return bFeat - aFeat;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const scrollToFeatured = () => {
    const el = document.getElementById('featured-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-pine-800 via-pine-700 to-emerald-700 text-white p-5 sm:p-9 shadow-lg shadow-pine-900/15 animate-fade-up">
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 20%, #f5830f 0%, transparent 45%), radial-gradient(circle at 85% 85%, #34d399 0%, transparent 45%)',
          }}
        />

        <div className="absolute -left-10 -top-10 w-40 h-40 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute -right-8 -bottom-12 w-48 h-48 rounded-full bg-amberish-500/15 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amberish-500 to-orange-500 text-white text-xs font-extrabold shadow-sm mb-3">
              <Sparkles size={13} />
              بازار آنلاین افغانستان
            </span>
            <h1 className="text-2xl sm:text-4xl font-black leading-tight tracking-tight">
              هرچه می‌خواهی، از <span className="text-amberish-300">تامارکا</span> بخواه
            </h1>
            <p className="mt-2 text-xs sm:text-base text-pine-100/90 leading-6 sm:leading-7">
              بزرگ‌ترین بازار آنلاین افغانستان برای خرید و فروش مطمئن؛ از لوازم برقی و موبایل تا موتر و ملکیت.
            </p>

            <div className="mt-4">
              <button
                onClick={scrollToFeatured}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-pine-800 font-extrabold text-xs sm:text-sm shadow-md hover:bg-sand-50 active:scale-95 transition"
              >
                مشاهده پیشنهادهای ویژه
                <ArrowDownLeft size={16} className="text-amberish-600" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative mt-5 pt-4 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] sm:text-xs text-white/95">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-xl border border-white/10">
            <ShieldCheck size={16} className="text-amberish-300 shrink-0" />
            <span className="font-semibold">ضمانت بازگشت وجه در صورت مغایرت کالا</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-xl border border-white/10">
            <Smartphone size={16} className="text-amberish-300 shrink-0" />
            <span className="font-semibold">پرداخت امن و تحویل درب منزل</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-xl border border-white/10">
            <Handshake size={16} className="text-amberish-300 shrink-0" />
            <span className="font-semibold">هزاران آگهی فعال</span>
          </div>
        </div>
      </div>
            <div className="relative w-full overflow-hidden rounded-3xl shadow-md animate-fade-up">
        <div
          className={`bg-gradient-to-l ${currentSlide.gradient} text-white p-5 sm:p-7 transition-all duration-500 min-h-[155px] flex items-center justify-between gap-3`}
        >
          <div className="z-10 max-w-[72%] space-y-2">
            <span className="inline-block bg-white/20 backdrop-blur-sm text-amber-200 text-xs font-extrabold px-2.5 py-0.5 rounded-full">
              {currentSlide.badge}
            </span>
            <h3 className="text-base sm:text-xl font-extrabold leading-snug">
              {currentSlide.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/85 line-clamp-2 leading-5">
              {currentSlide.subtitle}
            </p>
            <div className="pt-1">
              <button
                onClick={() =>
                  currentSlide.category ? onOpenCategory(currentSlide.category) : scrollToFeatured()
                }
                className="inline-flex items-center gap-1.5 bg-white text-gray-900 hover:bg-gray-100 active:scale-95 text-xs sm:text-sm font-extrabold px-4 py-1.5 rounded-xl shadow transition"
              >
                <span>{currentSlide.buttonText}</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/15 shrink-0">
            <SlideIcon className="w-11 h-11 sm:w-16 sm:h-16 text-amber-300" />
          </div>
        </div>

        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
          {PROMO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlideIndex(idx)}
              aria-label={`اسلاید ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                slideIndex === idx ? 'w-5 bg-white' : 'w-2 bg-white/45'
              }`}
            />
          ))}
        </div>
      </div>

      <Section title="دسته‌بندی‌ها" icon={<Sparkles size={20} />}>
        <CategoryGrid categories={CATEGORIES} onOpenCategory={onOpenCategory} />
      </Section>

      <div
        id="featured-section"
        className="rounded-3xl bg-gradient-to-br from-pine-700 to-pine-800 p-4 sm:p-6 shadow-md animate-fade-up"
      >
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-white">
            <span className="w-7 h-7 rounded-lg bg-amberish-500 text-white flex items-center justify-center">
              <Flame size={17} />
            </span>
            پیشنهادهای ویژه تامارکا
          </h2>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15 text-amberish-300">
            برگزیده امروز
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {featured.slice(0, 6).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onClick={() => onOpenProduct(p)}
              onOpenSeller={onOpenSeller}
            />
          ))}
        </div>
      </div>

      <Section title="آگهی‌های جدید" icon={<Clock size={20} />}>
        <div className="grid sm:grid-cols-2 gap-3">
          {latest.slice(0, 8).map((p) => (
            <ProductListItem key={p.id} product={p} onClick={() => onOpenProduct(p)} />
          ))}
        </div>
      </Section>

      <div className="rounded-2xl bg-gradient-to-r from-amberish-50 to-sand-100 border border-amberish-200/70 p-5 text-center">
        <p className="text-sm font-extrabold text-ink">آیا چیزی برای فروش دارید؟</p>
        <p className="text-xs text-ink/70 mt-1 leading-6">
          آگهی خود را رایگان در تامارکا ثبت کنید و در تمام افغانستان مشتری پیدا کنید.
        </p>
      </div>
    </div>
  );
}

