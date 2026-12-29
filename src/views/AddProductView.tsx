import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, ArrowRight, ImagePlus, LogIn, Loader2, Briefcase, HardHat } from 'lucide-react';
import { CATEGORIES, CITIES } from '../lib/data';
import { CATEGORY_SPECS, packDescriptionWithSpecs, type CategoryId } from '../lib/types';
import { useAuth } from '../lib/auth';
import { insertListing, uploadListingPhoto } from '../lib/listings';

const EMOJI_CHOICES = ['📱', '💻', '👕', '🧥', '👟', '🛋️', '🪑', '🧊', '🍳', '📺', '🎧', '🚗', '🔋', '🚲', '🧶', '📦'];
const JOB_EMOJIS = ['👷‍♂️', '🏗️', '🧱', '🎨', '🪚', '⚡', '🌾', '🏪'];

const WORKER_SKILLS = [
  'گچ‌کار',
  'سنگ‌کار',
  'سیمان‌کار',
  'رنگ‌مال و نقاش',
  'معمار و بنا',
  'نجار',
  'برق‌کار',
  'نل‌دوان',
  'کارگر ساده ساختمانی',
  'دهقان (قلبه و گندم درو)',
  'فروشنده و شاگرد دوکان',
  'سایر مهارت‌ها',
];

const EMPLOYER_WORK_TYPES = [
  'کار ساختمانی (بنا، گچ‌کار، سنگ‌کار، رنگ‌مال...)',
  'زراعت و مالداری (قلبه، گندم درو، باغداری...)',
  'دوکان‌داری و فروشندگی',
  'تخلیه بار و کار روزمزد',
  'سایر امور',
];

const DEFAULT_PHONE = '0790782361';

interface AddProductViewProps {
  onBack: () => void;
  onGoToAuth: () => void;
  onSubmitted: () => void;
}

export default function AddProductView({ onBack, onGoToAuth, onSubmitted }: AddProductViewProps) {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<CategoryId | ''>('');
  const [city, setCity] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [phone, setPhone] = useState(DEFAULT_PHONE);
  const [whatsapp, setWhatsapp] = useState(DEFAULT_PHONE);
  const [condition, setCondition] = useState('نو');
  const [emoji, setEmoji] = useState('📦');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [specValues, setSpecValues] = useState<Record<string, string>>({});
  // فیلدهای مخصوص بخش کاریابی
    const [payoutMethod, setPayoutMethod] = useState('حساب‌پی (HesabPay)');
  const [payoutAccount, setPayoutAccount] = useState('');
  const [jobRole, setJobRole] = useState<'worker' | 'employer'>('worker');
  const [fatherName, setFatherName] = useState('');
  const [skill, setSkill] = useState(WORKER_SKILLS[0]);
  const [experience, setExperience] = useState('');
  const [age, setAge] = useState('');
  const [workType, setWorkType] = useState(EMPLOYER_WORK_TYPES[0]);
  const [workersNeeded, setWorkersNeeded] = useState('1');

  const isJob = category === 'jobs';

  useEffect(() => {
    if (profile) {
      setSellerName(profile.seller_name || '');
      setPhone(profile.phone || DEFAULT_PHONE);
      setWhatsapp(profile.whatsapp || profile.phone || DEFAULT_PHONE);
      if (profile.city) setCity(profile.city);
    } else {
      setPhone(DEFAULT_PHONE);
      setWhatsapp(DEFAULT_PHONE);
    }
  }, [profile]);

  useEffect(() => {
    if (isJob) {
      setEmoji(jobRole === 'worker' ? '👷‍♂️' : '🏗️');
      setCondition(jobRole === 'worker' ? 'آماده به کار' : 'نیازمند کارگر');
    } else {
      setCondition('نو');
    }
  }, [isJob, jobRole]);

  const addPhoto = (files: FileList | null) => {
    if (!files) return;
    const remaining = 4 - photoFiles.length;
    setPhotoFiles((prev) => [...prev, ...Array.from(files).slice(0, remaining)]);
  };
    const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onGoToAuth();
      return;
    }

    const activePhone = phone.trim() || DEFAULT_PHONE;

    if (!category || !city || !sellerName.trim() || !activePhone) {
      setError('لطفاً تمام فیلدهای ضروری (ستاره دار) را پر کنید.');
      return;
    }

    if (!isJob && (!title.trim() || !price)) {
      setError('لطفاً عنوان آگهی و قیمت را وارد کنید.');
      return;
    }
          if (!isJob && payoutMethod !== 'پرداخت در محل (نقدی هنگام تحویل)' && !payoutAccount.trim()) {
      setError('لطفاً شماره حساب، صرافی یا شماره موبایل دریافت پول خود را وارد کنید.');
      return;
          }

    if (!/^[0-9+\s-]{9,15}$/.test(activePhone)) {
      setError('شماره تیلفون معتبر وارد کنید. مثال: 0790782361');
      return;
    }

    let finalTitle = title.trim();
    let finalDescription = description.trim() || 'بدون توضیحات.';
    if (!isJob) {
      const accountText = payoutMethod === 'پرداخت در محل (نقدی هنگام تحویل)'
        ? 'نقدی هنگام تحویل'
        : `${payoutMethod} - ${payoutAccount.trim()}`;
      finalDescription = `${finalDescription}\n\n💳 حساب تسویه فروشنده: ${accountText}`;
    }
    if (isJob) {
      if (jobRole === 'worker') {
        finalTitle = finalTitle || `${skill} ماهر — آماده به کار (${sellerName.trim()})`;
        finalDescription = [
          `• نام و تخلص: ${sellerName.trim()}`,
          fatherName.trim() ? `• ولد: ${fatherName.trim()}` : '',
          `• شغل و تخصص: ${skill}`,
          age.trim() ? `• سن: ${age.trim()} سال` : '',
          experience.trim() ? `• سابقه کار: ${experience.trim()}` : '',
          description.trim() ? `• مهارت‌ها و توضیحات: ${description.trim()}` : '',
        ]
          .filter(Boolean)
          .join('\n');
      } else {
        finalTitle = finalTitle || `نیازمند ${workersNeeded || 1} نفر برای ${workType.split('(')[0].trim()}`;
        finalDescription = [
          `• کارفرما / انجنیر: ${sellerName.trim()}`,
          `• نوع کار: ${workType}`,
          `• تعداد افراد مورد نیاز: ${workersNeeded || 1} نفر`,
          description.trim() ? `• شرایط و توضیحات کار: ${description.trim()}` : '',
        ]
          .filter(Boolean)
          .join('\n');
      }
    }
    if (category && CATEGORY_SPECS[category]) {
      const filledSpecs = CATEGORY_SPECS[category]
        .map((field) => ({
          label: field.label,
          value: (specValues[field.key] || '').trim(),
        }))
        .filter((s) => s.value !== '');
      finalDescription = packDescriptionWithSpecs(finalDescription, filledSpecs);
    }
    setError('');
    setBusy(true);
    try {
      const photoUrls: string[] = [];
      for (const file of photoFiles) {
        photoUrls.push(await uploadListingPhoto(file, user.id));
      }
      await insertListing({
        title: finalTitle,
        description: finalDescription,
        price: Number(price.replace(/[^0-9]/g, '')) || 0,
        category,
        city,
        condition,
        photo_urls: photoUrls,
        emoji,
        seller_name: sellerName.trim(),
        phone: activePhone,
        whatsapp: (whatsapp.trim() || activePhone).replace(/[^0-9]/g, '').replace(/^0/, '93'),
      });
      onSubmitted();
      setDone(true);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || JSON.stringify(err) || 'خطای نامشخص');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="animate-pop-in max-w-md mx-auto text-center bg-white rounded-3xl border border-sand-200 shadow-sm p-8">
        <CheckCircle2 size={56} className="mx-auto text-pine-600" />
        <h1 className="mt-4 text-xl font-extrabold text-ink">آگهی شما در تامارکا ثبت شد!</h1>
        <p className="mt-2 text-sm text-ink/60 leading-7">
          {isJob
            ? 'آگهی کاریابی شما با شماره تماس و واتساپ ثبت شد و برای تمام کارگران و کارفرمایان در سراسر افغانستان قابل مشاهده است.'
            : 'آگهی شما ذخیره شد و برای تمام بازدیدکنندگان تامارکا در تمام افغانستان نمایش داده می‌شود.'}
        </p>
        <button
          onClick={onBack}
          className="mt-6 w-full h-12 rounded-xl bg-pine-600 text-white font-bold hover:bg-pine-700 active:scale-95 transition"
        >
          بازگشت به تامارکا
        </button>
      </div>
    );
  }

  const label = 'block text-xs font-bold text-ink mb-1.5';
  const input =
    'w-full h-11 px-3.5 rounded-xl bg-sand-50 border border-sand-200 text-sm text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-pine-500/40 focus:border-pine-500 transition';

  if (!user) {
    return (
      <div className="animate-pop-in max-w-md mx-auto text-center bg-white rounded-3xl border border-sand-200 shadow-sm p-8">
        <LogIn size={52} className="mx-auto text-pine-600" />
        <h1 className="mt-4 text-xl font-extrabold text-ink">برای ثبت آگهی، وارد حساب شوید</h1>
        <p className="mt-2 text-sm text-ink/60 leading-7">
          برای ثبت آگهی در تامارکا باید حساب کاربری داشته باشید. ثبت نام رایگان است و یک دقیقه بیشتر وقت نمی‌گیرد.
        </p>
        <div className="mt-6 grid gap-3">
          <button
            onClick={onGoToAuth}
            className="w-full h-12 rounded-xl bg-amberish-500 text-white font-bold hover:bg-amberish-600 active:scale-95 transition"
          >
            ورود / ساخت حساب
          </button>
          <button
            onClick={onBack}
            className="w-full h-12 rounded-xl border border-sand-200 text-ink/70 font-bold hover:bg-sand-50 active:scale-95 transition"
          >
            بازگشت به تامارکا
          </button>
        </div>
      </div>
    );
  }
    return (
    <div className="animate-fade-up max-w-2xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-bold text-pine-700 hover:text-pine-800 mb-4 active:scale-95 transition"
      >
        <ArrowRight size={17} />
        بازگشت
      </button>

      <div className="bg-white rounded-3xl border border-sand-200 shadow-sm p-5 sm:p-7">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-11 h-11 rounded-2xl bg-amberish-500 text-white flex items-center justify-center shadow-md shadow-amberish-500/30">
            <Camera size={22} />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-ink">ثبت آگهی جدید در تامارکا</h1>
            <p className="text-xs text-ink/50 font-medium mt-0.5">خرید، فروش و کاریابی در سراسر افغانستان</p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>دسته‌بندی *</label>
              <select
                className={input}
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
              >
                <option value="">انتخاب کنید...</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>ولایت *</label>
              <select className={input} value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">انتخاب کنید...</option>
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isJob && (
            <div className="rounded-2xl bg-teal-50/80 border border-teal-200 p-4 space-y-4">
              <p className="text-xs font-extrabold text-teal-900">نوع آگهی کاریابی خود را انتخاب کنید:</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setJobRole('worker')}
                  className={`p-3 rounded-xl border text-xs font-extrabold flex flex-col items-center gap-1.5 transition ${
                    jobRole === 'worker'
                      ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                      : 'bg-white text-teal-800 border-teal-200'
                  }`}
                >
                  <HardHat size={20} />
                  آماده به کار هستم (کارگر)
                </button>
                <button
                  type="button"
                  onClick={() => setJobRole('employer')}
                  className={`p-3 rounded-xl border text-xs font-extrabold flex flex-col items-center gap-1.5 transition ${
                    jobRole === 'employer'
                      ? 'bg-amberish-600 text-white border-amberish-600 shadow-sm'
                      : 'bg-white text-amberish-800 border-amberish-200'
                  }`}
                >
                  <Briefcase size={20} />
                  به کارگر ضرورت دارم (کارفرما)
                </button>
              </div>

              {jobRole === 'worker' ? (
                <div className="space-y-3 pt-2">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className={label}>نام پدر (ولد)</label>
                      <input
                        className={input}
                        value={fatherName}
                        onChange={(e) => setFatherName(e.target.value)}
                        placeholder="مثال: محمد ظاهر"
                      />
                    </div>
                    <div>
                      <label className={label}>انتخاب شغل و مهارت *</label>
                      <select className={input} value={skill} onChange={(e) => setSkill(e.target.value)}>
                        {WORKER_SKILLS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={label}>سن (سال)</label>
                      <input
                        className={input}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        inputMode="numeric"
                        placeholder="مثال: 28"
                      />
                    </div>
                    <div>
                      <label className={label}>سابقه کار</label>
                      <input
                        className={input}
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        placeholder="مثال: 5 سال"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className={label}>نوع کار و ضرورت *</label>
                    <select className={input} value={workType} onChange={(e) => setWorkType(e.target.value)}>
                      {EMPLOYER_WORK_TYPES.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={label}>تعداد کارگر مورد نیاز</label>
                    <input
                      className={input}
                      value={workersNeeded}
                      onChange={(e) => setWorkersNeeded(e.target.value)}
                      inputMode="numeric"
                      placeholder="مثال: 3"
                    />
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 leading-6">
                <p className="font-extrabold">💰 تعرفه ثبت آگهی کاریابی در تامارکا:</p>
                <p>
                  هزینه ثبت آگهی در بخش کاریابی (۵۰ افغانی برای کارگر / ۱۰۰ افغانی برای کارفرما و انجنیر) می‌باشد.
                  <br />
                  شماره تماس و واتساپ شما در این بخش برای همه نمایش داده می‌شود.
                </p>
              </div>
            </div>
          )}
                    <div>
            <span className={label}>
              {isJob ? 'عکس نمونه کار یا پروفایل (اختیاری - حداکثر ۴ عکس)' : 'عکس‌های محصول (حداکثر ۴ عکس)'}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {photoFiles.map((file, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setPhotoFiles((prev) => prev.filter((_, j) => j !== i))}
                  className="relative h-16 rounded-xl bg-pine-50 border border-pine-200 flex flex-col items-center justify-center gap-0.5 overflow-hidden group"
                >
                  <ImagePlus size={18} className="text-pine-600" />
                  <span className="text-[8px] text-pine-700 font-bold px-1 truncate max-w-full">
                    {file.name}
                  </span>
                  <span className="absolute inset-0 bg-red-600/80 text-white text-[9px] font-bold items-center justify-center hidden group-hover:flex">
                    حذف
                  </span>
                </button>
              ))}
              {photoFiles.length < 4 && (
                <label className="h-16 rounded-xl border-2 border-dashed border-sand-200 hover:border-pine-400 hover:bg-pine-50/50 flex flex-col items-center justify-center gap-1 cursor-pointer transition">
                  <Camera size={18} className="text-pine-600" />
                  <span className="text-[9px] font-bold text-ink/50">افزودن عکس</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => addPhoto(e.target.files)}
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className={label}>{isJob ? 'عنوان کوتاه آگهی (اختیاری)' : 'عنوان آگهی *'}</label>
            <input
              className={input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isJob
                  ? 'مثال: استادکار گچ‌کار ماهر / نیازمند ۲ نفر دروگر گندم'
                  : 'مثال: موبایل Samsung Galaxy A54 - نو'
              }
              maxLength={80}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>
                {isJob ? 'مزد روزانه یا معاش (افغانی - خالی = توافقی)' : 'قیمت (افغانی) *'}
              </label>
              <input
                className={input}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                inputMode="numeric"
                placeholder={isJob ? 'مثال: 500' : '24500'}
                dir="ltr"
                style={{ textAlign: 'right' }}
              />
            </div>
            {!isJob && (
              <div>
                <label className={label}>حالت جنس</label>
                <select
                  className={input}
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                >
                  <option>نو</option>
                  <option>در حد نو</option>
                  <option>نیم نوکر</option>
                  <option>کارکرده</option>
                </select>
              </div>
            )}
          </div>
          {category && !isJob && CATEGORY_SPECS[category] && (
            <div className="rounded-2xl bg-pine-50/60 border border-pine-200 p-4 space-y-3">
              <p className="text-xs font-extrabold text-pine-900">
                                مشخصات کلیدی کالا (اختیاری - برای نمایش سریع به خریدار)
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {CATEGORY_SPECS[category].map((field) => (
                  <div key={field.key}>
                    <label className={label}>{field.label}</label>
                    <input
                      className={input}
                      value={specValues[field.key] || ''}
                      onChange={(e) =>
                        setSpecValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div>
            <label className={label}>{isJob ? 'مهارت‌ها و توضیحات تکمیلی' : 'توضیحات'}</label>
            <textarea
              className={`${input} h-28 py-3 resize-none leading-7`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                isJob
                  ? 'جزئیات مهارت، منطقه دقیق کار، ساعت کاری یا شرایط مزد را بنویسید...'
                  : 'وضعیت جنس، دلیل فروش، شرایط تحویل و صافی را بنویسید...'
              }
              maxLength={600}
            />
          </div>

          <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4 space-y-4">
            <p className="text-xs font-extrabold text-ink">
              {isJob ? 'معلومات تماس و واتساپ (در آگهی نمایش داده می‌شود)' : 'معلومات تماس فروشنده'}
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className={label}>{isJob ? 'نام و تخلص *' : 'نام فروشنده *'}</label>
                <input
                  className={input}
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="نام کامل شما"
                />
              </div>
              <div>
                <label className={label}>شماره تیلفون *</label>
                <input
                  className={input}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  placeholder="0790782361"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                />
              </div>
              <div>
                <label className={label}>واتساپ (اختیاری)</label>
                <input
                  className={input}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  inputMode="tel"
                  placeholder="0790782361"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                />
              </div>
            </div>
          </div>
          {!isJob && (
            <div className="rounded-2xl bg-pine-50/60 border border-pine-200 p-4 space-y-4">
              <p className="text-xs font-extrabold text-pine-900">
                روش دریافت پول فروش (حساب بانکی / صرافی / کیف پول) *
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={label}>روش تسویه حساب *</label>
                  <select
                    className={input}
                    value={payoutMethod}
                    onChange={(e) => setPayoutMethod(e.target.value)}
                  >
                    <option value="حساب‌پی (HesabPay)">حساب‌پی (HesabPay)</option>
                    <option value="اولین بانک قرضه‌های کوچک (FMFB)">اولین بانک قرضه‌های کوچک (FMFB)</option>
                    <option value="حساب صرافی (حواله داخلی و خارجی)">حساب صرافی (حواله داخلی و خارجی)</option>
                    <option value="مای‌مانی (MyMoney - افغان‌بیسیم)">مای‌مانی (MyMoney - افغان‌بیسیم)</option>
                    <option value="ام‌پیسه (M-Paisa - روشن)">ام‌پیسه (M-Paisa - روشن)</option>
                    <option value="ام‌حواله (mHawala - اتصالات)">ام‌حواله (mHawala - اتصالات)</option>
                    <option value="کارت‌های بانکی داخلی (AfPay / عزیزی بانک / غضنفر بانک)">کارت‌های بانکی داخلی (AfPay / عزیزی بانک / غضنفر بانک)</option>
                    <option value="پرداخت در محل (نقدی هنگام تحویل)">پرداخت در محل (نقدی هنگام تحویل)</option>
                  </select>
                </div>

                {payoutMethod !== 'پرداخت در محل (نقدی هنگام تحویل)' && (
                  <div>
                    <label className={label}>شماره حساب / موبایل / مشخصات صرافی *</label>
                    <input
                      className={input}
                      value={payoutAccount}
                      onChange={(e) => setPayoutAccount(e.target.value)}
                      placeholder="مثلاً: 0790123456 یا نام صرافی و شماره حساب"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 rounded-xl bg-amberish-500 hover:bg-amberish-600 disabled:opacity-60 text-white font-extrabold shadow-md shadow-amberish-500/30 active:scale-95 transition flex items-center justify-center gap-2"
          >
            {busy && <Loader2 size={18} className="animate-spin" />}
            {busy ? 'در حال ثبت...' : 'ثبت آگهی در تامارکا'}
          </button>
        </form>
      </div>
    </div>
  );
}
