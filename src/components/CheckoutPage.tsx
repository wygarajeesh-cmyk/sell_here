import { CheckCircle2, CreditCard, Info, Wallet } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import type { Order, PaymentMethod, Product, RouteState, ShippingAddress } from '../types';
import {
  INDIAN_STATES,
  formatDate,
  formatINR,
  isValidEmail,
  isValidIndianPhone,
  isValidPincode,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CheckoutPageProps {
  onNavigate: (route: RouteState) => void;
}

type FormErrors = Partial<Record<keyof ShippingAddress, string>>;

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const {
    user,
    cart,
    products,
    cartSubtotal,
    cartShippingFee,
    cartTotal,
    placeOrder,
  } = useStore();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.name ?? '',
    phone: '',
    email: user?.email ?? '',
    addressLine: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const items = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: Product } => x !== null);

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-8 w-8 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Order Confirmed
              </h1>
              <p className="text-sm text-slate-600">
                Order <span className="font-semibold text-navy-900 tabular-nums">{confirmedOrder.id}</span> · Placed on {formatDate(confirmedOrder.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 border-y border-slate-200 py-6 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold text-slate-500">
                Delivering to
              </h2>
              <p className="mt-1 text-sm font-semibold text-navy-900">
                {confirmedOrder.shippingAddress.fullName}
              </p>
              <p className="text-sm text-slate-600">
                {confirmedOrder.shippingAddress.addressLine}
              </p>
              <p className="text-sm text-slate-600">
                {confirmedOrder.shippingAddress.city},{' '}
                {confirmedOrder.shippingAddress.state} –{' '}
                {confirmedOrder.shippingAddress.pincode}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Phone: {confirmedOrder.shippingAddress.phone}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-slate-500">
                Payment details
              </h2>
              <p className="mt-1 text-sm font-semibold text-navy-900">
                {confirmedOrder.paymentMethod === 'cod'
                  ? 'Cash on Delivery'
                  : 'Demo Online Payment'}
              </p>
              <p className="text-sm text-slate-600">
                {confirmedOrder.paymentStatus}
              </p>
              <p className="mt-3 text-lg font-bold text-navy-900 tabular-nums">
                Total: {formatINR(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-semibold text-navy-900">Items Ordered</h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {confirmedOrder.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="text-navy-900">
                    {item.name} × <span className="tabular-nums">{item.quantity}</span>
                  </span>
                  <span className="font-medium text-navy-900 tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                onNavigate({ page: 'account', accountTab: 'orders' })
              }
              className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'All' })}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Nothing to check out
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your cart is empty. Add products before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'All' })}
          className="mt-6 rounded-lg bg-cta-500 px-6 py-3 text-sm font-semibold text-white hover:bg-cta-600"
        >
          Go to Shop
        </button>
      </div>
    );
  }

  const updateField = (field: keyof ShippingAddress, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (address.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!isValidIndianPhone(address.phone)) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!isValidEmail(address.email)) {
      next.email = 'Enter a valid email address.';
    }
    if (address.addressLine.trim().length < 8) {
      next.addressLine = 'Please enter house number, street, and locality.';
    }
    if (address.city.trim().length < 2) {
      next.city = 'Enter your city.';
    }
    if (!isValidPincode(address.pincode)) {
      next.pincode = 'Enter a valid 6-digit pincode.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    const result = placeOrder(address, paymentMethod);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }
    setConfirmedOrder(result.order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inputClass = (hasError: boolean) =>
    `mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none ${
      hasError
        ? 'border-red-400 bg-red-50/40 focus:border-red-600'
        : 'border-slate-300 bg-white focus:border-navy-900'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-3xl font-bold text-navy-900">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Complete your delivery address and select a payment option.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12"
      >
        {/* Left: Delivery + Payment */}
        <div className="space-y-8 lg:col-span-7">
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {submitError}
            </div>
          )}

          {/* Delivery Address */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">
              1. Delivery Address
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="co-name"
                  className="block text-sm font-medium text-navy-900"
                >
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={address.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="e.g. Rohan Kulkarni"
                  autoComplete="name"
                  className={inputClass(Boolean(errors.fullName))}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-sm font-medium text-navy-900"
                >
                  Mobile Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={address.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  className={inputClass(Boolean(errors.phone))}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-email"
                  className="block text-sm font-medium text-navy-900"
                >
                  Email Address
                </label>
                <input
                  id="co-email"
                  type="email"
                  value={address.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={inputClass(Boolean(errors.email))}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="co-address"
                  className="block text-sm font-medium text-navy-900"
                >
                  Street Address & Landmark
                </label>
                <input
                  id="co-address"
                  type="text"
                  value={address.addressLine}
                  onChange={(e) => updateField('addressLine', e.target.value)}
                  placeholder="Flat/House No., Street, Area"
                  autoComplete="street-address"
                  className={inputClass(Boolean(errors.addressLine))}
                />
                {errors.addressLine && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.addressLine}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-city"
                  className="block text-sm font-medium text-navy-900"
                >
                  City
                </label>
                <input
                  id="co-city"
                  type="text"
                  value={address.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g. Bengaluru"
                  autoComplete="address-level2"
                  className={inputClass(Boolean(errors.city))}
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-red-600">{errors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-state"
                  className="block text-sm font-medium text-navy-900"
                >
                  State
                </label>
                <select
                  id="co-state"
                  value={address.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className={inputClass(false)}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="co-pincode"
                  className="block text-sm font-medium text-navy-900"
                >
                  Pincode
                </label>
                <input
                  id="co-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => updateField('pincode', e.target.value)}
                  placeholder="6-digit pincode"
                  autoComplete="postal-code"
                  className={inputClass(Boolean(errors.pincode))}
                />
                {errors.pincode && (
                  <p className="mt-1 text-xs text-red-600">{errors.pincode}</p>
                )}
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">
              2. Payment Method
            </h2>

            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-navy-900 bg-navy-50/60'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 h-4 w-4 accent-navy-900"
                />
                <Wallet className="mt-0.5 h-5 w-5 text-navy-900 shrink-0" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold text-navy-900">
                    Cash on Delivery (COD)
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-600">
                    Pay in cash or UPI directly to the courier when your order arrives.
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                  paymentMethod === 'demo_online'
                    ? 'border-navy-900 bg-navy-50/60'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="demo_online"
                  checked={paymentMethod === 'demo_online'}
                  onChange={() => setPaymentMethod('demo_online')}
                  className="mt-1 h-4 w-4 accent-navy-900"
                />
                <CreditCard className="mt-0.5 h-5 w-5 text-navy-900 shrink-0" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold text-navy-900">
                    Demo Online Payment (Simulated — No card details collected)
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-600">
                    Instantly marks this demo order as paid without asking for card numbers, UPI IDs, or bank logins.
                  </span>
                </div>
              </label>
            </div>

            {paymentMethod === 'demo_online' && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
                <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  This is a clearly labelled demo payment option. No real charge is
                  processed and no sensitive payment credentials are collected or stored.
                </span>
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-navy-50/60 p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <ul className="mt-4 divide-y divide-slate-200">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3.5 py-3">
                  <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      artworkKey={product.artworkKey}
                      accentTone={product.accentTone}
                      alt={product.name}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-navy-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Qty {quantity} × {formatINR(product.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-navy-900 tabular-nums">
                    {formatINR(product.price * quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-slate-300 pt-4 text-sm">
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
              <div className="flex justify-between border-t border-slate-300 pt-3 text-base font-bold text-navy-900">
                <dt>Total Payable</dt>
                <dd className="tabular-nums">{formatINR(cartTotal)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              className="mt-6 min-h-[48px] w-full rounded-lg bg-cta-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-cta-600"
            >
              {paymentMethod === 'cod'
                ? `Place COD Order (${formatINR(cartTotal)})`
                : `Complete Demo Payment (${formatINR(cartTotal)})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
