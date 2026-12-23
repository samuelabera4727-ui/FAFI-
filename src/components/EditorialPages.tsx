import { useState } from 'react';
import { MessageCircle, MapPin, Phone, Mail, Clock, Send, ExternalLink } from 'lucide-react';
import { AppRoute, StoreSettings } from '../types/store';
import { STORE_IMAGES } from '../data/catalog';
import {
  buildTelegramUrl,
  buildTikTokUrl,
  formatTelegramDisplay,
  isValidEmail,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface AboutViewProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutView({ onNavigate }: AboutViewProps) {
  return (
    <div>
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8F6D42]">
              The House of FAFI DESIGN
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] text-[#24211F]">
              Quiet luxury shaped for modern life.
            </h1>
            <p className="text-base leading-relaxed text-[#24211F]/75 max-w-lg">
              Founded in Addis Ababa with an appreciation for enduring leatherwork, FAFI DESIGN
              curates structured handbags, tailored office totes, and evening clutches that
              balance sculptural calm with everyday practicality.
            </p>
            <p className="text-sm leading-relaxed text-[#24211F]/70 max-w-lg">
              Every piece in our catalog is selected for full-grain texture, clean edge painting,
              and brushed antique brass hardware that softens into a richer patina over years of
              travel, meetings, and celebrations.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="h-12 px-8 bg-[#24211F] text-white text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
            >
              Explore the Collection
            </button>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] overflow-hidden bg-[#E8DFD3]">
            <SafeImage
              src={STORE_IMAGES.tote}
              alt="Architectural leather tote bag crafted by FAFI DESIGN"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-[#FFFFFF] border-y border-[#E8DFD3] py-16 md:py-20">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <p className="font-serif text-2xl text-[#24211F]">01. Enduring Materials</p>
            <p className="mt-3 text-sm leading-relaxed text-[#24211F]/70">
              Full-grain calfskin, pebbled cowhide, and brushed champagne brass clasps chosen for
              longevity and tactile poise.
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl text-[#24211F]">02. Thoughtful Utility</p>
            <p className="mt-3 text-sm leading-relaxed text-[#24211F]/70">
              Laptop-ready compartments, organized suede interiors, and balanced handle drops built
              for real city schedules.
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl text-[#24211F]">03. Personal Service</p>
            <p className="mt-3 text-sm leading-relaxed text-[#24211F]/70">
              Direct WhatsApp concierge assistance, flexible Ethiopian payment options, and rapid
              Addis Ababa courier delivery.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

interface ContactViewProps {
  settings: StoreSettings;
  onNotify: (msg: string) => void;
}

export function ContactView({ settings, onNotify }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include a brief message (at least 10 characters).');
      return;
    }
    setError('');
    setSent(true);
    onNotify('Thank you for reaching out. Our concierge will respond shortly.');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 sm:px-10 py-14 md:py-20">
      <div className="pb-8 border-b border-[#E8DFD3]">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6D42]">
          Client Concierge
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#24211F]">
          Contact Us
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#E8DFD3] p-7 space-y-5 text-sm text-[#24211F]/80">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[#B08A5A] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#24211F]">Showroom Address</p>
                <p className="mt-1">{settings.storeAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-[#B08A5A] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#24211F]">Telephone &amp; WhatsApp</p>
                <p className="mt-1 tabular-nums">{settings.storePhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Send className="h-4 w-4 text-[#B08A5A] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#24211F]">Telegram</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <a
                    href={buildTelegramUrl(
                      settings.telegramNumber || '251913828275',
                      settings.telegramUsername || 'Fafifafina'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#24211F] underline underline-offset-4 hover:text-[#B08A5A] transition-colors"
                  >
                    @{settings.telegramUsername || 'Fafifafina'}
                  </a>
                  <span aria-hidden="true" className="text-[#24211F]/35">·</span>
                  <a
                    href={buildTelegramUrl(settings.telegramNumber || '251913828275')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tabular-nums text-[#24211F] underline underline-offset-4 hover:text-[#B08A5A] transition-colors"
                  >
                    {formatTelegramDisplay(settings.telegramNumber || '251913828275')}
                  </a>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ExternalLink className="h-4 w-4 text-[#B08A5A] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#24211F]">TikTok</p>
                <a
                  href={buildTikTokUrl(settings.tiktokHandle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-[#24211F] underline underline-offset-4 hover:text-[#B08A5A] transition-colors"
                >
                  @{settings.tiktokHandle || 'fafidesign'}
                </a>
                <p className="mt-0.5 text-xs text-[#24211F]/60 tabular-nums">
                  1,157 Followers · 26.3K Likes
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-[#B08A5A] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#24211F]">Email</p>
                <p className="mt-1">{settings.storeEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-[#B08A5A] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#24211F]">Boutique Hours</p>
                <p className="mt-1">Monday – Saturday · 9:30 AM – 7:30 PM</p>
                <p>Sunday · By Private Appointment</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={buildTelegramUrl(
                settings.telegramNumber || '251913828275',
                settings.telegramUsername || 'Fafifafina'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors flex items-center justify-center gap-2"
            >
              <Send className="h-4 w-4" /> Order on Telegram
            </a>
            <a
              href={buildTikTokUrl(settings.tiktokHandle)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 border border-[#24211F] text-[#24211F] text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#F5F1EB] transition-colors flex items-center justify-center gap-2"
            >
              <ExternalLink className="h-4 w-4 text-[#B08A5A]" /> Follow on TikTok
            </a>
          </div>

          <a
            href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent('Hello FAFI DESIGN, I have a question about your collection.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 border border-[#E8DFD3] bg-[#FFFFFF] text-[#24211F] text-xs font-medium tracking-[0.06em] uppercase hover:border-[#24211F] transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="h-4 w-4 text-[#B08A5A]" /> Chat on WhatsApp
          </a>

          {/* Attached TikTok Profile Preview */}
          <div className="bg-[#FFFFFF] border border-[#E8DFD3] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E8DFD3] flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#24211F]">
                @{settings.tiktokHandle || 'fafidesign'} on TikTok
              </p>
              <a
                href={buildTikTokUrl(settings.tiktokHandle)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#8F6D42] underline underline-offset-4 hover:text-[#24211F]"
              >
                Open Profile
              </a>
            </div>
            <div className="aspect-[9/14] w-full max-h-[540px] bg-[#24211F] overflow-hidden">
              <SafeImage
                src="/assets/aistudio/photo_2026-12-23_14-36-53_b5322a51.jpg"
                alt="Fafi Design official TikTok profile showing @fafidesign, Telegram @Fafifafina, and Semit Frdbet Fit Lefit 2nd floor location"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E8DFD3] p-7 sm:p-9">
          <h2 className="font-serif text-3xl font-medium text-[#24211F]">Send a Message</h2>
          {sent ? (
            <div className="mt-6 p-6 bg-[#F5F1EB] border border-[#E8DFD3] text-sm text-[#24211F]">
              Your inquiry has been received (demo confirmation). Our showroom team normally replies
              within one business day.
              <button
                type="button"
                onClick={() => setSent(false)}
                className="block mt-4 text-xs font-semibold underline underline-offset-4 cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="block text-xs font-medium text-[#24211F] mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                <label className="block text-xs font-medium text-[#24211F] mb-1.5">Message</label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we assist you with sizing, stock, or corporate gifting?"
                  className="w-full p-3.5 bg-[#F5F1EB]/60 border border-[#E8DFD3] text-sm focus:outline-none focus:border-[#B08A5A]"
                />
              </div>
              {error && <p className="text-xs text-[#9E3A2F]">{error}</p>}
              <button
                type="submit"
                className="h-12 px-8 bg-[#24211F] text-white text-xs font-semibold tracking-[0.08em] uppercase hover:bg-[#B08A5A] transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
