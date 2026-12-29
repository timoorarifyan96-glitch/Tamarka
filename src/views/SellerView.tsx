import { ArrowRight, Store, MapPin, BadgeCheck, MessageCircle, PackageOpen, Star } from 'lucide-react';
import ProductCard, { ContactButtons } from '../components/ProductCard';
import { ReviewSection } from '../components/ReviewSection';
import { useSellerRating } from '../lib/useSellerRating';
import { useAuth } from '../lib/auth';
import { cityName, formatAFN } from '../lib/data';
import type { Product } from '../lib/types';

interface SellerViewProps {
  sellerName: string;
  listings: Product[];
  onBack: () => void;
  onOpenProduct: (p: Product) => void;
}

export default function SellerView({ sellerName, listings, onBack, onOpenProduct }: SellerViewProps) {
  const myListings = listings;
  const { profile, average, count, reviews, loading: reviewsLoading, refresh } = useSellerRating(sellerName);
  const { user } = useAuth();
  const sellerIsViewer = !!user && !!profile && user.id === profile.user_id;

  if (listings.length === 0) {
    return (
      <div className="animate-pop-in max-w-md mx-auto text-center bg-white rounded-3xl border border-sand-200 shadow-sm p-10">
        <Store size={48} className="mx-auto text-ink/20" />
        <h1 className="mt-4 font-extrabold text-ink">فروشنده یافت نشد</h1>
        <button
          onClick={onBack}
          className="mt-6 w-full h-12 rounded-xl bg-pine-600 text-white font-bold active:scale-95 transition"
        >
          بازگشت به بازار
        </button>
      </div>
    );
  }

  const main = listings[0];
  const city = cityName(main.city);
  const totalViews = listings.reduce((s, p) => s + p.views, 0);

  return (
    <div className="animate-fade-up">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-bold text-pine-700 hover:text-pine-800 mb-4 active:scale-95 transition"
      >
        <ArrowRight size={17} />
        بازگشت
      </button>

      {/* seller card */}
      <div className="bg-white rounded-3xl border border-sand-200 shadow-sm overflow-hidden">
        <div className="relative h-24 bg-gradient-to-l from-pine-700 to-pine-600">
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage: 'radial-gradient(circle at 80% 40%, #f5830f 0%, transparent 50%)',
            }}
          />
        </div>
        <div className="px-5 pb-5">
          <div className="flex items-end justify-between -mt-8 flex-wrap gap-3">
            <div className="flex items-end gap-3">
              <span className="w-16 h-16 rounded-2xl bg-amberish-500 text-white flex items-center justify-center text-2xl font-extrabold shadow-lg shadow-amberish-600/30 border-4 border-white shrink-0">
                {sellerName.trim().charAt(0)}
              </span>
              <div className="pb-1">
                <h1 className="flex items-center gap-1.5 text-lg font-extrabold text-ink">
                  {sellerName}
                  <BadgeCheck size={17} className="text-pine-600" />
                </h1>
                <p className="flex items-center gap-1 text-xs font-semibold text-ink/50 mt-0.5">
                  <Store size={12} />
                  فروشنده تایید شده · عضو بازارک
                </p>
                {!reviewsLoading && (
                  <p className="flex items-center gap-1.5 mt-1.5">
                    <Star
                      size={14}
                      className={
                        count > 0
                          ? 'fill-amberish-400 text-amberish-400'
                          : 'fill-sand-200 text-sand-200'
                      }
                    />
                    <span className="text-xs font-extrabold text-ink">
                      {count > 0
                        ? `${average.toFixed(1).replace('.', '٫')} از ۵`
                        : 'بدون امتیاز'}
                    </span>
                    {count > 0 && (
                      <span className="text-[11px] font-bold text-ink/45">
                        ({count.toLocaleString('fa-AF')} نظر)
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2 pb-1">
              <span className="px-3 py-1.5 rounded-full bg-pine-50 border border-pine-100 text-[11px] font-bold text-pine-700">
                {listings.length.toLocaleString('fa-AF')} آگهی فعال
              </span>
              <span className="px-3 py-1.5 rounded-full bg-amberish-50 border border-amberish-100 text-[11px] font-bold text-amberish-700">
                {totalViews.toLocaleString('fa-AF')} بازدید
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-sand-50 border border-sand-200 py-2.5">
              <p className="text-[11px] font-bold text-ink/50">ولایت</p>
              <p className="flex items-center justify-center gap-1 text-sm font-extrabold text-ink mt-0.5">
                <MapPin size={13} className="text-amberish-600" />
                {city}
              </p>
            </div>
            <div className="rounded-xl bg-sand-50 border border-sand-200 py-2.5">
              <p className="text-[11px] font-bold text-ink/50">ارزانترین جنس</p>
              <p className="text-sm font-extrabold text-ink mt-0.5">
                {formatAFN(Math.min(...listings.map((p) => p.price)))}
              </p>
            </div>
            <div className="rounded-xl bg-sand-50 border border-sand-200 py-2.5">
              <p className="text-[11px] font-bold text-ink/50">ویژه</p>
              <p className="text-sm font-extrabold text-ink mt-0.5">
                {listings.filter((p) => p.featured).length.toLocaleString('fa-AF')} آگهی
              </p>
            </div>
          </div>

          <div className="mt-4">
            <ContactButtons product={main} />
          </div>
        </div>
      </div>

      {/* listings */}
      <h2 className="mt-6 mb-3 flex items-center gap-2 text-lg font-extrabold text-ink">
        <MessageCircle size={19} className="text-amberish-500" />
        محصولات این فروشنده
      </h2>
      {listings.length === 1 ? (
        <ProductCard product={listings[0]} onClick={() => onOpenProduct(listings[0])} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {listings.map((p) => (
            <ProductCard key={p.id} product={p} onClick={() => onOpenProduct(p)} />
          ))}
        </div>
      )}
      {listings.length === 0 && (
        <div className="text-center py-12">
          <PackageOpen size={40} className="mx-auto text-ink/20" />
          <p className="mt-3 text-sm font-bold text-ink/50">هنوز آگهی‌ای ندارد.</p>
        </div>
      )}

      {/* reviews */}
      {profile && (
        <div className="mt-6">
          <ReviewSection
            sellerUserId={profile.user_id}
            sellerIsViewer={sellerIsViewer}
            reviews={reviews}
            average={average}
            count={count}
            myReview={reviews.find((r) => user && r.buyer_user_id === user.id)}
            onRefresh={refresh}
          />
        </div>
      )}
    </div>
  );
}
