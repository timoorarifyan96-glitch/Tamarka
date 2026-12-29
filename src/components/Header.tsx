import { useState } from 'react';
import { Search, MapPin, Camera, Menu, X, ShoppingCart, LogIn, Download } from 'lucide-react';
import Logo from './Logo';
import { CATEGORIES, CITIES } from '../lib/data';
import { useCart } from '../lib/cart';
import { useAuth } from '../lib/auth';
import type { CategoryId } from '../lib/types';

const APK_DOWNLOAD_URL = 'https://github.com/timoorarifyan96-glitch/bazarak-afghan/releases/download/v1.0.0/tamarka.apk';
const APK_BACKUP_URL = 'https://drive.usercontent.google.com/download?id=15QtzzBUwQCTbkSalUEqWl0JarFHvgXBy&export=download&confirm=t';
const handleAppDownload = (e: React.MouseEvent<HTMLAnchorElement>, url: string) => {
  const ua = navigator.userAgent || '';
  const isInAppBrowser = /FBAN|FBAV|Instagram|WhatsApp|Telegram|imo|Line|Snapchat|wv/i.test(ua);
  if (isInAppBrowser && /Android/i.test(ua)) {
    e.preventDefault();
    navigator.clipboard?.writeText(url);
    alert('برای دانلود مستقیم برنامه تامارکا:\n\n۱. روی سه‌نقطه (⋮) گوشه بالا بزنید و گزینه «باز کردن در مرورگر / Open in Chrome» را انتخاب کنید.\n\n(لینک دانلود نیز کپی شد و می‌توانید در کروم Paste کنید)');
  }
};
interface HeaderProps {
  searchQuery: string;
  onSearch: (q: string) => void;
  selectedCity: string;
  onCityChange: (city: string) => void;
  onNavigateHome: () => void;
  onOpenCategory: (id: CategoryId) => void;
  onAddProduct: () => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenMyListings: () => void;
}

export default function Header({
  searchQuery,
  onSearch,
  selectedCity,
  onCityChange,
  onNavigateHome,
  onOpenCategory,
  onAddProduct,
  onOpenCart,
  onOpenAuth,
  onOpenMyListings,
}: HeaderProps) {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(localQuery.trim());
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-sand-200 shadow-sm">
      {/* top row */}
      <div className="max-w-6xl mx-auto px-4 pt-3 pb-2.5">
        <div className="flex items-center justify-between lg:justify-start gap-3">
          <button
            onClick={() => {
              onNavigateHome();
              setMenuOpen(false);
            }}
            className="shrink-0 active:scale-95 transition-transform"
            aria-label="تامارکا - صفحه اصلی"
          >
            <Logo size="sm" />
          </button>

          {/* نوار جستجو در حالت دسکتاپ */}
          <div className="hidden lg:block flex-1 min-w-0">
            <form onSubmit={submitSearch} className="relative">
              <input
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                type="search"
                placeholder="جستجوی آگهی، محصول یا خدمات در تامارکا..."
                className="w-full h-11 pr-10 pl-3 rounded-xl bg-sand-100 border border-sand-200 text-sm text-ink placeholder:text-ink/50 focus:outline-none focus:ring-2 focus:ring-pine-500/40 focus:border-pine-500 transition"
              />
              <button
                type="submit"
                aria-label="جستجو"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-pine-600"
              >
                <Search size={18} />
              </button>
            </form>
          </div>
                    <div className="flex items-center gap-2 shrink-0">
            {/* دکمه دانلود اپلیکیشن در نوار بالا */}
            <a
              href={APK_DOWNLOAD_URL}
                        onClick={(e) => handleAppDownload(e, APK_DOWNLOAD_URL)}
                      download="tamarka.apk"
              aria-label="دانلود اپلیکیشن اندروید"
              title="دانلود اپلیکیشن اندروید تامارکا"
              className="h-10 lg:h-11 px-2.5 lg:px-3.5 flex items-center justify-center gap-1.5 rounded-xl bg-pine-50 border border-pine-200 text-pine-700 font-bold text-xs shrink-0 active:scale-95 transition hover:bg-pine-100"
            >
              <Download size={18} />
              <span className="hidden sm:inline">دانلود اپلیکیشن</span>
            </a>

            <button
              onClick={onOpenCart}
              aria-label="سبد خرید"
              className="relative w-10 h-10 lg:w-11 lg:h-11 flex items-center justify-center rounded-xl bg-pine-50 border border-pine-100 text-pine-700 shrink-0 active:scale-95 transition hover:bg-pine-100"
            >
              <ShoppingCart size={20} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amberish-500 border-2 border-white text-white text-[9px] font-extrabold flex items-center justify-center">
                  {count.toLocaleString('fa-AF')}
                </span>
              )}
            </button>

            <AccountButtons onOpenAuth={onOpenAuth} onOpenMyListings={onOpenMyListings} />

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-pine-600 text-white shrink-0 active:scale-95 transition"
              aria-label="منو"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <button
              onClick={onAddProduct}
              className="hidden lg:flex items-center gap-2 h-11 px-5 rounded-xl bg-amberish-500 hover:bg-amberish-600 text-white font-bold text-sm shadow-md shadow-amberish-500/30 transition active:scale-95"
            >
              <Camera size={17} />
              ثبت آگهی
            </button>
          </div>
        </div>

        {/* نوار جستجوی بزرگ مخصوص موبایل + انتخاب شهر */}
        <div className="flex items-center gap-2 mt-2.5">
          <form onSubmit={submitSearch} className="relative flex-1 lg:hidden">
            <input
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              type="search"
              placeholder="جستجوی آگهی، محصول یا خدمات..."
              className="w-full h-11 pr-10 pl-3 rounded-xl bg-sand-100 border border-sand-200 text-sm text-ink placeholder:text-ink/50 focus:outline-none focus:ring-2 focus:ring-pine-500/40 focus:border-pine-500 transition"
            />
            <button
              type="submit"
              aria-label="جستجو"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-pine-600"
            >
              <Search size={18} />
            </button>
          </form>

          {/* city picker */}
          <div className="flex items-center gap-1.5 shrink-0 bg-sand-50 lg:bg-transparent px-2.5 lg:px-0 h-11 lg:h-auto rounded-xl lg:rounded-none border border-sand-200 lg:border-0">
            <MapPin size={15} className="text-amberish-600 shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              className="text-xs font-semibold text-ink bg-transparent lg:border-b lg:border-sand-200 py-0.5 focus:outline-none focus:border-pine-500 cursor-pointer"
            >
              <option value="all">تمام ولایات</option>
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
            {/* category rail - desktop */}
      <nav className="hidden lg:block border-t border-sand-100">
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-1 py-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onOpenCategory(cat.id)}
              className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-ink/70 hover:text-pine-700 hover:bg-pine-50 transition"
            >
              {cat.name}
            </button>
          ))}
        </div>
      </nav>

      {/* mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-sand-200 bg-white px-4 py-4 animate-fade-up">
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  onOpenCategory(cat.id);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-sand-50 border border-sand-200 text-sm font-semibold text-ink active:scale-95 transition"
              >
                <span className="w-2 h-2 rounded-full bg-amberish-500" />
                {cat.name}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              onAddProduct();
              setMenuOpen(false);
            }}
            className="mt-4 w-full h-12 rounded-xl bg-amberish-500 text-white font-bold flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <Camera size={18} />
            ثبت آگهی جدید
          </button>

          {/* دکمه دانلود اپلیکیشن در منوی موبایل */}
          <a
            href={APK_DOWNLOAD_URL}
                        onClick={(e) => { setMenuOpen(false); handleAppDownload(e, APK_DOWNLOAD_URL); }}
            className="mt-2.5 w-full h-12 rounded-xl bg-pine-600 text-white font-bold flex items-center justify-center gap-2 active:scale-95 transition shadow-sm"
          >
            <Download size={18} />
            دانلود اپلیکیشن اندروید
                    </a>

          <a
            href={APK_BACKUP_URL}
                        onClick={(e) => { setMenuOpen(false); handleAppDownload(e, APK_BACKUP_URL); }}
            className="mt-2 w-full h-10 rounded-xl bg-pine-50 border border-pine-200 text-pine-700 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Download size={15} />
            لینک کمکی دانلود (گوگل درایو)
          </a>
        </div>
      )}
    </header>
        );
}

function AccountButtons({
  onOpenAuth,
  onOpenMyListings,
}: {
  onOpenAuth: () => void;
  onOpenMyListings: () => void;
}) {
  const { user, profile } = useAuth();
  if (!user) {
    return (
      <button
        onClick={onOpenAuth}
        aria-label="ورود به حساب"
        className="w-10 h-10 lg:w-11 lg:h-11 flex items-center justify-center rounded-xl bg-pine-50 border border-pine-100 text-pine-700 shrink-0 active:scale-95 transition hover:bg-pine-100"
      >
        <LogIn size={19} />
      </button>
    );
  }
  return (
    <button
      onClick={onOpenMyListings}
      aria-label="آگهی‌های من"
      title={profile?.seller_name || 'حساب من'}
      className="w-10 h-10 lg:w-11 lg:h-11 flex items-center justify-center rounded-xl bg-pine-600 text-white shrink-0 active:scale-95 transition font-extrabold text-sm"
    >
      {(profile?.seller_name || 'U').trim().charAt(0)}
    </button>
  );
}


