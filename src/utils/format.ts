import type { Category, OrderStatus } from '../types';

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;

export const APPROVED_ADMIN_EMAILS = [
  'admin@shopease.in',
  'wygarajeesh@gmail.com',
];

export const ALL_CATEGORIES: Category[] = [
  'Electronics',
  'Fashion',
  'Home',
  'Beauty',
];

export const ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function generateOrderId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `SE-${num}`;
}

export function generateProductId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${slug || 'product'}-${suffix}`;
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 && /^[6-9]/.test(digits);
}

export function isValidPincode(pin: string): boolean {
  return /^\d{6}$/.test(pin.trim());
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isApprovedAdmin(email: string): boolean {
  return APPROVED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function getStockLabel(stock: number): {
  text: string;
  tone: 'in' | 'low' | 'out';
} {
  if (stock <= 0) return { text: 'Out of stock', tone: 'out' };
  if (stock <= 5) return { text: `Only ${stock} left`, tone: 'low' };
  return { text: 'In stock', tone: 'in' };
}

export function getOrderStatusStyle(status: OrderStatus): string {
  switch (status) {
    case 'Delivered':
      return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    case 'Shipped':
      return 'text-sky-800 bg-sky-50 border-sky-200';
    case 'Packed':
    case 'Confirmed':
      return 'text-navy-900 bg-navy-50 border-navy-100';
    case 'Cancelled':
      return 'text-red-700 bg-red-50 border-red-200';
    case 'Placed':
    default:
      return 'text-amber-800 bg-amber-50 border-amber-200';
  }
}

export const CATEGORY_META: Record<
  Category,
  { tagline: string; imageUrl: string }
> = {
  Electronics: {
    tagline: 'Audio, wearables & desk tech',
    imageUrl: '/src/assets/images/cat_electronics_1798705267309.jpg',
  },
  Fashion: {
    tagline: 'Breathable linen & daily essentials',
    imageUrl: '/src/assets/images/cat_fashion_1798705267595.jpg',
  },
  Home: {
    tagline: 'Ceramics, lighting & living objects',
    imageUrl: '/src/assets/images/cat_home_1798705269161.jpg',
  },
  Beauty: {
    tagline: 'Botanical skincare & everyday care',
    imageUrl: '/src/assets/images/cat_beauty_1798705269308.jpg',
  },
};
