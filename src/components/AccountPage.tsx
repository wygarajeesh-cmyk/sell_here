import {
  ChevronDown,
  ChevronUp,
  Heart,
  LogOut,
  Package,
  Shield,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import type { RouteState } from '../types';
import {
  formatDate,
  formatINR,
  getOrderStatusStyle,
  isValidEmail,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface AccountPageProps {
  initialTab?: 'orders' | 'wishlist';
  onNavigate: (route: RouteState) => void;
}

export function AccountPage({
  initialTab = 'orders',
  onNavigate,
}: AccountPageProps) {
  const {
    user,
    userOrders,
    wishlist,
    products,
    signInDemo,
    signOut,
    addToCart,
    toggleWishlist,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'wishlist'>(initialTab);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleSignInSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!isValidEmail(emailInput)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    signInDemo(nameInput.trim() || emailInput.split('@')[0], emailInput);
    setNameInput('');
    setEmailInput('');
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-50 text-navy-900">
                <User className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-navy-900">
                Sign in to ShopEase
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                View your personal order history, manage your wishlist, and check
                out faster. This workspace uses local browser storage (demo mode)
                since Firebase setup was skipped.
              </p>

              <form onSubmit={handleSignInSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="acc-name"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Full Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="acc-email"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Email Address
                  </label>
                  <input
                    id="acc-email"
                    type="email"
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="you@example.com"
                    required
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none"
                  />
                  {formError && (
                    <p className="mt-1 text-xs text-red-600">{formError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-lg bg-cta-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cta-600"
                >
                  Continue with Demo Account
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-navy-50/70 p-6">
              <h2 className="font-display text-base font-bold text-navy-900">
                Quick Demo Accounts
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Choose a preset account to explore customer order history or the
                protected admin console.
              </p>

              <div className="mt-4 space-y-3">
                <button
                  type="button"
                  onClick={() =>
                    signInDemo('Priya Sharma', 'priya.sharma@example.com')
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-navy-900"
                >
                  <span className="block text-sm font-semibold text-navy-900">
                    Priya Sharma
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Customer · priya.sharma@example.com
                  </span>
                  <span className="mt-1.5 block text-xs text-cta-600 font-medium">
                    Includes 2 sample orders
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    signInDemo('ShopEase Admin', 'admin@shopease.in')
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-navy-900"
                >
                  <div className="flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-navy-900" aria-hidden="true" />
                    <span className="text-sm font-semibold text-navy-900">
                      Store Admin
                    </span>
                  </div>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Approved Admin · admin@shopease.in
                  </span>
                  <span className="mt-1.5 block text-xs text-navy-900 font-medium">
                    Manage products & order statuses
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Profile Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 font-display text-lg font-bold text-white">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-navy-900">
                {user.name}
              </h1>
              {user.isAdmin && (
                <span className="text-xs font-semibold text-cta-600">
                  · Admin Access
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate({ page: 'admin' })}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Open Admin</span>
            </button>
          )}
          <button
            type="button"
            onClick={signOut}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            tab === 'orders'
              ? 'border-cta-500 text-navy-900'
              : 'border-transparent text-slate-500 hover:text-navy-900'
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">Orders ({userOrders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('wishlist')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            tab === 'wishlist'
              ? 'border-cta-500 text-navy-900'
              : 'border-transparent text-slate-500 hover:text-navy-900'
          }`}
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">
            Wishlist ({wishlistProducts.length})
          </span>
        </button>
      </div>

      {/* Order History */}
      {tab === 'orders' && (
        <div className="mt-6">
          {userOrders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
              <Package
                className="mx-auto h-10 w-10 text-slate-300"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-display text-lg font-semibold text-navy-900">
                No orders yet
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Orders placed with {user.email} will appear here privately.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'All' })}
                className="mt-6 rounded-lg bg-cta-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cta-600"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {userOrders.map((order) => {
                const isOpen = expandedOrderId === order.id;
                return (
                  <article
                    key={order.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedOrderId(isOpen ? null : order.id)
                      }
                      aria-expanded={isOpen}
                      className="flex w-full flex-col gap-3 p-5 text-left transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-display text-base font-bold text-navy-900 tabular-nums">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${getOrderStatusStyle(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 tabular-nums">
                          {formatDate(order.createdAt)} ·{' '}
                          {order.items.reduce((s, i) => s + i.quantity, 0)} item(s) ·{' '}
                          {order.paymentMethod === 'cod'
                            ? 'Cash on Delivery'
                            : 'Demo Online Payment'}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-base font-bold text-navy-900 tabular-nums">
                          {formatINR(order.total)}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5 text-slate-400" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-slate-400" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-200 bg-navy-50/40 p-5">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                          <ul className="divide-y divide-slate-200 md:col-span-8">
                            {order.items.map((item) => (
                              <li
                                key={item.productId}
                                className="flex items-center gap-3.5 py-2.5"
                              >
                                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                                  <ProductVisual
                                    imageUrl={item.imageUrl}
                                    artworkKey={item.artworkKey}
                                    accentTone={item.accentTone}
                                    alt={item.name}
                                    className="h-full w-full"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-medium text-navy-900">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-slate-500 tabular-nums">
                                    Qty {item.quantity} × {formatINR(item.price)}
                                  </p>
                                </div>
                                <span className="text-sm font-semibold text-navy-900 tabular-nums">
                                  {formatINR(item.price * item.quantity)}
                                </span>
                              </li>
                            ))}
                          </ul>

                          <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600 md:col-span-4">
                            <p className="font-semibold text-navy-900">
                              Shipping Address
                            </p>
                            <p className="mt-1.5 font-medium text-navy-900">
                              {order.shippingAddress.fullName}
                            </p>
                            <p>{order.shippingAddress.addressLine}</p>
                            <p>
                              {order.shippingAddress.city},{' '}
                              {order.shippingAddress.state} –{' '}
                              {order.shippingAddress.pincode}
                            </p>
                            <p className="mt-1 tabular-nums">
                              Phone: {order.shippingAddress.phone}
                            </p>
                            <p className="mt-3 border-t border-slate-100 pt-2 font-medium text-navy-900">
                              {order.paymentStatus}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Wishlist */}
      {tab === 'wishlist' && (
        <div className="mt-6">
          {wishlistProducts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
              <Heart
                className="mx-auto h-10 w-10 text-slate-300"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-display text-lg font-semibold text-navy-900">
                Your wishlist is empty
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Tap the heart icon on any product to save it here for later.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'All' })}
                className="mt-6 rounded-lg bg-cta-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cta-600"
              >
                Explore Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {wishlistProducts.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'product', productId: product.id })
                    }
                    className="aspect-[4/3] w-full overflow-hidden bg-[#F4F6F9]"
                  >
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      artworkKey={product.artworkKey}
                      accentTone={product.accentTone}
                      alt={product.name}
                      className="h-full w-full"
                    />
                  </button>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs text-slate-500">
                      {product.brand} · {product.category}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-navy-900">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-base font-bold text-navy-900 tabular-nums">
                      {formatINR(product.price)}
                    </p>
                    <div className="mt-auto flex items-center gap-2 pt-4">
                      <button
                        type="button"
                        disabled={product.stock <= 0}
                        onClick={() => addToCart(product.id, 1)}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-cta-500 px-3 py-2 text-xs font-semibold text-white hover:bg-cta-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {product.stock <= 0 ? 'Out of stock' : 'Move to Cart'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
