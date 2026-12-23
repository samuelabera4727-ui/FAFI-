import { Heart, Plus } from 'lucide-react';
import { Product } from '../types/store';
import { formatETB, getDiscountPercent, getEffectivePrice } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product, color: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onViewProduct,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const defaultColor = product.colors[0]?.name || 'Classic';
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-[#FFFFFF] transition-transform duration-200 hover:-translate-y-0.5">
      {/* Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F1EB]">
        <button
          type="button"
          onClick={() => onViewProduct(product.id)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`View details for ${product.name}`}
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            objectPosition={product.imagePosition}
            scale={product.imageScale}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>

        {/* Single quiet unboxed tag */}
        {(discountPct > 0 || product.isNewArrival || outOfStock) && (
          <span
            className={`absolute top-3 left-3 text-[11px] font-medium tracking-[0.06em] px-2 py-0.5 ${
              outOfStock
                ? 'bg-[#24211F] text-[#FFFFFF]'
                : discountPct > 0
                ? 'bg-[#FFFFFF]/92 text-[#8F6D42]'
                : 'bg-[#FFFFFF]/92 text-[#24211F]'
            }`}
          >
            {outOfStock ? 'Sold Out' : discountPct > 0 ? `Save ${discountPct}%` : 'New'}
          </span>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 h-9 w-9 bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? 'fill-[#B08A5A] text-[#B08A5A]' : 'text-[#24211F]'
            }`}
          />
        </button>

        {/* Quick Add Bar */}
        {!outOfStock && (
          <button
            type="button"
            onClick={() => onAddToCart(product, defaultColor)}
            className="absolute inset-x-3 bottom-3 h-10 bg-[#24211F]/95 text-[#FFFFFF] text-xs font-medium tracking-[0.06em] flex items-center justify-center gap-1.5 opacity-95 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hover:bg-[#B08A5A] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add to Bag
          </button>
        )}
      </div>

      {/* Product Copy */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-[#8F6D42]">
          {product.category}
        </p>

        <button
          type="button"
          onClick={() => onViewProduct(product.id)}
          className="mt-1.5 text-left font-serif text-[20px] leading-snug font-medium text-[#24211F] hover:text-[#B08A5A] transition-colors cursor-pointer"
        >
          {product.name}
        </button>

        {/* Color Swatches */}
        {product.colors.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5" aria-label="Available colors">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-3 w-3 rounded-full border border-[#24211F]/20"
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <span className="ml-1 text-[11px] text-[#24211F]/55">
              {product.colors.length} {product.colors.length === 1 ? 'shade' : 'shades'}
            </span>
          </div>
        )}

        {/* Price Row */}
        <div className="mt-auto pt-4 flex items-baseline justify-between gap-3 border-t border-[#F5F1EB]">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[15px] font-semibold text-[#24211F]">
              {formatETB(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-[#24211F]/45 line-through">
                {formatETB(product.price)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#24211F]/55">
            {outOfStock ? 'Restocking' : product.stock <= 5 ? `${product.stock} left` : 'In Stock'}
          </span>
        </div>
      </div>
    </article>
  );
}
