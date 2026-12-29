
import { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Copy,
  Globe2,
  Headphones,
  MessageCircle,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';

interface FounderViewProps {
  onBack: () => void;
}

const SUPPORT_WHATSAPP = '0790782361';

export default function FounderView({ onBack }: FounderViewProps) {
  const [copied, setCopied] = useState(false);

  const navigateTo = (hash: string) => {
    window.location.hash = hash;
  };

    const handleCopySupport = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(SUPPORT_WHATSAPP);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 4000);

    const waNum = `93${SUPPORT_WHATSAPP.replace(/^0/, '')}`;
    const msg = encodeURIComponent('سلام تیم پشتیبانی تامارکا، راهنمایی می‌خواستم.');
    const isAndroid = /Android/i.test(navigator.userAgent);

    if (isAndroid) {
            window.location.href = ['intent://send?phone=', waNum, '&text=', msg, '#Intent;scheme=whatsapp;package=com.whatsapp;end'].join('');
    } else {
      window.open(['https://', 'api.', 'whatsapp.', 'com', '/send?phone=', waNum, '&text=', msg].join(''), '_blank');
    }
  };

  return (
    <div className="space-y-6 pb-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3.5 py-2 text-sm font-bold text-blue-800 hover:bg-blue-100 transition"
        >
          <ArrowRight size={18} />
          بازگشت به صفحه اصلی
        </button>
        <span className="text-xs font-bold text-gray-400">درباره تامارکا</span>
      </div>

      <section className="relative overflow-hidden rounded-[2rem] bg-[#1746A2] text-white shadow-xl shadow-blue-900/20">
        <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[#FFB000]/20 blur-2xl" />
        <div className="absolute -bottom-24 -right-12 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative grid gap-8 p-4 sm:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12 lg:p-12">
          <div className="order-1 lg:order-2">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-[1.75rem] border-4 border-white/80 bg-white/10 shadow-2xl">
              <img
                src="https://i.ibb.co/pj2818Tk/image-1fd0e38e.jpg"
                alt="تیمورشاه عارفیان، بنیان‌گذار و مدیرعامل تامارکا"
                className="aspect-[4/5] w-full object-cover object-top"
              />
              <div className="absolute bottom-4 right-4 rounded-2xl bg-white px-4 py-2 text-right text-blue-900 shadow-lg">
                <p className="text-xs font-bold text-[#C27A00]">بنیان‌گذار و مدیرعامل</p>
                <p className="mt-0.5 text-base font-extrabold">تامارکا</p>
              </div>
            </div>
          </div>

          <div className="order-2 lg:order-1 lg:pl-4 text-right">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#FFB000] px-3.5 py-1.5 text-xs font-extrabold text-blue-950">
              <BadgeCheck size={15} />
              درباره مدیرعامل
            </div>

            <p className="text-xs font-semibold tracking-wide text-blue-200">
              Founder &amp; CEO of TAMARKA
            </p>

            <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-5xl">
              تیمورشاه عارفیان
            </h1>

            <p className="mt-2 text-base font-semibold text-[#FFD66B]">
              Timoor Shah Arifyan
            </p>

            <p className="mt-5 max-w-xl text-sm leading-8 text-blue-50 sm:text-base">
              بنیان‌گذار و مدیرعامل <strong className="text-white">تامارکا</strong>؛ پیشگام در ایجاد بستری مدرن، ساده و قابل اعتماد برای اتصال خریداران و فروشندگان در سراسر افغانستان.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <Globe2 size={22} className="text-[#FFD66B]" />
                <h2 className="mt-3 text-sm font-extrabold">چشم‌انداز تامارکا</h2>
                <p className="mt-1.5 text-xs leading-6 text-blue-100">
                  نزدیک‌تر کردن خریداران و فروشندگان در تمام ۳۴ ولایت افغانستان.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <ShieldCheck size={22} className="text-[#FFD66B]" />
                <h2 className="mt-3 text-sm font-extrabold">ماموریت تامارکا</h2>
                <p className="mt-1.5 text-xs leading-6 text-blue-100">
                  فراهم‌کردن بازاری امن، شفاف و قابل اعتماد برای خرید و فروش.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center gap-2">
          <BadgeCheck className="text-[#FFB000]" size={24} />
          <h2 className="text-xl font-extrabold text-blue-950">
            پیام بنیان‌گذار و مدیرعامل
          </h2>
        </div>

        <p className="text-sm leading-9 text-gray-700 sm:text-base">
          من باور دارم که هر فرد در سراسر افغانستان باید این فرصت را داشته باشد که محصولات و خدمات خود را به‌آسانی معرفی کند و به مشتریان بیشتری دست یابد.
        </p>

        <p className="mt-3 text-sm leading-9 text-gray-700 sm:text-base">
          پروژه <strong>تامارکا</strong> را با هدف ایجاد یک بازار آنلاین جامع، قابل اعتماد و در دسترس برای تمام هم‌وطنان آغاز کردم. هدف ما تنها خرید و فروش نیست؛ بلکه ایجاد فرصت‌های تازه تجاری، رشد کسب‌وکارها و ارتباط نزدیک‌تر میان مردم است.
        </p>

        <div className="mt-6 border-t border-gray-100 pt-5">
          <p className="font-extrabold text-blue-950">
            تیمورشاه عارفیان
          </p>
          <p className="mt-1 text-xs font-semibold text-gray-500">
            بنیان‌گذار و مدیرعامل تامارکا
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-blue-100 bg-blue-50/60 p-5">
          <div className="flex items-center gap-2.5 text-blue-950">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1746A2] text-white">
              <Headphones size={20} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">پشتیبانی و ارتباط با ما</h3>
              <p className="text-xs text-gray-500">پاسخگوی سوالات و پیشنهادات شما هستیم</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-6 text-gray-600">
            در صورت نیاز به راهنمایی برای ثبت آگهی یا پیگیری خرید، تیم پشتیبانی تامارکا در کنار شماست.
          </p>
          <button
            type="button"
            onClick={handleCopySupport}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 active:scale-95 transition"
          >
            {copied ? <Check size={16} /> : <MessageCircle size={16} />}
            {copied
              ? `شماره پشتیبانی کپی شد: ${SUPPORT_WHATSAPP}`
              : `واتساپ پشتیبانی: ${SUPPORT_WHATSAPP} (کپی شماره)`}
          </button>
          {copied && (
            <p className="mt-2 text-center text-[11px] font-bold text-emerald-700 flex items-center justify-center gap-1">
              <Copy size={12} /> شماره در حافظه کپی شد؛ در واتساپ یا تماس Paste کنید.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-amber-100 bg-amber-50/60 p-5">
          <div className="flex items-center gap-2.5 text-blue-950">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFB000] text-blue-950">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">راهنمای معامله امن</h3>
              <p className="text-xs text-gray-500">نکات طلایی برای خرید و فروش مطمئن</p>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs leading-6 text-gray-700">
            <li>• پیش از تحویل حضوری کالا، از پرداخت بیعانه خودداری کنید.</li>
            <li>• کالا را در مکان‌های عمومی و پرتردد بررسی و تحویل بگیرید.</li>
          </ul>
        </div>
      </section>

      <section className="grid gap-3 pt-2 sm:grid-cols-2">
        <button
          onClick={() => navigateTo('/add')}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#FFB000] px-6 py-4 text-sm font-extrabold text-blue-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition"
        >
          <PlusCircle size={20} />
          ثبت رایگان آگهی
        </button>

        <button
          onClick={onBack}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#1746A2] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/20 hover:bg-blue-800 transition"
        >
          <ShoppingBag size={20} />
          مشاهده محصولات
        </button>
      </section>
    </div>
  );
}
