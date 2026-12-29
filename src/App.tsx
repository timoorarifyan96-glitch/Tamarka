import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ShoppingCart,
  LogIn,
  Loader2,
  Home,
  LayoutGrid,
  Plus,
  User,
  ShieldCheck,
  X,
} from 'lucide-react';
import Header from './components/Header';
import HomeView from './views/HomeView';
import BrowseView from './views/BrowseView';
import ProductDetail from './views/ProductDetail';
import AddProductView from './views/AddProductView';
import EditProductView from './views/EditProductView';
import MyListingsView from './views/MyListingsView';
import AuthView from './views/AuthView';
import CartView from './views/CartView';
import CheckoutView from './views/CheckoutView';
import SellerView from './views/SellerView';
import FounderView from './views/FounderView';
import { CartProvider, useCart } from './lib/cart';
import { AuthProvider, useAuth } from './lib/auth';
import { fetchListings } from './lib/listings';
import { PRODUCTS, categoryName, cityName } from './lib/data';
import type { CategoryId, Product } from './lib/types';

type Route =
  | { name: 'home' }

  | { name: 'browse'; category: CategoryId | 'all'; query: string }
  | { name: 'product'; id: string }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'seller'; sellerName: string }
  | { name: 'add' }
  | { name: 'auth' }
  | { name: 'mylistings' }
  | { name: 'edit'; id: string }
  | { name: 'founder' };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const [path, search] = hash.split('?');
  const params = new URLSearchParams(search ?? '');

  if (path === '/add') return { name: 'add' };
  if (path === '/cart') return { name: 'cart' };
  if (path === '/checkout') return { name: 'checkout' };
  if (path === '/account') return { name: 'auth' };
  if (path === '/mylistings') return { name: 'mylistings' };
  if (path === '/about-ceo') return { name: 'founder' };
  if (path.startsWith('/edit/')) return { name: 'edit', id: path.split('/')[2] };
  if (path.startsWith('/seller/')) {
    return { name: 'seller', sellerName: decodeURIComponent(path.split('/').slice(2).join('/')) };
  }
  if (path.startsWith('/product/')) {
    return { name: 'product', id: path.split('/')[2] };
  }
  if (path.startsWith('/category/')) {
    return { name: 'browse', category: path.split('/')[2] as CategoryId, query: '' };
  }
  const q = params.get('q');
  if (q) return { name: 'browse', category: 'all', query: q };
  return { name: 'home' };
}

function BazarakApp() {
  const { user, profile, loading: authLoading } = useAuth();
  const [route, setRoute] = useState<Route>(parseHash);
  const [selectedCity, setSelectedCity] = useState('all');
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [listingsError, setListingsError] = useState('');
  const [showTerms, setShowTerms] = useState(false);

  const loadListings = useCallback(async () => {
    try {
      const listings = await fetchListings();
      setDbProducts(listings);
      setListingsError('');
    } catch {
      setListingsError('خطا در بارگذاری آگهی‌ها. آگهی‌های نمونه نمایش داده می‌شوند.');
    } finally {
      setLoadingListings(false);
    }
  }, []);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (to: string) => {
    window.location.hash = to;
  };

  const allProducts = useMemo(() => [...dbProducts, ...PRODUCTS], [dbProducts]);

  const myListings = useMemo(() => {
    if (!user) return [];
    const profileName = (profile?.seller_name || '').trim().toLowerCase();
    const metaName = String(user.user_metadata?.seller_name || user.user_metadata?.full_name || '').trim().toLowerCase();
    return dbProducts.filter((p) => {
      const pUserId = (p as Product & { user_id?: string; userId?: string }).user_id || (p as Product & { userId?: string }).userId;
      if (pUserId && pUserId === user.id) return true;
      const pSeller = (p.sellerName || '').trim().toLowerCase();
      if (profileName && pSeller === profileName) return true;
      if (metaName && pSeller === metaName) return true;
      return false;
    });
  }, [dbProducts, user, profile]);
    const openProduct = (p: Product) => navigate(`/product/${p.id}`);
  const openCategory = (id: CategoryId | 'all') => navigate(`/category/${id}`);
  const openSearch = (q: string) => {
    if (q) navigate(`/?q=${encodeURIComponent(q)}`);
    else navigate('/');
  };
  const addProduct = () => navigate('/add');
  const openCart = () => navigate('/cart');
  const openCheckout = () => navigate('/checkout');
  const openSeller = (sellerName: string) =>
    navigate(`/seller/${encodeURIComponent(sellerName)}`);
  const openAuth = () => navigate('/account');
  const openMyListings = () => navigate('/mylistings');

  let content: React.ReactNode;
  if (route.name === 'home') {
    content = (
      <HomeView
        onOpenCategory={openCategory}
        onOpenProduct={openProduct}
        onOpenSeller={openSeller}
      />
    );
  } else if (route.name === 'browse') {
    const { category, query } = route;
    let list = allProducts;
    if (category !== 'all') list = list.filter((p) => p.category === category);
    if (selectedCity !== 'all') list = list.filter((p) => p.city === selectedCity);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    const title = query
      ? `نتایج جستجو: ${query}`
      : category === 'all'
        ? selectedCity !== 'all'
          ? `آگهی‌های ${cityName(selectedCity)}`
          : 'همه آگهی‌ها'
        : categoryName(category);
    content = (
      <BrowseView
        key={`${category}-${query}-${selectedCity}`}
        products={list}
        title={title}
        activeCategory={category}
        onOpenProduct={openProduct}
        onOpenSeller={openSeller}
        onOpenCategory={openCategory}
      />
    );
  } else if (route.name === 'product') {
    const product = allProducts.find((p) => String(p.id) === route.id);
    if (!product) {
      content = (
        <div className="text-center py-20">
          <p className="font-bold text-ink/60">آگهی یافت نشد.</p>
        </div>
      );
    } else {
      content = (
        <ProductDetail
          product={product}
          onBack={() => window.history.back()}
          onOpenCategory={openCategory}
          onOpenSeller={openSeller}
          isOwner={
            !!user &&
            myListings.some((d) => String(d.id) === String(product.id))
          }
          onEdit={() => navigate(`/edit/${route.id}`)}
          onDeleted={() => {
            setDbProducts((prev) => prev.filter((d) => String(d.id) !== route.id));
            navigate('/');
          }}
        />
      );
    }
  } else if (route.name === 'cart') {
    content = (
      <CartView
        products={allProducts}
        onBack={() => navigate('/')}
        onOpenProduct={openProduct}
        onOpenSeller={openSeller}
        onCheckout={openCheckout}
      />
    );
  } else if (route.name === 'checkout') {
    content = user ? (
      <CheckoutView
        products={allProducts}
        initialCity={selectedCity}
        onBack={() => navigate('/cart')}
      />
    ) : (
      <AuthView onBack={() => navigate('/cart')} />
    );
  } else if (route.name === 'seller') {
    content = (
      <SellerView
        sellerName={route.sellerName}
        listings={allProducts.filter((p) => p.sellerName === route.sellerName)}
        onBack={() => window.history.back()}
        onOpenProduct={openProduct}
      />
    );
  } else if (route.name === 'auth') {
    content = (
      <AuthView
        onBack={() => navigate('/')}
        onGoToMyListings={openMyListings}
      />
    );
  } else if (route.name === 'mylistings') {
    content = user ? (
      <MyListingsView
        myListings={myListings}
        allProducts={allProducts}
        onBack={() => navigate('/')}
        onOpenProduct={openProduct}
        onEdit={(p) => navigate(`/edit/${p.id}`)}
        onDeleted={(id) =>
          setDbProducts((prev) => prev.filter((d) => String(d.id) !== String(id)))
        }
      />
    ) : (
      <AuthView onBack={() => navigate('/')} onGoToMyListings={openMyListings} />
    );
  } else if (route.name === 'founder') {
    content = <FounderView onBack={() => navigate('/')} />;
  } else if (route.name === 'edit') {
    const product = dbProducts.find((p) => String(p.id) === route.id);
    if (!product) {
      content = (
        <div className="text-center py-20">
          <p className="font-bold text-ink/60">آگهی یافت نشد.</p>
        </div>
      );
    } else {
      content = (
        <EditProductView
          product={product}
          onBack={openMyListings}
          onSaved={(updated) => {
            setDbProducts((prev) =>
              prev.map((d) => (String(d.id) === String(updated.id) ? updated : d))
            );
          }}
        />
      );
    }
  } else {
    content = (
      <AddProductView
        onBack={() => navigate('/')}
        onGoToAuth={openAuth}
        onSubmitted={() => void loadListings()}
      />
    );
  }
  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      <Header
        searchQuery={route.name === 'browse' ? route.query : ''}
        onSearch={openSearch}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        onNavigateHome={() => navigate('/')}
        onOpenCategory={openCategory}
        onAddProduct={addProduct}
        onOpenCart={openCart}
        onOpenAuth={openAuth}
        onOpenMyListings={openMyListings}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 pb-28">
        {loadingListings && (
          <div className="flex items-center justify-center gap-2 py-2 mb-4 text-xs font-bold text-ink/50">
            <Loader2 size={15} className="animate-spin text-pine-600" />
            در حال بارگذاری آگهی‌ها...
          </div>
        )}
        {listingsError && (
          <div className="mb-4 rounded-xl bg-amberish-50 border border-amberish-200 px-4 py-3 text-xs font-bold text-amberish-700 text-center">
            {listingsError}
          </div>
        )}
        {authLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={28} className="animate-spin text-pine-600" />
          </div>
        ) : (
          content
        )}
      </main>

      <footer className="bg-pine-800 text-pine-100 mt-auto pb-20 lg:pb-0">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-right">
              <p className="font-extrabold text-white text-lg">TAMARKA | تامارکا</p>
              <p className="text-xs mt-1 text-pine-200">
                بازار آنلاین تامارکا — خرید و فروش آسان در تمام ولایات افغانستان
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => setShowTerms(true)}
                className="flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
              >
                <ShieldCheck size={15} />
                قوانین استفاده
              </button>
              <button
                onClick={() => navigate('/about-ceo')}
                className="h-10 px-3 rounded-lg border border-white/20 text-pine-100 text-xs font-bold hover:bg-white/10 transition"
              >
                درباره مدیرعامل
              </button>
              <button
                onClick={addProduct}
                className="flex items-center gap-2 h-10 px-4 rounded-lg bg-amberish-500 text-white text-xs font-bold hover:bg-amberish-600 transition"
              >
                <Camera size={15} />
                فروش محصول
              </button>
            </div>
          </div>
          <div className="mt-6 pt-5 border-t border-pine-700 text-center text-[11px] text-pine-300">
            © ۱۴۰۵ TAMARKA تامارکا — تمام حقوق محفوظ است.
          </div>
        </div>
      </footer>

      {showTerms && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowTerms(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 bg-pine-800 text-white">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-amberish-400" />
                <h3 className="font-extrabold text-base">قوانین و شرایط استفاده از تامارکا</h3>
              </div>
              <button
                onClick={() => setShowTerms(false)}
                aria-label="بستن"
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-ink/80 leading-6">
              <p className="font-semibold text-pine-800">
                خوش آمدید به تامارکا؛ بازار آنلاین خرید و فروش امن در سراسر افغانستان. استفاده شما از این وب‌سایت به معنای پذیرش کامل قوانین زیر است:
              </p>

              <div className="space-y-1.5">
                <h4 className="font-extrabold text-pine-700">۱. نحوه عملکرد و پرداخت امن</h4>
                <p>
                  • تامارکا یک پلتفرم واسطه میان خریداران و فروشندگان است.
                  <br />• مبلغ سفارش خریدار تا زمان تحویل و تأیید سلامت کالا، نزد حساب امن تامارکا به امانت باقی می‌ماند و پس از تحویل موفق (با کسر ۱۰٪ کمیسیون خدمات)، به حساب فروشنده واریز می‌گردد.
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-extrabold text-pine-700">۲. قوانین مربوط به فروشندگان</h4>
                <p>
                  • فروشنده موظف است عکس واقعی، مشخصات دقیق و قیمت نهایی کالا را درج کند.
                  <br />• فروش هرگونه کالای غیرقانونی، ممنوعه، تقلبی و مغایر با قوانین افغانستان اکیداً ممنوع است.
                  <br />• انجام معامله خارج از سیستم پرداخت امن تامارکا ممنوع است و در این صورت تامارکا هیچ مسئولیتی ندارد.
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-extrabold text-pine-700">۳. قوانین مربوط به خریداران</h4>
                <p>
                  • در پرداخت‌های بانکی و موبایلی (حساب‌پی، ام‌پیسه، مای‌مانی و کارت بانکی)، خریدار موظف است تصویر واضح رسید پرداخت را بارگذاری کند.
                  <br />• خریدار موظف است هنگام دریافت کالا سلامت آن را بررسی کرده و حداکثر ظرف ۲۴ ساعت تأیید یا شکایت خود را ثبت نماید.
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-extrabold text-pine-700">۴. ضمانت بازگشت وجه (۱۰۰٪)</h4>
                <p>
                  در صورتی که کالا ارسال نشود، با مشخصات آگهی مغایرت اساسی داشته باشد یا هنگام تحویل شکسته و معیوب باشد، ۱۰۰٪ پول خریدار به حساب او بازگردانده می‌شود.
                </p>
              </div>
              <div className="space-y-1.5">
  <h4 className="font-extrabold text-pine-700">۵. قوانین بخش ملکیت، جایداد و موتر</h4>
  <p>
    • در بخش خرید، فروش و کرایه ملکیت و وسایط نقلیه، تامارکا صرفاً بستر معرفی آگهی است و ارتباط میان خریدار و فروشنده به صورت مستقیم (تماس و واتساپ) برقرار می‌شود.<br />
    • بررسی اسناد شرعی، قباله، جواز سیر، وضعیت فنی و عقد قرارداد رسمی بر عهده طرفین معامله است و تامارکا در این معاملات حضوری مسئولیت مالی یا حقوقی ندارد.
  </p>
</div>

<div className="space-y-1.5">
  <h4 className="font-extrabold text-pine-700">۶. قوانین بخش کاریابی و خدمات (کارگر و کارفرما)</h4>
  <p>
    • در بخش خدمات و کاریابی، ارتباط میان کارفرما و کارجو/استادکار به صورت مستقیم برقرار می‌گردد و توافق بر سر مزد، ساعات کاری و نحوه انجام کار بر عهده طرفین است.<br />
    • کارفرمایان و کارجویان موظف‌اند هنگام مراجعه حضوری، نکات ایمنی و هویتی را بررسی نمایند؛ تامارکا هیچ مسئولیتی در قبال عملکرد، خسارات یا اختلافات میان کارگر و کارفرما ندارد.
  </p>
</div>
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <button
                onClick={() => setShowTerms(false)}
                className="w-full py-2.5 rounded-xl bg-pine-700 hover:bg-pine-800 text-white font-extrabold text-sm transition"
              >
                متوجه شدم و می‌بندم
              </button>
            </div>
          </div>
        </div>
      )}

      <MobileBottomNav
        activeRoute={route.name}
        onNavigateHome={() => navigate('/')}
        onOpenCategories={() => openCategory('all')}
        onAddProduct={addProduct}
        onOpenCart={openCart}
        onOpenAccount={() => (user ? openMyListings() : openAuth())}
      />
    </div>
  );
}

function MobileBottomNav({
  activeRoute,
  onNavigateHome,
  onOpenCategories,
  onAddProduct,
  onOpenCart,
  onOpenAccount,
}: {
  activeRoute: Route['name'];
  onNavigateHome: () => void;
  onOpenCategories: () => void;
  onAddProduct: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}) {
  const { count } = useCart();
  const { user } = useAuth();

  return (
    <nav
      aria-label="منوی پایین"
      className="fixed bottom-0 inset-x-0 lg:hidden bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50 px-2"
    >
      <div className="max-w-md mx-auto h-16 grid grid-cols-5 items-center">
        <button
          onClick={onNavigateHome}
          className={`flex flex-col items-center justify-center gap-1 h-full transition ${
            activeRoute === 'home' ? 'text-pine-600 font-extrabold' : 'text-gray-500 font-medium'
          }`}
        >
          <Home size={21} strokeWidth={activeRoute === 'home' ? 2.5 : 2} />
          <span className="text-[11px]">خانه</span>
        </button>

        <button
          onClick={onOpenCategories}
          className={`flex flex-col items-center justify-center gap-1 h-full transition ${
            activeRoute === 'browse' ? 'text-pine-600 font-extrabold' : 'text-gray-500 font-medium'
          }`}
        >
          <LayoutGrid size={21} strokeWidth={activeRoute === 'browse' ? 2.5 : 2} />
          <span className="text-[11px]">دسته‌بندی‌ها</span>
        </button>

        <div className="flex flex-col items-center justify-center -mt-5">
          <button
            onClick={onAddProduct}
            aria-label="ثبت آگهی"
            className="w-14 h-14 rounded-full bg-amberish-500 hover:bg-amberish-600 text-white shadow-lg shadow-amberish-500/40 border-4 border-white flex items-center justify-center active:scale-90 transition"
          >
            <Plus size={26} strokeWidth={2.8} />
          </button>
          <span className="text-[11px] font-bold text-amberish-600 mt-0.5">ثبت آگهی</span>
        </div>

        <button
          onClick={onOpenCart}
          className={`relative flex flex-col items-center justify-center gap-1 h-full transition ${
            activeRoute === 'cart' ? 'text-pine-600 font-extrabold' : 'text-gray-500 font-medium'
          }`}
        >
          <div className="relative">
            <ShoppingCart size={21} strokeWidth={activeRoute === 'cart' ? 2.5 : 2} />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-amberish-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                {count.toLocaleString('fa-AF')}
              </span>
            )}
          </div>
          <span className="text-[11px]">سبد خرید</span>
        </button>

        <button
          onClick={onOpenAccount}
          className={`flex flex-col items-center justify-center gap-1 h-full transition ${
            activeRoute === 'auth' || activeRoute === 'mylistings'
              ? 'text-pine-600 font-extrabold'
              : 'text-gray-500 font-medium'
          }`}
        >
          <User
            size={21}
            strokeWidth={activeRoute === 'auth' || activeRoute === 'mylistings' ? 2.5 : 2}
          />
          <span className="text-[11px]">{user ? 'آگهی‌های من' : 'حساب من'}</span>
        </button>
      </div>
    </nav>
  );
}

function AccountButton({ onClick, onOpenMyListings }: { onClick: () => void; onOpenMyListings: () => void }) {
  const { user, profile } = useAuth();
  if (!user) {
    return (
      <button
        onClick={onClick}
        aria-label="ورود به حساب"
        className="w-11 h-11 flex items-center justify-center rounded-xl bg-pine-50 border border-pine-100 text-pine-700 shrink-0 active:scale-95 transition hover:bg-pine-100"
      >
        <LogIn size={19} />
      </button>
    );
  }
  return (
    <button
      onClick={onOpenMyListings}
      aria-label="آگهی‌های من"
      className="relative w-11 h-11 flex items-center justify-center rounded-xl bg-pine-600 text-white shrink-0 active:scale-95 transition font-extrabold text-sm"
      title={profile?.seller_name || 'حساب من'}
    >
      {(profile?.seller_name || 'U').trim().charAt(0)}
    </button>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BazarakApp />
      </CartProvider>
    </AuthProvider>
  );
}



