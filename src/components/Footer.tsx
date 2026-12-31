import type { RouteState } from '../types';
import { ALL_CATEGORIES } from '../utils/format';

interface FooterProps {
  onNavigate: (route: RouteState) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-navy-900 text-slate-200 mt-20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="font-display text-2xl font-bold tracking-tight text-white">
              ShopEase
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Thoughtfully curated electronics, fashion, home objects, and clean
              beauty delivered across India with clear pricing in INR.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {ALL_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'shop', category })}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Customer</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop', category: 'All' })}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'cart' })}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Shopping Cart
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'account', accountTab: 'orders' })
                  }
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Order History
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'account', accountTab: 'wishlist' })
                  }
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Wishlist
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Support & Store</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>Free delivery on orders above ₹999</li>
              <li>14-day hassle-free returns</li>
              <li>Cash on Delivery available</li>
              <li>support@shopease.in</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ShopEase Retail Pvt. Ltd. All rights reserved.</p>
          <p>Demo storefront · Prices shown in Indian Rupees (₹)</p>
        </div>
      </div>
    </footer>
  );
}
