import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import type { Product, RouteState } from '../types';
import { FREE_SHIPPING_THRESHOLD, formatINR } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  onNavigate: (route: RouteState) => void;
}

export function CartDrawer({ onNavigate }: CartDrawerProps) {
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    cart,
    products,
    cartItemCount,
    cartSubtotal,
    cartShippingFee,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCartDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartDrawerOpen, closeCartDrawer]);

  if (!isCartDrawerOpen) return null;

  const items = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: Product } => x !== null);

  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const freeShippingProgress = Math.min(
    100,
    (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  const goTo = (route: RouteState) => {
    closeCartDrawer();
    onNavigate(route);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div
        className="fixed inset-0 bg-navy-950/45 transition-opacity"
        onClick={closeCartDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-navy-900 tabular-nums">
            Shopping Cart ({cartItemCount})
          </h2>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Close cart drawer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-slate-200 bg-navy-50 px-6 py-3">
            <p className="text-xs font-medium text-navy-900">
              {amountToFreeShipping === 0
                ? 'You unlocked free delivery across India.'
                : `Add ${formatINR(amountToFreeShipping)} more for free delivery.`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-cta-500 transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-navy-50 text-navy-900">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-navy-900">
                Your cart is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                Explore our curated collection of electronics, fashion, home, and
                beauty essentials.
              </p>
              <button
                type="button"
                onClick={() => goTo({ page: 'shop', category: 'All' })}
                className="mt-6 rounded-lg bg-cta-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cta-600"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-4 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      goTo({ page: 'product', productId: product.id })
                    }
                    className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200"
                    aria-label={`View ${product.name}`}
                  >
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      artworkKey={product.artworkKey}
                      accentTone={product.accentTone}
                      alt={product.name}
                      className="h-full w-full"
                    />
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">{product.brand}</p>
                        <button
                          type="button"
                          onClick={() =>
                            goTo({ page: 'product', productId: product.id })
                          }
                          className="text-left text-sm font-semibold text-navy-900 hover:text-cta-600 line-clamp-1"
                        >
                          {product.name}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center rounded-lg border border-slate-200">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(product.id, quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center text-navy-900 hover:bg-slate-50"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(product.id, quantity + 1)
                          }
                          disabled={quantity >= product.stock}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center text-navy-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-navy-900 tabular-nums">
                        {formatINR(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-white px-6 py-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-medium text-navy-900 tabular-nums">
                  {formatINR(cartSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery</dt>
                <dd className="font-medium text-navy-900 tabular-nums">
                  {cartShippingFee === 0 ? 'Free' : formatINR(cartShippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-navy-900">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatINR(cartTotal)}</dd>
              </div>
            </dl>

            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => goTo({ page: 'checkout' })}
                className="min-h-[44px] w-full rounded-lg bg-cta-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cta-600"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => goTo({ page: 'cart' })}
                className="min-h-[40px] w-full rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-slate-50"
              >
                View Full Cart
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
