
export type CategoryId =
  | 'jobs'
  | 'mobiles'
  | 'laptops'
  | 'electronics'
  | 'home'
  | 'furniture'
  | 'clothing'
  | 'vehicles'
  | 'carparts'
  | 'realestate'
  | 'tools'
  | 'food'
    | 'agriculture'
  | 'kids'
  | 'other';

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  color: string;
  image?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: number | string;
  userId?: string;
  title: string;
  description: string;
  price: number;
  category: CategoryId;
  city: string;
  sellerName: string;
  phone: string;
  whatsapp: string;
  featured: boolean;
  createdAt: string;
  views: number;
  accent: string;
  emoji: string;
  condition: string;
  photoUrls?: string[];
  specs?: ProductSpec[];
}

export interface City {
  id: string;
  name: string;
}

export interface SpecFieldConfig {
  key: string;
  label: string;
  placeholder: string;
}

export const CATEGORY_SPECS: Record<CategoryId, SpecFieldConfig[]> = {
  mobiles: [
    { key: 'storage', label: 'حافظه داخلی', placeholder: 'مثلاً 256 گیگابایت' },
    { key: 'ram', label: 'مقدار رم (RAM)', placeholder: 'مثلاً 8 گیگابایت' },
    { key: 'battery', label: 'ظرفیت / سلامت باتری', placeholder: 'مثلاً 5000 میلی‌آمپر یا 92%' },
    { key: 'sim', label: 'تعداد سیم‌کارت', placeholder: 'مثلاً دو سیم‌کارت' },
    { key: 'registry', label: 'وضعیت ریجستری', placeholder: 'مثلاً آنتن فعال / بدون مشکل' },
  ],
  laptops: [
    { key: 'cpu', label: 'پردازنده (CPU)', placeholder: 'مثلاً Core i7 نسل 12' },
    { key: 'ram', label: 'مقدار رم', placeholder: 'مثلاً 16 گیگابایت' },
    { key: 'storage', label: 'حافظه (SSD/HDD)', placeholder: 'مثلاً 512 گیگ SSD' },
    { key: 'gpu', label: 'گرافیک', placeholder: 'مثلاً 4 گیگ مجزا' },
    { key: 'screen', label: 'اندازه صفحه', placeholder: 'مثلاً 15.6 اینچ' },
  ],
  vehicles: [
    { key: 'year', label: 'مدل سال', placeholder: 'مثلاً 2015' },
    { key: 'gearbox', label: 'گیربکس', placeholder: 'مثلاً اتومات / گیر' },
    { key: 'fuel', label: 'نوع سوخت', placeholder: 'مثلاً پطرول / هایبرید' },
    { key: 'plate', label: 'اسناد و پلیت', placeholder: 'مثلاً منفی 5 / اسناد پاک' },
    { key: 'color', label: 'رنگ موتر', placeholder: 'مثلاً سفید / نقره‌ای' },
  ],
  carparts: [
    { key: 'carModel', label: 'مناسب برای موتر', placeholder: 'مثلاً کرولا / فیلدر' },
    { key: 'brand', label: 'برند / سازنده', placeholder: 'مثلاً تویوتا اصلی / تایوانی' },
    { key: 'size', label: 'سایز / شماره فنی', placeholder: 'مثلاً 195/65 R15' },
    { key: 'origin', label: 'کشور سازنده', placeholder: 'مثلاً جاپان / چین' },
  ],
  clothing: [
    { key: 'size', label: 'سایز', placeholder: 'مثلاً L، XL یا 42' },
    { key: 'material', label: 'جنس پارچه / چرم', placeholder: 'مثلاً نخی / چرم طبیعی' },
    { key: 'season', label: 'مناسب برای فصل', placeholder: 'مثلاً بهار و تابستان / زمستان' },
    { key: 'pockets', label: 'تعداد جیب / مدل', placeholder: 'مثلاً دو جیب / آستین بلند' },
    { key: 'origin', label: 'کشور تولیدکننده', placeholder: 'مثلاً ترکی / وطنی' },
  ],
    home: [
    { key: 'brand', label: 'برند / مارک', placeholder: 'مثلاً سامسونگ / ال‌جی / سوگانی' },
    { key: 'capacity', label: 'ظرفیت / اندازه', placeholder: 'مثلاً 12 فوت / 7 کیلویی / 4 شعله' },
    { key: 'power', label: 'مصرف انرژی / نوع کارکرد', placeholder: 'مثلاً کم‌مصرف / برقی و گازی' },
    { key: 'warranty', label: 'گارانتی / ضمانت', placeholder: 'مثلاً 1 سال ضمانت فروشگاه' },
  ],
    furniture: [
    { key: 'seats', label: 'تعداد نفرات / متراژ قالین', placeholder: 'مثلاً 7 نفره یا 6 متری / 12 متری' },
    { key: 'wood', label: 'جنس چوب، پارچه یا بافت', placeholder: 'مثلاً چوب چارمغز / مخمل / قالین وطنی' },
    { key: 'color', label: 'رنگ زمینه', placeholder: 'مثلاً قهوه‌ای / لاکی / طوسی' },
  ],
  realestate: [
    { key: 'area', label: 'مساحت / متراژ', placeholder: 'مثلاً 300 متر مربع / 3 بسوه' },
    { key: 'rooms', label: 'تعداد اتاق', placeholder: 'مثلاً 4 اتاقه' },
    { key: 'doc', label: 'نوع قباله / اسناد', placeholder: 'مثلاً قباله شرعی / عرفی' },
    { key: 'deal', label: 'نوع معامله', placeholder: 'مثلاً فروش / کرایه / گروی' },
  ],
  electronics: [
    { key: 'power', label: 'توان / مصرف برق', placeholder: 'مثلاً 2000 وات / کم‌مصرف' },
    { key: 'brand', label: 'برند', placeholder: 'مثلاً سامسونگ / سونی' },
    { key: 'warranty', label: 'گارانتی', placeholder: 'مثلاً 1 سال ضمانت' },
  ],
  tools: [
    { key: 'powerType', label: 'نوع کارکرد', placeholder: 'مثلاً برقی / شارژی / دستی' },
    { key: 'power', label: 'قدرت / توان', placeholder: 'مثلاً 850 وات' },
    { key: 'brand', label: 'برند / کشور', placeholder: 'مثلاً ماکیتا / آلمانی' },
  ],
  jobs: [
    { key: 'experience', label: 'سابقه کار', placeholder: 'مثلاً 3 سال' },
    { key: 'schedule', label: 'نوع همکاری', placeholder: 'مثلاً تمام وقت / روزمزد' },
    { key: 'salary', label: 'معاش / دستمزد', placeholder: 'مثلاً توافقی / ماهانه' },
  ],
  food: [
    { key: 'weight', label: 'وزن / مقدار', placeholder: 'مثلاً 1 کیلو / 7 کیلو (یک سیر)' },
    { key: 'origin', label: 'محصول ولایت / کشور', placeholder: 'مثلاً بدخشان / قندهار' },
    { key: 'packaging', label: 'نوع بسته‌بندی', placeholder: 'مثلاً فله / کارتن' },
  ],
    agriculture: [
    { key: 'type', label: 'نوع محصول', placeholder: 'مثلاً نهال مثمر / واترپمپ / مواشی' },
    { key: 'breed', label: 'نژاد / رقم', placeholder: 'مثلاً اصلاح‌شده / وطنی' },
    { key: 'ageSize', label: 'سن / اندازه', placeholder: 'مثلاً نهال 2 ساله / 2 اینچ' },
    { key: 'origin', label: 'محل تولید / ولایت', placeholder: 'مثلاً بدخشان / قندهار' },
  ],
  kids: [
    { key: 'ageRange', label: 'مناسب برای سن', placeholder: 'مثلاً نوزاد / 2 تا 5 سال' },
    { key: 'material', label: 'جنس', placeholder: 'مثلاً پنبه‌ای ضد حساسیت / چوبی' },
    { key: 'brand', label: 'برند / کشور', placeholder: 'مثلاً ترکی / چینی' },
  ],
    other: [
    { key: 'brand', label: 'نویسنده / برند یا نوع کالا', placeholder: 'مثلاً رمان، کتاب مکتب، خودکار یا بایسکل' },
    { key: 'material', label: 'تعداد صفحات / بسته / سایز', placeholder: 'مثلاً ۲۰۰ صفحه، بسته ۱۲ عددی یا سایز ۲۶' },
    { key: 'origin', label: 'ناشر / کشور سازنده', placeholder: 'مثلاً انتشارات امیری / ایران / چین' },
  ],
};

const SPECS_MARKER = '\n---TAMARKA_SPECS---\n';

export function packDescriptionWithSpecs(description: string, specs: ProductSpec[]): string {
  const cleanDesc = description.split(SPECS_MARKER)[0].trim();
  const validSpecs = specs.filter((s) => s.value && s.value.trim() !== '');
  if (validSpecs.length === 0) return cleanDesc;
  return `${cleanDesc}${SPECS_MARKER}${JSON.stringify(validSpecs)}`;
}

export function unpackDescriptionAndSpecs(rawDescription: string): {
  description: string;
  specs: ProductSpec[];
} {
  if (!rawDescription) return { description: '', specs: [] };
  const parts = rawDescription.split(SPECS_MARKER);
  const description = parts[0].trim();
  if (parts.length < 2) return { description, specs: [] };
  try {
    const parsed = JSON.parse(parts[1]);
    return { description, specs: Array.isArray(parsed) ? parsed : [] };
  } catch {
    return { description, specs: [] };
  }
}