import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Category, Product } from '../types/store';
import { formatETB, getEffectivePrice } from '../utils/format';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  title: string;
  subtitle: string;
  products: Product[];
  categories: Category[];
  wishlistIds: string[];
  searchQuery: string;
  selectedCategory: string;
  onSearchChange: (q: string) => void;
  onSelectCategory: (cat: string) => void;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product, color: string) => void;
  onToggleWishlist: (productId: string) => void;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'bestsellers';

export function CatalogView({
  title,
  subtitle,
  products,
  categories,
  wishlistIds,
  searchQuery,
  selectedCategory,
  onSearchChange,
  onSelectCategory,
  onViewProduct,
  onAddToCart,
  onToggleWishlist,
}: CatalogViewProps) {
  const [maxPrice, setMaxPrice] = useState<number>(35000);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const visibleCategories = useMemo(() => categories, [categories]);

  const maxCatalogPrice = useMemo(() => {
    const highest = Math.max(
      35000,
      ...products.map((p) => getEffectivePrice(p.price, p.discountPrice))
    );
    return Math.ceil(highest / 1000) * 1000;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;

      const price = getEffectivePrice(p.price, p.discountPrice);
      if (price > maxPrice) return false;

      if (q) {
        const hay = `${p.name} ${p.category} ${p.description} ${p.material}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = getEffectivePrice(a.price, a.discountPrice);
      const priceB = getEffectivePrice(b.price, b.discountPrice);
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'bestsellers') {
        return Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller));
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [products, selectedCategory, maxPrice, searchQuery, sortBy]);

  const resetFilters = () => {
    onSearchChange('');
    onSelectCategory('all');
    setMaxPrice(maxCatalogPrice);
    setSortBy('newest');
  };

  return (
    <div className="mx-auto max-w-[1360px] px-6 sm:px-10 py-12 md:py-16">
      {/* Header */}
      <div className="pb-8 border-b border-[#E8DFD3] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
            FAFI DESIGN Catalog
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#24211F]">
            {title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#24211F]/70 max-w-2xl">
            {subtitle}
          </p>
        </div>
        <p className="text-xs text-[#24211F]/60 tabular-nums shrink-0">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
        </p>
      </div>

      {/* Category Quick Strip */}
      {visibleCategories.length > 1 && (
        <div className="py-5 border-b border-[#E8DFD3] flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#24211F] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#24211F]/80 border border-[#E8DFD3] hover:border-[#24211F]'
            }`}
          >
            All Categories
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat.name
                  ? 'bg-[#24211F] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#24211F]/80 border border-[#E8DFD3] hover:border-[#24211F]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Toolbar: Search, Price Filter Toggle, Sort */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#24211F]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by bag name, material, or category..."
              className="w-full h-11 pl-10 pr-4 bg-[#FFFFFF] border border-[#E8DFD3] text-sm text-[#24211F] placeholder:text-[#24211F]/45 focus:outline-none focus:border-[#B08A5A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="h-11 px-4 bg-[#FFFFFF] border border-[#E8DFD3] text-xs font-medium text-[#24211F] flex items-center gap-2 hover:border-[#24211F] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Price: up to {formatETB(maxPrice)}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-11 px-4 bg-[#FFFFFF] border border-[#E8DFD3] text-xs font-medium text-[#24211F] focus:outline-none focus:border-[#B08A5A] cursor-pointer"
          >
            <option value="newest">Sort: Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="bestsellers">Best Sellers</option>
          </select>
        </div>
      </div>

      {/* Expandable Price Slider */}
      {mobileFiltersOpen && (
        <div className="mb-8 p-5 bg-[#FFFFFF] border border-[#E8DFD3] flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex-1">
            <div className="flex justify-between text-xs text-[#24211F]/75 mb-2">
              <span>Maximum Price</span>
              <span className="font-semibold text-[#24211F] tabular-nums">
                {formatETB(maxPrice)}
              </span>
            </div>
            <input
              type="range"
              min={3000}
              max={maxCatalogPrice}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#B08A5A]"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="h-9 px-4 border border-[#E8DFD3] text-xs text-[#24211F] flex items-center gap-1.5 hover:border-[#24211F] cursor-pointer self-start sm:self-center"
          >
            <X className="h-3.5 w-3.5" /> Reset All
          </button>
        </div>
      )}

      {/* Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8DFD3]">
          <p className="font-serif text-3xl text-[#24211F]">No matching pieces found</p>
          <p className="mt-2 text-sm text-[#24211F]/65">
            Try adjusting your search keywords, category selection, or price ceiling.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 h-11 px-7 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onViewProduct={onViewProduct}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
