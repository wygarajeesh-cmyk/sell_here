import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SEED_ORDERS, SEED_PRODUCTS } from '../data/seedProducts';
import type {
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ShippingAddress,
  UserProfile,
} from '../types';
import {
  calculateShipping,
  generateOrderId,
  generateProductId,
  isApprovedAdmin,
} from '../utils/format';

const STORAGE_KEYS = {
  products: 'shopease_products_v1',
  cart: 'shopease_cart_v1',
  wishlist: 'shopease_wishlist_v1',
  orders: 'shopease_orders_v1',
  user: 'shopease_user_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  userOrders: Order[];
  user: UserProfile | null;
  isCartDrawerOpen: boolean;
  toast: ToastMessage | null;
  cartItemCount: number;
  cartSubtotal: number;
  cartShippingFee: number;
  cartTotal: number;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  signInDemo: (name: string, email: string) => void;
  signOut: () => void;
  placeOrder: (
    shippingAddress: ShippingAddress,
    paymentMethod: PaymentMethod
  ) => { ok: true; order: Order } | { ok: false; error: string };
  addProduct: (
    payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'>
  ) => Product;
  updateProduct: (id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  resetDemoCatalog: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() =>
    readJson<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readJson<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.wishlist, ['kora-anc-headphones', 'nira-vitamin-c-duo'])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readJson<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS)
  );
  const [user, setUser] = useState<UserProfile | null>(() =>
    readJson<UserProfile | null>(STORAGE_KEYS.user, null)
  );
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    writeJson(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.user, user);
  }, [user]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      setToast({ id: Date.now(), message, tone });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);
  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const addToCart = useCallback(
    (productId: string, quantity = 1) => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        showToast('Product is no longer available.', 'error');
        return;
      }
      if (product.stock <= 0) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((item) =>
            item.productId === productId ? { ...item, quantity: nextQty } : item
          );
        }
        return [...prev, { productId, quantity: Math.min(product.stock, quantity) }];
      });
      showToast(`Added ${product.name} to cart`, 'success');
    },
    [products, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? Math.max(1, product.stock) : 99;
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(maxStock, quantity) }
            : item
        )
      );
    },
    [products]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      showToast('Removed item from cart', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('Removed from wishlist', 'info');
          return prev.filter((id) => id !== productId);
        }
        showToast('Saved to wishlist', 'success');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const signInDemo = useCallback(
    (name: string, email: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const uid =
        normalizedEmail === 'priya.sharma@example.com'
          ? 'user-priya-demo'
          : normalizedEmail === 'arjun.mehta@example.com'
          ? 'user-arjun-demo'
          : `user-${normalizedEmail.replace(/[^a-z0-9]/g, '-')}`;
      const profile: UserProfile = {
        uid,
        name: name.trim() || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        isAdmin: isApprovedAdmin(normalizedEmail),
        joinedAt: new Date().toISOString(),
      };
      setUser(profile);
      showToast(
        profile.isAdmin
          ? `Signed in as ${profile.name} (Admin)`
          : `Welcome, ${profile.name}`,
        'success'
      );
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    setUser(null);
    showToast('Signed out', 'info');
  }, [showToast]);

  const cartDetailed = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter((entry): entry is CartItem & { product: Product } => entry !== null);
  }, [cart, products]);

  const cartItemCount = useMemo(
    () => cartDetailed.reduce((sum, item) => sum + item.quantity, 0),
    [cartDetailed]
  );

  const cartSubtotal = useMemo(
    () =>
      cartDetailed.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartDetailed]
  );

  const cartShippingFee = useMemo(
    () => calculateShipping(cartSubtotal),
    [cartSubtotal]
  );

  const cartTotal = cartSubtotal + cartShippingFee;

  const userOrders = useMemo(() => {
    if (!user) return [];
    return orders
      .filter(
        (order) =>
          order.userId === user.uid ||
          order.userEmail.toLowerCase() === user.email.toLowerCase()
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [orders, user]);

  const placeOrder = useCallback(
    (
      shippingAddress: ShippingAddress,
      paymentMethod: PaymentMethod
    ): { ok: true; order: Order } | { ok: false; error: string } => {
      if (cartDetailed.length === 0) {
        return { ok: false, error: 'Your cart is empty.' };
      }

      // Check stock before placing order
      for (const entry of cartDetailed) {
        if (entry.quantity > entry.product.stock) {
          return {
            ok: false,
            error: `Only ${entry.product.stock} unit(s) left for ${entry.product.name}.`,
          };
        }
      }

      const now = new Date().toISOString();
      const order: Order = {
        id: generateOrderId(),
        userId: user ? user.uid : `guest-${shippingAddress.email.toLowerCase()}`,
        userEmail: user ? user.email : shippingAddress.email.trim().toLowerCase(),
        items: cartDetailed.map((entry) => ({
          productId: entry.product.id,
          name: entry.product.name,
          brand: entry.product.brand,
          price: entry.product.price,
          quantity: entry.quantity,
          imageUrl: entry.product.imageUrl,
          artworkKey: entry.product.artworkKey,
          accentTone: entry.product.accentTone,
        })),
        subtotal: cartSubtotal,
        shippingFee: cartShippingFee,
        total: cartTotal,
        paymentMethod,
        paymentStatus:
          paymentMethod === 'cod' ? 'Pending on Delivery' : 'Demo Paid (Simulated)',
        status: 'Placed',
        shippingAddress: {
          ...shippingAddress,
          email: shippingAddress.email.trim().toLowerCase(),
        },
        createdAt: now,
        updatedAt: now,
      };

      // Decrement product stock atomically in state
      setProducts((prev) =>
        prev.map((prod) => {
          const ordered = cartDetailed.find((item) => item.productId === prod.id);
          if (!ordered) return prod;
          return {
            ...prod,
            stock: Math.max(0, prod.stock - ordered.quantity),
            updatedAt: now,
          };
        })
      );

      setOrders((prev) => [order, ...prev]);
      setCart([]);
      showToast(`Order ${order.id} placed successfully`, 'success');
      return { ok: true, order };
    },
    [cartDetailed, cartSubtotal, cartShippingFee, cartTotal, user, showToast]
  );

  const addProduct = useCallback(
    (
      payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'>
    ): Product => {
      const now = new Date().toISOString();
      const newProduct: Product = {
        ...payload,
        id: generateProductId(payload.name),
        rating: 4.5,
        reviewCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`Added ${newProduct.name}`, 'success');
      return newProduct;
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      setProducts((prev) =>
        prev.map((prod) =>
          prod.id === id ? { ...prod, ...updates, updatedAt: now } : prod
        )
      );
      showToast('Product updated', 'success');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((prod) => prod.id !== id));
      setCart((prev) => prev.filter((item) => item.productId !== id));
      setWishlist((prev) => prev.filter((pid) => pid !== id));
      showToast('Product deleted', 'info');
    },
    [showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status, updatedAt: now } : order
        )
      );
      showToast(`Order ${orderId} marked as ${status}`, 'success');
    },
    [showToast]
  );

  const resetDemoCatalog = useCallback(() => {
    setProducts(SEED_PRODUCTS);
    setOrders(SEED_ORDERS);
    showToast('Catalog and demo orders restored', 'info');
  }, [showToast]);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      cart,
      wishlist,
      orders,
      userOrders,
      user,
      isCartDrawerOpen,
      toast,
      cartItemCount,
      cartSubtotal,
      cartShippingFee,
      cartTotal,
      openCartDrawer,
      closeCartDrawer,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      signInDemo,
      signOut,
      placeOrder,
      addProduct,
      updateProduct,
      deleteProduct,
      updateOrderStatus,
      showToast,
      dismissToast,
      resetDemoCatalog,
    }),
    [
      products,
      cart,
      wishlist,
      orders,
      userOrders,
      user,
      isCartDrawerOpen,
      toast,
      cartItemCount,
      cartSubtotal,
      cartShippingFee,
      cartTotal,
      openCartDrawer,
      closeCartDrawer,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      signInDemo,
      signOut,
      placeOrder,
      addProduct,
      updateProduct,
      deleteProduct,
      updateOrderStatus,
      showToast,
      dismissToast,
      resetDemoCatalog,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
