import { useState } from 'react';
import { Search, SlidersHorizontal, X, PackageOpen, RotateCcw } from 'lucide-react';
import ProductCard, { ProductListItem } from '../components/ProductCard';
import { CATEGORIES, CITIES, categoryName, cityName } from '../lib/data';
import type { CategoryId, Product } from '../lib/types';

interface BrowseViewProps {
  products: Product[];
  title: string;
  activeCategory: CategoryId | 'all';
  onOpenProduct: (p: Product) => void;
  onOpenSeller: (sellerName: string) => void;
  onOpenCategory: (id: CategoryId) => void;
}

const SORTS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'cheap', label: 'ارزانترین' },
  { id: 'expensive', label: 'گرانترین' },
  { id: 'popular', label: 'پربازدیدترین' },
] as const;

type SortId = (typeof SORTS)[number]['id'];

// tokenized keyword search: every word must match title, description, seller or city
function matchesQuery(p: Product, rawQuery: string): boolean {
  const q = rawQuery.trim();
  if (!q) return true;
  const haystack = [
    p.title,
    p.description,
    p.sellerName,
    p.condition,
    cityName(p.city),
    categoryName(p.category),
  ]
    .join(' ')
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((token) => haystack.includes(token));
}

const inputCls =
  'w-full h-10 px-3 rounded-xl bg-white border border-sand-200 text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-pine-500/40';

export default function BrowseView({
  products,
  title,
  activeCategory,
  onOpenProduct,
  onOpenSeller,
  onOpenCategory,
}: BrowseViewProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortId>('newest');
  const [cityFilter, setCityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>(activeCategory);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const list = products
    .filter((p) => matchesQuery(p, query))
    .filter((p) => (categoryFilter === 'all' ? true : p.category === categoryFilter))
    .filter((p) => (cityFilter === 'all' ? true : p.city === cityFilter))
    .filter((p) => (minPrice ? p.price >= Number(minPrice) : true))
    .filter((p) => (maxPrice ? p.price <= Number(maxPrice) : true))
    .sort((a, b) => {
      switch (sort) {
        case 'cheap':
          return a.price - b.price;
        case 'expensive':
          return b.price - a.price;
        case 'popular':
          return b.views - a.views;
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (cityFilter !== 'all' ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0);

  const clearAllFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setCityFilter('all');
    setMinPrice('');
    setMaxPrice('');
  };

  const filterBar = (
    <div className="flex flex-col gap-3">
      {/* sort chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {SORTS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSort(s.id)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition active:scale-95 ${
              sort === s.id
                ? 'bg-pine-600 text-white shadow-sm'
                : 'bg-white border border-sand-200 text-ink/60 hover:border-pine-300'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* keyword search */}
      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          placeholder="جستجو با کلمات: موبایل، فرش، لپتاپ..."
          className="w-full h-10 pr-9 pl-9 rounded-xl bg-white border border-sand-200 text-xs text-ink placeholder:text-ink/30 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-pine-500/40"
        />
        <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40" />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink/40"
            aria-label="پاک کردن جستجو"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* category + province */}
      <div className="grid grid-cols-2 gap-2">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
          className={inputCls}
          aria-label="دسته‌بندی"
        >
          <option value="all">همه دسته‌ها</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className={inputCls}
          aria-label="ولایت"
        >
          <option value="all">تمام ولایات</option>
          {CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* price range */}
      <div className="grid grid-cols-2 gap-2">
        <div className="relative">
          <input
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value.replace(/[^0-9]/g, ''))}
            inputMode="numeric"
            placeholder="قیمت از (افغانی)"
            dir="ltr"
            style={{ textAlign: 'right' }}
            className={inputCls}
            aria-label="حداقل قیمت"
          />
        </div>
        <div className="relative">
          <input
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value.replace(/[^0-9]/g, ''))}
            inputMode="numeric"
            placeholder="تا قیمت (افغانی)"
            dir="ltr"
            style={{ textAlign: 'right' }}
            className={inputCls}
            aria-label="حداکثر قیمت"
          />
        </div>
      </div>

      {/* active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {query.trim() && (
            <Chip label={`جستجو: ${query.trim()}`} onClear={() => setQuery('')} />
          )}
          {categoryFilter !== 'all' && (
            <Chip
              label={categoryName(categoryFilter)}
              onClear={() => setCategoryFilter('all')}
            />
          )}
          {cityFilter !== 'all' && (
            <Chip label={cityName(cityFilter)} onClear={() => setCityFilter('all')} />
          )}
          {minPrice && <Chip label={`از ${Number(minPrice).toLocaleString('fa-AF')}`} onClear={() => setMinPrice('')} />}
          {maxPrice && <Chip label={`تا ${Number(maxPrice).toLocaleString('fa-AF')}`} onClear={() => setMaxPrice('')} />}
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-[10px] font-bold hover:bg-red-100 active:scale-95 transition"
          >
            <RotateCcw size={11} />
            پاک کردن همه
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="animate-fade-up">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-extrabold text-ink">
          {title}
          <span className="mr-2 text-xs font-bold text-ink/40">
            ({list.length.toLocaleString('fa-AF')} آگهی)
          </span>
        </h1>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`lg:hidden flex items-center gap-1.5 px-3 h-9 rounded-lg border text-xs font-bold active:scale-95 transition ${
            activeFilterCount > 0
              ? 'bg-pine-600 border-pine-600 text-white'
              : 'bg-white border-sand-200 text-ink/70'
          }`}
        >
          <SlidersHorizontal size={14} />
          فیلتر
          {activeFilterCount > 0 && (
            <span className="min-w-[16px] h-4 px-1 rounded-full bg-amberish-500 text-white text-[9px] flex items-center justify-center">
              {activeFilterCount.toLocaleString('fa-AF')}
            </span>
          )}
        </button>
      </div>

      <div className="hidden lg:block mb-5 rounded-2xl bg-white border border-sand-200 p-4">
        {filterBar}
      </div>
      {showFilters && (
        <div className="lg:hidden mb-5 rounded-2xl bg-white border border-sand-200 p-4 animate-fade-up">
          {filterBar}
        </div>
      )}

      {list.length === 0 ? (
        <div className="text-center py-16">
          <PackageOpen size={48} className="mx-auto text-ink/20" />
          <p className="mt-4 font-bold text-ink/60">آگهی‌ای یافت نشد</p>
          <p className="mt-1 text-xs text-ink/40 leading-6">
            فیلترها را تغییر دهید، ولایت دیگری انتخاب کنید یا
            <button
              onClick={clearAllFilters}
              className="mx-1 text-pine-700 font-bold underline underline-offset-2"
            >
              پاک کردن همه فیلترها
            </button>
          </p>
        </div>
      ) : (
        <>
          {/* mobile: cards grid */}
          <div className="grid grid-cols-2 lg:hidden gap-3">
            {list.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onClick={() => onOpenProduct(p)}
                onOpenSeller={onOpenSeller}
              />
            ))}
          </div>
          {/* desktop: list rows */}
          <div className="hidden lg:grid grid-cols-2 gap-3">
            {list.map((p) => (
              <ProductListItem key={p.id} product={p} onClick={() => onOpenProduct(p)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-pine-50 border border-pine-100 text-pine-700 text-[10px] font-bold">
      {label}
      <button onClick={onClear} aria-label={`حذف فیلتر ${label}`} className="hover:text-red-600">
        <X size={11} />
      </button>
    </span>
  );
}
