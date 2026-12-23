import { useState } from 'react';
import { AppRoute, StoreSettings } from '../types/store';
import { isValidEmail } from '../utils/format';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (route: AppRoute) => void;
  onSubscribe: (email: string) => void;
}

export function Footer({ settings, onNavigate, onSubscribe }: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    onSubscribe(email.trim());
    setEmail('');
  };

  return (
    <footer className="bg-[#24211F] text-[#F5F1EB]">
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-[#FFFFFF]/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-serif text-3xl tracking-[0.14em] text-[#FFFFFF] cursor-pointer"
            >
              FAFI DESIGN
            </button>
            <p className="text-sm leading-relaxed text-[#E8DFD3]/80 max-w-sm">
              Timeless leather handbags, evening clutches, and refined travel
              companions designed for confidence across every journey.
            </p>
            <div className="pt-1 text-xs text-[#E8DFD3]/65 space-y-1.5">
              <p>{settings.storeAddress}</p>
              <p>{settings.storePhone} · {settings.storeEmail}</p>
              <p>
                Telegram:{' '}
                <a
                  href={`https://t.me/${(settings.telegramUsername || 'Fafifafina').replace(/^@/, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E8DFD3] hover:text-[#B08A5A] underline underline-offset-4 transition-colors"
                >
                  @{settings.telegramUsername || 'Fafifafina'}
                </a>
                {' · '}
                <a
                  href={`https://t.me/+${(settings.telegramNumber || '251913828275').replace(/\D/g, '').replace(/^0/, '251')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E8DFD3] hover:text-[#B08A5A] underline underline-offset-4 transition-colors"
                >
                  {(settings.telegramNumber || '251913828275').replace(/^251/, '0')}
                </a>
              </p>
              <p>
                TikTok:{' '}
                <a
                  href={`https://www.tiktok.com/@${(settings.tiktokHandle || 'fafidesign').replace(/^@/, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E8DFD3] hover:text-[#B08A5A] underline underline-offset-4 transition-colors"
                >
                  @{settings.tiktokHandle || 'fafidesign'}
                </a>
              </p>
            </div>
          </div>

          {/* Shop Column */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#B08A5A]">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-[#E8DFD3]/80">
              <li>
                <button type="button" onClick={() => onNavigate('shop')} className="hover:text-white transition-colors cursor-pointer">
                  All Products
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('wishlist')} className="hover:text-white transition-colors cursor-pointer">
                  Saved Wishlist
                </button>
              </li>
            </ul>
          </div>

          {/* Client Care Column */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#B08A5A]">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#E8DFD3]/80">
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('orders')} className="hover:text-white transition-colors cursor-pointer">
                  Order History
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('login')} className="hover:text-white transition-colors cursor-pointer">
                  Customer Account
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('admin')} className="hover:text-white transition-colors cursor-pointer">
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#B08A5A]">
              Private Newsletter
            </h4>
            <p className="text-sm text-[#E8DFD3]/80 leading-relaxed">
              Receive early access to seasonal editions, bespoke colors, and private boutique previews.
            </p>
            <form onSubmit={handleSubmit} className="space-y-2" noValidate>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 h-11 px-4 bg-[#FFFFFF]/10 border border-[#FFFFFF]/15 text-sm text-white placeholder:text-[#E8DFD3]/50 focus:outline-none focus:border-[#B08A5A]"
                />
                <button
                  type="submit"
                  className="h-11 px-6 bg-[#B08A5A] text-[#24211F] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#C39D6C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </div>
              {error && <p className="text-xs text-[#E5A39B]">{error}</p>}
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#E8DFD3]/60">
          <p>© {new Date().getFullYear()} FAFI DESIGN. All rights reserved.</p>
          <p>
            Accepted Checkout Options: Telebirr · CBE Birr · Cash on Delivery · WhatsApp Order
          </p>
        </div>
      </div>
    </footer>
  );
}
