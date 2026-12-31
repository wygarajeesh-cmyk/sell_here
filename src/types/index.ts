export type Category = 'Electronics' | 'Fashion' | 'Home' | 'Beauty';

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'cod' | 'demo_online';

export type ProductArtworkKey =
  | 'headphones'
  | 'smartwatch'
  | 'keyboard'
  | 'speaker'
  | 'overshirt'
  | 'kurta'
  | 'tote'
  | 'sneakers'
  | 'vase_lamp'
  | 'french_press'
  | 'cushion_set'
  | 'desk_clock'
  | 'serum_jar'
  | 'cleanser'
  | 'sunscreen'
  | 'perfume';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  mrp: number;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  description: string;
  specs: ProductSpec[];
  imageUrl?: string;
  artworkKey: ProductArtworkKey;
  accentTone: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  artworkKey: ProductArtworkKey;
  accentTone: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending on Delivery' | 'Demo Paid (Simulated)';
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  isAdmin: boolean;
  joinedAt: string;
}

export type AppPage =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'admin';

export interface RouteState {
  page: AppPage;
  productId?: string;
  category?: Category | 'All';
  searchQuery?: string;
  accountTab?: 'orders' | 'wishlist';
}
