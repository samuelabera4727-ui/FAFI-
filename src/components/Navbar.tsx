import { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
} from 'lucide-react';
import { AppRoute, CustomerAccount } from '../types/store';

interface NavbarProps {
  route: AppRoute;
  cartCount: number;
  wishlistCount: number;
  activeCustomer: CustomerAccount | null;
  searchQuery: string;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Shop', route: 'shop' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
];

export function Navbar({
  route,
  cartCount,
  wishlistCount,
  activeCustomer,
  searchQuery,
  onNavigate,
  onOpenCart,
  onSearchChange,
  onSearchSubmit,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    setSearchOpen(false);
    onNavigate(target);
  };

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E8DFD3]">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif text-2xl sm:text-[26px] font-semibold tracking-[0.14em] text-[#24211F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B08A5A]"
        >
          FAFI DESIGN
        </button>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.06em] text-[#24211F]/80"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#24211F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B08A5A] ${
                  isActive ? 'text-[#24211F]' : ''
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#B08A5A] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action & Compact Affordances */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle product search"
            className="h-10 w-10 flex items-center justify-center text-[#24211F] hover:text-[#B08A5A] transition-colors cursor-pointer"
          >
            <Search className="h-[18px] w-[18px] stroke-[1.75]" />
          </button>

          <button
            type="button"
            onClick={() => handleNav('wishlist')}
            aria-label="Open wishlist"
            className="relative h-10 w-10 hidden sm:flex items-center justify-center text-[#24211F] hover:text-[#B08A5A] transition-colors cursor-pointer"
          >
            <Heart className="h-[18px] w-[18px] stroke-[1.75]" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1.5 text-[10px] font-semibold tabular-nums leading-none text-[#B08A5A]">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav(activeCustomer ? 'orders' : 'login')}
            aria-label={activeCustomer ? 'Customer account and orders' : 'Sign in'}
            className="h-10 w-10 hidden sm:flex items-center justify-center text-[#24211F] hover:text-[#B08A5A] transition-colors cursor-pointer"
          >
            <User className="h-[18px] w-[18px] stroke-[1.75]" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="h-10 px-4 bg-[#24211F] text-[#FFFFFF] hover:bg-[#3A3531] transition-colors flex items-center gap-2 text-xs font-medium tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.75]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums text-[#E8DFD3]">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden h-10 w-10 flex items-center justify-center text-[#24211F] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E8DFD3] bg-[#F5F1EB]">
          <form
            onSubmit={handleSearchForm}
            className="mx-auto max-w-[900px] px-5 sm:px-8 py-4 flex items-center gap-3"
          >
            <Search className="h-4 w-4 text-[#24211F]/50 shrink-0" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search handbags, laptop bags, clutches, wallets..."
              className="flex-1 bg-transparent text-sm text-[#24211F] placeholder:text-[#24211F]/45 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#24211F] text-white text-xs font-medium tracking-[0.06em] whitespace-nowrap shrink-0 hover:bg-[#B08A5A] transition-colors cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-2 text-[#24211F]/60 hover:text-[#24211F] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E8DFD3] bg-[#FFFFFF]">
          <div className="px-6 py-5 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`py-3 text-left text-sm font-medium border-b border-[#F5F1EB] transition-colors cursor-pointer ${
                  route === item.route ? 'text-[#B08A5A]' : 'text-[#24211F]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-4 grid grid-cols-2 gap-3 text-sm">
              <button
                type="button"
                onClick={() => handleNav('wishlist')}
                className="py-2.5 border border-[#E8DFD3] text-[#24211F] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Heart className="h-4 w-4" /> Wishlist ({wishlistCount})
              </button>
              <button
                type="button"
                onClick={() => handleNav(activeCustomer ? 'orders' : 'login')}
                className="py-2.5 border border-[#E8DFD3] text-[#24211F] flex items-center justify-center gap-2 cursor-pointer"
              >
                <User className="h-4 w-4" /> {activeCustomer ? 'Orders' : 'Account'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="mt-2 py-2.5 text-center text-xs text-[#24211F]/60 hover:text-[#24211F] cursor-pointer"
            >
              Admin Dashboard
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
