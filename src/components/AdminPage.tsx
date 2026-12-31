import {
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import type {
  Category,
  OrderStatus,
  Product,
  ProductArtworkKey,
  RouteState,
} from '../types';
import {
  ALL_CATEGORIES,
  ORDER_STATUSES,
  formatDate,
  formatINR,
  getOrderStatusStyle,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface AdminPageProps {
  onNavigate: (route: RouteState) => void;
}

const ARTWORK_OPTIONS: { value: ProductArtworkKey; label: string }[] = [
  { value: 'headphones', label: 'Headphones' },
  { value: 'smartwatch', label: 'Smartwatch' },
  { value: 'keyboard', label: 'Mechanical Keyboard' },
  { value: 'speaker', label: 'Portable Speaker' },
  { value: 'overshirt', label: 'Linen Overshirt' },
  { value: 'kurta', label: 'Handloom Kurta' },
  { value: 'tote', label: 'Canvas Tote' },
  { value: 'sneakers', label: 'Knit Sneakers' },
  { value: 'vase_lamp', label: 'Ceramic Vase & Lamp' },
  { value: 'french_press', label: 'French Press' },
  { value: 'cushion_set', label: 'Cushion Set' },
  { value: 'desk_clock', label: 'Wall Clock' },
  { value: 'serum_jar', label: 'Serum & Cream' },
  { value: 'cleanser', label: 'Cleanser Bottle' },
  { value: 'sunscreen', label: 'Sunscreen Tube' },
  { value: 'perfume', label: 'Perfume Bottle' },
];

interface ProductFormState {
  name: string;
  brand: string;
  category: Category;
  price: string;
  mrp: string;
  stock: string;
  featured: boolean;
  description: string;
  artworkKey: ProductArtworkKey;
  accentTone: string;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  brand: '',
  category: 'Electronics',
  price: '',
  mrp: '',
  stock: '10',
  featured: false,
  description: '',
  artworkKey: 'speaker',
  accentTone: '#0F2942',
};

export function AdminPage({ onNavigate }: AdminPageProps) {
  const {
    user,
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    resetDemoCatalog,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const lowStock = products.filter((p) => p.stock <= 5).length;
    return {
      revenue,
      orderCount: orders.length,
      productCount: products.length,
      lowStock,
    };
  }, [orders, products]);

  // Strict RBAC guard: only approved admin accounts may access
  if (!user || !user.isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy-50 text-navy-900">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">
          Admin Access Restricted
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {user
            ? `Your current account (${user.email}) is not on the approved admin list. Sign in with an approved admin account to manage products and orders.`
            : 'Please sign in with an approved admin account to access the ShopEase admin dashboard.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'account', accountTab: 'orders' })}
            className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
          >
            Go to Account Sign In
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      mrp: String(product.mrp),
      stock: String(product.stock),
      featured: product.featured,
      description: product.description,
      artworkKey: product.artworkKey,
      accentTone: product.accentTone,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveProduct = (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const price = Number(form.price);
    const mrp = Number(form.mrp || form.price);
    const stock = Number(form.stock);

    if (form.name.trim().length < 3) {
      setFormError('Product name must be at least 3 characters.');
      return;
    }
    if (form.brand.trim().length < 2) {
      setFormError('Brand name is required.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Enter a valid selling price in INR.');
      return;
    }
    if (!Number.isFinite(mrp) || mrp < price) {
      setFormError('MRP must be equal to or greater than the selling price.');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('Stock must be a non-negative whole number.');
      return;
    }
    if (form.description.trim().length < 10) {
      setFormError('Provide a short product description (10+ characters).');
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        price,
        mrp,
        stock,
        featured: form.featured,
        description: form.description.trim(),
        artworkKey: form.artworkKey,
        accentTone: form.accentTone,
      });
    } else {
      addProduct({
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        price,
        mrp,
        stock,
        featured: form.featured,
        description: form.description.trim(),
        artworkKey: form.artworkKey,
        accentTone: form.accentTone,
        specs: [
          { label: 'Brand', value: form.brand.trim() },
          { label: 'Category', value: form.category },
          { label: 'Warranty', value: 'Standard brand coverage' },
        ],
      });
    }

    setModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as {user.email} · Manage inventory and customer orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={resetDemoCatalog}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restore Demo Data</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-cta-500 px-4 py-2 text-sm font-semibold text-white hover:bg-cta-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Order Revenue</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-navy-900 tabular-nums">
            {formatINR(metrics.revenue)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Orders</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-navy-900 tabular-nums">
            {metrics.orderCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Catalog Products</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-navy-900 tabular-nums">
            {metrics.productCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Low / Out of Stock</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-amber-700 tabular-nums">
            {metrics.lowStock}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'products'
              ? 'border-cta-500 text-navy-900'
              : 'border-transparent text-slate-500 hover:text-navy-900'
          }`}
        >
          Products ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'orders'
              ? 'border-cta-500 text-navy-900'
              : 'border-transparent text-slate-500 hover:text-navy-900'
          }`}
        >
          Orders ({orders.length})
        </button>
      </div>

      {/* Products Table */}
      {activeTab === 'products' && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-navy-50/70 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Price</th>
                <th className="px-4 py-3.5 text-right">Stock</th>
                <th className="px-4 py-3.5">Featured</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200">
                        <ProductVisual
                          imageUrl={product.imageUrl}
                          artworkKey={product.artworkKey}
                          accentTone={product.accentTone}
                          alt={product.name}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy-900">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {product.category}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-navy-900 tabular-nums">
                    {formatINR(product.price)}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right font-medium tabular-nums ${
                      product.stock === 0
                        ? 'text-red-700'
                        : product.stock <= 5
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {product.stock}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {product.featured ? 'Yes' : 'No'}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {confirmDeleteId === product.id ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            deleteProduct(product.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-navy-900 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Orders Table */}
      {activeTab === 'orders' && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          {orders.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-slate-500">
              No customer orders have been placed yet.
            </p>
          ) : (
            <table className="w-full min-w-[780px] divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-navy-50/70 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5 text-right">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy-900 tabular-nums">
                        {order.id}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-navy-900">
                        {order.shippingAddress.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.shippingAddress.city} · {order.userEmail}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      <p className="font-medium text-navy-900">
                        {order.paymentMethod === 'cod' ? 'COD' : 'Demo Online'}
                      </p>
                      <p>{order.paymentStatus}</p>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-navy-900 tabular-nums">
                      {formatINR(order.total)}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${getOrderStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <label htmlFor={`status-${order.id}`} className="sr-only">
                        Update status for {order.id}
                      </label>
                      <select
                        id={`status-${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900 focus:border-navy-900 focus:outline-none"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? 'Edit product' : 'Add new product'}
        >
          <div
            className="fixed inset-0 bg-navy-950/50"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="font-display text-xl font-bold text-navy-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} noValidate className="mt-5 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="adm-name"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Product Name
                  </label>
                  <input
                    id="adm-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="adm-brand"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Brand
                  </label>
                  <input
                    id="adm-brand"
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="adm-category"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Category
                  </label>
                  <select
                    id="adm-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as Category })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  >
                    {ALL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="adm-price"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Selling Price (₹)
                  </label>
                  <input
                    id="adm-price"
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="adm-mrp"
                    className="block text-sm font-medium text-navy-900"
                  >
                    MRP (₹)
                  </label>
                  <input
                    id="adm-mrp"
                    type="number"
                    min={1}
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="adm-stock"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Stock Quantity
                  </label>
                  <input
                    id="adm-stock"
                    type="number"
                    min={0}
                    step={1}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-900 tabular-nums focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="adm-art"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Preview Artwork
                  </label>
                  <select
                    id="adm-art"
                    value={form.artworkKey}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        artworkKey: e.target.value as ProductArtworkKey,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  >
                    {ARTWORK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="adm-desc"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Description
                  </label>
                  <textarea
                    id="adm-desc"
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm({ ...form, featured: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 accent-navy-900"
                    />
                    <span>Show in Featured Picks on homepage</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-cta-500 px-5 py-2 text-sm font-semibold text-white hover:bg-cta-600"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
