import { ArrowRight, RotateCcw, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Category, RouteState } from '../types';
import { ALL_CATEGORIES, CATEGORY_META } from '../utils/format';
import { ProductCard } from './ProductCard';

interface HomePageProps {
  onNavigate: (route: RouteState) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { products } = useStore();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 8);

  const countByCategory = (category: Category) =>
    products.filter((p) => p.category === category).length;

  return (
    <div>
      {/* 1. Split Hero Banner */}
      <section className="border-b border-slate-200 bg-navy-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-4 py-14 sm:px-6 lg:col-span-6 lg:py-20 lg:pr-12 lg:pl-8">
            <p className="text-sm font-semibold text-cta-600">
              Everyday essentials, thoughtfully picked
            </p>
            <h1
              className="mt-3 font-display text-4xl font-bold leading-[1.1] tracking-tight text-navy-900 sm:text-5xl lg:text-[3.4rem]"
              style={{ textWrap: 'balance' }}
            >
              Calm design for modern Indian homes and wardrobes.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Shop curated electronics, breathable fashion, ceramic homeware, and
              botanical skincare. Honest INR pricing, fast nationwide shipping,
              and Cash on Delivery.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'All' })}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-cta-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-cta-600"
              >
                <span>Shop Collection</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href="#categories-section"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById('categories-section')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex min-h-[46px] items-center rounded-lg border border-navy-900/20 bg-white px-6 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50"
              >
                Explore Categories
              </a>
            </div>
          </div>

          <div className="relative min-h-[300px] overflow-hidden bg-[#F1F3F5] lg:col-span-6 lg:min-h-[480px]">
            <img
              src="/src/assets/images/hero_shopease_1798705268311.jpg"
              alt="ShopEase curated studio collection featuring matte navy headphones, ceramic vase, amber skincare serum, and folded linen"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-right"
            />
          </div>
        </div>
      </section>

      {/* 2. Categories Section */}
      <section
        id="categories-section"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Shop by Category
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Four focused departments built around lasting quality.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-cta-600"
          >
            <span>View all {products.length} products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ALL_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            return (
              <button
                key={category}
                type="button"
                onClick={() => onNavigate({ page: 'shop', category })}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4F6F9]">
                  <img
                    src={meta.imageUrl}
                    alt={`${category} category`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-navy-900 group-hover:text-cta-600">
                      {category}
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {countByCategory(category)} items
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{meta.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Products Section */}
      <section className="border-y border-slate-200 bg-navy-50/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Featured Picks
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                Popular essentials ready to ship today.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'All' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-cta-600"
            >
              <span>Browse full catalog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewProduct={(productId) =>
                  onNavigate({ page: 'product', productId })
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Store Promises Row */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <Truck className="h-5 w-5 shrink-0 text-navy-900 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Free Delivery over ₹999
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Tracked doorstep shipping across major Indian pincodes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <Wallet className="h-5 w-5 shrink-0 text-navy-900 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Cash on Delivery
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Pay when your parcel arrives, or test our demo online flow.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <RotateCcw className="h-5 w-5 shrink-0 text-navy-900 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                14-Day Easy Returns
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Simple pickups on unused items in original packaging.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <ShieldCheck className="h-5 w-5 shrink-0 text-navy-900 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Honest Quality Checks
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Every order is packed carefully with warranty details included.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
