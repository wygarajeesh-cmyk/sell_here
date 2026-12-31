import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { formatINR, getStockLabel } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onViewProduct: (productId: string) => void;
}

export function ProductCard({ product, onViewProduct }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const stockMeta = getStockLabel(product.stock);
  const hasDiscount = product.mrp > product.price;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F6F9]">
        <button
          type="button"
          onClick={() => onViewProduct(product.id)}
          aria-label={`View details for ${product.name}`}
          className="block h-full w-full text-left"
        >
          <ProductVisual
            imageUrl={product.imageUrl}
            artworkKey={product.artworkKey}
            accentTone={product.accentTone}
            alt={product.name}
            className="h-full w-full"
          />
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
            wishlisted
              ? 'border-cta-500 bg-cta-500 text-white'
              : 'border-slate-200 bg-white/95 text-navy-900 hover:border-slate-300 hover:bg-white'
          }`}
        >
          <Heart
            className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="truncate font-medium">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{product.category}</span>
        </div>

        <h3 className="mt-1.5 text-base font-semibold leading-snug text-navy-900">
          <button
            type="button"
            onClick={() => onViewProduct(product.id)}
            className="text-left transition-colors hover:text-cta-600 line-clamp-2"
          >
            {product.name}
          </button>
        </h3>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-[17px] font-bold text-navy-900 tabular-nums">
            {formatINR(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through tabular-nums">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span
            className={
              stockMeta.tone === 'out'
                ? 'font-medium text-red-700'
                : stockMeta.tone === 'low'
                ? 'font-medium text-amber-700'
                : 'text-emerald-700'
            }
          >
            {stockMeta.text}
          </span>
          <span className="text-slate-500 tabular-nums">
            {product.rating.toFixed(1)} ★ ({product.reviewCount})
          </span>
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product.id, 1)}
            className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              product.stock <= 0
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-cta-500 text-white hover:bg-cta-600'
            }`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>{product.stock <= 0 ? 'Out of stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
