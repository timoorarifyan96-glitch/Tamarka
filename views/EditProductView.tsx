import { useState } from 'react';
import { CheckCircle2, ArrowRight, Loader2, Pencil } from 'lucide-react';
import { CATEGORIES, CITIES } from '../lib/data';
import {
  CATEGORY_SPECS,
  packDescriptionWithSpecs,
  unpackDescriptionAndSpecs,
  type Product,
  type ProductSpec,
} from '../lib/types';
import { updateListing } from '../lib/listings';

interface EditProductViewProps {
  product: Product;
  onBack: () => void;
  onSaved: (p: Product) => void;
}

export default function EditProductView({ product, onBack, onSaved }: EditProductViewProps) {
  const unpacked = unpackDescriptionAndSpecs(product.description);
  const existingSpecs = product.specs && product.specs.length > 0 ? product.specs : unpacked.specs;

  const initialSpecValues: Record<string, string> = {};
  const categoryFields = CATEGORY_SPECS[product.category] || [];
  for (const field of categoryFields) {
    const found = existingSpecs.find((s) => s.label === field.label);
    if (found) initialSpecValues[field.key] = found.value;
  }

  const [title, setTitle] = useState(product.title);
  const [description, setDescription] = useState(unpacked.description);
  const [price, setPrice] = useState(String(product.price));
  const [category, setCategory] = useState<Product['category']>(product.category);
  const [city, setCity] = useState(product.city);
  const [condition, setCondition] = useState(product.condition);
  const [phone, setPhone] = useState(product.phone);
  const [whatsapp, setWhatsapp] = useState(product.whatsapp);
  const [specValues, setSpecValues] = useState<Record<string, string>>(initialSpecValues);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const isJob = category === 'jobs';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price || !phone.trim()) {
      setError('لطفاً فیلدهای ضروری (ستاره دار) را پر کنید.');
      return;
    }
    if (!/^[0-9+\s-]{9,15}$/.test(phone.trim())) {
      setError('شماره تیلفون معتبر وارد کنید. مثال: 0700123456');
      return;
    }

    const activeFields = CATEGORY_SPECS[category] || [];
    const builtSpecs: ProductSpec[] = activeFields
      .map((f) => ({ label: f.label, value: (specValues[f.key] || '').trim() }))
      .filter((s) => s.value !== '');

    const cleanDesc = description.trim() || 'بدون توضیحات.';
    const finalDescription = isJob ? cleanDesc : packDescriptionWithSpecs(cleanDesc, builtSpecs);
    const cleanWhatsapp = (whatsapp.trim() || phone.trim()).replace(/[^0-9]/g, '').replace(/^0/, '93');
    const numericPrice = Number(price.replace(/[^0-9]/g, '')) || 0;

    setError('');
    setBusy(true);
    try {
      await updateListing(String(product.id), {
        title: title.trim(),
        description: finalDescription,
        price: numericPrice,
        category,
        city,
        condition,
        phone: phone.trim(),
        whatsapp: cleanWhatsapp,
      });
      onSaved({
        ...product,
        title: title.trim(),
        description: finalDescription,
        specs: builtSpecs,
        price: numericPrice,
        category,
        city,
        condition,
        phone: phone.trim(),
        whatsapp: cleanWhatsapp,
      });
      setDone(true);
    } catch {
      setError('خطا در ذخیره تغییرات. لطفاً دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  };
    if (done) {
    return (
      <div className="animate-pop-in max-w-md mx-auto text-center bg-white rounded-3xl border border-sand-200 shadow-sm p-8">
        <CheckCircle2 size={56} className="mx-auto text-pine-600" />
        <h1 className="mt-4 text-xl font-extrabold text-ink">تغییرات ذخیره شد</h1>
        <p className="mt-2 text-sm text-ink/60 leading-7">
          آگهی شما با موفقیت به‌روز شد و برای همه بازدیدکنندگان نمایش داده می‌شود.
        </p>
        <button
          onClick={onBack}
          className="mt-6 w-full h-12 rounded-xl bg-pine-600 text-white font-bold hover:bg-pine-700 active:scale-95 transition"
        >
          بازگشت
        </button>
      </div>
    );
  }

  const label = 'block text-xs font-bold text-ink mb-1.5';
  const input =
    'w-full h-11 px-3.5 rounded-xl bg-sand-50 border border-sand-200 text-sm text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-pine-500/40 focus:border-pine-500 transition';

  return (
    <div className="animate-fade-up max-w-2xl mx-auto pb-28">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-bold text-pine-700 hover:text-pine-800 mb-4 active:scale-95 transition"
      >
        <ArrowRight size={17} />
        بازگشت
      </button>

      <div className="bg-white rounded-3xl border border-sand-200 shadow-sm p-5 sm:p-7">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-11 h-11 rounded-2xl bg-pine-600 text-white flex items-center justify-center shadow-md shadow-pine-600/25">
            <Pencil size={22} />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-ink">ویرایش آگهی</h1>
            <p className="text-xs text-ink/50 font-medium mt-0.5 line-clamp-1">{product.title}</p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className={label}>عنوان آگهی *</label>
            <input
              className={input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>قیمت (افغانی) *</label>
              <input
                className={input}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                inputMode="numeric"
                dir="ltr"
                style={{ textAlign: 'right' }}
              />
            </div>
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
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>دسته‌بندی</label>
              <select
                className={input}
                value={category}
                onChange={(e) => setCategory(e.target.value as Product['category'])}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>ولایت</label>
              <select className={input} value={city} onChange={(e) => setCity(e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {category && !isJob && CATEGORY_SPECS[category] && (
            <div className="rounded-2xl bg-pine-50/60 border border-pine-200 p-4 space-y-3">
              <p className="text-xs font-extrabold text-pine-900">
                ویرایش مشخصات کلیدی کالا (اختیاری)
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
            <label className={label}>توضیحات</label>
            <textarea
              className={`${input} h-28 py-3 resize-none leading-7`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={600}
            />
          </div>

          <div className="rounded-2xl bg-sand-50 border border-sand-200 p-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>شماره تیلفون *</label>
              <input
                className={input}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                dir="ltr"
                style={{ textAlign: 'right' }}
              />
            </div>
            <div>
              <label className={label}>واتساپ</label>
              <input
                className={input}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                inputMode="tel"
                dir="ltr"
                style={{ textAlign: 'right' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full h-13 py-3.5 rounded-xl bg-amberish-500 hover:bg-amberish-600 disabled:opacity-60 text-white font-extrabold shadow-md shadow-amberish-500/30 active:scale-95 transition flex items-center justify-center gap-2"
          >
            {busy && <Loader2 size={18} className="animate-spin" />}
            {busy ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
          </button>
        </form>
      </div>
    </div>
  );
}

