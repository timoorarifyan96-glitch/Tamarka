import type { Category, City, Product } from './types';

const u = (id: string) => ('https://images\x2eunsplash\x2ecom/photo-' + id + '?w=400&q=80').replace(/\s/g, '');

export const CATEGORIES: Category[] = [
  { id: 'jobs', name: 'کاریابی و خدمات (کارگر/کارفرما)', icon: 'briefcase', color: 'bg-teal-100 text-teal-800', image: u('1504307651254-35680f356dfd') },
  { id: 'mobiles', name: 'موبایل و تبلت', icon: 'smartphone', color: 'bg-emerald-100 text-emerald-700', image: u('1511707171634-5f897ff02aa9') },
  { id: 'laptops', name: 'لپ‌تاپ و کامپیوتر', icon: 'laptop', color: 'bg-sky-100 text-sky-700', image: u('1496181133206-80ce9b88a853') },
  { id: 'electronics', name: 'برق، سولر و الکترونیک', icon: 'zap', color: 'bg-yellow-100 text-yellow-700', image: u('1509391366360-2e959784a276') },
  { id: 'home', name: 'لوازم خانگی و آشپزخانه', icon: 'refrigerator', color: 'bg-amber-100 text-amber-700', image: u('1584622650111-993a426fbf0a') },
  { id: 'furniture', name: 'مبل، کوچ و قالین', icon: 'sofa', color: 'bg-orange-100 text-orange-700', image: u('1600166898405-da9535204843') },
  { id: 'clothing', name: 'پوشاک، ساعت و عطر', icon: 'shirt', color: 'bg-rose-100 text-rose-700', image: u('1523275335684-37898b6baf30') },
  { id: 'vehicles', name: 'موتر و موترسایکل', icon: 'car', color: 'bg-blue-100 text-blue-700', image: u('1503376780353-7e6692767b70') },
  { id: 'carparts', name: 'پرزه‌جات موتر', icon: 'wrench', color: 'bg-slate-100 text-slate-700', image: u('1486262715619-67b85e0b08d3') },
  { id: 'realestate', name: 'املاک و جایداد', icon: 'home', color: 'bg-indigo-100 text-indigo-700', image: u('1560518883-ce09059eeffa') },
  { id: 'tools', name: 'ابزارآلات و تجهیزات ساختمانی', icon: 'hammer', color: 'bg-stone-100 text-stone-700', image: u('1504148455328-c376907d081c') },
  { id: 'food', name: 'مواد غذایی و خشکبار', icon: 'apple', color: 'bg-lime-100 text-lime-700', image: u('1596040033229-a9821ebd058d') },
  { id: 'agriculture', name: 'زراعت و مالداری', icon: 'sprout', color: 'bg-green-100 text-green-800', image: u('1500937386664-56d1dfef3854') },
  { id: 'kids', name: 'لوازم کودک و اسباب‌بازی', icon: 'baby', color: 'bg-pink-100 text-pink-700', image: u('1515488042361-ee00e0ddd4e4') },
  { id: 'other', name: 'کتاب، لوازم‌التحریر و سایر', icon: 'package', color: 'bg-teal-100 text-teal-700', image: u('1524995997946-a1c2e315a42f') },
];

export const CITIES: City[] = [
  { id: 'kabul', name: 'کابل' },
  { id: 'herat', name: 'هرات' },
  { id: 'mazar', name: 'بلخ (مزار شریف)' },
  { id: 'kandahar', name: 'قندهار' },
  { id: 'jalalabad', name: 'ننگرهار (جلال آباد)' },
  { id: 'kunduz', name: 'کندز' },
  { id: 'ghazni', name: 'غزنی' },
  { id: 'bamyan', name: 'بامیان' },
  { id: 'badakhshan', name: 'بدخشان' },
  { id: 'takhar', name: 'تخار' },
  { id: 'baghlan', name: 'بغلان' },
  { id: 'juzjan', name: 'جوزجان' },
  { id: 'faryab', name: 'فاریاب' },
  { id: 'sarepol', name: 'سرپل' },
  { id: 'samangan', name: 'سمنگان' },
  { id: 'nuristan', name: 'نورستان' },
  { id: 'laghman', name: 'لغمان' },
  { id: 'parwan', name: 'پروان' },
  { id: 'panjshir', name: 'پنجشیر' },
  { id: 'kapisa', name: 'کاپیسا' },
  { id: 'logar', name: 'لوگر' },
  { id: 'wardak', name: 'میدان وردک' },
  { id: 'ghor', name: 'غور' },
  { id: 'daykundi', name: 'دایکندی' },
  { id: 'uruzgan', name: 'ارزگان' },
  { id: 'zabul', name: 'زابل' },
  { id: 'helmand', name: 'هلمند' },
  { id: 'nimroz', name: 'نیمروز' },
  { id: 'farah', name: 'فراه' },
  { id: 'badghis', name: 'بادغیس' },
  { id: 'paktia', name: 'پکتیا' },
  { id: 'paktika', name: 'پکتیکا' },
  { id: 'khost', name: 'خوست' },
  { id: 'kunar', name: 'کنر' },
];
export const categoryName = (id: string) =>
  CATEGORIES.find((c) => c.id === id)?.name ?? 'سایر اقلام';

export const cityName = (id: string) =>
  CITIES.find((c) => c.id === id)?.name ?? id;

export const PRODUCTS: Product[] = [];

export const formatAFN = (n: number) =>
  n.toLocaleString('fa-AF') + ' افغانی';

export const VERIFIED_SELLERS: string[] = [
  "تیمورشاه عارفیان",
  "الکترونیک نور",
  "نوید احمدی"
];

export const SELLER_AVATARS: Record<string, string> = {
  "تیمورشاه عارفیان": "https://unsplash.com"
};

export const FEATURED_ADS: string[] = [
  "دوچرخه BMX - دوپر آلمان"
];

export const ADMIN_WHATSAPP = "93790782361";

