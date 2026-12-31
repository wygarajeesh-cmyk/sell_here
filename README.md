# ShopEase

A clean, modern, responsive online shopping storefront built with **React**, **TypeScript**, and **Tailwind CSS**, featuring prices in Indian Rupees (`₹`).

## Features

- **Home Storefront**: Responsive navigation bar, split hero showcase, 4 category cards (`Electronics`, `Fashion`, `Home`, `Beauty`), featured products grid, and service promise row.
- **Product Listing (`#/shop`)**: Live search by product/brand/category, category filter tabs, price range slider, in-stock filter, sorting (Featured, Price Low→High, Price High→Low, Highest Rated, Name A→Z), loading skeletons, and empty states.
- **Product Details (`#/product/:id`)**: Image gallery switcher, brand/rating metadata, INR pricing with MRP comparison, stock indicator, specification table, quantity selector, wishlist toggle, and related products.
- **Shopping Cart**: Both a slide-over **Cart Drawer** and dedicated `#/cart` page with add/remove/quantity controls capped by stock, free delivery progress (`₹999` threshold), and live total calculation.
- **Checkout (`#/checkout`)**: Validated Indian delivery address form (name, 10-digit mobile, email, address, city, state, 6-digit pincode), itemized summary, **Cash on Delivery**, and a clearly labelled **Demo Online Payment** that collects no card details. Generates an order confirmation receipt and decrements inventory.
- **Account (`#/account`)**: Local demo sign-in, private **Order History** (showing only the signed-in user's orders), and **Wishlist** management.
- **Admin Console (`#/admin`)**: Protected route accessible only to approved admin emails (`admin@shopease.in`, `wygarajeesh@gmail.com`). Includes summary KPIs, full **Add / Edit / Delete** product management, and live **Order Status** updates (`Placed`, `Confirmed`, `Packed`, `Shipped`, `Delivered`, `Cancelled`).

## Persistence Note

Because Firebase setup was declined for this workspace, ShopEase currently persists products, cart items, wishlist entries, demo accounts, and orders in **`localStorage`**.

To inspect the reference security rules intended for Cloud Firestore, see [`firestore.rules`](./firestore.rules):
- Users can only `get` or `list` their own orders (`resource.data.userId == request.auth.uid`).
- Only verified accounts listed in `/admins/{uid}` can create, update, or delete products or update order statuses.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Environment Variables

See `.env.example` for optional runtime variables. Never commit API secrets or service account credentials to frontend `VITE_*` variables.

## Folder Structure

```text
src/
  components/
    AccountPage.tsx       # Demo sign-in, order history & wishlist
    AdminPage.tsx         # Protected product CRUD & order status console
    CartDrawer.tsx        # Slide-over shopping cart drawer
    CartPage.tsx          # Full cart view
    CheckoutPage.tsx      # Validated checkout + order confirmation
    Footer.tsx            # Deep-blue site footer
    Header.tsx            # Sticky 3-zone top bar & mobile menu
    HomePage.tsx          # Hero, categories, featured picks & promises
    ProductCard.tsx       # Uniform product card
    ProductDetailPage.tsx # Gallery, specs, quantity & related products
    ProductVisual.tsx     # Studio photography + inline SVG artwork renderer
    ShopPage.tsx          # Search, category/price filters & sorting
  context/
    StoreContext.tsx      # Persistent store state via localStorage
  data/
    seedProducts.ts       # 16 curated sample products & 3 demo orders
  types/
    index.ts              # Shared TypeScript interfaces
  utils/
    format.ts             # INR formatting, validators & constants
  App.tsx                 # Hash router & layout shell
  index.css               # Tailwind v4 theme tokens & base styles
  main.tsx                # Entry point
firestore.rules           # Reference Firestore security rules
```

## Demo Accounts

- **Customer**: `priya.sharma@example.com` (includes 2 sample orders)
- **Admin**: `admin@shopease.in` (approved admin access)
