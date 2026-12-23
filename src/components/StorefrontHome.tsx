import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AppRoute, Product } from '../types/store';
import { STORE_IMAGES } from '../data/catalog';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';
import { isValidEmail } from '../utils/format';

interface StorefrontHomeProps {
  products: Product[];
  wishlistIds: string[];
  onNavigate: (route: AppRoute, category?: string) => void;
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product, color: string) => void;
  onToggleWishlist: (productId: string) => void;
  onSubscribe: (email: string) => void;
}

type ShowcaseTab = 'featured' | 'new' | 'best' | 'offers';

export function StorefrontHome({
  products,
  wishlistIds,
  onNavigate,
  onViewProduct,
  onAddToCart,
  onToggleWishlist,
  onSubscribe,
}: StorefrontHomeProps) {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');

  const showcaseProducts = (() => {
    switch (activeTab) {
      case 'new':
        return products.filter((p) => p.isNewArrival).slice(0, 6);
      case 'best':
        return products.filter((p) => p.isBestSeller).slice(0, 6);
      case 'offers':
        return products.filter((p) => p.discountPrice && p.discountPrice < p.price).slice(0, 6);
      case 'featured':
      default:
        return products.filter((p) => p.isFeatured).slice(0, 6);
    }
  })();

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(newsletterEmail)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    onSubscribe(newsletterEmail.trim());
    setNewsletterEmail('');
  };

  return (
    <div>
      {/* 1. Hero Campaign Banner */}
      <section className="relative w-full min-h-[76vh] max-h-[820px] flex items-end lg:items-center overflow-hidden bg-[#24211F]">
        <SafeImage
          src={STORE_IMAGES.hero}
          alt="Structured espresso leather handbag and warm beige tote on travertine stone"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#24211F]/80 via-[#24211F]/40 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1360px] w-full px-6 sm:px-10 py-20 lg:py-24">
          <div className="max-w-xl text-[#FFFFFF]">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#E8DFD3]">
              Autumn / Winter Atelier
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.8rem,5.5vw,4.75rem)] leading-[1.03] font-medium tracking-[-0.01em] text-[#FFFFFF]">
              Carry Your Confidence.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#F5F1EB]/90 max-w-md">
              Beautifully Made Bags for Every Journey.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="h-12 px-8 bg-[#FFFFFF] text-[#24211F] text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#B08A5A] hover:text-[#FFFFFF] transition-colors flex items-center gap-2 cursor-pointer"
              >
                Shop Now <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collections Split */}
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 py-20 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
              Curated Houses
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#24211F]">
              Featured Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="text-xs font-semibold tracking-[0.08em] uppercase text-[#24211F] border-b border-[#B08A5A] pb-1 self-start hover:text-[#B08A5A] transition-colors cursor-pointer"
          >
            View Complete Catalog
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Signature Handbags Card */}
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="group relative aspect-[4/3] w-full overflow-hidden bg-[#E8DFD3] text-left cursor-pointer"
          >
            <SafeImage
              src={STORE_IMAGES.handbag}
              alt="Luxury Handbags Collection"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#24211F]/80 via-[#24211F]/20 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-7 sm:p-9 text-white">
              <p className="text-xs tracking-[0.12em] uppercase text-[#E8DFD3]">Daywear Icons</p>
              <h3 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium">
                Signature Handbags
              </h3>
              <p className="mt-2 text-sm text-[#F5F1EB]/85 max-w-sm">
                Structured top-handle silhouettes, crossbody bags, and everyday shoulder carries.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] uppercase text-[#FFFFFF] border-b border-[#B08A5A] pb-1">
                Explore Handbags <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>

          {/* Totes & Office Card */}
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="group relative aspect-[4/3] w-full overflow-hidden bg-[#E8DFD3] text-left cursor-pointer"
          >
            <SafeImage
              src={STORE_IMAGES.tote}
              alt="Tote and Office Bags Collection"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#24211F]/80 via-[#24211F]/20 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-7 sm:p-9 text-white">
              <p className="text-xs tracking-[0.12em] uppercase text-[#E8DFD3]">Work &amp; Travel</p>
              <h3 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium">
                Totes &amp; Office Bags
              </h3>
              <p className="mt-2 text-sm text-[#F5F1EB]/85 max-w-sm">
                Tailored laptop-ready totes, backpacks, and generous weekend travel silhouettes.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] uppercase text-[#FFFFFF] border-b border-[#B08A5A] pb-1">
                Explore Totes <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Tabbed Product Showcase (Featured / New Arrivals / Best Sellers / Special Offers) */}
      <section className="bg-[#FFFFFF] border-y border-[#E8DFD3] py-20 md:py-24">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
                The Selection
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#24211F]">
                Signature Pieces
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F5F1EB] overflow-x-auto">
              {(
                [
                  { id: 'featured', label: 'Featured' },
                  { id: 'new', label: 'New Arrivals' },
                  { id: 'best', label: 'Best Sellers' },
                  { id: 'offers', label: 'Special Offers' },
                ] as { id: ShowcaseTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#24211F] text-[#FFFFFF]'
                      : 'text-[#24211F]/70 hover:text-[#24211F]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {showcaseProducts.map((product) => (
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

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="h-12 px-9 border border-[#24211F] text-[#24211F] text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#24211F] hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              Browse All {products.length} Pieces
            </button>
          </div>
        </div>
      </section>

      {/* 4. Craftsmanship & Seasonal Offer Editorial + Newsletter */}
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 relative aspect-[4/3] lg:aspect-auto lg:min-h-[460px] overflow-hidden bg-[#24211F]">
            <SafeImage
              src={STORE_IMAGES.clutch}
              alt="Matte black satin leather evening clutch with champagne gold frame"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center bg-[#FFFFFF] p-8 sm:p-12 border border-[#E8DFD3]">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
              Seasonal Privilege
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl leading-tight font-medium text-[#24211F]">
              Timeless evening pieces &amp; complimentary delivery.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#24211F]/75">
              Enjoy savings on selected signature handbags, totes, and evening clutches,
              plus complimentary Addis Ababa courier delivery on all orders over ETB 15,000.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="h-11 px-6 bg-[#24211F] text-[#FFFFFF] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
              >
                Shop Evening Edit
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="h-11 px-6 border border-[#24211F]/25 text-[#24211F] text-xs font-medium tracking-[0.06em] uppercase hover:border-[#24211F] transition-colors cursor-pointer"
              >
                Our Story
              </button>
            </div>

            <div className="mt-10 pt-8 border-t border-[#E8DFD3]">
              <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[#24211F]">
                Join the Atelier List
              </p>
              <form onSubmit={handleNewsletter} className="mt-3 flex gap-2" noValidate>
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterError) setNewsletterError('');
                  }}
                  placeholder="Your email address"
                  className="flex-1 h-11 px-3.5 bg-[#F5F1EB] border border-[#E8DFD3] text-sm text-[#24211F] placeholder:text-[#24211F]/45 focus:outline-none focus:border-[#B08A5A]"
                />
                <button
                  type="submit"
                  className="h-11 px-5 bg-[#B08A5A] text-[#FFFFFF] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#8F6D42] transition-colors shrink-0 cursor-pointer"
                >
                  Join
                </button>
              </form>
              {newsletterError && (
                <p className="mt-1.5 text-xs text-[#9E3A2F]">{newsletterError}</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
