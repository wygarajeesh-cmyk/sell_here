import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import type { Category, RouteState } from '../types';
import { ALL_CATEGORIES, formatINR } from '../utils/format';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  initialCategory?: Category | 'All';
  initialQuery?: string;
  onNavigate: (route: RouteState) => void;
}

type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'name-asc';

const MAX_PRICE_DEFAULT = 10000;

export function ShopPage({
  initialCategory = 'All',
  initialQuery = '',
  onNavigate,
}: ShopPageProps) {
  const { products } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_DEFAULT);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // Brief initial loading skeleton for smooth catalog transition
  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, []);

  const catalogMaxPrice = useMemo(() => {
    const highest = Math.max(...products.map((p) => p.price), MAX_PRICE_DEFAULT);
    return Math.ceil(highest / 500) * 500;
  }, [products]);

  const effectiveMaxPrice = maxPrice > catalogMaxPrice ? catalogMaxPrice : maxPrice;

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (product.price > effectiveMaxPrice) {
        return false;
      }
      if (inStockOnly && product.stock <= 0) {
        return false;
      }
      if (query) {
        const haystack =
          `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return sorted;
  }, [products, selectedCategory, effectiveMaxPrice, inStockOnly, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    searchQuery.trim() !== '' ||
    effectiveMaxPrice < catalogMaxPrice ||
    inStockOnly ||
    sortBy !== 'featured';

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setMaxPrice(catalogMaxPrice);
    setInStockOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
            {selectedCategory === 'All' ? 'All Products' : selectedCategory}
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <label htmlFor="shop-search" className="sr-only">
            Search products
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="shop-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product or brand..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-navy-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-navy-50/50 p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by category"
        >
          {(['All', ...ALL_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-navy-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:text-navy-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Price, Stock, Sort */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <label
              htmlFor="price-range"
              className="text-xs font-medium text-slate-700 whitespace-nowrap tabular-nums"
            >
              Up to {formatINR(effectiveMaxPrice)}
            </label>
            <input
              id="price-range"
              type="range"
              min={500}
              max={catalogMaxPrice}
              step={250}
              value={effectiveMaxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="h-1.5 w-28 accent-cta-500 cursor-pointer"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-navy-900"
            />
            <span>In stock only</span>
          </label>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-navy-900 focus:border-navy-900 focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-cta-600 hover:underline whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Product Grid / Skeleton / Empty */}
      {isLoading ? (
        <div
          className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          aria-busy="true"
          aria-label="Loading products"
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-slate-100" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                <div className="h-5 w-20 animate-pulse rounded bg-slate-100" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <h2 className="font-display text-xl font-semibold text-navy-900">
            No matching products found
          </h2>
          <p className="mt-2 max-w-sm text-sm text-slate-500">
            Try clearing your search or raising the maximum price filter to see
            more items.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-lg bg-cta-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cta-600"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewProduct={(productId) =>
                onNavigate({ page: 'product', productId })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
