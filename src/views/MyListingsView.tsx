import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  ArrowRight, PackageOpen, Pencil, Trash2, Loader2, Eye,
  ShoppingBag, Phone, MessageCircle, MapPin, Clock, CheckCircle2, RefreshCw,
  Lock, ShieldCheck, Heart, Receipt, Upload,
} from 'lucide-react';
import type { Product } from '../lib/types';
import { categoryName, cityName, formatAFN } from '../lib/data';
import { deleteListing, uploadListingPhoto } from '../lib/listings';
import { useAuth } from '../lib/auth';
import {
  fetchSellerOrders,
  fetchAllOrderSyncStates,
  updateSellerOrderStatus,
  updateOrderDeliveryFee,
  saveOrderSyncState,
  type OrderStatus,
  type SellerOrder,
} from '../lib/orders';

interface MyListingsViewProps {
  myListings: Product[];
  allProducts: Product[];
  onBack: () => void;
  onOpenProduct: (p: Product) => void;
  onEdit: (p: Product) => void;
  onDeleted: (id: Product['id']) => void;
}

interface BuyerPurchase {
  id: string;
  created_at: string;
  status: OrderStatus;
  total: number;
  subtotal?: number;
  delivery_fee?: number;
  seller_id?: string;
  seller_name?: string;
  buyer_name?: string;
  buyer_phone?: string;
  delivery_city?: string;
  delivery_address?: string;
  payment_status?: string;
  order_items?: Array<{
    id?: string;
    title?: string;
    quantity?: number;
    unit_price?: number;
    line_total?: number;
  }>;
}

const FAVORITES_STORAGE_KEY = 'tamarka_favorites';
const COMMISSION_RATE = 0.05;

const STATUS_LABELS: Record<OrderStatus, { label: string; badgeClass: string }> = {
  pending: { label: 'در انتظار تأیید پرداخت', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: 'پرداخت شده (آماده ارسال)', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  processing: { label: 'در حال آماده‌سازی', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  shipped: { label: 'ارسال شده', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200' },
  delivered: { label: 'تحویل داده شده', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'لغو شده', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
  refunded: { label: 'مرجوع شده', badgeClass: 'bg-gray-100 text-gray-700 border-gray-200' },
};

const UNLOCKED_STATUSES: OrderStatus[] = ['confirmed', 'processing', 'shipped', 'delivered'];
export default function MyListingsView({
  myListings, allProducts, onBack, onOpenProduct, onEdit, onDeleted,
}: MyListingsViewProps) {
  const { user } = useAuth();
  const CEO_EMAILS = [
    'timoor.arifyan96@gmail.com',
    'tymwrshahfadly3@gmail.com',
    'fazelyart@gmail.com',
    'safadardeletabehat@gmail.com',
    'timoorshahfazelyar711@gmail.com',
    'arifisaleh0@gmail.com',
  ];

  const isCeo = !!user?.email && [...CEO_EMAILS, 'habibfazelyar@gmail.com'].includes(user.email.toLowerCase());

  const [activeTab, setActiveTab] = useState<'listings' | 'orders' | 'purchases' | 'favorites'>('listings');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });
  const [deletingId, setDeletingId] = useState<Product['id'] | null>(null);
  const [confirmId, setConfirmId] = useState<Product['id'] | null>(null);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [purchases, setPurchases] = useState<BuyerPurchase[]>([]);
  const [loadingPurchases, setLoadingPurchases] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [uploadingReceiptId, setUploadingReceiptId] = useState<string | null>(null);
  const [feeInputs, setFeeInputs] = useState<Record<string, string>>({});
   const [receiptOrder, setReceiptOrder] = useState<SellerOrder | null>(null) 
  const [savingFeeId, setSavingFeeId] = useState<string | null>(null);

  const removeFavorite = (id: Product['id']) => {
    const next = favoriteIds.filter((item) => item !== String(id));
    setFavoriteIds(next);
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const favoriteProducts = allProducts.filter((p) => favoriteIds.includes(String(p.id)));

  const loadOrders = async () => {
    setLoadingOrders(true);
    setError('');
    try {
      const data = await fetchSellerOrders();
      setOrders(data);
    } catch {
      setError('خطا در دریافت سفارش‌های مشتریان. دوباره تلاش کنید.');
    } finally {
      setLoadingOrders(false);
    }
  };
    const loadPurchases = async () => {
    if (!user?.id) return;
    setLoadingPurchases(true);
    try {
      const [res, syncMap] = await Promise.all([
        supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('buyer_user_id', user.id)
          .order('created_at', { ascending: false }),
        fetchAllOrderSyncStates(),
      ]);

      let rawList = res.data;
      if (res.error) {
        const fallback = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (!fallback.error && fallback.data) {
          rawList = fallback.data;
        }
      }

      if (rawList) {
        const list = rawList as BuyerPurchase[];
        const proofMap: Record<string, string> = {};
        list.forEach((row) => {
          const addr = String(row.delivery_address || '');
          if (addr.startsWith('RECEIPT_PROOF:')) {
            const parts = addr.split(':');
            if (parts.length >= 3) {
              proofMap[parts[1]] = parts.slice(2).join(':').trim();
            }
          }
        });

        const realPurchases = list.filter(
          (row) => !String(row.delivery_address || '').startsWith('RECEIPT_PROOF:')
        );

        const merged = realPurchases.map((order) => {
          const sync = syncMap[order.id];
          const foundProof = proofMap[order.id];
          const baseAddr = String(order.delivery_address || '');
          const nextAddr =
            foundProof && !baseAddr.includes('فیش خریدار:')
              ? `${baseAddr} | فیش خریدار: ${foundProof}`
              : baseAddr;
          if (!sync) return { ...order, delivery_address: nextAddr };
          return {
            ...order,
            delivery_address: nextAddr,
            status: (sync.status as OrderStatus) || order.status,
            payment_status: sync.payment_status ?? order.payment_status,
            delivery_fee: sync.delivery_fee !== undefined ? sync.delivery_fee : order.delivery_fee,
          };
        });
        setPurchases(merged);
      }
    } catch {
      // ignore silent error on purchases tab
    } finally {
      setLoadingPurchases(false);
    }
  };

  useEffect(() => {
    void loadOrders();
    void loadPurchases();
  }, [user?.id]);

  const handleStatusChange = async (orderId: string, newStatus: Exclude<OrderStatus, 'refunded'>) => {
    if (!isCeo && (newStatus === 'delivered' || newStatus === 'cancelled')) {
      setError('فقط مدیر تامارکا مجاز به ثبت تحویل نهایی یا لغو سفارش است.');
      return;
    }
    setUpdatingOrderId(orderId);
    setError('');
    try {
      await updateSellerOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    } catch {
      setError('خطا در تغییر وضعیت سفارش.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSaveFee = async (orderId: string) => {
    if (!isCeo) return;
    const rawValue = feeInputs[orderId];
    const numericFee = Number(rawValue);
    if (rawValue === undefined || rawValue.trim() === '' || isNaN(numericFee) || numericFee < 0) {
      setError('لطفاً یک عدد معتبر وارد کنید.');
      return;
    }
    setSavingFeeId(orderId);
    setError('');
    try {
      await updateOrderDeliveryFee(orderId, numericFee);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, delivery_fee: numericFee } : o)),
      );
    } catch {
      setError('خطا در ذخیره مبلغ در دیتابیس.');
    } finally {
      setSavingFeeId(null);
    }
  };

  const confirmDelete = async (p: Product) => {
    setDeletingId(p.id);
    setError('');
    try {
      await deleteListing(String(p.id));
      onDeleted(p.id);
    } catch {
      setError('خطا در حذف آگهی. دوباره تلاش کنید.');
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  const actionableOrdersCount = orders.filter((o) => o.status === 'confirmed' || o.status === 'pending').length;
  const listingToDelete = myListings.find((item) => item.id === confirmId);

  return (
    <div className="animate-fade-up">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-pine-700 hover:text-pine-800 mb-4 active:scale-95 transition">
        <ArrowRight size={17} /> بازگشت
      </button>

      <h1 className="text-xl font-extrabold text-ink mb-1">پنل فروشنده و خریدهای من</h1>
      <p className="text-xs text-ink/50 font-medium mb-4">آگهی‌ها، سفارش‌های مشتریان، خریدهای خودتان و علاقه‌مندی‌ها را مدیریت کنید.</p>
      <p className="text-xs font-bold text-pine-700 mb-2" dir="ltr">{user?.email}</p>

      {isCeo && (
        <a
          href="#/account"
          className="mb-4 flex items-center justify-center gap-2 w-full h-12 rounded-2xl bg-amber-500 text-white font-extrabold text-sm shadow-sm active:scale-95 transition"
        >
          <ShieldCheck size={18} />
          ورود به پنل مالی و کمیسیون مدیرعامل (۱۰٪)
        </a>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-sand-100 rounded-2xl border border-sand-200 mb-5">
        <button
          onClick={() => setActiveTab('listings')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl text-[11px] font-extrabold transition ${
            activeTab === 'listings' ? 'bg-white text-pine-800 shadow-sm' : 'text-ink/60 hover:text-ink'
          }`}
        >
          <PackageOpen size={14} /> آگهی‌ها ({myListings.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl text-[11px] font-extrabold transition relative ${
            activeTab === 'orders' ? 'bg-white text-pine-800 shadow-sm' : 'text-ink/60 hover:text-ink'
          }`}
        >
          <ShoppingBag size={14} /> سفارش‌های مشتریان
          {actionableOrdersCount > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-amber-500 text-white font-bold">{actionableOrdersCount}</span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('purchases')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl text-[11px] font-extrabold transition ${
            activeTab === 'purchases' ? 'bg-white text-pine-800 shadow-sm' : 'text-ink/60 hover:text-ink'
          }`}
        >
          <Receipt size={14} /> خریدهای من ({purchases.length})
        </button>

        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl text-[11px] font-extrabold transition ${
            activeTab === 'favorites' ? 'bg-white text-red-600 shadow-sm' : 'text-ink/60 hover:text-ink'
          }`}
        >
          <Heart size={14} className={activeTab === 'favorites' ? 'fill-red-500 text-red-500' : ''} /> علاقه‌مندی ({favoriteProducts.length})
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">{error}</div>
      )}

      {activeTab === 'listings' && (
        myListings.length === 0 ? (
          <div className="text-center bg-white rounded-3xl border border-sand-200 p-10">
            <PackageOpen size={48} className="mx-auto text-ink/20" />
            <p className="mt-4 font-bold text-ink/60">هنوز آگهی‌ای ثبت نکرده‌اید</p>
          </div>
        ) : (
          <div className="space-y-3">
            {myListings.map((p) => (
              <div key={String(p.id)} className="bg-white rounded-2xl border border-sand-200 shadow-sm overflow-hidden flex">
                <button onClick={() => onOpenProduct(p)} className={`w-20 shrink-0 bg-gradient-to-br ${p.accent} flex items-center justify-center text-3xl`} aria-label={p.title}>
                  {p.emoji}
                </button>
                <div className="flex-1 p-3 flex flex-col min-w-0">
                  <h3 className="font-bold text-sm text-ink line-clamp-1">{p.title}</h3>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink/50 font-medium">
                    <span className="font-extrabold text-pine-700 text-sm">{formatAFN(p.price)}</span>
                    <span>·</span>
                    <span>{categoryName(p.category)}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Eye size={11} /> {cityName(p.city)}</span>
                  </div>
                  <div className="mt-auto pt-2 flex items-center gap-2">
                    <button
                      onClick={() => onEdit(p)}
                      className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-sand-100 border border-sand-200 text-ink/80 text-[11px] font-bold hover:bg-sand-200 active:scale-95 transition"
                    >
                      <Pencil size={12} /> ویرایش
                    </button>
                    <button
                      onClick={() => setConfirmId(p.id)}
                      className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-red-50 border border-red-100 text-red-600 text-[11px] font-bold hover:bg-red-100 active:scale-95 transition"
                    >
                      <Trash2 size={12} /> حذف
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

            {activeTab === 'orders' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink/60">مجموع سفارش‌ها: {orders.length} مورد</span>
            <button
              onClick={() => void loadOrders()}
              disabled={loadingOrders}
              className="flex items-center gap-1 text-xs font-bold text-pine-700 hover:text-pine-800 disabled:opacity-50"
            >
              <RefreshCw size={13} className={loadingOrders ? 'animate-spin' : ''} /> بروزرسانی
            </button>
          </div>

          {loadingOrders && orders.length === 0 ? (
            <div className="text-center bg-white rounded-3xl border border-sand-200 p-10">
              <Loader2 size={32} className="mx-auto text-pine-700 animate-spin" />
              <p className="mt-3 text-xs font-bold text-ink/60">در حال بارگذاری سفارش‌ها...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center bg-white rounded-3xl border border-sand-200 p-10">
              <ShoppingBag size={44} className="mx-auto text-ink/20" />
              <p className="mt-4 font-bold text-ink/60">هنوز سفارشی ثبت نشده است</p>
              <p className="mt-1 text-xs text-ink/40">وقتی مشتریان محصولات شما را سفارش دهند، اینجا نمایش داده می‌شود.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const statusInfo = STATUS_LABELS[order.status] ?? STATUS_LABELS.pending;
                const isContactUnlocked = UNLOCKED_STATUSES.includes(order.status);
                const buyerName = order.buyer_name || 'مشتری';
                const buyerPhone = order.buyer_phone || '';
                const buyerCity = order.buyer_city || '';
                const buyerAddress = order.buyer_address || '';
                const totalAmount = Number(order.total_amount ?? 0);
                const commissionAmount = Math.round(totalAmount * COMMISSION_RATE);
                const sellerNetAmount = Math.max(0, totalAmount - commissionAmount);
          const rawPayout = order.buyer_address?.split('حساب دوکاندار:')[1]?.split(']')[0] || '';
const cleanOrderPayout = rawPayout.replace(/^undefined:\s*/i, '').trim();
const firstItem = order.order_items?.[0];
const firstItemId = firstItem?.id;
const matchedProduct = allProducts.find(
  (p) =>
    (firstItemId !== undefined && String(p.id) === String(firstItemId)) ||
    (firstItem?.title && p.title === firstItem.title)
);
const descPayout = matchedProduct?.description?.split('حساب تسویه فروشنده:')[1]?.trim() || '';
const sellerPayoutInfo = cleanOrderPayout || descPayout;
                return (
                  <div key={order.id} className="bg-white rounded-2xl border border-sand-200 shadow-sm p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-sand-100 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-ink bg-sand-100 px-2 py-0.5 rounded-lg" dir="ltr">
                          #{order.id.slice(0, 8)}
                        </span>
                        <span className="text-[11px] text-ink/50 flex items-center gap-1">
                          <Clock size={11} />
                          {new Date(order.created_at).toLocaleDateString('fa-AF')}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${statusInfo.badgeClass}`}>
                        {statusInfo.label}
                      </span>
                    </div>

                    {order.order_items && order.order_items.length > 0 && (
                      <div className="space-y-1.5 bg-sand-50 p-2.5 rounded-xl border border-sand-100">
                        {order.order_items.map((item, idx) => (
                          <div key={item.id ?? idx} className="flex items-center justify-between text-xs">
                            <span className="font-bold text-ink">
                              {item.title} {item.quantity > 1 ? `(${item.quantity} عدد)` : ''}
                            </span>
                            <span className="font-extrabold text-pine-700">{formatAFN(item.line_total)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-ink/50 font-medium">نام خریدار:</span>
                        <span className="font-bold text-ink">{buyerName}</span>
                      </div>
                      {buyerCity && (
                        <div className="flex items-center justify-between">
                          <span className="text-ink/50 font-medium">شهر مقصد:</span>
                          <span className="font-bold text-ink">{buyerCity}</span>
                        </div>
                      )}

                      {isContactUnlocked ? (
                        <>
                          {buyerPhone && (
                            <div className="flex items-center justify-between">
                              <span className="text-ink/50 font-medium">شماره تماس:</span>
                              <span className="font-extrabold text-pine-700" dir="ltr">{buyerPhone}</span>
                            </div>
                          )}
                          {(buyerCity || buyerAddress) && (
                            <div className="pt-1 text-ink/70 flex items-start gap-1.5 bg-sand-50 p-2.5 rounded-xl border border-sand-100">
                              <MapPin size={14} className="shrink-0 text-pine-700 mt-0.5" />
                              <span className="leading-relaxed font-medium">
                                {buyerCity && <strong className="text-ink">{buyerCity}: </strong>}
                                {buyerAddress || 'آدرس دقیق ثبت نشده'}
                              </span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="mt-2 flex items-start gap-2 bg-amber-50/70 border border-amber-200/80 rounded-xl p-2.5 text-[11px] text-amber-800">
                          <Lock size={14} className="shrink-0 text-amber-600 mt-0.5" />
                          <p className="leading-relaxed font-medium">
                            شماره تماس و آدرس دقیق خریدار پس از تأیید واریز وجه به حساب امن تامارکا برای شما نمایش داده می‌شود.
                          </p>
                        </div>
                      )}

                      {totalAmount > 0 && (
                        <div className="mt-2 pt-2 border-t border-dashed border-sand-200 space-y-1">
                          <div className="flex items-center justify-between text-ink/60">
                            <span>مبلغ پرداختی خریدار:</span>
                            <span className="font-bold">{formatAFN(totalAmount)}</span>
                          </div>
                          <div className="flex items-center justify-between text-ink/50 text-[11px]">
                            <span>کمیسیون خدمات تامارکا ({Math.round(COMMISSION_RATE * 100)}٪):</span>
                            <span>- {formatAFN(commissionAmount)}</span>
                          </div>
                          <div className="flex items-center justify-between pt-0.5">
                            <span className="text-ink font-bold flex items-center gap-1">
                              <ShieldCheck size={14} className="text-pine-700" /> سهم خالص شما (امانت نزد تامارکا):
                            </span>
                            <span className="font-extrabold text-pine-700 text-sm">{formatAFN(sellerNetAmount)}</span>
                          </div>
                        </div>
                      )}
                    </div>
            {sellerPayoutInfo && (
              <div className="mt-2 rounded-xl bg-pine-50 border border-pine-200 p-2.5 flex items-center justify-between gap-2">
                <div className="text-[11px] leading-5">
                  <span className="font-bold text-pine-800 block">💳 حساب تسویه دکاندار:</span>
                  <span className="font-extrabold text-ink">{sellerPayoutInfo}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      void navigator.clipboard.writeText(sellerPayoutInfo);
                    }
                    setError('اطلاعات حساب دکاندار کپی شد!');
                  }}
                  className="shrink-0 px-2.5 py-1.5 rounded-lg bg-pine-600 hover:bg-pine-700 text-white text-[10px] font-bold active:scale-95 transition"
                >
                  کپی حساب
                </button>
              </div>
            )}
                    {isContactUnlocked && buyerPhone && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const cleanTel = buyerPhone.replace(/[^0-9+]/g, '');
                            if (navigator.clipboard) {
                              void navigator.clipboard.writeText(cleanTel);
                            }
                            setError(`شماره تماس خریدار کپی شد: ${cleanTel} — در بخش تماس گوشی Paste کنید.`);
                          }}
                          className="flex items-center justify-center gap-1.5 h-9 rounded-xl bg-pine-700 text-white text-xs font-bold hover:bg-pine-800 active:scale-95 transition"
                        >
                          <Phone size={14} /> کپی شماره تماس
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const cleanTel = buyerPhone.replace(/[^0-9+]/g, '');
                            if (navigator.clipboard) {
                              void navigator.clipboard.writeText(cleanTel);
                            }
                            setError(`شماره واتساپ خریدار کپی شد: ${cleanTel} — در واتساپ جستجو و پیام دهید.`);
                          }}
                          className="flex items-center justify-center gap-1.5 h-9 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 active:scale-95 transition"
                        >
                          <MessageCircle size={14} /> کپی شماره واتساپ
                        </button>
                      </div>
                    )}

                    <div className="pt-2 border-t border-sand-100 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-ink/60">هزینه ارسال / کمیسیون ثبت‌شده:</span>
                        <span className="font-extrabold text-pine-700">{formatAFN(order.delivery_fee ?? 0)}</span>
                      </div>
                      {isCeo && (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            placeholder="مبلغ جدید (مثلاً 500)"
                            value={feeInputs[order.id] ?? ''}
                            onChange={(e) =>
                              setFeeInputs((prev) => ({
                                ...prev,
                                [order.id]: e.target.value.replace(/[^0-9]/g, ''),
                              }))
                            }
                            className="flex-1 h-8 px-2.5 rounded-lg bg-sand-50 border border-sand-200 text-xs font-bold text-ink text-left focus:outline-none focus:border-pine-600"
                          />
                          <button
                            type="button"
                            disabled={savingFeeId === order.id}
                            onClick={() => void handleSaveFee(order.id)}
                            className="h-8 px-3 rounded-lg bg-pine-700 text-white text-[11px] font-bold hover:bg-pine-800 active:scale-95 transition disabled:opacity-50"
                          >
                            {savingFeeId === order.id ? 'در حال ثبت...' : 'ذخیره مبلغ'}
                          </button>
                        </div>
                      )}
                    </div>
                    {order.payment_status &&
                      (order.payment_status.startsWith('payout_sent:') ||
                        order.payment_status.startsWith('seller_confirmed:')) && (() => {
                        const rawRest = order.payment_status.split(':').slice(1).join(':');
                        const firstColon = rawRest.indexOf(':');
                        const possibleTime = firstColon > 0 ? Number(rawRest.slice(0, firstColon)) : 0;
                        const hasTimestamp = !isNaN(possibleTime) && possibleTime > 1700000000000;
                        const receiptLink = hasTimestamp ? rawRest.slice(firstColon + 1) : rawRest;
                        const isAutoConfirmed =
                          order.payment_status.startsWith('payout_sent:') &&
                          hasTimestamp &&
                          Date.now() - possibleTime >= 24 * 60 * 60 * 1000;
                        const isConfirmed =
                          order.payment_status.startsWith('seller_confirmed:') || isAutoConfirmed;

                        return (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold text-emerald-900">
                                تسویه حساب از طرف تامارکا:
                              </span>
                            </div>
                      <button
                        type="button"
                        onClick={() => setReceiptOrder(order)}
                        className="w-full h-9 rounded-lg bg-[#0B3B8C] hover:bg-blue-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition"
                      >
                        <Receipt size={15} />
                        مشاهده رسید رسمی تامارکا
                      </button>
                            {isConfirmed ? (
                              <p className="text-[11px] font-extrabold text-emerald-700">
                                {isAutoConfirmed
                                  ? '✓ تسویه به صورت خودکار تأیید شد (گذشت ۲۴ ساعت از بارگذاری فیش).'
                                  : '✓ شما دریافت این مبلغ را تأیید کرده‌اید.'}
                              </p>
                            ) : (
                              <button
                                type="button"
                                disabled={updatingOrderId === order.id}
                                onClick={async () => {
                                  setUpdatingOrderId(order.id);
                                  try {
                                    const confirmedVal = `seller_confirmed:${receiptLink}`;
                                    await saveOrderSyncState(order.id, {
                                      payment_status: confirmedVal,
                                    });
                                    setOrders((prev) =>
                                      prev.map((o) =>
                                        o.id === order.id ? { ...o, payment_status: confirmedVal } : o
                                      )
                                    );
                                  } finally {
                                    setUpdatingOrderId(null);
                                  }
                                }}
                                className="w-full h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold active:scale-95 transition disabled:opacity-50"
                              >
                                دریافت وجه را تأیید می‌کنم
                              </button>
                            )}
                          </div>
                        );
                      })()}

                    <div className="pt-2 border-t border-sand-100">
                      {order.status === 'pending' && !isCeo ? (
                        <div className="w-full h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center justify-center gap-1.5 px-3">
                          <Clock size={13} /> منتظر تأیید پرداخت خریدار توسط مدیریت تامارکا
                        </div>
                      ) : (
                        <select
                          value={order.status}
                          disabled={updatingOrderId === order.id}
                          onChange={(e) =>
                            void handleStatusChange(order.id, e.target.value as Exclude<OrderStatus, 'refunded'>)
                          }
                          className="w-full h-9 px-3 rounded-xl bg-sand-50 border border-sand-200 text-xs font-bold text-ink focus:outline-none focus:border-pine-600"
                        >
                          <option value="pending">در انتظار تأیید پرداخت</option>
                                                    <option value="confirmed">تأیید شده (آماده ارسال)</option>
                          <option value="processing">در حال آماده‌سازی</option>
                          <option value="shipped">ارسال شد</option>
                          {isCeo && (
                            <>
                              <option value="delivered">تحویل داده شده</option>
                              <option value="cancelled">لغو شده</option>
                            </>
                          )}
                        </select>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
            {activeTab === 'purchases' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink/60">مجموع خریدهای شما: {purchases.length} مورد</span>
            <button
              onClick={() => void loadPurchases()}
              disabled={loadingPurchases}
              className="flex items-center gap-1 text-xs font-bold text-pine-700 hover:text-pine-800 disabled:opacity-50"
            >
              <RefreshCw size={13} className={loadingPurchases ? 'animate-spin' : ''} /> بروزرسانی
            </button>
          </div>

          {loadingPurchases && purchases.length === 0 ? (
            <div className="text-center bg-white rounded-3xl border border-sand-200 p-10">
              <Loader2 size={32} className="mx-auto text-pine-700 animate-spin" />
              <p className="mt-3 text-xs font-bold text-ink/60">در حال بارگذاری خریدهای شما...</p>
            </div>
          ) : purchases.length === 0 ? (
            <div className="text-center bg-white rounded-3xl border border-sand-200 p-10">
              <Receipt size={44} className="mx-auto text-ink/20" />
              <p className="mt-4 font-bold text-ink/60">هنوز خریدی ثبت نکرده‌اید</p>
              <p className="mt-1 text-xs text-ink/40">پس از ثبت سفارش از فروشگاه، وضعیت ارسال و پرداخت آن را اینجا پیگیری کنید.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {purchases.map((purchase) => {
                const pStatus = purchase.payment_status || '';
                const addrText = purchase.delivery_address || '';

                const isDelivered =
                  purchase.status === 'delivered' || addrText.includes('[تحویل به خریدار تأیید شد]');
                const isCancelled = purchase.status === 'cancelled';
                const isSellerConfirmed = pStatus.startsWith('seller_confirmed:');
                const isReceiptUploaded = pStatus.startsWith('receipt:') || isSellerConfirmed;
                const isAdminConfirmed =
                  pStatus === 'admin_confirmed' ||
                  isReceiptUploaded ||
                  ['confirmed', 'processing', 'shipped'].includes(purchase.status);

                let badgeLabel = STATUS_LABELS[purchase.status]?.label ?? 'در انتظار تأیید پرداخت';
                let badgeClass =
                  STATUS_LABELS[purchase.status]?.badgeClass ??
                  'bg-amber-50 text-amber-700 border-amber-200';

                if (isCancelled) {
                  badgeLabel = 'لغو شده';
                  badgeClass = 'bg-red-50 text-red-700 border-red-200';
                } else if (isDelivered) {
                  badgeLabel = 'تحویل داده شده';
                  badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                } else if (purchase.status === 'shipped') {
                  badgeLabel = 'ارسال شده توسط فروشنده';
                  badgeClass = 'bg-purple-50 text-purple-700 border-purple-200';
                } else if (isSellerConfirmed) {
                  badgeLabel = 'تسویه شده با فروشنده (در حال ارسال)';
                  badgeClass = 'bg-indigo-50 text-indigo-700 border-indigo-200';
                } else if (isReceiptUploaded) {
                  badgeLabel = 'پرداخت تأیید و فیش ثبت شد';
                  badgeClass = 'bg-blue-50 text-blue-700 border-blue-200';
                } else if (isAdminConfirmed) {
                  badgeLabel = 'پرداخت تأیید شد (آماده ارسال)';
                  badgeClass = 'bg-blue-50 text-blue-700 border-blue-200';
                }

                const items = purchase.order_items ?? [];
                const cleanAddress = addrText
                  .split('[کمیسیون')[0]
                  .split('[روش پرداخت')[0]
                  .split('[تحویل به خریدار')[0]
                  .split('| فیش خریدار:')[0]
                  .trim();

                const buyerReceiptUrl = addrText.includes('فیش خریدار:')
                  ? addrText.split('فیش خریدار:')[1].trim().split(' ')[0]
                  : '';

                return (
                  <div key={purchase.id} className="bg-white rounded-2xl border border-sand-200 shadow-sm p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-sand-100 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-ink bg-sand-100 px-2 py-0.5 rounded-lg" dir="ltr">
                          #{purchase.id.slice(0, 8)}
                        </span>
                        <span className="text-[11px] text-ink/50 flex items-center gap-1">
                          <Clock size={11} />
                          {new Date(purchase.created_at).toLocaleDateString('fa-AF')}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${badgeClass}`}>
                        {badgeLabel}
                      </span>
                    </div>

                    {items.length > 0 && (
                      <div className="space-y-1.5 bg-sand-50/80 p-2.5 rounded-xl border border-sand-100">
                        {items.map((item, idx) => (
                          <div key={item.id ?? idx} className="flex items-center justify-between text-xs">
                            <span className="font-bold text-ink">
                              {item.title || (item as { product_title?: string }).product_title || 'محصول سفارش داده‌شده'}
                              {item.quantity && item.quantity > 1 ? ` (×${item.quantity})` : ''}
                            </span>
                            <span className="font-bold text-pine-700">
                              {formatAFN(((item as { price?: number }).price ?? item.unit_price ?? 0) * (item.quantity ?? 1))}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-ink/60 font-medium">مبلغ کل سفارش:</span>
                      <span className="font-extrabold text-pine-700 text-sm">
                        {formatAFN(purchase.total ?? 0)}
                      </span>
                    </div>

                    {(purchase.delivery_city || cleanAddress) && (
                      <div className="text-[11px] text-ink/60 flex items-start gap-1.5 pt-1 border-t border-sand-100">
                        <MapPin size={13} className="shrink-0 text-pine-700 mt-0.5" />
                        <span>
                          {purchase.delivery_city && <strong className="text-ink">{cityName(purchase.delivery_city)}: </strong>}
                          {cleanAddress}
                        </span>
                      </div>
                    )}

                    {purchase.status === 'pending' && !isCancelled && !isAdminConfirmed && (
                      <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-amber-900">
                            {buyerReceiptUrl ? 'فیش پرداختی شما ارسال شد' : 'ارسال عکس فیش پرداختی'}
                          </span>
                          {buyerReceiptUrl && (
                            <a
                              href={buyerReceiptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-blue-700 underline"
                            >
                              مشاهده فیش
                            </a>
                          )}
                        </div>
                        <label className="w-full h-9 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition">
                          {uploadingReceiptId === purchase.id ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              در حال ارسال...
                            </>
                          ) : (
                            <>
                              <Upload size={14} />
                              {buyerReceiptUrl ? 'تغییر فیش' : 'انتخاب عکس فیش'}
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingReceiptId === purchase.id}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file || !user?.id) return;
                              setUploadingReceiptId(purchase.id);
                              try {
                                const url = await uploadListingPhoto(file, user.id);
                                const baseAddr = addrText.split('| فیش خریدار:')[0].trim();
                                const newAddr = `${baseAddr} | فیش خریدار: ${url}`;
                                await saveOrderSyncState(purchase.id, {
  delivery_address: newAddr,
});
                                setPurchases((prev) =>
                                  prev.map((p) => (p.id === purchase.id ? { ...p, delivery_address: newAddr } : p))
                                );
                              } catch {
                                setError('خطا در ارسال عکس فیش');
                              } finally {
                                setUploadingReceiptId(null);
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}

                    <a
                      href="https://wa.me/93790782361"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-9 rounded-xl bg-pine-50 hover:bg-pine-100 text-pine-700 border border-pine-200 text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-95 transition"
                    >
                      <MessageCircle size={14} />
                      پیگیری سفارش با پشتیبانی
                    </a>

                    {!isDelivered && !isCancelled && isAdminConfirmed && (
                      <div className="pt-2 border-t border-sand-100">
                        <button
                          type="button"
                          disabled={updatingOrderId === purchase.id}
                          onClick={async () => {
                            setUpdatingOrderId(purchase.id);
                            try {
                              const updatedAddr = `${addrText} [تحویل به خریدار تأیید شد]`;
                              await saveOrderSyncState(purchase.id, {
                                status: 'delivered',
                                delivery_address: updatedAddr,
                              });
                              setPurchases((prev) =>
                                prev.map((item) =>
                                  item.id === purchase.id
                                    ? { ...item, status: 'delivered', delivery_address: updatedAddr }
                                    : item,
                                ),
                              );
                            } finally {
                              setUpdatingOrderId(null);
                            }
                          }}
                          className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 shadow-sm"
                        >
                          <CheckCircle2 size={15} />
                          کالا را سالم تحویل گرفتم (تأیید نهایی)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

            {activeTab === 'favorites' && (
        favoriteProducts.length === 0 ? (
          <div className="text-center bg-white rounded-3xl border border-sand-200 p-10">
            <Heart size={48} className="mx-auto text-ink/20" />
            <p className="mt-4 font-bold text-ink/60">هنوز هیچ آگهی‌ای را به علاقه‌مندی‌ها اضافه نکرده‌اید</p>
            <p className="mt-1 text-xs text-ink/40">با زدن دکمه قلب در صفحه هر محصول، آن را اینجا ذخیره کنید.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {favoriteProducts.map((p) => (
              <div key={String(p.id)} className="bg-white rounded-2xl border border-sand-200 shadow-sm overflow-hidden flex">
                <button
                  onClick={() => onOpenProduct(p)}
                  className={`w-20 shrink-0 bg-gradient-to-br ${p.accent} flex items-center justify-center text-3xl`}
                  aria-label={p.title}
                >
                  {p.emoji}
                </button>
                <div className="flex-1 p-3 flex flex-col min-w-0">
                  <h3 className="font-bold text-sm text-ink line-clamp-1">{p.title}</h3>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink/50 font-medium">
                    <span className="font-extrabold text-pine-700 text-sm">{formatAFN(p.price)}</span>
                    <span>·</span>
                    <span>{categoryName(p.category)}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Eye size={11} /> {cityName(p.city)}</span>
                  </div>
                  <div className="mt-auto pt-2 flex items-center gap-2">
                    <button
                      onClick={() => onOpenProduct(p)}
                      className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-pine-50 border border-pine-100 text-pine-700 text-[11px] font-bold hover:bg-pine-100 active:scale-95 transition"
                    >
                      مشاهده آگهی
                    </button>
                    <button
                      onClick={() => removeFavorite(p.id)}
                      className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-red-50 border border-red-100 text-red-600 text-[11px] font-bold hover:bg-red-100 active:scale-95 transition"
                    >
                      <Heart size={12} className="fill-red-500 text-red-500" /> حذف از علاقه‌مندی     
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
      {receiptOrder && (() => {
        const totalSale = Number(receiptOrder.total ?? 0);
        const commission = Math.round(totalSale * COMMISSION_RATE);
        const netAmount = totalSale - commission;
        const receiptDate = new Date(receiptOrder.created_at).toLocaleDateString('fa-AF', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" dir="rtl">
            <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-200">
              
              {/* هدر آبی و نارنجی تامارکا */}
              <div className="bg-[#0B3B8C] px-5 py-4 text-white border-b-4 border-[#F97316]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F97316] font-black text-white text-lg shadow">
                      T
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">بازار آنلاین تامارکا</h3>
                      <p className="text-[10px] text-blue-200 tracking-wider">TAMARKA MARKETPLACE</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-emerald-200">
                    <CheckCircle2 size={13} className="text-emerald-300" />
                    پرداخت موفق
                  </span>
                </div>
              </div>

              {/* بدنه رسید */}
              <div className="p-5 space-y-4">
                <div className="text-center border-b border-dashed border-gray-300 pb-3">
                  <h2 className="text-base font-black text-gray-800">رسید تسویه حساب فروشنده</h2>
                  <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                    <span>شماره رسید: <strong className="text-gray-800 font-mono">TMK-{String(receiptOrder.id).slice(0, 6).toUpperCase()}</strong></span>
                    <span>تاریخ: <strong className="text-gray-800">{receiptDate}</strong></span>
                  </div>
                </div>

                {/* جزئیات سفارش */}
                <div className="space-y-2 text-xs border-b border-gray-100 pb-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">نام دوکان‌دار / فروشنده:</span>
                    <span className="font-bold text-gray-800">{receiptOrder.seller_name || user?.email || 'فروشنده تامارکا'}</span>
                  </div>
                  {receiptOrder.delivery_city && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">ولایت / شهر:</span>
                      <span className="font-bold text-gray-700">{cityName(receiptOrder.delivery_city)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">کد سفارش:</span>
                    <span className="font-mono font-bold text-gray-700">#{String(receiptOrder.id).slice(0, 8)}</span>
                  </div>
                </div>

                {/* محاسبات مالی */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">مبلغ کل فروش:</span>
                    <span className="font-extrabold text-gray-800">{formatAFN(totalSale)}</span>
                  </div>
                  <div className="flex justify-between text-red-600">
                    <span>کسر کمیسیون تامارکا (۵٪):</span>
                    <span className="font-bold">{formatAFN(commission)} -</span>
                  </div>
                </div>

                {/* مبلغ خالص واریزی */}
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-800">مبلغ خالص واریزی به فروشنده:</span>
                  <span className="text-base font-black text-[#0B3B8C]">{formatAFN(netAmount)}</span>
                </div>

                {/* مهر تایید */}
                <div className="flex items-center justify-center gap-2 pt-2 border-t border-dashed border-gray-300">
                  <ShieldCheck size={26} className="text-emerald-600 shrink-0" />
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-gray-700">تأیید شده توسط سیستم مالی</p>
                    <p className="text-[10px] text-gray-500">بازار آنلاین تامارکا | TAMARKA</p>
                  </div>
                </div>

                {/* دکمه‌ها */}
                <div className="pt-1 flex gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 h-10 rounded-xl bg-[#0B3B8C] hover:bg-blue-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                  >
                    چاپ / ذخیره PDF رسید
                  </button>
                  <button
                    type="button"
                    onClick={() => setReceiptOrder(null)}
                    className="h-10 px-4 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
                  >
                    بستن
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      
      {listingToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
            <h3 className="text-base font-extrabold text-ink">حذف آگهی</h3>
            <p className="mt-2 text-xs text-ink/60">
              آیا مطمئن هستید که می‌خواهید «{listingToDelete.title}» را حذف کنید؟
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                className="h-10 rounded-xl bg-sand-100 text-xs font-bold text-ink/70"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={deletingId === listingToDelete.id}
                onClick={() => void confirmDelete(listingToDelete)}
                className="h-10 rounded-xl bg-red-600 text-xs font-bold text-white disabled:opacity-50"
              >
                {deletingId === listingToDelete.id ? 'در حال حذف...' : 'بله، حذف شود'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

                        
