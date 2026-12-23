import { useState } from 'react';
import { Heart, LogOut, Package } from 'lucide-react';
import { AppRoute, CustomerAccount, Order, Product } from '../types/store';
import { formatETB, isValidEmail, isValidEthiopianPhone } from '../utils/format';
import { ProductCard } from './ProductCard';

/* ---------------- Wishlist Page ---------------- */
interface WishlistViewProps {
  products: Product[];
  wishlistIds: string[];
  onNavigate: (route: AppRoute) => void;
  onViewProduct: (id: string) => void;
  onAddToCart: (product: Product, color: string) => void;
  onToggleWishlist: (id: string) => void;
}

export function WishlistView({
  products,
  wishlistIds,
  onNavigate,
  onViewProduct,
  onAddToCart,
  onToggleWishlist,
}: WishlistViewProps) {
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-[1360px] px-6 sm:px-10 py-14 md:py-20">
      <div className="pb-8 border-b border-[#E8DFD3]">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
          Curated Favorites
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#24211F]">
          Wishlist
        </h1>
      </div>

      {saved.length === 0 ? (
        <div className="mt-10 py-20 text-center bg-[#FFFFFF] border border-[#E8DFD3]">
          <Heart className="h-10 w-10 text-[#B08A5A] mx-auto stroke-[1.25]" />
          <h2 className="mt-4 font-serif text-3xl text-[#24211F]">No saved pieces yet</h2>
          <p className="mt-2 text-sm text-[#24211F]/65">
            Select the heart icon on any handbag or clutch to keep it here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-7 h-12 px-8 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
          >
            Explore Collection
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {saved.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted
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

/* ---------------- Customer Login ---------------- */
interface LoginViewProps {
  onLogin: (email: string, password: string) => string | null;
  onNavigate: (route: AppRoute) => void;
}

export function LoginView({ onLogin, onNavigate }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const err = onLogin(email, password);
    if (err) setError(err);
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16 md:py-24">
      <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
            Member Access
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#24211F]">Sign In</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="block text-xs font-medium text-[#24211F] mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#24211F] mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Enter password"
              className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
            />
          </div>

          {error && <p className="text-xs text-[#9E3A2F]">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
          >
            Sign In
          </button>
        </form>

        <div className="pt-4 border-t border-[#E8DFD3] text-center space-y-2 text-xs text-[#24211F]/70">
          <p>
            New to FAFI DESIGN?{' '}
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="font-semibold text-[#24211F] underline underline-offset-4 cursor-pointer"
            >
              Create Account
            </button>
          </p>
          <p className="text-[11px] text-[#24211F]/50 leading-relaxed">
            Demo account authentication is stored locally in your browser. Production deployment
            should integrate server-side auth &amp; encrypted sessions.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Customer Registration ---------------- */
interface RegisterViewProps {
  onRegister: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => string | null;
  onNavigate: (route: AppRoute) => void;
}

export function RegisterView({ onRegister, onNavigate }: RegisterViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidEthiopianPhone(phone)) {
      setError('Enter a valid Ethiopian phone number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const err = onRegister({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });
    if (err) setError(err);
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16 md:py-24">
      <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
            Join FAFI DESIGN
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#24211F]">
            Create Account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="block text-xs font-medium text-[#24211F] mb-1.5">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#24211F] mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#24211F] mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0911 245 678"
              className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#24211F] mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full h-11 px-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
            />
          </div>

          {error && <p className="text-xs text-[#9E3A2F]">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
          >
            Register
          </button>
        </form>

        <div className="pt-4 border-t border-[#E8DFD3] text-center text-xs text-[#24211F]/70">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[#24211F] underline underline-offset-4 cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Order History ---------------- */
interface OrderHistoryViewProps {
  activeCustomer: CustomerAccount | null;
  orders: Order[];
  onLogout: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function OrderHistoryView({
  activeCustomer,
  orders,
  onLogout,
  onNavigate,
}: OrderHistoryViewProps) {
  const customerOrders = activeCustomer
    ? orders.filter(
        (o) =>
          o.customerId === activeCustomer.id ||
          o.customer.email?.toLowerCase() === activeCustomer.email.toLowerCase()
      )
    : orders;

  return (
    <div className="mx-auto max-w-[1100px] px-6 sm:px-10 py-14 md:py-20">
      <div className="pb-8 border-b border-[#E8DFD3] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
            {activeCustomer ? `Welcome, ${activeCustomer.fullName}` : 'Recent Orders'}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#24211F]">
            Order History
          </h1>
        </div>
        {activeCustomer ? (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#24211F]/70 hover:text-[#24211F] border border-[#E8DFD3] px-4 py-2.5 cursor-pointer self-start"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="text-xs font-semibold text-[#24211F] border-b border-[#B08A5A] pb-1 cursor-pointer self-start"
          >
            Sign in to link future orders
          </button>
        )}
      </div>

      {customerOrders.length === 0 ? (
        <div className="mt-10 py-20 text-center bg-[#FFFFFF] border border-[#E8DFD3]">
          <Package className="h-10 w-10 text-[#B08A5A] mx-auto stroke-[1.25]" />
          <h2 className="mt-4 font-serif text-3xl text-[#24211F]">No orders yet</h2>
          <p className="mt-2 text-sm text-[#24211F]/65">
            Orders placed during checkout will appear here with real-time status updates.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-7 h-12 px-8 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {customerOrders.map((order) => (
            <div key={order.id} className="bg-[#FFFFFF] border border-[#E8DFD3] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F5F1EB]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#24211F]/65">
                  <span className="font-semibold text-[#24211F] text-sm tabular-nums">
                    Order #{order.id}
                  </span>
                  <span>·</span>
                  <span>{new Date(order.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
                  <span>·</span>
                  <span>{order.paymentMethod}</span>
                  <span>·</span>
                  <span>{order.channel}</span>
                </div>
                <span className="text-xs font-semibold tracking-[0.06em] uppercase text-[#8F6D42]">
                  {order.status}
                </span>
              </div>

              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={`${item.productId}-${item.color}`} className="flex justify-between text-sm">
                    <span className="text-[#24211F]/80">
                      {item.name} ({item.color}) × {item.quantity}
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatETB(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#F5F1EB] flex flex-wrap justify-between items-center gap-2 text-sm">
                <span className="text-[#24211F]/60">
                  Deliver to: {order.customer.city}, {order.customer.address}
                </span>
                <span className="text-base font-semibold text-[#24211F] tabular-nums">
                  {formatETB(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
