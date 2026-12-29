
import { useEffect, useState } from 'react';
import { Phone, MessageCircle, MapPin, Eye, Clock, ShoppingCart, Check, BadgeCheck } from 'lucide-react';
import type { Product } from '../lib/types';
import {
  cityName,
  formatAFN,
  VERIFIED_SELLERS,
  SELLER_AVATARS,
  FEATURED_ADS,
} from '../lib/data';
import { useCart } from '../lib/cart';
import { supabase } from '../lib/supabase';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

const profileAvatarCache: Record<string, string> = {};
const fetchedUserIds = new Set<string>();

const timeAgo = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days === 0) return 'امروز';
  if (days === 1) return 'دیروز';
  if (days < 7) return `${days} روز پیش`;
  if (days < 30) return `${Math.floor(days / 7)} هفته پیش`;
  return `${Math.floor(days / 30)} ماه پیش`;
};

const toFa = (n: number) => n.toLocaleString('fa-AF');

const AVATAR_COLORS = [
  'bg-blue-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-purple-600',
  'bg-rose-600',
  'bg-indigo-600',
  'bg-teal-600',
];

const getAvatarColor = (name: string) => {
  if (!name) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

function SellerBadgeRow({ sellerName, userId }: { sellerName: string; userId?: string }) {
  const cleanName = sellerName?.trim() || 'فروشنده';
  const firstLetter = cleanName[0] || 'ت';
  const [dbAvatar, setDbAvatar] = useState<string>(() => (userId ? profileAvatarCache[userId] || '' : ''));

  useEffect(() => {
    if (!userId || fetchedUserIds.has(userId)) {
      if (userId && profileAvatarCache[userId]) {
        setDbAvatar(profileAvatarCache[userId]);
      }
      return;
    }
    fetchedUserIds.add(userId);
    void supabase
      .from('profiles')
      .select('avatar_url')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        const url = (data as { avatar_url?: string } | null)?.avatar_url;
        if (url) {
          profileAvatarCache[userId] = url;
          setDbAvatar(url);
        }
      });
  }, [userId]);

  const avatarUrl = dbAvatar || SELLER_AVATARS[cleanName];
  const isVerified = VERIFIED_SELLERS.includes(cleanName);
  const bgColor = getAvatarColor(cleanName);

  return (
    <span className="flex items-center gap-1.5 min-w-0">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={cleanName}
          className="w-[22px] h-[22px] rounded-full object-cover border border-sand-200 shrink-0"
        />
      ) : (
        <span
          className={`w-[22px] h-[22px] rounded-full ${bgColor} text-white flex items-center justify-center text-[11px] font-bold shrink-0`}
        >
          {firstLetter}
        </span>
      )}

      <span className="truncate">{cleanName}</span>

      {isVerified && (
        <BadgeCheck
          size={15}
          className="text-blue-600 fill-blue-50 shrink-0"
          aria-label="فروشنده تایید شده"
        />
      )}
    </span>
  );
}

export const formatWhatsAppNumber = (raw?: string) => {
  if (!raw) return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('09') && digits.length === 11) {
    digits = '98' + digits.slice(1);
  } else if (digits.startsWith('0')) {
    digits = '93' + digits.slice(1);
  } else if (!digits.startsWith('93') && !digits.startsWith('98') && digits.length === 9) {
    digits = '93' + digits;
  }
  return digits;
};

export default function ProductCard({
  product,
  onClick,
  onOpenSeller,
}: ProductCardProps & { onOpenSeller?: (sellerName: string) => void }) {
  const isJob = product.category === 'jobs';
  const isFeatured = product.featured || FEATURED_ADS.includes(product.title);

  return (
    <div
      onClick={onClick}
      className="text-right cursor-pointer w-full bg-white rounded-2xl overflow-hidden border border-sand-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex flex-col"
    >
      <div className="relative h-36 bg-white flex items-center justify-center overflow-hidden">
        {product.photoUrls && product.photoUrls.length > 0 ? (
          <img
            src={product.photoUrls[0]}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <span
            className="text-5xl"
            role="img"
            aria-label={product.title}
          >
            {product.emoji}
          </span>
        )}

        {isFeatured && (
          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-amberish-500 text-white text-[10px] font-bold shadow">
            ویژه
          </span>
        )}

        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/50 text-white text-[10px] font-semibold">
          {product.condition}
        </span>
      </div>

      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-bold text-sm text-ink leading-6 line-clamp-2 min-h-[3rem]">
          {product.title}
        </h3>

        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-sm sm:text-base font-extrabold text-pine-700">
            {isJob ? (product.price > 0 ? 'مزد روزانه: ' + formatAFN(product.price) : 'مزد توافقی') : (product.price > 0 ? formatAFN(product.price) : 'توافقی')}
          </span>
          
          {(isJob || product.category === 'vehicles' || product.category === 'realestate') ? (
            <a
              href={`tel:${product.phone}`}
              onClick={(e) => e.stopPropagation()}
              aria-label="تماس مستقیم"
              className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-pine-600 text-white shadow-sm hover:bg-pine-700 active:scale-90 transition-all"
            >
              <Phone size={16} />
            </a>
          ) : (
            <AddToCartButton product={product} />
          )}
        </div>

        <div className="mt-2 pt-2 border-t border-sand-100 flex items-center justify-between gap-2 text-[11px] text-ink/70 font-medium">
          {onOpenSeller ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenSeller(product.sellerName);
              }}
              className="flex items-center min-w-0 hover:text-pine-700 transition"
            >
              <SellerBadgeRow sellerName={product.sellerName} userId={product.userId} />
            </button>
          ) : (
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              {cityName(product.city)}
            </span>
          )}

          <span className="flex items-center gap-1 shrink-0 text-ink/50">
            <Clock size={12} />
            {timeAgo(product.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function AddToCartButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const cart = useCart();
  const inCart = cart.has(product.id);

  if (product.category === 'jobs' || product.category === 'vehicles' || product.category === 'realestate') return null;

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        if (!inCart) cart.add(product);
      }}
      aria-label={inCart ? 'در سبد خرید موجود است' : 'افزودن به سبد خرید'}
      className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-all ${
        inCart
          ? 'bg-pine-100 text-pine-700'
          : 'bg-amberish-500 text-white shadow-sm shadow-amberish-500/40 hover:bg-amberish-600'
      } ${className ?? ''}`}
    >
      {inCart ? <Check size={17} /> : <ShoppingCart size={17} />}
    </button>
  );
}

export function ProductListItem({ product, onClick }: ProductCardProps) {
  const isJob = product.category === 'jobs';
  const isFeatured = product.featured || FEATURED_ADS.includes(product.title);

  return (
    <div
      onClick={onClick}
      className="text-right cursor-pointer bg-white rounded-2xl border border-sand-200 shadow-sm hover:shadow-md active:scale-[0.99] transition-all overflow-hidden flex"
    >
      <div className="w-24 sm:w-28 shrink-0 bg-white flex items-center justify-center overflow-hidden">
        {product.photoUrls && product.photoUrls.length > 0 ? (
          <img
            src={product.photoUrls[0]}
            alt={product.title}
            loading="lazy"
            className="w-full h-full min-h-24 object-contain p-2"
          />
        ) : (
          <span className="text-3xl" role="img" aria-label={product.title}>
            {product.emoji}
          </span>
        )}
      </div>

      <div className="flex-1 p-3 flex flex-col min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-sm text-ink leading-6 line-clamp-1">
            {product.title}
          </h3>

          {isFeatured && (
            <span className="shrink-0 px-2 py-0.5 rounded-full bg-amberish-100 text-amberish-700 text-[10px] font-bold">
              ویژه
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between">
          <span className="font-extrabold text-pine-700">
            {formatAFN(product.price)}
          </span>
          {(isJob || product.category === 'vehicles' || product.category === 'realestate') ? (
            <a
              href={`tel:${product.phone}`}
              onClick={(e) => e.stopPropagation()}
              aria-label="تماس مستقیم"
              className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-pine-600 text-white shadow-sm hover:bg-pine-700 active:scale-90 transition-all"
            >
              <Phone size={16} />
            </a>
          ) : (
                      <AddToCartButton product={product} />
          )}
        </div>

        <div className="mt-2 pt-2 border-t border-sand-100 flex items-center justify-between gap-2 text-[11px] text-ink/70 font-medium">
          <SellerBadgeRow sellerName={product.sellerName} userId={product.userId} />

          <span className="flex items-center gap-2 shrink-0 text-ink/50">
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              {cityName(product.city)}
            </span>
            <span className="flex items-center gap-1">
              <Eye size={12} />
              {toFa(product.views)}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function ContactButtons({ product }: { product: Product }) {
  const waNumber = formatWhatsAppNumber(product.whatsapp || product.phone);

  return (
    <div className="grid grid-cols-2 gap-3">
      <a
        href={`tel:${product.phone}`}
        className="h-12 rounded-xl bg-pine-600 hover:bg-pine-700 text-white font-bold flex items-center justify-center gap-2 shadow-md shadow-pine-600/25 active:scale-95 transition"
      >
        <Phone size={18} />
        تماس تیلفونی
      </a>

      <a
        href={`https://wa.me{waNumber}?text=${encodeURIComponent(
          `سلام، در مورد "${product.title}" در تامارکا تماس می‌گیرم.`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="h-12 rounded-xl bg-[#25D366] hover:brightness-105 text-white font-bold flex items-center justify-center gap-2 shadow-md shadow-[#25D366]/30 active:scale-95 transition"
      >
        <MessageCircle size={18} />
        واتساپ
      </a>
    </div>
  );
}
