import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import type { RouteState } from '../types';
import { formatINR, getStockLabel } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ProductDetailPageProps {
  productId: string;
  onNavigate: (route: RouteState) => void;
}

export function ProductDetailPage({
  productId,
  onNavigate,
}: ProductDetailPageProps) {
  const { products, addToCart, toggleWishlist, isWishlisted, openCartDrawer } =
    useStore();
  const [quantity, setQuantity] = useState(1);
  const [activeAngle, setActiveAngle] = useState(0);

  const product = products.find((p) => p.id === productId);

  useEffect(() => {
    setQuantity(1);
    setActiveAngle(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This item may have been removed from the catalog.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'All' })}
          className="mt-6 rounded-lg bg-cta-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cta-600"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const stockMeta = getStockLabel(product.stock);
  const discountPercent =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const galleryViews = [
    { label: 'Studio view', imageClass: '' },
    { label: 'Close-up', imageClass: 'scale-110' },
  ];

  const handleAddAndBuy = () => {
    addToCart(product.id, quantity);
    openCartDrawer();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'All' })}
          className="inline-flex items-center gap-1 font-medium text-navy-900 hover:text-cta-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Shop</span>
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: product.category })}
          className="hover:text-navy-900"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="truncate text-slate-700">{product.name}</span>
      </nav>

      {/* Main Split Module */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Gallery */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F4F6F9]">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ProductVisual
                imageUrl={product.imageUrl}
                artworkKey={product.artworkKey}
                accentTone={product.accentTone}
                alt={`${product.name} — ${galleryViews[activeAngle].label}`}
                className={`h-full w-full transition-transform duration-300 ${galleryViews[activeAngle].imageClass}`}
              />
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            {galleryViews.map((view, idx) => (
              <button
                key={view.label}
                type="button"
                onClick={() => setActiveAngle(idx)}
                className={`overflow-hidden rounded-lg border p-1 transition-colors ${
                  activeAngle === idx
                    ? 'border-navy-900 bg-white'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="h-16 w-20 overflow-hidden rounded">
                  <ProductVisual
                    imageUrl={product.imageUrl}
                    artworkKey={product.artworkKey}
                    accentTone={product.accentTone}
                    alt={view.label}
                    className={`h-full w-full ${view.imageClass}`}
                  />
                </div>
                <span className="mt-1 block text-center text-[11px] font-medium text-slate-600">
                  {view.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:sticky lg:top-24">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {product.rating.toFixed(1)} ★ ({product.reviewCount} reviews)
              </span>
            </div>

            <h1 className="mt-2 font-display text-2xl font-bold leading-tight text-navy-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-navy-900 tabular-nums">
                {formatINR(product.price)}
              </span>
              {discountPercent > 0 && (
                <>
                  <span className="text-base text-slate-400 line-through tabular-nums">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="text-sm font-semibold text-emerald-700 tabular-nums">
                    Save {discountPercent}%
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">Inclusive of all taxes</p>

            <div className="mt-4 flex items-center gap-2 text-sm font-medium">
              <Check
                className={`h-4 w-4 ${
                  stockMeta.tone === 'out'
                    ? 'hidden'
                    : stockMeta.tone === 'low'
                    ? 'text-amber-600'
                    : 'text-emerald-600'
                }`}
                aria-hidden="true"
              />
              <span
                className={
                  stockMeta.tone === 'out'
                    ? 'text-red-700'
                    : stockMeta.tone === 'low'
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }
              >
                {stockMeta.text}
                {product.stock > 5 ? ` (${product.stock} units available)` : ''}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>

            {/* Quantity & Actions */}
            <div className="mt-6 space-y-3 border-t border-slate-200 pt-6">
              {product.stock > 0 && (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-navy-900">
                    Quantity
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-10 w-10 items-center justify-center text-navy-900 hover:bg-slate-50"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock, q + 1))
                      }
                      disabled={quantity >= product.stock}
                      aria-label="Increase quantity"
                      className="flex h-10 w-10 items-center justify-center text-navy-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleAddAndBuy}
                  className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-colors ${
                    product.stock <= 0
                      ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                      : 'bg-cta-500 text-white hover:bg-cta-600'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={wishlisted}
                  className={`inline-flex min-h-[46px] w-12 items-center justify-center rounded-lg border transition-colors ${
                    wishlisted
                      ? 'border-cta-500 bg-cta-50 text-cta-600'
                      : 'border-slate-300 bg-white text-navy-900 hover:bg-slate-50'
                  }`}
                >
                  <Heart
                    className={`h-5 w-5 ${wishlisted ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Specs */}
            <div className="mt-6 border-t border-slate-200 pt-6">
              <h2 className="text-sm font-semibold text-navy-900">
                Specifications
              </h2>
              <dl className="mt-3 divide-y divide-slate-100 text-sm">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between py-2.5 gap-4"
                  >
                    <dt className="text-slate-500">{spec.label}</dt>
                    <dd className="text-right font-medium text-navy-900">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Fulfillment note */}
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200 pt-5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-navy-900 shrink-0" aria-hidden="true" />
                <span>Free delivery over ₹999</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-navy-900 shrink-0" aria-hidden="true" />
                <span>14-day easy returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-slate-200 pt-12">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              More in {product.category}
            </h2>
            <button
              type="button"
              onClick={() =>
                onNavigate({ page: 'shop', category: product.category })
              }
              className="text-sm font-semibold text-navy-900 hover:text-cta-600"
            >
              View category
            </button>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onViewProduct={(id) => onNavigate({ page: 'product', productId: id })}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
