import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, RouteState } from '../types';
import { FREE_SHIPPING_THRESHOLD, formatINR } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartPageProps {
  onNavigate: (route: RouteState) => void;
}

export function CartPage({ onNavigate }: CartPageProps) {
  const {
    cart,
    products,
    cartSubtotal,
    cartShippingFee,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const items = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: Product } => x !== null);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-50 text-navy-900">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add a few items from our storefront to see them here.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'All' })}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-cta-500 px-6 py-3 text-sm font-semibold text-white hover:bg-cta-600"
        >
          <span>Explore Products</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const amountToFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {amountToFree === 0
              ? 'Your order qualifies for free delivery.'
              : `Add ${formatINR(amountToFree)} more for free delivery.`}
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm font-medium text-slate-500 hover:text-red-600"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Item List */}
        <div className="lg:col-span-8">
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {items.map(({ product, quantity }) => (
              <li
                key={product.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
              >
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'product', productId: product.id })
                  }
                  className="h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-slate-200"
                >
                  <ProductVisual
                    imageUrl={product.imageUrl}
                    artworkKey={product.artworkKey}
                    accentTone={product.accentTone}
                    alt={product.name}
                    className="h-full w-full"
                  />
                </button>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500">
                    {product.brand} · {product.category}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'product', productId: product.id })
                    }
                    className="mt-0.5 text-left font-display text-base font-semibold text-navy-900 hover:text-cta-600"
                  >
                    {product.name}
                  </button>
                  <p className="mt-1 text-sm text-slate-600 tabular-nums">
                    {formatINR(product.price)} each
                  </p>
                </div>

                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(product.id, quantity - 1)
                      }
                      aria-label={`Decrease quantity of ${product.name}`}
                      className="flex h-9 w-9 items-center justify-center text-navy-900 hover:bg-slate-50"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(product.id, quantity + 1)
                      }
                      disabled={quantity >= product.stock}
                      aria-label={`Increase quantity of ${product.name}`}
                      className="flex h-9 w-9 items-center justify-center text-navy-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="w-24 text-right text-base font-bold text-navy-900 tabular-nums">
                    {formatINR(product.price * quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-navy-50/60 p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Order Summary
            </h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-medium text-navy-900 tabular-nums">
                  {formatINR(cartSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Shipping</dt>
                <dd className="font-medium text-navy-900 tabular-nums">
                  {cartShippingFee === 0 ? 'Free' : formatINR(cartShippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Taxes (included)</dt>
                <dd className="text-slate-500">GST included</dd>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-3 text-base font-bold text-navy-900">
                <dt>Total Payable</dt>
                <dd className="tabular-nums">{formatINR(cartTotal)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'checkout' })}
              className="mt-6 min-h-[46px] w-full rounded-lg bg-cta-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-cta-600"
            >
              Proceed to Checkout
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'All' })}
              className="mt-3 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
