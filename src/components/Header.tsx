import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import type { AppPage, RouteState } from '../types';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (route: RouteState) => void;
  onScrollToCategories: () => void;
}

export function Header({
  currentPage,
  onNavigate,
  onScrollToCategories,
}: HeaderProps) {
  const { cartItemCount, openCartDrawer } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: RouteState) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
      active
        ? 'text-navy-900 border-cta-500'
        : 'text-slate-600 border-transparent hover:text-navy-900 hover:border-slate-300'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNav({ page: 'home' });
          }}
          className="font-display text-2xl font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0"
        >
          ShopEase
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleNav({ page: 'home' });
            }}
            className={navLinkClass(currentPage === 'home')}
          >
            Home
          </a>
          <a
            href="#/shop"
            onClick={(e) => {
              e.preventDefault();
              handleNav({ page: 'shop', category: 'All' });
            }}
            className={navLinkClass(currentPage === 'shop' || currentPage === 'product')}
          >
            Shop
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onScrollToCategories();
            }}
            className={navLinkClass(false)}
          >
            Categories
          </button>
          <a
            href="#/account"
            onClick={(e) => {
              e.preventDefault();
              handleNav({ page: 'account', accountTab: 'orders' });
            }}
            className={navLinkClass(currentPage === 'account')}
          >
            Account
          </a>
          <a
            href="#/admin"
            onClick={(e) => {
              e.preventDefault();
              handleNav({ page: 'admin' });
            }}
            className={navLinkClass(currentPage === 'admin')}
          >
            Admin
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Open shopping cart with ${cartItemCount} items`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-cta-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-cta-600 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartItemCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-navy-900 md:hidden hover:bg-slate-50"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                handleNav({ page: 'home' });
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Home
            </a>
            <a
              href="#/shop"
              onClick={(e) => {
                e.preventDefault();
                handleNav({ page: 'shop', category: 'All' });
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Shop
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onScrollToCategories();
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Categories
            </button>
            <a
              href="#/account"
              onClick={(e) => {
                e.preventDefault();
                handleNav({ page: 'account', accountTab: 'orders' });
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Account
            </a>
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                handleNav({ page: 'admin' });
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Admin
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
