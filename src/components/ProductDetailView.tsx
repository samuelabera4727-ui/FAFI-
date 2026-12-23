import { useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  MessageCircle,
  Send,
  Check,
} from 'lucide-react';
import { Product, StoreSettings } from '../types/store';
import {
  buildTelegramUrl,
  buildWhatsAppOrderUrl,
  formatETB,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/format';
import { SafeImage } from './SafeImage';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  isWishlisted: boolean;
  wishlistIds: string[];
  settings: StoreSettings;
  onBack: () => void;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product, color: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  isWishlisted,
  wishlistIds,
  settings,
  onBack,
  onViewProduct,
  onAddToCart,
  onToggleWishlist,
}: ProductDetailViewProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Classic');
  const [quantity, setQuantity] = useState(1);

  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;

  const subtotal = effectivePrice * quantity;
  const deliveryFee = subtotal >= settings.freeDeliveryThreshold ? 0 : settings.standardDeliveryFee;

  const whatsappUrl = buildWhatsAppOrderUrl({
    phoneDigits: settings.whatsappNumber,
    items: [
      {
        productId: product.id,
        name: product.name,
        image: product.image,
        price: effectivePrice,
        originalPrice: product.price,
        color: selectedColor,
        quantity,
        category: product.category,
      },
    ],
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  });

  return (
    <div className="mx-auto max-w-[1360px] px-6 sm:px-10 py-10 md:py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] uppercase text-[#24211F]/70 hover:text-[#24211F] transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Collection
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full bg-[#FFFFFF] border border-[#E8DFD3] overflow-hidden">
            <SafeImage
              src={product.image}
              alt={product.name}
              objectPosition={product.imagePosition}
              scale={product.imageScale}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 text-xs text-[#24211F]/65">
            <div className="p-4 bg-[#FFFFFF] border border-[#E8DFD3]">
              <p className="uppercase tracking-[0.08em] text-[#8F6D42] text-[10px]">Material</p>
              <p className="mt-1 text-[#24211F] font-medium">{product.material}</p>
            </div>
            <div className="p-4 bg-[#FFFFFF] border border-[#E8DFD3]">
              <p className="uppercase tracking-[0.08em] text-[#8F6D42] text-[10px]">Dimensions</p>
              <p className="mt-1 text-[#24211F] font-medium tabular-nums">{product.dimensions}</p>
            </div>
            <div className="p-4 bg-[#FFFFFF] border border-[#E8DFD3]">
              <p className="uppercase tracking-[0.08em] text-[#8F6D42] text-[10px]">Reference</p>
              <p className="mt-1 text-[#24211F] font-medium tabular-nums">{product.sku}</p>
            </div>
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E8DFD3] p-7 sm:p-9 space-y-6">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#8F6D42]">
              {product.category}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#24211F] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#24211F]">
                {formatETB(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-base text-[#24211F]/45 line-through">
                    {formatETB(product.price)}
                  </span>
                  <span className="text-xs font-semibold text-[#8F6D42]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-2 text-xs text-[#24211F]/65">
              {outOfStock
                ? 'Currently out of stock — contact us for restock timing.'
                : `In Stock · ${product.stock} piece${product.stock === 1 ? '' : 's'} available`}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[#24211F]/80">{product.description}</p>

          {/* Color Selector */}
          {product.colors.length > 0 && (
            <div>
              <p className="text-xs font-medium text-[#24211F]">
                Color: <span className="text-[#24211F]/65">{selectedColor}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={`h-10 px-3 flex items-center gap-2 border text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[#24211F] bg-[#F5F1EB] text-[#24211F] font-medium'
                          : 'border-[#E8DFD3] text-[#24211F]/75 hover:border-[#B08A5A]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-[#24211F]/25"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E8DFD3] h-12">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F5F1EB] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F5F1EB] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToCart(product, selectedColor, quantity)}
                className="flex-1 h-12 bg-[#24211F] text-[#FFFFFF] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] disabled:bg-[#24211F]/35 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? 'Sold Out' : 'Add to Bag'}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="h-12 w-12 border border-[#E8DFD3] hover:border-[#24211F] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isWishlisted ? 'fill-[#B08A5A] text-[#B08A5A]' : 'text-[#24211F]'
                  }`}
                />
              </button>
            </div>

            {!outOfStock && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 border border-[#24211F]/25 text-[#24211F] text-xs font-medium tracking-[0.06em] uppercase hover:border-[#24211F] transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4 text-[#B08A5A]" />
                  WhatsApp
                </a>
                <a
                  href={buildTelegramUrl(
                    settings.telegramNumber || '251913828275',
                    settings.telegramUsername || 'Fafifafina'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 border border-[#24211F]/25 text-[#24211F] text-xs font-medium tracking-[0.06em] uppercase hover:border-[#24211F] transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="h-4 w-4 text-[#B08A5A]" />
                  @{settings.telegramUsername || 'Fafifafina'}
                </a>
              </div>
            )}
          </div>

          {/* Key Details */}
          <div className="pt-5 border-t border-[#E8DFD3] space-y-2.5">
            <h2 className="font-sans text-xs font-semibold tracking-[0.1em] uppercase text-[#24211F]">
              Product Details
            </h2>
            <ul className="space-y-2">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5 text-sm text-[#24211F]/75">
                  <Check className="h-4 w-4 text-[#B08A5A] shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="pt-4 border-t border-[#E8DFD3] text-xs text-[#24211F]/60 leading-relaxed">
            Complimentary Addis Ababa courier delivery on orders over{' '}
            <span className="tabular-nums">{formatETB(settings.freeDeliveryThreshold)}</span>.
            Accepting Telebirr, CBE Birr, and Cash on Delivery.
          </p>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E8DFD3]">
          <h2 className="font-serif text-3xl font-medium text-[#24211F] mb-8">
            You May Also Appreciate
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.includes(item.id)}
                onViewProduct={onViewProduct}
                onAddToCart={(prod, col) => onAddToCart(prod, col, 1)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
