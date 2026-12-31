import { CheckCircle2, Info, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AccountPage } from './components/AccountPage';
import { AdminPage } from './components/AdminPage';
import { CartDrawer } from './components/CartDrawer';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ShopPage } from './components/ShopPage';
import { StoreProvider, useStore } from './context/StoreContext';
import type { Category, RouteState } from './types';
import { ALL_CATEGORIES } from './utils/format';

function parseHash(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { page: 'home' };

  const [pathPart, queryPart] = cleaned.split('?');
  const params = new URLSearchParams(queryPart || '');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments[0] === 'shop') {
    const rawCat = params.get('category');
    const category: Category | 'All' =
      rawCat && ALL_CATEGORIES.includes(rawCat as Category)
        ? (rawCat as Category)
        : 'All';
    return {
      page: 'shop',
      category,
      searchQuery: params.get('q') || '',
    };
  }
  if (segments[0] === 'product' && segments[1]) {
    return { page: 'product', productId: decodeURIComponent(segments[1]) };
  }
  if (segments[0] === 'cart') {
    return { page: 'cart' };
  }
  if (segments[0] === 'checkout') {
    return { page: 'checkout' };
  }
  if (segments[0] === 'account') {
    const tab = params.get('tab') === 'wishlist' ? 'wishlist' : 'orders';
    return { page: 'account', accountTab: tab };
  }
  if (segments[0] === 'admin') {
    return { page: 'admin' };
  }
  return { page: 'home' };
}

function buildHash(route: RouteState): string {
  switch (route.page) {
    case 'shop': {
      const params = new URLSearchParams();
      if (route.category && route.category !== 'All') {
        params.set('category', route.category);
      }
      if (route.searchQuery) {
        params.set('q', route.searchQuery);
      }
      const qs = params.toString();
      return qs ? `#/shop?${qs}` : '#/shop';
    }
    case 'product':
      return `#/product/${encodeURIComponent(route.productId || '')}`;
    case 'cart':
      return '#/cart';
    case 'checkout':
      return '#/checkout';
    case 'account':
      return route.accountTab === 'wishlist'
        ? '#/account?tab=wishlist'
        : '#/account';
    case 'admin':
      return '#/admin';
    case 'home':
    default:
      return '#/';
  }
}

function ToastBanner() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-slate-200 bg-navy-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
    >
      {toast.tone === 'success' ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
      ) : (
        <Info className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-slate-300 hover:text-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function AppShell() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseHash(window.location.hash)
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: RouteState) => {
    const nextHash = buildHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToCategories = useCallback(() => {
    if (route.page === 'home') {
      document
        .getElementById('categories-section')
        ?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate({ page: 'home' });
    window.setTimeout(() => {
      document
        .getElementById('categories-section')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  }, [route.page, navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-navy-900">
      <Header
        currentPage={route.page}
        onNavigate={navigate}
        onScrollToCategories={handleScrollToCategories}
      />

      <main className="flex-1">
        {route.page === 'home' && <HomePage onNavigate={navigate} />}
        {route.page === 'shop' && (
          <ShopPage
            initialCategory={route.category}
            initialQuery={route.searchQuery}
            onNavigate={navigate}
          />
        )}
        {route.page === 'product' && route.productId && (
          <ProductDetailPage
            productId={route.productId}
            onNavigate={navigate}
          />
        )}
        {route.page === 'cart' && <CartPage onNavigate={navigate} />}
        {route.page === 'checkout' && <CheckoutPage onNavigate={navigate} />}
        {route.page === 'account' && (
          <AccountPage initialTab={route.accountTab} onNavigate={navigate} />
        )}
        {route.page === 'admin' && <AdminPage onNavigate={navigate} />}
      </main>

      <Footer onNavigate={navigate} />
      <CartDrawer onNavigate={navigate} />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
