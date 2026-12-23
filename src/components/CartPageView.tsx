import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { AppRoute, CartItem, StoreSettings } from '../types/store';
import { formatETB } from '../utils/format';
import { SafeImage } from './SafeImage';

interface CartPageViewProps {
  items: CartItem[];
  settings: StoreSettings;
  onUpdateQty: (productId: string, color: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartPageView({
  items,
  settings,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}: CartPageViewProps) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee =
    items.length === 0 || subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.standardDeliveryFee;
  const total = subtotal + deliveryFee;

  return (
    <div className="mx-auto max-w-[1200px] px-6 sm:px-10 py-14 md:py-20">
      <div className="pb-8 border-b border-[#E8DFD3]">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
          Review Selection
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#24211F]">
          Shopping Bag
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8DFD3] mt-10">
          <ShoppingBag className="h-10 w-10 text-[#B08A5A] mx-auto stroke-[1.25]" />
          <h2 className="mt-4 font-serif text-3xl text-[#24211F]">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-[#24211F]/65">
            Discover timeless leather silhouettes for work, evening, and travel.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-7 h-12 px-8 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E8DFD3] divide-y divide-[#E8DFD3]">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.color}`}
                className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
              >
                <div className="h-28 w-28 sm:h-28 sm:w-32 bg-[#F5F1EB] shrink-0 overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-[#8F6D42]">
                        {item.category}
                      </p>
                      <h3 className="mt-0.5 font-serif text-2xl text-[#24211F] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#24211F]/60 mt-1">Shade: {item.color}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.color)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#24211F]/40 hover:text-[#24211F] p-1 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E8DFD3]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.color, -1)}
                        className="h-9 w-9 flex items-center justify-center hover:bg-[#F5F1EB] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.color, 1)}
                        className="h-9 w-9 flex items-center justify-center hover:bg-[#F5F1EB] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right tabular-nums">
                      <p className="text-base font-semibold text-[#24211F]">
                        {formatETB(item.price * item.quantity)}
                      </p>
                      <p className="text-xs text-[#24211F]/55">
                        {formatETB(item.price)} each
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E8DFD3] p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-serif text-2xl font-medium text-[#24211F]">Order Summary</h2>
            <div className="space-y-3 text-sm border-b border-[#E8DFD3] pb-4">
              <div className="flex justify-between text-[#24211F]/75">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">{formatETB(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#24211F]/75">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Complimentary' : formatETB(deliveryFee)}
                </span>
              </div>
            </div>
            <div className="flex justify-between text-lg font-semibold text-[#24211F]">
              <span>Total</span>
              <span className="tabular-nums">{formatETB(total)}</span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="w-full h-12 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="w-full h-11 border border-[#E8DFD3] text-[#24211F] text-xs font-medium hover:border-[#24211F] transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
