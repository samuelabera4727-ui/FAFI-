import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem, StoreSettings } from '../types/store';
import { formatETB } from '../utils/format';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, color: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string) => void;
  onContinueShopping: () => void;
  onCheckout: () => void;
  onViewCartPage: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onContinueShopping,
  onCheckout,
  onViewCartPage,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const remainingForFree = Math.max(0, settings.freeDeliveryThreshold - subtotal);
  const deliveryFee =
    items.length === 0 || subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.standardDeliveryFee;
  const total = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="absolute inset-0 bg-[#24211F]/50 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="animate-drawer-in relative z-10 w-full max-w-md bg-[#FFFFFF] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8DFD3] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#24211F]">Shopping Bag</h2>
            <p className="text-xs text-[#24211F]/60 tabular-nums mt-0.5">
              {items.reduce((sum, i) => sum + i.quantity, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="h-9 w-9 flex items-center justify-center text-[#24211F]/70 hover:text-[#24211F] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free delivery progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F5F1EB] border-b border-[#E8DFD3]">
            <p className="text-xs text-[#24211F]/80">
              {remainingForFree === 0
                ? 'Your order qualifies for complimentary Addis Ababa delivery.'
                : `Add ${formatETB(remainingForFree)} more for complimentary delivery.`}
            </p>
            <div className="mt-2 h-1 bg-[#E8DFD3] overflow-hidden">
              <div
                className="h-full bg-[#B08A5A] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotal / settings.freeDeliveryThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-[#B08A5A] stroke-[1.2]" />
              <p className="mt-4 font-serif text-2xl text-[#24211F]">Your bag is empty</p>
              <p className="mt-2 text-sm text-[#24211F]/65 max-w-xs">
                Explore our curated handbags, totes, and evening essentials.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onContinueShopping();
                }}
                className="mt-6 px-6 py-3 bg-[#24211F] text-white text-xs font-medium tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E8DFD3]">
              {items.map((item) => (
                <div key={`${item.productId}-${item.color}`} className="py-4 flex gap-4">
                  <div className="h-24 w-20 bg-[#F5F1EB] shrink-0 overflow-hidden">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-serif text-lg leading-tight text-[#24211F] truncate">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#24211F]/60">
                          {item.category} · {item.color}
                        </p>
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

                    <div className="mt-auto pt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E8DFD3]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.color, -1)}
                          aria-label="Decrease quantity"
                          className="h-8 w-8 flex items-center justify-center text-[#24211F] hover:bg-[#F5F1EB] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.color, 1)}
                          aria-label="Increase quantity"
                          className="h-8 w-8 flex items-center justify-center text-[#24211F] hover:bg-[#F5F1EB] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#24211F] tabular-nums">
                        {formatETB(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E8DFD3] bg-[#F5F1EB]/60 space-y-4">
            <div className="space-y-2 text-sm">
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
              <div className="pt-2 border-t border-[#E8DFD3] flex justify-between text-base font-semibold text-[#24211F]">
                <span>Total</span>
                <span className="tabular-nums">{formatETB(total)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={onCheckout}
                className="w-full h-12 bg-[#24211F] text-[#FFFFFF] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Checkout <ArrowRight className="h-4 w-4" />
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewCartPage();
                  }}
                  className="h-10 border border-[#24211F]/25 text-[#24211F] text-xs font-medium hover:border-[#24211F] transition-colors cursor-pointer"
                >
                  View Full Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onContinueShopping();
                  }}
                  className="h-10 border border-[#24211F]/25 text-[#24211F] text-xs font-medium hover:border-[#24211F] transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
