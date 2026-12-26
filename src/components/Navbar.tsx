import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandLogo } from './BrandLogo';
import { useCart } from '../context/CartContext';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { getGeneralEnquiryUrl } from '../utils/whatsapp';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products', hasDropdown: true },
  { label: 'Services', to: '/services' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItems, openCart } = useCart();
  const navigate = useNavigate();

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" aria-label="M Treat RO Systems Home" className="shrink-0">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) =>
              item.hasDropdown ? (
                <div
                  key={item.to}
                  className="relative"
                  onMouseEnter={() => setProductsDropdownOpen(true)}
                  onMouseLeave={() => setProductsDropdownOpen(false)}
                >
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `relative inline-flex items-center gap-1 py-5 text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? 'text-[#1769D2]'
                          : 'text-[#172B4D] hover:text-[#1769D2]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            productsDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                        {isActive && (
                          <motion.span
                            layoutId="navbar-active-indicator"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1769D2]"
                            aria-hidden="true"
                          />
                        )}
                      </>
                    )}
                  </NavLink>

                  {productsDropdownOpen && (
                    <div className="absolute left-0 top-full w-64 bg-white border border-slate-200 rounded-lg shadow-lg py-2 animate-toast-in">
                      <Link
                        to="/products"
                        onClick={() => setProductsDropdownOpen(false)}
                        className="block px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#1769D2] hover:bg-[#F4F9FC]"
                      >
                        All Products
                      </Link>
                      <div className="my-1 border-t border-slate-100" />
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <Link
                          key={cat}
                          to={`/products?category=${encodeURIComponent(cat)}`}
                          onClick={() => setProductsDropdownOpen(false)}
                          className="block px-4 py-2 text-sm text-[#172B4D] hover:bg-[#F4F9FC] hover:text-[#1769D2] transition-colors"
                        >
                          {cat}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `relative py-5 text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'text-[#1769D2]'
                        : 'text-[#172B4D] hover:text-[#1769D2]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="navbar-active-indicator"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1769D2]"
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              )
            )}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              className="p-2 text-[#172B4D] hover:text-[#1769D2] hover:bg-[#F4F9FC] rounded-md transition-colors active:scale-95"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open order bag"
              className="relative p-2 text-[#172B4D] hover:text-[#1769D2] hover:bg-[#F4F9FC] rounded-md transition-colors active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1769D2] text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            <a
              href={getGeneralEnquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#102A43] hover:bg-[#1769D2] rounded-md transition-colors active:scale-[0.98]"
            >
              <MessageCircle className="w-4 h-4 text-[#39BFD8]" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMobileOpen(false);
              }}
              aria-label="Search products"
              className="p-2 text-[#172B4D] hover:bg-[#F4F9FC] rounded-md active:scale-95"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={openCart}
              aria-label="Open order bag"
              className="relative p-2 text-[#172B4D] hover:bg-[#F4F9FC] rounded-md active:scale-95"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#1769D2] text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen((prev) => !prev);
                setSearchOpen(false);
              }}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="p-2 text-[#172B4D] hover:bg-[#F4F9FC] rounded-md active:scale-95"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="py-3 border-t border-slate-100 animate-toast-in">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-xl ml-auto">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search RO purifiers, softeners, filters..."
                  className="w-full pl-9 pr-3 py-2 text-sm text-[#172B4D] bg-[#F4F9FC] border border-slate-200 rounded-md focus:outline-none focus:border-[#1769D2]"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors active:scale-[0.98]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2 text-slate-500 hover:text-[#102A43]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <nav className="px-4 py-3 space-y-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? 'bg-[#F4F9FC] text-[#1769D2]'
                        : 'text-[#172B4D] hover:bg-[#F4F9FC]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-2 border-t border-slate-100">
                <a
                  href={getGeneralEnquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-white bg-[#102A43] hover:bg-[#1769D2] rounded-md transition-colors active:scale-[0.98]"
                >
                  <MessageCircle className="w-4 h-4 text-[#39BFD8]" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
