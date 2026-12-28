import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { isValidEmail } from '../utils/format.js';
import SearchModal from './SearchModal.jsx';

export default function CustomerLayout({ children }) {
  const { cartCount, wishlist, user, subscribeNewsletter } = useStore();
  const { showToast } = useToast();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Lock background scroll & support Escape key when mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { to: '/home', label: 'Home', icon: 'home' },
    { to: '/shop', label: 'Shop', icon: 'storefront' },
    { to: '/orders', label: 'My Orders', icon: 'receipt_long' },
    { to: '/contact', label: 'Contact Us', icon: 'mail' },
    { to: user ? '/profile' : '/login', label: 'My Account', icon: 'person' },
  ];

  const drawerExploreItems = [
    { to: '/home', label: 'Home', icon: 'home' },
    { to: '/shop', label: 'Shop', icon: 'storefront' },
    { to: '/orders', label: 'My Orders', icon: 'receipt_long' },
    { to: '/contact', label: 'Contact Us', icon: 'mail' },
    { to: user ? '/profile' : '/login', label: 'My Account', icon: 'person' },
  ];

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!isValidEmail(newsletterEmail)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    try {
      await subscribeNewsletter(newsletterEmail);
      setNewsletterEmail('');
      showToast('Welcome to the ROVAAN release list.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-light-surface text-light-on-surface">
      {/* Sticky Top Wrapper: Announcement Bar + Navbar stay sticky together */}
      <div className="sticky top-0 z-40">
        {/* Announcement Bar */}
        <div className="bg-light-primary text-light-on-primary py-2 px-4 text-center">
          <p className="font-label text-label-sm tracking-wide">
            Cash on Delivery Available Nationwide · Free Shipping Over PKR 10,000 · Code{' '}
            <span className="underline">ROVAAN10</span> for 10% off
          </p>
        </div>

        {/* Header */}
        <header className="bg-light-surface/95 backdrop-blur border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="btn-press md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>

            <Link to="/home" className="flex items-center gap-2 text-light-primary">
              <span className="material-symbols-outlined text-headline-sm sm:text-headline-md" aria-hidden="true">
                spa
              </span>
              <span className="font-headline text-headline-sm sm:text-headline-md tracking-wider uppercase leading-none">
                ROVAAN
              </span>
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `font-label text-label-lg py-1 transition-colors duration-200 ${
                    isActive
                      ? 'text-light-primary border-b-2 border-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search perfumes"
              className="btn-press inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                search
              </span>
            </button>

            <Link
              to="/wishlist"
              aria-label={`My Wishlist (${wishlist.length} items)`}
              className="btn-press relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                favorite_border
              </span>
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to={user ? '/profile' : '/login'}
              aria-label={user ? 'My Account' : 'Sign In'}
              className="btn-press hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                person
              </span>
            </Link>

            <Link
              to="/cart"
              aria-label={`My Cart (${cartCount} items)`}
              className="btn-press relative inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              <span className="font-label text-label-md tabular-nums">{cartCount}</span>
            </Link>
          </div>
        </div>
      </header>
      </div>

      {/* Sharp, Solid-Cream Luxury Mobile Menu Drawer (Right Slide, Zero Blur) */}
      <div
        className={`fixed inset-0 z-[70] md:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        {/* Subtle solid dark overlay (NO blur) */}
        <div
          className="fixed inset-0 bg-[#1B1C1A]/40 transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Solid #FBF9F5 Cream Drawer sliding smoothly from the right */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className={`fixed top-0 right-0 bottom-0 w-[min(86vw,340px)] bg-[#FBF9F5] border-l border-[#C1C8C2] shadow-2xl flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pb-[env(safe-area-inset-bottom)] ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer Brand Header */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-[#C1C8C2] shrink-0 bg-[#FBF9F5]">
            <Link
              to="/home"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 text-[#012D1D]"
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">spa</span>
              <span className="font-headline text-headline-sm tracking-[0.18em] uppercase leading-none">
                ROVAAN
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="btn-press inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#C1C8C2] text-[#1B1C1A] hover:bg-[#F5F3EF]"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
            </button>
          </div>

          {/* Drawer Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-5 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-1">
              <p className="px-3 pb-2 font-label text-label-sm uppercase tracking-[0.18em] text-[#81542A]">
                Explore
              </p>
              {drawerExploreItems.map((item, idx) => (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === '/home'}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ transitionDelay: mobileMenuOpen ? `${idx * 35}ms` : '0ms' }}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-3 rounded-xl font-label text-label-lg transition-all duration-300 ${
                      mobileMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-3'
                    } ${
                      isActive && item.label !== 'My Collections'
                        ? 'bg-[#012D1D] text-white'
                        : 'text-[#1B1C1A] hover:bg-[#F5F3EF]'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>

            <div className="border-t border-[#C1C8C2] pt-5 flex flex-col gap-1">
              <p className="px-3 pb-2 font-label text-label-sm uppercase tracking-[0.18em] text-[#414844]">
                Account
              </p>
              <Link
                to={user ? '/profile' : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl font-label text-label-md text-[#1B1C1A] hover:bg-[#F5F3EF] transition-colors"
              >
                <span className="material-symbols-outlined text-title-md text-[#012D1D]" aria-hidden="true">person</span>
                <span>My Account</span>
              </Link>
              <Link
                to="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl font-label text-label-md text-[#1B1C1A] hover:bg-[#F5F3EF] transition-colors"
              >
                <span className="material-symbols-outlined text-title-md text-[#012D1D]" aria-hidden="true">receipt_long</span>
                <span>My Orders</span>
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3.5 py-3 rounded-xl font-label text-label-md text-[#1B1C1A] hover:bg-[#F5F3EF] transition-colors"
              >
                <span className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-title-md text-[#012D1D]" aria-hidden="true">favorite_border</span>
                  <span>Wishlist</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#EFEEEA] text-[#81542A] font-label text-label-sm tabular-nums">
                  {wishlist.length}
                </span>
              </Link>
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-press mt-2 py-3 rounded-full bg-[#012D1D] text-white text-center font-label text-label-md hover:bg-[#1B4332]"
                >
                  Sign In / Sign Up
                </Link>
              )}
            </div>
          </nav>
        </aside>
      </div>

      <main className="flex-1 animate-page">{children}</main>

      {/* Footer */}
      <footer className="bg-light-primary text-light-on-primary border-t border-light-primary-container mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-4 flex flex-col gap-4">
              <Link to="/home" className="flex items-center gap-2.5 w-fit">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">spa</span>
                <span className="font-headline text-headline-md tracking-wider uppercase">ROVAAN</span>
              </Link>
              <p className="font-body text-body-sm text-light-on-primary-container max-w-xs text-pretty">
                An independent botanical fragrance house crafting small-batch Eau de Parfum and Extrait de Parfum with natural woods, resins, and florals.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-primary-container w-fit">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">payments</span>
                <span className="font-label text-label-sm">Cash on Delivery Available</span>
              </div>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-3">
              <h3 className="font-title text-title-sm text-light-on-primary">Quick Links</h3>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-primary-container">
                <li><Link to="/home" className="hover:text-light-on-primary transition-colors">Home</Link></li>
                <li><Link to="/shop" className="hover:text-light-on-primary transition-colors">Shop Collection</Link></li>
                <li><Link to="/wishlist" className="hover:text-light-on-primary transition-colors">Wishlist</Link></li>
                <li><Link to="/contact" className="hover:text-light-on-primary transition-colors">Contact Us</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-3">
              <h3 className="font-title text-title-sm text-light-on-primary">Customer Support</h3>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-primary-container">
                <li><Link to="/profile" className="hover:text-light-on-primary transition-colors">My Account</Link></li>
                <li><Link to="/orders" className="hover:text-light-on-primary transition-colors">My Orders</Link></li>
                <li><Link to="/tracking" className="hover:text-light-on-primary transition-colors">Order Tracking</Link></li>
                <li><Link to="/checkout" className="hover:text-light-on-primary transition-colors">COD Checkout</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-4">
              <h3 className="font-title text-title-sm text-light-on-primary">Atelier & Newsletter</h3>
              <p className="font-body text-body-sm text-light-on-primary-container">
                Concierge Desk: Monday – Saturday, 9:00 AM – 7:00 PM PKT.
              </p>
              <form onSubmit={handleNewsletter} className="flex items-center gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Email for scent releases"
                  aria-label="Email for newsletter"
                  className="flex-1 min-w-0 rounded-full border border-light-on-primary-container bg-light-primary-container px-4 py-2 text-body-sm text-light-on-primary placeholder:text-light-on-primary-container focus:outline-none focus:border-light-on-primary focus:ring-0"
                />
                <button
                  type="submit"
                  className="btn-press px-4 py-2 rounded-full bg-light-surface text-light-primary font-label text-label-sm hover:bg-light-surface-container-low shrink-0"
                >
                  Join
                </button>
              </form>
            </div>
          </div>

          <div className="border-t border-light-primary-container mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-body-sm text-light-on-primary-container">
            <p>© 2026 ROVAAN Perfume House. All rights reserved.</p>
            <p>Botanical Perfumery · Small-Batch Fulfillment</p>
          </div>
        </div>
      </footer>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
