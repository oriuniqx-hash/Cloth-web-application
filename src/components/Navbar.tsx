import { ShoppingBag, User, ArrowRight, Menu, X, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenProfile: () => void;
  onNavigateToCategory: (category: string) => void;
  activeCategory: string;
  isLoggedIn?: boolean;
  userDisplayName?: string;
  userEmail?: string;
  onOpenAdminPortal?: () => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  onOpenProfile,
  onNavigateToCategory,
  activeCategory,
  isLoggedIn = false,
  userDisplayName = '',
  userEmail = '',
  onOpenAdminPortal
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const categories = [
    { label: 'All', value: 'all' },
    { label: 'Outerwear', value: 'outerwear' },
    { label: 'Knits', value: 'knits' },
    { label: 'Shirts', value: 'shirts' },
    { label: 'Trousers', value: 'trousers' },
    { label: 'Accessories', value: 'accessories' }
  ];

  return (
    <>
      <header id="main-header" className="sticky top-0 z-40 bg-[#fdfbf7]/90 backdrop-blur-md border-b border-[#ece7de] px-4 sm:px-8 py-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              id="btn-mobile-menu"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-neutral-800 hover:text-neutral-500 focus:outline-none transition-colors"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav id="desktop-nav" className="hidden md:flex items-center space-x-8">
            {categories.slice(0, 4).map((cat) => (
              <button
                key={cat.value}
                id={`nav-${cat.value}`}
                onClick={() => onNavigateToCategory(cat.value)}
                className={`text-xs font-medium tracking-widest uppercase transition-colors duration-200 relative py-1 ${
                  activeCategory === cat.value
                    ? 'text-neutral-900'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {cat.label}
                {activeCategory === cat.value && (
                  <motion.div
                    layoutId="activeCategoryUnderline"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Brand Logo */}
          <div className="flex items-center text-center">
            <button
              id="brand-logo"
              onClick={() => onNavigateToCategory('all')}
              className="group flex flex-col items-center justify-center focus:outline-none"
            >
              <span className="text-xl sm:text-2xl font-semibold tracking-[0.25em] text-neutral-900 font-sans group-hover:opacity-85 transition-opacity">
                KÄLLAN
              </span>
              <span className="text-[8px] tracking-[0.4em] text-neutral-500 uppercase font-mono mt-0.5">
                MENSWEAR ATELIER
              </span>
            </button>
          </div>

          {/* Right Navigation Controls */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Additional Desktop categories */}
            <nav id="desktop-nav-extra" className="hidden lg:flex items-center space-x-8 mr-4 border-r border-[#ece7de] pr-8">
              {categories.slice(4).map((cat) => (
                <button
                  key={cat.value}
                  id={`nav-${cat.value}`}
                  onClick={() => onNavigateToCategory(cat.value)}
                  className={`text-xs font-medium tracking-widest uppercase transition-colors duration-200 relative py-1 ${
                    activeCategory === cat.value
                      ? 'text-neutral-900'
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  {cat.label}
                  {activeCategory === cat.value && (
                    <motion.div
                      layoutId="activeCategoryUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </nav>

            {/* Profile / Sign In Button */}
            {isLoggedIn ? (
              <div className="flex items-center space-x-2">
                {userEmail === 'oriuniqx@gmail.com' && (
                  <button
                    id="btn-nav-admin"
                    onClick={onOpenAdminPortal}
                    className="flex items-center space-x-1.5 p-2 text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-200 hover:border-amber-300 focus:outline-none transition-all px-3 py-1.5 rounded-sm shadow-sm"
                    title="Atelier Control Panel"
                  >
                    <span className="text-[10px] tracking-widest font-bold uppercase font-mono">
                      Admin Portal
                    </span>
                  </button>
                )}
                <button
                  id="btn-nav-profile"
                  onClick={onOpenProfile}
                  className="flex items-center space-x-1.5 p-2 text-neutral-800 hover:text-neutral-500 focus:outline-none transition-all relative border border-transparent hover:border-neutral-200 px-3 py-1 rounded-sm"
                  title="User Account"
                >
                  <User size={16} />
                  <span className="hidden md:inline text-[10px] tracking-widest font-semibold uppercase font-mono max-w-[80px] truncate">
                    {userDisplayName.split(' ')[0] || 'Account'}
                  </span>
                </button>
              </div>
            ) : (
              <button
                id="btn-nav-profile"
                onClick={onOpenProfile}
                className="px-4 py-1.5 border border-neutral-900 text-neutral-900 text-[10px] tracking-widest font-bold uppercase rounded-sm hover:bg-neutral-900 hover:text-[#fdfbf7] transition-all focus:outline-none"
              >
                Sign In
              </button>
            )}

            {/* Cart Button */}
            <button
              id="btn-nav-cart"
              onClick={onOpenCart}
              className="p-2 text-neutral-800 hover:text-neutral-500 focus:outline-none transition-colors relative"
              title="Shopping Cart"
            >
              <ShoppingBag size={19} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    id="cart-badge"
                    className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white bg-neutral-900 rounded-full transform translate-x-1 -translate-y-0.5"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              id="mobile-drawer"
              className="fixed inset-y-0 left-0 w-80 bg-[#fdfbf7] border-r border-[#ece7de] shadow-2xl z-50 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#ece7de] pb-4 mb-8">
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-[0.2em] text-neutral-900">KÄLLAN</span>
                    <span className="text-[8px] tracking-[0.3em] text-neutral-500 font-mono">STUDIO</span>
                  </div>
                  <button
                    id="btn-close-mobile-menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 text-neutral-600 hover:text-neutral-900"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono block">
                    SHOP CATEGORIES
                  </span>
                  <nav className="flex flex-col space-y-4">
                    {categories.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => {
                          onNavigateToCategory(cat.value);
                          setMobileMenuOpen(false);
                        }}
                        className={`text-sm font-medium tracking-wider text-left py-1 transition-colors ${
                          activeCategory === cat.value
                            ? 'text-neutral-900 border-l-2 border-neutral-900 pl-3 font-semibold'
                            : 'text-neutral-600 hover:text-neutral-900 pl-3'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </nav>
                </div>
              </div>

              <div className="border-t border-[#ece7de] pt-6 space-y-4">
                {isLoggedIn && userEmail === 'oriuniqx@gmail.com' && (
                  <button
                    id="mobile-nav-admin"
                    onClick={() => {
                      if (onOpenAdminPortal) onOpenAdminPortal();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-between w-full text-sm font-bold text-amber-800 hover:text-amber-950 py-2 border-b border-[#ece7de]/40"
                  >
                    <span className="flex items-center space-x-3">
                      <ShieldCheck size={18} />
                      <span className="font-mono uppercase tracking-widest text-[11px]">Admin Control Panel</span>
                    </span>
                    <ArrowRight size={16} />
                  </button>
                )}
                <button
                  id="mobile-nav-profile"
                  onClick={() => {
                    onOpenProfile();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-between w-full text-sm font-medium text-neutral-800 hover:text-neutral-950 py-2"
                >
                  <span className="flex items-center space-x-3">
                    <User size={18} />
                    <span>{isLoggedIn ? (userDisplayName ? `Hello, ${userDisplayName.split(' ')[0]}` : 'My Profile & Orders') : 'Sign In / Register'}</span>
                  </span>
                  <ArrowRight size={16} />
                </button>
                <button
                  id="mobile-nav-cart"
                  onClick={() => {
                    onOpenCart();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-between w-full text-sm font-medium text-neutral-800 hover:text-neutral-950 py-2"
                >
                  <span className="flex items-center space-x-3">
                    <ShoppingBag size={18} />
                    <span>My Shopping Cart ({cartCount})</span>
                  </span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
