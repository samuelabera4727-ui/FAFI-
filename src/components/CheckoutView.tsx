import { useState } from 'react';
import { CheckCircle2, MessageCircle, Send, ShieldAlert } from 'lucide-react';
import {
  AppRoute,
  CartItem,
  CustomerAccount,
  Order,
  PaymentMethod,
  StoreSettings,
} from '../types/store';
import {
  buildTelegramUrl,
  buildWhatsAppOrderUrl,
  formatETB,
  isValidEthiopianPhone,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface CheckoutViewProps {
  items: CartItem[];
  activeCustomer: CustomerAccount | null;
  settings: StoreSettings;
  onPlaceOrder: (params: {
    customer: {
      fullName: string;
      phone: string;
      city: string;
      address: string;
      notes?: string;
      email?: string;
    };
    paymentMethod: PaymentMethod;
    channel: 'Web Checkout' | 'WhatsApp';
  }) => Order;
  onNavigate: (route: AppRoute) => void;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  description: string;
}[] = [
  {
    id: 'Telebirr',
    title: 'Telebirr',
    description: 'Configure your merchant shortcode on backend launch. Recorded as pending verification.',
  },
  {
    id: 'CBE Birr',
    title: 'CBE Birr',
    description: 'Transfer instructions shown after order confirmation. No real charge occurs in demo mode.',
  },
  {
    id: 'Cash on Delivery',
    title: 'Cash on Delivery',
    description: 'Inspect your bag upon arrival and pay our Addis Ababa courier directly in ETB.',
  },
];

export function CheckoutView({
  items,
  activeCustomer,
  settings,
  onPlaceOrder,
  onNavigate,
}: CheckoutViewProps) {
  const [fullName, setFullName] = useState(activeCustomer?.fullName || '');
  const [phone, setPhone] = useState(activeCustomer?.phone || '');
  const [email, setEmail] = useState(activeCustomer?.email || '');
  const [city, setCity] = useState('Addis Ababa');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Telebirr');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee =
    items.length === 0 || subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.standardDeliveryFee;
  const total = subtotal + deliveryFee;

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!isValidEthiopianPhone(phone)) {
      next.phone = 'Enter a valid Ethiopian phone number (e.g. 0911 245 678 or +251 9...).';
    }
    if (city.trim().length < 2) next.city = 'Please enter your delivery city.';
    if (address.trim().length < 5) next.address = 'Please enter a complete street / landmark address.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const order = onPlaceOrder({
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        city: city.trim(),
        address: address.trim(),
        notes: notes.trim() || undefined,
      },
      paymentMethod,
      channel: 'Web Checkout',
    });
    setConfirmedOrder(order);
  };

  const handleWhatsAppOrder = () => {
    if (!validate()) return;
    const order = onPlaceOrder({
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        city: city.trim(),
        address: address.trim(),
        notes: notes.trim() || undefined,
      },
      paymentMethod,
      channel: 'WhatsApp',
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    const waUrl = buildWhatsAppOrderUrl({
      phoneDigits: settings.whatsappNumber,
      orderId: confirmedOrder.id,
      customerName: confirmedOrder.customer.fullName,
      customerPhone: confirmedOrder.customer.phone,
      deliveryAddress: `${confirmedOrder.customer.city}, ${confirmedOrder.customer.address}`,
      paymentMethod: confirmedOrder.paymentMethod,
      items: confirmedOrder.items,
      subtotal: confirmedOrder.subtotal,
      deliveryFee: confirmedOrder.deliveryFee,
      total: confirmedOrder.total,
    });

    return (
      <div className="mx-auto max-w-2xl px-6 py-16 md:py-24">
        <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-8 sm:p-12 text-center space-y-6">
          <CheckCircle2 className="h-12 w-12 text-[#B08A5A] mx-auto stroke-[1.5]" />
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
              Order Recorded (Demo)
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-[#24211F]">
              Order #{confirmedOrder.id} Confirmed
            </h1>
            <p className="mt-3 text-sm text-[#24211F]/70 leading-relaxed">
              Thank you, {confirmedOrder.customer.fullName}. Your demo order has been saved to
              Order History using <strong>{confirmedOrder.paymentMethod}</strong>. No live payment
              has been processed.
            </p>
          </div>

          <div className="text-left border-t border-b border-[#E8DFD3] py-5 space-y-2 text-sm">
            {confirmedOrder.items.map((item) => (
              <div key={`${item.productId}-${item.color}`} className="flex justify-between gap-4">
                <span className="text-[#24211F]/80">
                  {item.name} ({item.color}) × {item.quantity}
                </span>
                <span className="tabular-nums font-medium">
                  {formatETB(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-[#F5F1EB] flex justify-between text-base font-semibold text-[#24211F]">
              <span>Total Amount</span>
              <span className="tabular-nums">{formatETB(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
            <a
              href={buildTelegramUrl(
                settings.telegramNumber || '251913828275',
                settings.telegramUsername || 'Fafifafina'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-6 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors flex items-center justify-center gap-2"
            >
              <Send className="h-4 w-4" /> Telegram (@{settings.telegramUsername || 'Fafifafina'})
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-6 border border-[#24211F] text-[#24211F] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#F5F1EB] transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="h-4 w-4 text-[#B08A5A]" /> Send via WhatsApp
            </a>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="h-12 px-6 border border-[#24211F]/25 text-[#24211F] text-xs font-medium tracking-[0.08em] uppercase hover:border-[#24211F] cursor-pointer"
            >
              View Order History
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#24211F]">Checkout</h1>
        <p className="mt-3 text-sm text-[#24211F]/70">
          Your shopping bag is currently empty. Add a piece before checking out.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="mt-6 h-12 px-8 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer"
        >
          Shop Collection
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-6 sm:px-10 py-12 md:py-16">
      <div className="pb-8 border-b border-[#E8DFD3]">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
          Secure Order Request
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#24211F]">
          Checkout
        </h1>
      </div>

      {/* Honest Frontend-Only Notice */}
      <div className="mt-6 p-4 bg-[#E8DFD3]/55 border border-[#B08A5A]/35 flex items-start gap-3 text-xs text-[#24211F]/80">
        <ShieldAlert className="h-4 w-4 text-[#8F6D42] shrink-0 mt-0.5" />
        <p>
          <strong>Frontend Demo Notice:</strong> Payment selections (Telebirr, CBE Birr, Cash on
          Delivery) record your preferred payment method locally without processing real financial
          transactions. Replace the checkout handler in production with your verified payment gateway
          and backend API.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Customer Details & Payment */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-[#FFFFFF] border border-[#E8DFD3] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-[#24211F]">Delivery Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#24211F] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Selamawit Bekele"
                  className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#9E3A2F]">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#24211F] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0911 245 678"
                  className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#9E3A2F]">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#24211F] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-[#9E3A2F]">{errors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#24211F] mb-1.5">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#24211F] mb-1.5">
                Delivery Address &amp; Landmark *
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Subcity, Woreda, building or nearest landmark"
                className="w-full p-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-[#9E3A2F]">{errors.address}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#24211F] mb-1.5">
                Order Notes (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gift wrapping request or preferred delivery time"
                className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
              />
            </div>
          </section>

          <section className="bg-[#FFFFFF] border border-[#E8DFD3] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-[#24211F]">Payment Method</h2>
            <div className="space-y-3">
              {PAYMENT_OPTIONS.map((option) => {
                const selected = paymentMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex items-start gap-3.5 p-4 border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#24211F] bg-[#F5F1EB]/70'
                        : 'border-[#E8DFD3] hover:border-[#B08A5A]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selected}
                      onChange={() => setPaymentMethod(option.id)}
                      className="mt-1 accent-[#24211F]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#24211F]">{option.title}</p>
                      <p className="text-xs text-[#24211F]/65 mt-0.5 leading-relaxed">
                        {option.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#E8DFD3] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl font-medium text-[#24211F]">Order Summary</h2>

          <div className="divide-y divide-[#E8DFD3] max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={`${item.productId}-${item.color}`} className="py-3.5 flex gap-3.5">
                <div className="h-16 w-16 bg-[#F5F1EB] shrink-0 overflow-hidden">
                  <SafeImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#24211F] truncate">{item.name}</p>
                  <p className="text-xs text-[#24211F]/60">
                    {item.color} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-medium tabular-nums text-[#24211F]">
                  {formatETB(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 text-sm border-t border-[#E8DFD3] pt-4">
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
            <div className="pt-3 border-t border-[#E8DFD3] flex justify-between text-lg font-semibold text-[#24211F]">
              <span>Total</span>
              <span className="tabular-nums">{formatETB(total)}</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              className="w-full h-12 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
            >
              Place Demo Order
            </button>
            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="w-full h-12 border border-[#24211F] text-[#24211F] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#F5F1EB] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4 text-[#B08A5A]" />
              Order via WhatsApp
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
