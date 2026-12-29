import { ArrowRight, ShoppingBag, Store, Trash2, MapPin, ArrowLeft } from 'lucide-react';
import { useCart } from '../lib/cart';
import { cityName, formatAFN } from '../lib/data';
import type { Product } from '../lib/types';

interface CartViewProps {
  products: Product[];
  onBack: () => void;
  onOpenProduct: (p: Product) => void;
  onOpenSeller: (sellerName: string) => void;
  onCheckout: () => void;
}

interface SellerGroup {
  sellerName: string;
  phone: string;
  whatsapp: string;
  city: string;
  items: { product: Product; qty: number }[];
  total: number;
}

export default function CartView({ products, onBack, onOpenProduct, onOpenSeller, onCheckout }: CartViewProps) {
  const { items, remove, clear } = useCart();

  const groups = new Map<string, SellerGroup>();
  for (const item of items) {
    const p = products.find((prod) => prod.id === item.id);
    if (!p) continue;
    const key = p.sellerName;
    if (!groups.has(key)) {
      groups.set(key, {
        sellerName: p.sellerName,
        phone: p.phone,
        whatsapp: p.whatsapp,
        city: p.city,
        items: [],
        total: 0,
      });
    }
    const g = groups.get(key)!;
    g.items.push({ product: p, qty: item.qty });
    g.total += p.price * item.qty;
  }
  const sellerGroups = [...groups.values()];

  const grandTotal = sellerGroups.reduce((s, g) => s + g.total, 0);

  if (items.length === 0) {
    return (
      <div className="animate-pop-in max-w-md mx-auto text-center bg-white rounded-3xl border border-sand-200 shadow-sm p-10">
        <ShoppingBag size={56} className="mx-auto text-ink/20" />
        <h1 className="mt-4 text-xl font-extrabold text-ink">سبد خرید شما خالی است</h1>
        <p className="mt-2 text-sm text-ink/55 leading-7">
          محصولاتی که می‌خواهید بخرید را به سبد اضافه کنید و سفارش خود را با
          پرداخت امن تامارکا ثبت نمایید.
        </p>
        <button
          onClick={onBack}
          className="mt-6 w-full h-12 rounded-xl bg-pine-600 text-white font-bold hover:bg-pine-700 active:scale-95 transition"
        >
          بازگشت به بازار تامارکا
        </button>
      </div>
    );
  }
    return (
    <div className="animate-fade-up">
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm font-bold text-pine-700 hover:text-pine-800 active:scale-95 transition"
        >
          <ArrowRight size={17} />
          بازگشت
        </button>
        <button
          onClick={clear}
          className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700"
        >
          <Trash2 size={14} />
          خالی کردن سبد
        </button>
      </div>

      <h1 className="text-xl font-extrabold text-ink mb-4">سبد خرید شما</h1>

      <div className="space-y-5">
        {sellerGroups.map((g) => (
          <div key={g.sellerName} className="bg-white rounded-3xl border border-sand-200 shadow-sm overflow-hidden">
            {/* seller header */}
            <div className="flex items-center justify-between gap-3 bg-pine-50 border-b border-pine-100 px-4 py-3">
              <button
                onClick={() => onOpenSeller(g.sellerName)}
                className="flex items-center gap-2 min-w-0"
              >
                <span className="w-9 h-9 rounded-full bg-pine-600 text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                  {g.sellerName.trim().charAt(0)}
                </span>
                <span className="min-w-0 text-right">
                  <span className="flex items-center gap-1 text-sm font-bold text-ink truncate">
                    <Store size={13} className="text-pine-600 shrink-0" />
                    {g.sellerName}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-ink/50 font-medium">
                    <MapPin size={11} />
                    {cityName(g.city)}
                  </span>
                </span>
              </button>
            </div>
                        {/* items */}
            <div className="divide-y divide-sand-100">
              {g.items.map(({ product: p }) => (
                <div key={p.id} className="flex items-center gap-3 p-4">
                  <button
                    onClick={() => onOpenProduct(p)}
                    className={`w-14 h-14 rounded-xl shrink-0 overflow-hidden bg-gradient-to-br ${p.accent} flex items-center justify-center text-2xl active:scale-95 transition border border-sand-200`}
                    aria-label={p.title}
                  >
                    {p.photoUrls && p.photoUrls.length > 0 ? (
                      <img
                        src={p.photoUrls[0]}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      p.emoji
                    )}
                  </button>
                  <button onClick={() => onOpenProduct(p)} className="flex-1 min-w-0 text-right">
                    <p className="text-sm font-bold text-ink line-clamp-1">{p.title}</p>
                    <p className="text-xs font-extrabold text-pine-700 mt-1">
                      {formatAFN(p.price)}
                    </p>
                  </button>
                  <button
                    onClick={() => remove(p.id)}
                    className="shrink-0 w-9 h-9 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center active:scale-90 transition"
                    aria-label="حذف از سبد"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between px-4 py-3 bg-sand-50 border-t border-sand-100 text-sm">
              <span className="font-bold text-ink/60">مجموع این فروشنده:</span>
              <span className="font-extrabold text-pine-700">{formatAFN(g.total)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* grand total */}
      <div className="mt-6 rounded-2xl bg-pine-700 text-white p-5 flex items-center justify-between">
        <div>
          <p className="text-xs text-pine-100 font-medium">مجموع کل سبد خرید (با تضمین بازگشت وجه)</p>
          <p className="text-xl font-extrabold mt-1">{formatAFN(grandTotal)}</p>
        </div>
        <ShoppingBag size={36} className="text-amberish-400" />
      </div>

      <button
        onClick={onCheckout}
        className="mt-4 w-full h-12 rounded-xl bg-amberish-500 hover:bg-amberish-600 text-white font-extrabold shadow-md shadow-amberish-500/30 flex items-center justify-center gap-2 active:scale-95 transition"
      >
        ادامه و ثبت سفارش امن
        <ArrowLeft size={18} />
      </button>

      <p className="mt-4 text-[11px] text-ink/50 text-center leading-6">
        مبلغ پرداختی شما تحت پوشش پرداخت امن تامارکا است و در صورت مغایرت کالا ضمانت بازگشت وجه دارد.
      </p>
    </div>
  );
}

