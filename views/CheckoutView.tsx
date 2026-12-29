import { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, ImagePlus, LogIn, MapPin, PackageCheck, ShoppingBag, ShieldCheck } from 'lucide-react';
import { CITIES, formatAFN } from '../lib/data';
import { useCart } from '../lib/cart';
import { useAuth } from '../lib/auth';
import { createOrdersFromCart } from '../lib/orders';
import { uploadListingPhoto } from '../lib/listings';
import type { Product } from '../lib/types';

interface CheckoutViewProps {
  products: Product[];
  initialCity: string;
  onBack: () => void;
}

const PAYMENT_METHODS = [
  {
    id: 'cod',
    name: 'پرداخت در محل (نقدی هنگام تحویل)',
    account: '',
    hint: 'مبلغ سفارش را هنگام تحویل گرفتن جنس به صورت نقدی پرداخت می‌کنید.',
  },
  {
    id: 'hesabpay',
    name: 'حساب‌پی (HesabPay)',
    account: 'شماره حساب‌پی: 0790782361',
    hint: 'مبلغ را به شماره حساب‌پی بالا انتقال داده و شماره پیگیری و عکس فیش را وارد کنید.',
  },
  {
    id: 'fmfb',
    name: 'اولین بانک قرضه‌های کوچک (FMFB)',
    account: 'شماره حساب بانکی: 0000-0000-0000',
    hint: 'از طریق موبایل‌بانکنگ یا شعبه اولین بانک قرضه‌های کوچک واریز کرده و کد پیگیری و فیش را ثبت کنید.',
  },
  {
    id: 'sarafi',
    name: 'حساب صرافی (حواله داخلی و خارجی)',
        account: 'گیرنده حواله: تیمورشاه عارفیان | ولایت: بدخشان / کابل | شماره تماس: 0790782361',
    hint: 'از طریق هر صرافی معتبر در شهر خودتان مبلغ را به نام و شماره تماس بالا حواله کرده و کد حواله و عکس برگه رسید را بارگذاری کنید.',
  },
  {
    id: 'mymoney',
    name: 'مای‌مانی (MyMoney - افغان‌بیسیم)',
    account: 'شماره کیف پول: 0700000000',
    hint: 'از طریق کیف پول MyMoney انتقال داده و شماره تراکنش و اسکرین‌شات رسید را وارد کنید.',
  },
  {
    id: 'mpaisa',
    name: 'ام‌پیسه (M-Paisa - روشن)',
    account: 'شماره کیف پول: 0790000000',
    hint: 'از طریق M-Paisa مبلغ را ارسال کرده و کد تایید تراکنش و اسکرین‌شات را وارد کنید.',
  },
  {
    id: 'mhawala',
    name: 'ام‌حواله (mHawala - اتصالات)',
    account: 'شماره کیف پول: 0780000000',
    hint: 'از طریق mHawala مبلغ را انتقال داده و شماره پیگیری و عکس رسید را بنویسید.',
  },
  {
    id: 'afpay',
    name: 'کارت‌های بانکی داخلی (AfPay / عزیزی بانک / غضنفر بانک)',
    account: 'شماره کارت / حساب بانکی: 0000-0000-0000-0000',
    hint: 'مبلغ را به کارت یا حساب بانکی بالا انتقال داده و شماره پیگیری و عکس فیش رسید را وارد کنید.',
  },
];

export default function CheckoutView({ products, initialCity, onBack }: CheckoutViewProps) {
  const { user, profile } = useAuth();
  const { items, clear } = useCart();
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [deliveryCity, setDeliveryCity] = useState(initialCity === 'all' ? 'kabul' : initialCity);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [transactionId, setTransactionId] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [orderIds, setOrderIds] = useState<string[] | null>(null);

  useEffect(() => {
    if (profile) {
      if (!buyerName && profile.seller_name) setBuyerName(profile.seller_name);
      if (!buyerPhone && profile.phone) setBuyerPhone(profile.phone);
      if (initialCity === 'all' && profile.city) setDeliveryCity(profile.city);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const productMap = new Map(products.map((product) => [String(product.id), product]));
  const availableItems = items.filter((item) => typeof item.id === 'string' && productMap.has(String(item.id)));
  const unavailableCount = items.length - availableItems.length;
  const total = availableItems.reduce((sum, item) => {
    const product = productMap.get(String(item.id));
    return sum + (product ? product.price * item.qty : 0);
  }, 0);

  const ceoCommission = Math.round(total * 0.10);
  const sellerNet = total - ceoCommission;

  const selectedPayment = PAYMENT_METHODS.find((m) => m.id === paymentMethod) || PAYMENT_METHODS[0];

  const submitOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!user) {
      setError('برای ثبت نهایی سفارش، ابتدا باید وارد حساب کاربری خود شوید.');
      return;
    }
    if (availableItems.length === 0) {
      setError('در سبد شما آگهی قابل ثبت وجود ندارد.');
      return;
    }
    if (buyerName.trim().length < 2) {
      setError('لطفاً نام و تخلص خود را وارد کنید.');
      return;
    }
    const phoneDigits = buyerPhone.replace(/[^0-9]/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError('لطفاً شماره تیلفون معتبر وارد کنید.');
      return;
    }
    if (deliveryAddress.trim().length < 3) {
      setError('لطفاً آدرس تحویل را کامل وارد کنید.');
      return;
    }
    if (paymentMethod !== 'cod' && transactionId.trim().length < 3 && !receiptFile) {
      setError('لطفاً شماره پیگیری تراکنش را وارد کنید یا عکس فیش پرداخت را آپلود نمایید.');
      return;
    }

    setBusy(true);
    try {
      let receiptUrl = '';
      if (paymentMethod !== 'cod' && receiptFile) {
        receiptUrl = await uploadListingPhoto(receiptFile, user.id);
      }

      const receiptNote = receiptUrl ? ` | فیش خریدار: ${receiptUrl}` : '';
      const sellerPayouts = availableItems
  .map((item: any) => {
    const prod = Array.isArray(products)
      ? products.find((p) => String(p.id) === String(item.id))
      : null;
    const desc = prod?.description || item?.description || '';
    const match = desc.split('حساب تسویه فروشنده:')[1];
    return match ? `${item.title}: ${match.trim()}` : '';
  })
  .filter(Boolean)
  .join(' | ');
const commissionNote = ` [کمیسیون ۱۰٪ تامارکا: ${ceoCommission} افغانی | سهم خالص فروشنده: ${sellerNet} افغانی${sellerPayouts ? ` | 💳 حساب دوکاندار: ${sellerPayouts}` : ''}]`;
      const paymentNote =
        paymentMethod === 'cod'
          ? ` [روش پرداخت: پرداخت در محل]${commissionNote}`
          : ` [پرداخت آنلاین: ${selectedPayment.name} | کد پیگیری: ${transactionId.trim() || 'ثبت در فیش'}${receiptNote}]${commissionNote}`;

      const createdOrders = await createOrdersFromCart(
        availableItems.map((item) => ({ listingId: String(item.id), quantity: item.qty })),
        buyerName.trim(),
        phoneDigits,
        deliveryCity,
        deliveryAddress.trim() + paymentNote,
      );
      setOrderIds(createdOrders);
      clear();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Authentication') || msg.includes('permission')) {
        setError('نشست کاربری شما معتبر نیست. لطفاً یک بار وارد حساب شوید.');
      } else {
        setError(msg || 'ثبت سفارش انجام نشد.');
      }
    } finally {
      setBusy(false);
    }
  };
    if (orderIds) {
    return (
      <div className="animate-pop-in max-w-lg mx-auto rounded-3xl border border-pine-100 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pine-50 text-pine-600">
          <CheckCircle2 size={34} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-pine-800">سفارش شما ثبت شد</h1>
        <p className="mt-3 text-sm leading-7 text-ink/65">
          سفارش شما برای {orderIds.length.toLocaleString('fa-AF')} فروشنده ثبت شد و پس از تأیید فیش پرداخت توسط مدیریت تامارکا ارسال می‌شود.
        </p>
        <p className="mt-2 rounded-xl bg-amberish-50 border border-amberish-200 px-4 py-3 text-xs font-bold leading-6 text-amberish-800">
          {paymentMethod === 'cod'
            ? 'روش پرداخت: «پرداخت در محل»'
            : `روش پرداخت: «${selectedPayment.name}» ${transactionId ? `(کد پیگیری: ${transactionId})` : '(فیش رسید بارگذاری شد)'}`}
        </p>
        <button onClick={onBack} className="mt-6 h-12 w-full rounded-xl bg-pine-600 hover:bg-pine-700 font-bold text-white transition active:scale-95">
          بازگشت به بازار تامارکا
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <button onClick={onBack} className="mb-5 flex items-center gap-1.5 text-sm font-bold text-pine-700 hover:text-pine-800 active:scale-95 transition">
        <ArrowRight size={17} />
        بازگشت به سبد خرید
      </button>

      {!user && (
        <div className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-amberish-200 bg-amberish-50 p-4">
          <p className="text-xs font-bold leading-6 text-amberish-900">
            برای ثبت نهایی سفارش در تامارکا، لازم است ابتدا وارد حساب کاربری خود شوید.
          </p>
          <a href="#/account" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-pine-600 hover:bg-pine-700 px-4 py-2.5 text-xs font-bold text-white transition">
            <LogIn size={15} />
            ورود / ثبت‌نام
          </a>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)]">
        <form onSubmit={submitOrder} className="rounded-3xl border border-sand-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3 border-b border-sand-100 pb-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine-50 text-pine-600">
              <PackageCheck size={22} />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-ink">ثبت سفارش امن</h1>
              <p className="mt-1 text-xs text-ink/55">اطلاعات تحویل و رسید پرداخت را وارد کنید</p>
            </div>
          </div>

          {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{error}</div>}

          <div className="mt-6 space-y-4">
            <label className="block text-sm font-bold text-ink">
              نام و تخلص خریدار
              <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} maxLength={120} placeholder="مثال: احمد کریمی" className="mt-2 h-12 w-full rounded-xl border border-sand-200 bg-sand-50 px-3 text-sm text-ink outline-none focus:border-pine-500 focus:bg-white transition" />
            </label>
            <label className="block text-sm font-bold text-ink">
              شماره تیلفون خریدار
              <input value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} inputMode="tel" dir="ltr" placeholder="0700123456" className="mt-2 h-12 w-full rounded-xl border border-sand-200 bg-sand-50 px-3 text-right text-sm text-ink outline-none focus:border-pine-500 focus:bg-white transition" />
            </label>
            <label className="block text-sm font-bold text-ink">
              ولایت تحویل
              <span className="relative mt-2 block">
                <MapPin size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-amberish-600" />
                <select value={deliveryCity} onChange={(e) => setDeliveryCity(e.target.value)} className="h-12 w-full appearance-none rounded-xl border border-sand-200 bg-sand-50 px-10 text-sm text-ink outline-none focus:border-pine-500 focus:bg-white transition">
                  {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </span>
            </label>
            <label className="block text-sm font-bold text-ink">
              آدرس تحویل
              <textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} maxLength={500} rows={3} placeholder="آدرس دقیق یا نشانی قابل دسترس" className="mt-2 w-full resize-none rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm text-ink outline-none focus:border-pine-500 focus:bg-white transition" />
            </label>
                        <div className="border-t border-sand-100 pt-4">
              <label className="block text-sm font-bold text-ink">
                روش پرداخت
                <span className="relative mt-2 block">
                  <CreditCard size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-pine-600" />
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-12 w-full appearance-none rounded-xl border border-sand-200 bg-sand-50 px-10 text-sm text-ink outline-none focus:border-pine-500 focus:bg-white transition"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method.id} value={method.id}>
                        {method.name}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <div className="mt-3 rounded-2xl border border-pine-100 bg-pine-50/60 p-4 text-xs leading-6 text-ink/80">
                <p>{selectedPayment.hint}</p>
                {selectedPayment.account && (
                  <p className="mt-2 rounded-xl bg-white px-3 py-2 font-extrabold text-pine-700 border border-pine-200 select-all">
                    {selectedPayment.account}
                  </p>
                )}
              </div>

              {paymentMethod !== 'cod' && (
                <div className="mt-4 space-y-4">
                  <label className="block text-sm font-bold text-ink">
                    شماره پیگیری تراکنش / کد حواله
                    <input
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      maxLength={80}
                      placeholder="مثال: TXN123456789 یا شماره حواله"
                      className="mt-2 h-12 w-full rounded-xl border border-sand-200 bg-sand-50 px-3 text-sm text-ink outline-none focus:border-pine-500 focus:bg-white transition"
                    />
                  </label>

                  <div>
                    <span className="block text-sm font-bold text-ink mb-2">
                      آپلود عکس فیش / رسید پرداخت
                    </span>
                    <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-pine-300 bg-pine-50/40 p-4 text-center cursor-pointer hover:bg-pine-50 transition">
                      <ImagePlus size={22} className="text-pine-600" />
                      <span className="text-xs font-bold text-pine-800">
                        {receiptFile ? `فایل انتخاب شد: ${receiptFile.name}` : 'برای انتخاب عکس فیش بانکی یا رسید صرافی کلیک کنید'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {unavailableCount > 0 && (
            <p className="mt-5 rounded-xl border border-amberish-200 bg-amberish-50 px-3 py-2 text-xs font-bold text-amberish-800">
              {unavailableCount.toLocaleString('fa-AF')} محصول نمونه کنار گذاشته می‌شود؛ فقط آگهی‌های واقعی قابل سفارش هستند.
            </p>
          )}

          <button type="submit" disabled={busy || !user} className="mt-6 h-13 w-full rounded-xl bg-amberish-500 hover:bg-amberish-600 py-3.5 font-extrabold text-white shadow-md shadow-amberish-500/30 disabled:opacity-60 active:scale-95 transition">
            {busy ? 'در حال ثبت سفارش و آپلود فیش...' : 'تأیید و ثبت سفارش امن'}
          </button>
        </form>

                <aside className="h-fit rounded-3xl bg-gradient-to-br from-pine-800 to-pine-700 p-5 text-white shadow-md sm:p-6">
          <div className="flex items-center gap-2 text-amberish-300">
            <ShoppingBag size={19} />
            <h2 className="text-sm font-extrabold">خلاصه سفارش</h2>
          </div>
          <div className="mt-5 space-y-3">
            {availableItems.map((item) => {
              const product = productMap.get(String(item.id));
              if (!product) return null;
              return (
                <div key={String(item.id)} className="flex items-start justify-between gap-3 border-b border-white/15 pb-3 text-xs">
                  <span className="leading-6 text-pine-100">{product.title} × {item.qty.toLocaleString('fa-AF')}</span>
                  <span className="shrink-0 font-bold text-white">{formatAFN(product.price * item.qty)}</span>
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3 text-xs">
              <span className="text-pine-100">هزینه ارسال (کرایه راه)</span>
              <span className="shrink-0 font-bold text-amberish-200">هنگام تحویل (طبق تعرفه پست / پیک)</span>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-4">
            <span className="text-sm font-bold text-pine-100">مجموع مبلغ کالا</span>
            <span className="text-xl font-extrabold text-amberish-300">{formatAFN(total)}</span>
          </div>
          <div className="mt-4 rounded-2xl bg-white/10 border border-white/15 p-3 text-[11px] text-pine-50 leading-5 flex items-start gap-2">
            <ShieldCheck size={16} className="text-amberish-300 shrink-0 mt-0.5" />
            <span>
              {paymentMethod === 'cod'
                ? 'تضمین خرید امن تامارکا: مبلغ کالا و هزینه ارسال را پس از تحویل و بررسی سلامت جنس در محل پرداخت می‌کنید.'
                : 'تضمین پرداخت امن تامارکا: وجه پرداختی شما تا زمان تحویل و تأیید سلامت کالا نزد تامارکا محفوظ می‌ماند.'}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

