import { useState, useEffect } from 'react';
import {
  ArrowRight,
  MapPin,
  Eye,
  Clock,
  Tag,
  Package2,
  BadgeCheck,
  Store,
  ShoppingCart,
  Check,
  Pencil,
  Trash2,
  Star,
  MessageSquare,
  Send,
  ShieldAlert,
  CornerDownLeft,
  Phone,
  MessageCircle,
  Heart,
  Share2,
  Flag,
} from 'lucide-react';
import { useCart } from '../lib/cart';
import { useSellerRating } from '../lib/useSellerRating';
import {
  categoryName,
  cityName,
  formatAFN,
  VERIFIED_SELLERS,
  SELLER_AVATARS,
  ADMIN_WHATSAPP,
} from '../lib/data';
import { unpackDescriptionAndSpecs, type Product } from '../lib/types';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onOpenCategory: (id: Product['category']) => void;
  onOpenSeller: (sellerName: string) => void;
  isOwner: boolean;
  onEdit: () => void;
  onDeleted: () => void;
}

interface QuestionItem {
  id: string;
  userName: string;
  text: string;
  date: string;
  reply?: string;
}

const toFa = (n: number) => n.toLocaleString('fa-AF');

function containsContactInfo(text: string): boolean {
  const normalized = text
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .toLowerCase();

  const phoneRegex = /(\+93|0093|07|7)[\s\-._]*\d[\s\-._]*\d[\s\-._]*\d[\s\-._]*\d[\s\-._]*\d/;
  const anyLongDigits = /\d{7,}/;
  const linkOrAtRegex = /(http|www\.|\.com|\.af|@[\w]+)/;
  const forbiddenWords = [
    'واتساپ',
    'واتس اپ',
    'whatsapp',
    'تلگرام',
    'telegram',
    'شماره',
    'تماس',
    'زنگ',
    'موبایل',
    'فیسبوک',
    'facebook',
    'اینستا',
    'instagram',
    'ایمو',
    'imo',
    'وایبر',
    'viber',
  ];

  if (phoneRegex.test(normalized) || anyLongDigits.test(normalized) || linkOrAtRegex.test(normalized)) {
    return true;
  }

  return forbiddenWords.some((word) => normalized.includes(word));
}
export default function ProductDetail({
  product,
  onBack,
  onOpenCategory,
  onOpenSeller,
  isOwner,
  onEdit,
  onDeleted,
}: ProductDetailProps) {
  const isJob =
    product.category === 'jobs' ||
    product.condition === 'آماده به کار' ||
    product.condition === 'نیازمند کارگر';

  const cart = useCart();
  const inCart = cart.has(product.id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { average, count } = useSellerRating(product.sellerName);

  const cleanSellerName = product.sellerName?.trim() || 'فروشنده';
  const isVerifiedSeller = VERIFIED_SELLERS.includes(cleanSellerName);
  const sellerAvatar = SELLER_AVATARS[cleanSellerName];

  const [isFavorite, setIsFavorite] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('قیمت غیرواقعی یا نادرست');

  useEffect(() => {
    try {
      const favs: string[] = JSON.parse(localStorage.getItem('tamarka_favorites') || '[]');
      setIsFavorite(favs.includes(product.id));
    } catch {
      setIsFavorite(false);
    }
  }, [product.id]);

  const toggleFavorite = () => {
    try {
      const favs: string[] = JSON.parse(localStorage.getItem('tamarka_favorites') || '[]');
      const updated = favs.includes(product.id)
        ? favs.filter((id) => id !== product.id)
        : [...favs, product.id];
      localStorage.setItem('tamarka_favorites', JSON.stringify(updated));
      setIsFavorite(!isFavorite);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareToast(true);
        setTimeout(() => setShareToast(false), 3000);
      }
    } catch {
      // ignore
    }
  };

  const handleSendReport = () => {
    const msg = `🚩 *گزارش تخلف در تامارکا*\n\n📦 آگهی: ${product.title}\n👤 فروشنده: ${cleanSellerName}\n⚠️ دلیل گزارش: ${reportReason}`;
    window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank');
    setReportOpen(false);
  };

  const storageKey = `tamarka_qa_${product.id}`;
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [userName, setUserName] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setQuestions(JSON.parse(saved));
      } else if (!isJob) {
        setQuestions([
          {
            id: 'sample-1',
            userName: 'احمد فرهاد',
            text: 'سلام، آیا این محصول گارانتی دارد و ارسال به ولایت هرات و مزار هم ممکن است؟',
            date: new Date().toLocaleDateString('fa-AF'),
            reply: 'سلام بله، محصول کاملاً سالم است و از طریق سیستم ارسال امن تامارکا به تمام ولایات فرستاده می‌شود.',
          },
        ]);
      }
    } catch {
      setQuestions([]);
    }
  }, [storageKey, isJob]);
    const saveQuestions = (updated: QuestionItem[]) => {
    setQuestions(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanText = questionText.trim();
    const cleanName = userName.trim() || 'کاربر تامارکا';

    if (cleanText.length < 4) {
      setErrorMsg('لطفاً متن پرسش یا نظر خود را کامل‌تر بنویسید.');
      return;
    }

    if (!isJob && (containsContactInfo(cleanText) || containsContactInfo(cleanName))) {
      setErrorMsg(
        'برای حفظ امنیت معامله، ارسال شماره تماس، آیدی یا راه‌های ارتباطی مستقیم (واتساپ و...) در پرسش‌ها مجاز نیست.'
      );
      return;
    }

    const newItem: QuestionItem = {
      id: Date.now().toString(),
      userName: cleanName,
      text: cleanText,
      date: new Date().toLocaleDateString('fa-AF'),
    };

    saveQuestions([newItem, ...questions]);
    setQuestionText('');
  };

  const handleSendReply = (id: string) => {
    setErrorMsg('');
    const cleanReply = replyText.trim();
    if (!cleanReply) return;

    if (!isJob && containsContactInfo(cleanReply)) {
      setErrorMsg('ارسال شماره تماس یا راه ارتباطی مستقیم در پاسخ مجاز نیست.');
      return;
    }

    const updated = questions.map((q) => (q.id === id ? { ...q, reply: cleanReply } : q));
    saveQuestions(updated);
    setReplyingTo(null);
    setReplyText('');
  };

  const rawWa = (product.whatsapp || product.phone || '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\D/g, '');

  const cleanWhatsapp =
    rawWa.startsWith('09') && rawWa.length === 11
      ? '98' + rawWa.slice(1)
      : rawWa.startsWith('0093')
      ? rawWa.slice(2)
      : rawWa.startsWith('0')
      ? '93' + rawWa.slice(1)
      : rawWa.length === 9 && rawWa.startsWith('7')
      ? '93' + rawWa
      : rawWa;

  return (
    <div className="animate-fade-up">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm font-bold text-pine-700 hover:text-pine-800 active:scale-95 transition"
        >
          <ArrowRight size={17} />
          بازگشت
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFavorite}
            aria-label="افزودن به علاقه‌مندی‌ها"
            className={`w-10 h-10 rounded-full border flex items-center justify-center active:scale-90 transition shadow-sm ${
              isFavorite
                ? 'bg-red-50 border-red-200 text-red-600'
                : 'bg-white border-sand-200 text-ink/70 hover:text-red-500'
            }`}
          >
            <Heart size={18} className={isFavorite ? 'fill-red-500 text-red-500' : ''} />
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="اشتراک‌گذاری آگهی"
            className="w-10 h-10 rounded-full bg-white border border-sand-200 text-ink/70 hover:text-pine-700 flex items-center justify-center active:scale-90 transition shadow-sm"
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>

      {shareToast && (
        <div className="mb-3 py-2 px-4 rounded-xl bg-pine-700 text-white text-xs font-bold text-center shadow-md animate-fade-up">
          لینک آگهی کپی شد! می‌توانید در واتساپ یا تلگرام بفرستید.
        </div>
      )}

      <div className="bg-white rounded-3xl border border-sand-200 shadow-sm overflow-hidden">
        {product.photoUrls && product.photoUrls.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-0.5 bg-sand-100">
            {product.photoUrls.slice(0, 4).map((url, i) => (
              <img
                key={i}
                src={url}
                alt={`${product.title} - عکس ${i + 1}`}
                className="w-full h-44 sm:h-56 object-cover"
                loading="lazy"
              />
            ))}
          </div>
        ) : (
          <div
            className={`relative h-52 sm:h-72 bg-gradient-to-br ${product.accent} flex items-center justify-center`}
          >
            <span className="text-7xl drop-shadow-lg" role="img" aria-label={product.title}>
              {product.emoji}
            </span>
          </div>
        )}

        <div className="p-5">
          <h1 className="text-xl font-extrabold text-ink leading-8">{product.title}</h1>

          <div className="mt-3 flex items-end justify-between flex-wrap gap-2">
            <div className="text-2xl font-extrabold text-pine-700">
              {product.price > 0 ? formatAFN(product.price) : 'مزد توافقی'}
            </div>
            <span className="px-3 py-1 rounded-full bg-pine-50 border border-pine-100 text-xs font-bold text-pine-700">
              {product.condition}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold text-ink/70">
            <div className="flex items-center gap-1.5 rounded-xl bg-sand-50 border border-sand-200 px-3 py-2">
              <MapPin size={14} className="text-amberish-600 shrink-0" />
              {cityName(product.city)}
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-sand-50 border border-sand-200 px-3 py-2">
              <Tag size={14} className="text-amberish-600 shrink-0" />
              {categoryName(product.category)}
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-sand-50 border border-sand-200 px-3 py-2">
              <Clock size={14} className="text-amberish-600 shrink-0" />
              {new Date(product.createdAt).toLocaleDateString('fa-AF')}
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-sand-50 border border-sand-200 px-3 py-2">
              <Eye size={14} className="text-amberish-600 shrink-0" />
              {toFa(product.views)} بازدید
            </div>
          </div>

                    {(() => {
            const unpacked = unpackDescriptionAndSpecs(product.description);
            const displaySpecs =
              product.specs && product.specs.length > 0 ? product.specs : unpacked.specs;
            const cleanDescription = unpacked.description || product.description;

            return (
              <>
                {!isJob && displaySpecs.length > 0 && (
                  <div className="mt-5 rounded-2xl bg-pine-50/60 border border-pine-200 p-4">
                    <h2 className="text-sm font-extrabold text-pine-900 mb-3">مشخصات کالا</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {displaySpecs.map((spec, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl bg-white border border-sand-200 px-3 py-2.5 text-center shadow-2xs"
                        >
                          <div className="text-[11px] font-semibold text-ink/50">{spec.label}</div>
                          <div className="mt-0.5 text-xs font-extrabold text-ink">{spec.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-5">
                  <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink mb-2">
                    <Package2 size={16} className="text-pine-600" />
                    {isJob ? 'مشخصات و شرایط کار' : 'توضیحات آگهی'}
                  </h2>
                  <p className="text-sm text-ink/75 leading-8 whitespace-pre-line">
  {isOwner
    ? cleanDescription
    : cleanDescription.replace(/\n*💳\s*حساب تسویه فروشنده:.*$/s, '').trim()}
</p>
                </div>
              </>
            );
          })()}
                    {(isJob || product.category === 'vehicles' || product.category === 'realestate') ? (
            <div className="mt-6 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.phone && (
                  <a
                    href={`tel:${product.phone}`}
                    className="h-13 py-3.5 rounded-xl bg-pine-700 hover:bg-pine-800 text-white font-extrabold flex items-center justify-center gap-2 active:scale-95 transition shadow-md"
                  >
                    <Phone size={19} />
                    تماس مستقیم ({product.phone})
                  </a>
                )}
                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-13 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center justify-center gap-2 active:scale-95 transition shadow-md"
                  >
                    <MessageCircle size={19} />
                    پیام در واتساپ
                  </a>
                )}
              </div>
              <p className="text-[11px] text-center text-ink/60 font-semibold">
                تماس مستقیم و واتساپ در بخش‌های کاریابی، موتر و ملکیت آزاد است.
              </p>
            </div>
          ) : (
            <button
              onClick={() => {
                if (!inCart) cart.add(product);
              }}
              className={`mt-6 w-full h-13 py-3.5 rounded-xl font-extrabold flex items-center justify-center gap-2 active:scale-95 transition shadow-md ${
                inCart
                  ? 'bg-pine-100 text-pine-700 border border-pine-200'
                  : 'bg-amberish-500 hover:bg-amberish-600 text-white shadow-amberish-500/30'
              }`}
            >
              {inCart ? (
                <>
                  <Check size={19} />
                  در سبد خرید موجود است
                </>
              ) : (
                <>
                  <ShoppingCart size={19} />
                  افزودن به سبد خرید
                </>
              )}
            </button>
          )}

          {isOwner && (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={onEdit}
                className="h-12 rounded-xl bg-pine-600 hover:bg-pine-700 text-white font-bold flex items-center justify-center gap-2 active:scale-95 transition"
              >
                <Pencil size={17} />
                ویرایش آگهی
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                className="h-12 rounded-xl border border-red-200 bg-red-50 text-red-600 font-bold hover:bg-red-100 flex items-center justify-center gap-2 active:scale-95 transition"
              >
                <Trash2 size={17} />
                حذف آگهی
              </button>
            </div>
          )}

          <div className="mt-5 rounded-2xl bg-pine-50 border border-pine-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => onOpenSeller(product.sellerName)}
                className="flex items-center gap-3 min-w-0 hover:opacity-80 transition"
              >
                {sellerAvatar ? (
                  <img
                    src={sellerAvatar}
                    alt={cleanSellerName}
                    className="w-11 h-11 rounded-full object-cover border border-pine-200 shrink-0"
                  />
                ) : (
                  <span className="w-11 h-11 rounded-full bg-pine-600 text-white flex items-center justify-center font-extrabold text-lg shrink-0">
                    {cleanSellerName.charAt(0)}
                  </span>
                )}
                <div className="min-w-0 text-right">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-ink">
                    {cleanSellerName}
                    {isVerifiedSeller && (
                      <BadgeCheck size={16} className="text-blue-600 fill-blue-50 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-pine-600 font-bold mt-0.5 flex items-center gap-1">
                    <Store size={11} />
                    {isJob ? 'مشاهده سایر آگهی‌های این شخص' : 'مشاهده پروفایل فروشنده'}
                  </div>
                  {count > 0 && (
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Star size={13} className="fill-amberish-400 text-amberish-400" />
                      <span className="text-[11px] font-extrabold text-ink">
                        {average.toFixed(1).replace('.', '٫')}
                      </span>
                      <span className="text-[10px] font-bold text-ink/45">
                        ({count.toLocaleString('fa-AF')} نظر)
                      </span>
                    </div>
                  )}
                </div>
              </button>
            </div>
            <p className="mt-3 pt-3 border-t border-pine-200/60 text-[11px] text-pine-800 font-semibold text-center leading-5">
              {isJob
                ? 'لطفاً هنگام توافق کاری، تمام شرایط و دستمزد را دقیق مشخص کنید.'
                : 'خرید امن از طریق سبد خرید تامارکا — امکان پرداخت درب منزل یا واریز به حساب امن تامارکا.'}
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-sand-200">
            <div className="flex items-center justify-between mb-3">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
                <MessageSquare size={18} className="text-pine-600" />
                پرسش و پاسخ و دیدگاه‌ها
              </h2>
              <span className="text-xs font-bold text-ink/50">
                {toFa(questions.length)} پرسش
              </span>
            </div>

            <form onSubmit={handleAddQuestion} className="rounded-2xl bg-sand-50 border border-sand-200 p-3.5 space-y-2.5">
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="نام شما (اختیاری)"
                className="w-full h-10 px-3 rounded-xl bg-white border border-sand-200 text-xs text-ink placeholder:text-ink/45 focus:outline-none focus:border-pine-500"
              />
              <textarea
                rows={2}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder={isJob ? 'سوال خود را درباره شرایط کار یا مهارت بنویسید...' : 'پرسش خود را درباره کیفیت، رنگ یا شرایط ارسال این کالا بنویسید...'}
                className="w-full p-3 rounded-xl bg-white border border-sand-200 text-xs sm:text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-pine-500 resize-none"
              />

              {errorMsg && (
                <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold leading-5">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[10px] text-ink/50">
                  {isJob ? 'درج شماره تماس در این بخش مجاز است.' : 'درج شماره تماس یا آیدی در متن مجاز نیست.'}
                </span>
                <button
                  type="submit"
                  className="px-4 h-9 rounded-xl bg-pine-600 hover:bg-pine-700 text-white text-xs font-bold flex items-center gap-1.5 active:scale-95 transition shrink-0"
                >
                  <Send size={13} />
                  ثبت پرسش
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-3">
              {questions.map((q) => (
                <div key={q.id} className="rounded-2xl border border-sand-200 bg-white p-3.5">
                  <div className="flex items-center justify-between text-[11px] text-ink/55 mb-1.5">
                    <span className="font-bold text-ink/80">{q.userName}</span>
                    <span>{q.date}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-ink leading-6">{q.text}</p>

                  {q.reply ? (
                    <div className="mt-3 mr-3 pr-3 border-r-2 border-pine-500 bg-pine-50/70 rounded-l-xl p-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-pine-700 mb-1">
                        <CornerDownLeft size={13} />
                        پاسخ ({product.sellerName}):
                      </div>
                      <p className="text-xs text-ink/80 leading-6">{q.reply}</p>
                    </div>
                  ) : (
                    <div className="mt-2.5">
                      {replyingTo === q.id ? (
                        <div className="mt-2 space-y-2">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="پاسخ خود را بنویسید..."
                            className="w-full h-9 px-3 rounded-xl bg-sand-50 border border-sand-200 text-xs focus:outline-none focus:border-pine-500"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSendReply(q.id)}
                        
                                               className="px-3 h-8 rounded-lg bg-pine-600 text-white text-xs font-bold"
                            >
                              ارسال پاسخ
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText('');
                              }}
                              className="px-3 h-8 rounded-lg bg-sand-100 text-ink/70 text-xs font-bold"
                            >
                              انصراف
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReplyingTo(q.id)}
                          className="text-[11px] font-bold text-pine-600 hover:text-pine-700 flex items-center gap-1"
                        >
                          <CornerDownLeft size={12} />
                          پاسخ به این پرسش
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onOpenCategory(product.category)}
            className="mt-5 w-full h-11 rounded-xl border border-pine-200 text-pine-700 text-sm font-bold hover:bg-pine-50 transition"
          >
            مشاهده آگهی‌های بیشتر در {categoryName(product.category)}
          </button>

          {/* دکمه گزارش تخلف آگهی */}
          <div className="mt-5 pt-4 border-t border-sand-200 flex justify-center">
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="w-full h-11 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center justify-center gap-2 transition">
              <Flag size={14} />
              گزارش تخلف یا مشکل در این آگهی
            </button>
          </div>
        </div>
      </div>

      {/* پنجره گزارش تخلف */}
      {reportOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-5 w-full max-w-sm text-right shadow-xl">
            <h3 className="font-extrabold text-base text-ink mb-2">گزارش تخلف آگهی</h3>
            <p className="text-xs text-ink/65 mb-3">
              لطفاً دلیل مشکل یا تخلف این آگهی را انتخاب کنید تا تیم تامارکا بررسی کند:
            </p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-sand-200 bg-sand-50 text-xs font-bold text-ink mb-4 focus:outline-none focus:border-pine-500"
            >
              <option value="قیمت غیرواقعی یا نادرست">قیمت غیرواقعی یا نادرست</option>
              <option value="کلاهبرداری یا مشکوک به تقلب">کلاهبرداری یا مشکوک به تقلب</option>
              <option value="محتوا یا تصاویر نامناسب">محتوا یا تصاویر نامناسب</option>
              <option value="آگهی تکراری یا اسپم">آگهی تکراری یا اسپم</option>
              <option value="کالا قبلاً فروخته شده است">کالا قبلاً فروخته شده است</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="h-11 rounded-xl border border-sand-200 text-xs font-bold text-ink/70 hover:bg-sand-50"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSendReport}
                className="h-11 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
              >
                ارسال به مدیریت
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-5 w-full max-w-sm text-right shadow-xl">
            <h3 className="font-extrabold text-base text-ink">حذف آگهی؟</h3>
            <p className="text-xs text-ink/65 mt-1.5 leading-6">
              این آگهی برای همیشه از بازار حذف می‌شود و قابل بازگشت نیست.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => setConfirmDelete(false)}
                className="h-11 rounded-xl border border-sand-200 text-sm font-bold text-ink/70 hover:bg-sand-50 active:scale-95 transition"
              >
                انصراف
              </button>
              <button
                onClick={onDeleted}
                className="h-11 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 active:scale-95 transition"
              >
                حذف آگهی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


                              

              
