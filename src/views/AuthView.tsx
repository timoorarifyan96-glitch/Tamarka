import { useState, useEffect, useRef } from 'react';
import { ArrowRight, LogIn, UserPlus, Eye, EyeOff, Store, BadgeDollarSign, Camera, CheckCircle2, ExternalLink, Upload } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { uploadListingPhoto } from '../lib/listings';
import { CITIES, formatAFN } from '../lib/data';
import { saveOrderSyncState, fetchAllOrderSyncStates } from '../lib/orders';

const CEO_EMAILS = [
  'timoor.arifyan96@gmail.com',
  'tymwrshahfadly3@gmail.com',
  'fazelyart@gmail.com',
  'safadardeletabehat@gmail.com',
  'timoorshahfazelyar711@gmail.com',
  'arifisaleh0@gmail.com',
];

interface AdminOrderRow {
  id: string;
  buyer_name: string;
  buyer_phone: string;
  seller_name: string;
  delivery_address: string;
  subtotal: number;
  status: string;
  payment_status: string;
  created_at: string;
      order_items?: Record<string, unknown>[];
}

function compressAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 180;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas error'));
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AuthView({ onBack, onGoToMyListings }: { onBack: () => void; onGoToMyListings?: () => void }) {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sellerName, setSellerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('kabul');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [allOrders, setAllOrders] = useState<AdminOrderRow[]>([]);
  const [uploadingOrderId, setUploadingOrderId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isCeo = !!user?.email && [...CEO_EMAILS, 'habibfazelyar@gmail.com'].includes(user.email.toLowerCase());
  const [adminReceiptOrder, setAdminReceiptOrder] = useState<AdminOrderRow | null>(null);
      const loadAllOrders = async () => {
    const [{ data }, syncMap] = await Promise.all([
      supabase
        .from('orders')
        .select('id, buyer_name, buyer_phone, seller_name, delivery_address, subtotal, status, payment_status, created_at, order_items(*)')
        .order('created_at', { ascending: false }),
      fetchAllOrderSyncStates(),
    ]);
    if (data) {
      const deleted: string[] = JSON.parse(localStorage.getItem('tamarka_deleted_orders') || '[]');
      const filtered = (data as AdminOrderRow[])
        .filter((o) => !deleted.includes(o.id))
        .map((o) => {
          const sync = syncMap[o.id];
          if (sync) {
            return {
              ...o,
              status: sync.status || o.status,
              payment_status: sync.payment_status ?? o.payment_status,
              delivery_address: sync.delivery_address || o.delivery_address,
            };
          }
          return o;
        });
      setAllOrders(filtered);
    }
  };

  useEffect(() => {
    if (user && profile === null) {
      supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (!data) void createProfile();
        });
    }
    if (isCeo) {
      void loadAllOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profile, isCeo]);

      const handleConfirmBuyerPayment = async (orderId: string) => {
    setUploadingOrderId(orderId);
    setError('');
    try {
      await saveOrderSyncState(orderId, {
        status: 'confirmed',
        payment_status: 'buyer_verified',
      });
      setAllOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: 'confirmed', payment_status: 'buyer_verified' } : o
        )
      );
    } catch {
      setError('خطا در ثبت تأیید سفارش. لطفاً اینترنت خود را بررسی کنید.');
    } finally {
      setUploadingOrderId(null);
    }
  };

  const handleUploadSellerPayout = async (orderId: string, file: File) => {
    if (!user) return;
    setUploadingOrderId(orderId);
    setError('');
    try {
      const receiptUrl = await uploadListingPhoto(file, user.id);
      const payoutVal = `payout_sent:${Date.now()}:${receiptUrl}`;
      await saveOrderSyncState(orderId, {
        status: 'delivered',
        payment_status: payoutVal,
      });
      setAllOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: 'delivered', payment_status: payoutVal } : o
        )
      );
    } catch {
      setError('خطا در آپلود یا ارسال فیش به دوکاندار. لطفاً دوباره تلاش کنید.');
    } finally {
      setUploadingOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setUploadingOrderId(orderId);
    setError('');
    try {
      await saveOrderSyncState(orderId, {
        status: 'cancelled',
        payment_status: 'cancelled_by_admin',
      });
      setAllOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
    } catch {
      setError('خطا در لغو سفارش.');
    } finally {
      setUploadingOrderId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm('آیا مطمئن هستید که این سفارش برای همیشه حذف شود؟')) return;
    setUploadingOrderId(orderId);
    try {
      await supabase.from('orders').delete().eq('id', orderId);
    } catch {
      // ignore RLS error
    }
    const deleted = JSON.parse(localStorage.getItem('tamarka_deleted_orders') || '[]');
    if (!deleted.includes(orderId)) {
      localStorage.setItem('tamarka_deleted_orders', JSON.stringify([...deleted, orderId]));
    }
    setAllOrders((prev) => prev.filter((o) => o.id !== orderId));
    setUploadingOrderId(null);
  };
  const saveLocalAvatar = (name: string, dataUrl: string) => {
    if (!name || !dataUrl) return;
    try {
      const saved = JSON.parse(localStorage.getItem('tamarka_user_avatars') || '{}');
      saved[name.trim()] = dataUrl;
      localStorage.setItem('tamarka_user_avatars', JSON.stringify(saved));
    } catch {
      // ignore
    }
  };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>, existingName?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatar(file);
      setAvatarDataUrl(compressed);
      setError('');
      const targetName = existingName || sellerName.trim();
      if (targetName) saveLocalAvatar(targetName, compressed);

      if (user) {
        setBusy(true);
        const publicUrl = await uploadListingPhoto(file, user.id);
        await supabase.auth.updateUser({ data: { avatar_url: publicUrl } });
        const baseWhatsapp = (profile?.whatsapp || phone || '').split('|')[0].trim();
        await supabase
          .from('profiles')
          .update({ whatsapp: `${baseWhatsapp}|${publicUrl}` })
          .eq('user_id', user.id);
        await refreshProfile();
        setInfo('عکس پروفایل شما ذخیره شد و برای همه کاربران نمایش داده می‌شود!');
      }
    } catch {
      setError('خطا در بارگذاری عکس. لطفاً عکس دیگری انتخاب کنید.');
    } finally {
      setBusy(false);
    }
  };

  const createProfile = async () => {
    if (!user) return;
    const finalName = sellerName.trim() || (user.user_metadata?.seller_name as string) || email.split('@')[0];
    const metaAvatar = (user.user_metadata?.avatar_url as string) || avatarDataUrl;
    if (metaAvatar) saveLocalAvatar(finalName, metaAvatar);

    let uploadedUrl = '';
    if (metaAvatar && metaAvatar.startsWith('data:')) {
      try {
        const res = await fetch(metaAvatar);
        const blob = await res.blob();
        const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
        uploadedUrl = await uploadListingPhoto(file, user.id);
      } catch {
        // ignore upload error
      }
    } else if (metaAvatar && metaAvatar.startsWith('http')) {
      uploadedUrl = metaAvatar;
    }

    const cleanPhone = phone.trim();
    await supabase.from('profiles').upsert({
      user_id: user.id,
      seller_name: finalName,
      phone: cleanPhone,
      whatsapp: uploadedUrl ? `${cleanPhone}|${uploadedUrl}` : cleanPhone,
      city,
    });
    await refreshProfile();
  };
  
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim() || !password) {
      setError('ایمیل و رمز عبور را وارد کنید.');
      return;
    }
    if (mode === 'signup') {
      if (!sellerName.trim()) {
        setError('نام خود یا نام دوکان را وارد کنید.');
        return;
      }
      if (!avatarDataUrl) {
        setError('برای امنیت و اعتماد در تامارکا، انتخاب عکس پروفایل الزامی است.');
        return;
      }
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const cleanName = sellerName.trim();
        saveLocalAvatar(cleanName, avatarDataUrl);
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              seller_name: cleanName,
              avatar_url: avatarDataUrl,
            },
          },
        });
        if (error) throw error;
        if (data.user && data.session) {
          await supabase.from('profiles').upsert({
            user_id: data.user.id,
            seller_name: cleanName,
            phone: phone.trim(),
            whatsapp: phone.trim(),
            city,
          });
          await refreshProfile();
          setInfo('حساب شما ساخته شد و وارد شدید!');
        } else {
          setInfo('حساب ساخته شد! لطفاً صندوق ایمیل (یا پوشه Spam) خود را باز کرده و لینک تأیید را بزنید، سپس وارد شوید.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطای ناشناخته';
      if (msg.includes('Invalid login')) {
        setError('ایمیل یا رمز عبور نادرست است.');
      } else if (msg.includes('Email not confirmed')) {
        setError('ایمیل شما هنوز تأیید نشده است. لطفاً لینک ارسال‌شده به ایمیل (یا پوشه Spam) را باز کنید.');
      } else if (msg.includes('already registered')) {
        setError('این ایمیل قبلاً ثبت شده است. به بخش ورود بروید.');
      } else if (msg.includes('Password should be')) {
        setError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      } else if (msg.includes('rate limit') || msg.includes('Too many requests')) {
        setError('تعداد تلاش‌ها زیاد بوده است. چند دقیقه صبر کنید و دوباره امتحان کنید.');
      } else {
        setError(`خطا در ورود: ${msg}`);
      }
    } finally {
      setBusy(false);
    }
  };
    if (user) {
    const totalSales = allOrders.reduce((sum, o) => sum + (Number(o.subtotal) || 0), 0);
    const totalCommission = Math.round(totalSales * 0.10);
    const currentName = profile?.seller_name || (user.user_metadata?.seller_name as string) || 'کاربر تامارکا';
    const userAvatar = avatarDataUrl || (user.user_metadata?.avatar_url as string) || '';

    return (
      <div className="animate-pop-in max-w-2xl mx-auto space-y-5">
        <div className="text-center bg-white rounded-3xl border border-sand-200 shadow-sm p-8">
          <div className="relative w-20 h-20 mx-auto">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={currentName}
                className="w-20 h-20 rounded-full object-cover border-2 border-pine-600 shadow-sm"
              />
            ) : (
              <span className="w-20 h-20 rounded-full bg-pine-600 text-white flex items-center justify-center font-extrabold text-2xl">
                {currentName.trim().charAt(0).toUpperCase()}
              </span>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="تغییر عکس پروفایل"
              className="absolute -bottom-1 -left-1 w-8 h-8 rounded-full bg-amberish-500 text-white flex items-center justify-center shadow hover:bg-amberish-600 transition"
            >
              <Camera size={15} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleAvatarChange(e, currentName)}
            />
          </div>

          <h1 className="mt-4 text-xl font-extrabold text-ink">
            {currentName}
          </h1>
          <p className="mt-1 text-xs text-ink/50 font-medium" dir="ltr">
            {user.email}
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {onGoToMyListings && (
              <button onClick={onGoToMyListings} className="w-full h-12 rounded-xl bg-amberish-500 text-white font-bold">
                آگهی‌های من
              </button>
            )}
            <button onClick={onBack} className="w-full h-12 rounded-xl bg-pine-600 text-white font-bold">
              بازگشت به بازار
            </button>
            <button onClick={async () => { await signOut(); }} className="w-full h-12 rounded-xl border border-sand-200 text-ink/70 font-bold">
              خروج از حساب
            </button>
          </div>
        </div>

        {isCeo && (
          <div className="bg-white rounded-3xl border border-blue-200 shadow-sm p-6">
            <div className="flex items-center gap-2 text-[#1746A2] border-b border-sand-100 pb-4">
              <BadgeDollarSign size={24} className="text-amberish-500" />
              <div>
                <h2 className="text-lg font-extrabold">پنل مالی، فیش‌ها و کمیسیون مدیرعامل (5٪)</h2>
                <p className="text-xs text-ink/55">تأیید فیش پرداخت خریدار و ثبت فیش واریز وجه به دوکان‌دار</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-xs font-bold text-ink/60">مجموع کل فروش سایت</p>
                <p className="mt-1 text-lg font-extrabold text-[#1746A2]">{formatAFN(totalSales)}</p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-4 border border-amber-200">
                <p className="text-xs font-bold text-amber-800">کل کمیسیون 5٪ مدیرعامل</p>
                <p className="mt-1 text-lg font-extrabold text-amber-700">{formatAFN(totalCommission)}</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
                              <h3 className="text-sm font-extrabold text-ink">
                  لیست سفارش‌ها ({allOrders.filter((o) => !String(o.delivery_address || '').startsWith('RECEIPT_PROOF:')).length.toLocaleString('fa-AF')} سفارش)
                </h3>
                {allOrders.filter((o) => !String(o.delivery_address || '').startsWith('RECEIPT_PROOF:')).length === 0 ? (
                  <p className="text-xs text-ink/50 py-4 text-center">هنوز سفارشی ثبت نشده است.</p>
                ) : (
                  allOrders
                    .filter((o) => !String(o.delivery_address || '').startsWith('RECEIPT_PROOF:'))
                    .map((ord) => {
                      const sub = Number(ord.subtotal) || 0;
                      const comm = Math.round(sub * 0.05);
                      const sellerShare = sub - comm;
                      const proofOrder = allOrders.find((o) =>
                        String(o.delivery_address || '').startsWith(`RECEIPT_PROOF:${ord.id}:`)
                      );
                      const proofUrl = proofOrder
                        ? String(proofOrder.delivery_address).replace(`RECEIPT_PROOF:${ord.id}:`, '').trim()
                        : '';
                      const buyerReceiptMatch = (ord.delivery_address || '').match(/فیش خریدار:\s*(https?:\/\/\S+)/);
                      const buyerReceiptUrl = proofUrl || (buyerReceiptMatch ? buyerReceiptMatch[1].replace(/\|$/, '') : '');
                  const pStatus = ord.payment_status || '';
                                    const isPayoutSent = pStatus.startsWith('payout_sent:');
                  const payoutParts = isPayoutSent ? pStatus.split(':') : [];
                  const payoutTime = payoutParts.length >= 3 && !isNaN(Number(payoutParts[1])) ? Number(payoutParts[1]) : 0;
                  const isSellerConfirmed = pStatus.startsWith('seller_confirmed:') || (isPayoutSent && payoutTime > 0 && Date.now() - payoutTime >= 24 * 60 * 60 * 1000);
                  const rawPayoutRest = (isPayoutSent || pStatus.startsWith('seller_confirmed:'))
  ? pStatus.split(':').slice(1).join(':')
  : '';
const firstColonIdx = rawPayoutRest.indexOf(':');
const maybeTs = firstColonIdx > 0 ? Number(rawPayoutRest.slice(0, firstColonIdx)) : 0;
const sellerPayoutReceiptUrl = rawPayoutRest
  ? (!isNaN(maybeTs) && maybeTs > 1700000000000 ? rawPayoutRest.slice(firstColonIdx + 1) : rawPayoutRest)
  : '';
                  return (
                    <div key={ord.id} className="rounded-2xl border border-sand-200 bg-sand-50/60 p-4 text-xs space-y-2.5">
                      <div className="flex justify-between font-extrabold text-ink">
                        <span>فروشنده: {ord.seller_name}</span>
                        <span className="text-amber-700">کمیسیون شما: {formatAFN(comm)}</span>
                      </div>
                      <div className="flex justify-between text-ink/70">
                        <span>خریدار: {ord.buyer_name} ({ord.buyer_phone})</span>
                        <span>سهم دوکان‌دار: {formatAFN(sellerShare)}</span>
                      </div>
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink/60">
                        <span>
                          🕒 زمان سفارش:{' '}
                          {new Date(ord.created_at).toLocaleString('fa-AF', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                                                {ord.buyer_phone && (() => {
                          const raw = ord.buyer_phone.replace(/\D/g, '');
                          const waNum = raw.startsWith('09') && raw.length === 11
                            ? `98${raw.slice(1)}`
                            : raw.startsWith('0')
                            ? `93${raw.slice(1)}`
                            : raw;
                          return (
                            <div className="flex items-center gap-1.5">
                              <a
                                href={`tel:${ord.buyer_phone}`}
                                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 font-bold text-blue-700 hover:bg-blue-100"
                              >
                                📞 تماس
                              </a>
                              <a
                                href={"https://wa.me/" + waNum}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-bold text-emerald-700 hover:bg-emerald-100"
                              >
                                💬 واتساپ
                              </a>
                            </div>
                          );
                        })()}
                                          
                      </div>

                                            {ord.order_items && ord.order_items.length > 0 && (
                        <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-2.5 space-y-1">
                          <p className="font-extrabold text-[#1746A2]">🛍️ کالاهای سفارش داده‌شده:</p>
                          <ul className="space-y-0.5 text-ink/85">
                            {ord.order_items.map((item: Record<string, unknown>, idx: number) => {
                              const itemName = String(item.title || item.listing_title || item.name || 'کالا');
                              const itemQty = Number(item.qty || item.quantity || 1);
                              const itemPrice = Number(item.price || item.unit_price || 0);
                              return (
                                <li key={idx} className="flex justify-between">
                                  <span>• {itemName} ({itemQty} عدد)</span>
                                  {itemPrice > 0 && <span className="font-bold">{formatAFN(itemPrice * itemQty)}</span>}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                      {ord.delivery_address && (() => {
  const rawAddr = String(ord.delivery_address);
  const rawPayout = rawAddr.split('حساب دوکاندار:')[1]?.split(']')[0] || '';
  const sellerPayout = rawPayout.replace(/^undefined:\s*/i, '').trim();
  const cleanAddr = rawAddr
    .replace(/\|\s*فیش خریدار:\s*https?:\/\/\S+/g, '')
    .replace(/\|\s*💳\s*حساب دوکاندار:[^\]]+/g, '')
    .trim();
  return (
    <div className="space-y-2">
      <div className="rounded-xl bg-white border border-sand-200 p-2.5 text-ink/80 leading-5">
        <span className="font-extrabold text-ink">📍 آدرس و جزئیات سفارش: </span>
        {cleanAddr}
      </div>
      {sellerPayout && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 flex items-center justify-between gap-2">
          <div className="text-[11px] leading-5">
            <span className="font-bold text-emerald-900">💳 حساب تسویه دوکاندار: </span>
            <span className="font-extrabold text-ink">{sellerPayout}</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              const btn = e.currentTarget;
              const onlyDigits = sellerPayout.match(/0\d{8,10}/)?.[0] || sellerPayout;
              if (navigator.clipboard) {
                void navigator.clipboard.writeText(onlyDigits);
              }
              btn.textContent = 'کپی شد ✓';
              setTimeout(() => {
                btn.textContent = 'کپی حساب';
              }, 2000);
            }}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold active:scale-95 transition"
          >
            کپی حساب
          </button>
        </div>
      )}
    </div>
  );
})()}
                      {buyerReceiptUrl && (
                        <a
                         href={buyerReceiptUrl.replace(/\]+$/, '')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-2 text-blue-700 font-extrabold hover:bg-blue-100 transition"
                        >
                          <ExternalLink size={14} />
                          مشاهده عکس فیش پرداخت خریدار
                        </a>
                      )}
                    {sellerPayoutReceiptUrl && (
                      <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-2.5 space-y-2">
                        {sellerPayoutReceiptUrl === 'auto_receipt' ? (
                          <div className="flex items-center justify-between text-[11px] font-extrabold text-emerald-900">
                            <span>✓ رسید رسمی تامارکا خودکار صادر و ثبت شد</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-extrabold text-emerald-900">
                                🧾 فیش انتقال وجه شما به دوکان‌دار:
                              </span>
                              <a
                                href={sellerPayoutReceiptUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-blue-700 underline"
                              >
                                <ExternalLink size={12} />
                                باز کردن عکس کامل
                              </a>
                            </div>
                            <a href={sellerPayoutReceiptUrl} target="_blank" rel="noopener noreferrer" className="block">
                              <img
                                src={sellerPayoutReceiptUrl}
                                alt="فیش واریز به دوکان‌دار"
                                className="w-full max-h-44 object-contain rounded-lg border border-emerald-200 bg-white"
                              />
                            </a>
                          </>
                        )}
                      </div>
                    )}
                      <div className="pt-2 border-t border-sand-200/70 flex flex-wrap items-center justify-between gap-2">
                        {ord.status === 'pending' && (
                          <button
                            type="button"
                            disabled={uploadingOrderId === ord.id}
                            onClick={() => void handleConfirmBuyerPayment(ord.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-pine-600 text-white px-3 py-2 font-extrabold hover:bg-pine-700 disabled:opacity-50"
                          >
                            <CheckCircle2 size={14} />
                            تأیید پرداخت خریدار (اعلام به دوکان‌دار)
                          </button>
                        )}

                        {isSellerConfirmed ? (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 text-emerald-800 px-3 py-1.5 font-extrabold">
                            <CheckCircle2 size={14} />
                            دوکان‌دار پول را تسلیم شد و تأیید کرد
                          </span>
                        ) : isPayoutSent ? (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-amber-100 text-amber-800 px-3 py-1.5 font-extrabold">
                            فیش انتقال ثبت شد — در انتظار تأیید دوکان‌دار
                          </span>
                      ) : null}
                                  <button
                          type="button"
                          onClick={async () => {
                            setAdminReceiptOrder(ord);
                            if (ord.status !== 'delivered') {
                              const autoPayout = `payout_sent:${Date.now()}:auto_receipt`;
                              await saveOrderSyncState(ord.id, {
                                status: 'delivered',
                                payment_status: autoPayout,
                              });
                              setAllOrders((prev) =>
                                prev.map((o) =>
                                  o.id === ord.id
                                    ? { ...o, status: 'delivered', payment_status: autoPayout }
                                    : o
                                )
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3B8C] hover:bg-blue-800 text-white px-3 py-2 text-xs font-extrabold shadow-sm active:scale-95 transition"
                        >
                          صدور و مشاهده رسید رسمی
                        </button>
                        {ord.status !== 'cancelled' && !isSellerConfirmed && (
                          <button
                            type="button"
                            disabled={uploadingOrderId === ord.id}
                            onClick={() => void handleCancelOrder(ord.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-amber-100 text-amber-800 px-3 py-2 font-extrabold hover:bg-amber-200 disabled:opacity-50"
                          >
                            لغو سفارش
                          </button>
                        )}

                        {ord.status === 'cancelled' && (
                          <span className="inline-flex items-center rounded-xl bg-red-100 text-red-700 px-3 py-1.5 font-extrabold">
                            لغو شده
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={uploadingOrderId === ord.id}
                          onClick={() => void handleDeleteOrder(ord.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-red-50 border border-red-200 text-red-600 px-3 py-2 font-extrabold hover:bg-red-100 disabled:opacity-50"
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
              {adminReceiptOrder && (() => {
        const totalSale = Number(adminReceiptOrder.subtotal ?? 0);
        const commission = Math.round(totalSale * 0.10);
        const netAmount = totalSale - commission;
        const receiptDate = new Date(adminReceiptOrder.created_at).toLocaleDateString('fa-AF', {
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
                    ✓ پرداخت و ارسال به دوکان‌دار
                  </span>
                </div>
              </div>

              {/* بدنه رسید */}
              <div className="p-5 space-y-4">
                <div className="text-center border-b border-dashed border-gray-300 pb-3">
                  <h2 className="text-base font-black text-gray-800">رسید تسویه حساب فروشنده</h2>
                  <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                    <span>شماره رسید: <strong className="text-gray-800 font-mono">TMK-{String(adminReceiptOrder.id).slice(0, 6).toUpperCase()}</strong></span>
                    <span>تاریخ: <strong className="text-gray-800">{receiptDate}</strong></span>
                  </div>
                </div>

                {/* جزئیات سفارش */}
                <div className="space-y-2 text-xs border-b border-gray-100 pb-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">نام دوکان‌دار / فروشنده:</span>
                    <span className="font-bold text-gray-800">{adminReceiptOrder.seller_name || 'فروشنده تامارکا'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">نام خریدار:</span>
                    <span className="font-bold text-gray-700">{adminReceiptOrder.buyer_name || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">کد سفارش:</span>
                    <span className="font-mono font-bold text-gray-700">#{String(adminReceiptOrder.id).slice(0, 8)}</span>
                  </div>
                </div>

                {/* محاسبات مالی */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">مبلغ کل فروش:</span>
                    <span className="font-extrabold text-gray-800">{formatAFN(totalSale)}</span>
                  </div>
                  <div className="flex justify-between text-red-600">
                    <span>کسر کمیسیون تامارکا (۱۰٪):</span>
                    <span className="font-bold">{formatAFN(commission)} -</span>
                  </div>
                </div>

                {/* مبلغ خالص واریزی */}
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-800">مبلغ خالص واریزی به فروشنده:</span>
                  <span className="text-base font-black text-[#0B3B8C]">{formatAFN(netAmount)}</span>
                </div>

                {/* مهر تایید */}
                <div className="text-center pt-2 border-t border-dashed border-gray-300">
                  <p className="text-xs font-extrabold text-emerald-700">✓ تأیید شده توسط سیستم مالی تامارکا</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">این رسید به صورت خودکار در پنل دوکان‌دار ثبت شد</p>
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
                    onClick={() => setAdminReceiptOrder(null)}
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
      </div>
    );
  }
    const label = 'block text-xs font-bold text-ink mb-1.5';
  const input = 'w-full h-11 px-3.5 rounded-xl bg-sand-50 border border-sand-200 text-sm text-ink outline-none';

  return (
    <div className="animate-fade-up max-w-md mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-pine-700 mb-4">
        <ArrowRight size={17} />
        بازگشت
      </button>

      <div className="bg-white rounded-3xl border border-sand-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-11 h-11 rounded-2xl bg-pine-600 text-white flex items-center justify-center">
            {mode === 'signup' ? <UserPlus size={22} /> : <LogIn size={22} />}
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-ink">
              {mode === 'signup' ? 'ساخت حساب کاربری' : 'ورود به حساب'}
            </h1>
            <p className="text-xs text-ink/50 font-medium mt-0.5">
              {mode === 'signup' ? 'رایگان - در یک دقیقه' : 'به حساب تامارکا خود وارد شوید'}
            </p>
          </div>
        </div>

        {error && <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700 leading-6">{error}</div>}
        {info && <div className="mb-4 rounded-xl bg-pine-50 border border-pine-200 px-4 py-3 text-xs font-bold text-pine-700 leading-6">{info}</div>}

        <form onSubmit={submit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div className="rounded-2xl bg-pine-50/70 border border-pine-200 p-4 text-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex flex-col items-center group"
                >
                  {avatarDataUrl ? (
                    <img
                      src={avatarDataUrl}
                      alt="عکس پروفایل"
                      className="w-20 h-20 rounded-full object-cover border-2 border-pine-600 shadow-sm"
                    />
                  ) : (
                    <span className="w-20 h-20 rounded-full bg-white border-2 border-dashed border-pine-400 text-pine-600 flex flex-col items-center justify-center gap-1 group-hover:bg-pine-50 transition">
                      <Camera size={22} />
                      <span className="text-[10px] font-bold">انتخاب عکس</span>
                    </span>
                  )}
                  <span className="mt-2 text-xs font-extrabold text-pine-800">
                    عکس پروفایل شما یا لوگوی دوکان *
                  </span>
                  <span className="mt-0.5 text-[11px] text-ink/60 leading-5">
                    برای امنیت معاملات، داشتن عکس پروفایل برای تمام خریداران و دوکان‌داران الزامی است.
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleAvatarChange(e)}
                  className="hidden"
                />
              </div>

              <div>
                <label className={label}>نام کامل شما یا نام دوکان *</label>
                <input className={input} value={sellerName} onChange={(e) => setSellerName(e.target.value)} placeholder="مثال: احمد کریمی / موبایل فروشی نوری" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>شماره تیلفون</label>
                  <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="0700123456" dir="ltr" style={{ textAlign: 'right' }} />
                </div>
                <div>
                  <label className={label}>ولایت</label>
                  <select className={input} value={city} onChange={(e) => setCity(e.target.value)}>
                    {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className={label}>ایمیل *</label>
            <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" dir="ltr" style={{ textAlign: 'right' }} />
          </div>

          <div className="relative">
            <label className={label}>رمز عبور *</label>
            <input className={input} type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="حداقل ۶ کاراکتر" dir="ltr" style={{ textAlign: 'right' }} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute left-3 bottom-3 text-ink/40">
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button type="submit" disabled={busy} className="w-full h-12 rounded-xl bg-amberish-500 text-white font-extrabold disabled:opacity-60">
            {busy ? 'لطفاً صبر کنید...' : mode === 'signup' ? 'ساخت حساب' : 'ورود'}
          </button>
        </form>

        <button
          onClick={() => {
            setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
            setError('');
            setInfo('');
          }}
          className="mt-5 w-full text-center text-xs font-bold text-pine-700"
        >
          {mode === 'signin' ? 'حساب ندارید؟ ساخت حساب جدید' : 'قبلاً ثبت نام کرده‌اید؟ ورود'}
        </button>

        <p className="mt-5 pt-4 border-t border-sand-100 text-[11px] text-ink/45 text-center leading-5 flex items-center justify-center gap-1.5">
          <Store size={13} className="text-pine-600" />
          با ساخت حساب، خرید و فروش مطمئن را در سراسر افغانستان تجربه کنید.
        </p>
      </div>
    </div>
  );
}

