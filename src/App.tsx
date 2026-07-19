import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, ShieldCheck, Leaf, Sparkles, Heart, ArrowRight, Check, Gift, Calendar } from 'lucide-react';

// Data & Types
import { Product, CartItem, Address, UserProfile, Order, Booking } from './types';
import { PRODUCTS, MOCK_ORDERS, heroImg } from './data';

// Components
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductDetailsModal from './components/ProductDetailsModal';
import CartDrawer from './components/CartDrawer';
import CheckoutFlow from './components/CheckoutFlow';
import UserProfileModal from './components/UserProfileModal';
import AuthModal from './components/AuthModal';
import BookFittingModal from './components/BookFittingModal';
import AdminPortal from './components/AdminPortal';

// Firebase
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, orderBy, updateDoc } from 'firebase/firestore';

const GUEST_PROFILE: UserProfile = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  shippingAddress: {
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Sweden'
  },
  billingAddress: {
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Sweden'
  },
  preferences: []
};

const DEFAULT_PROFILE: UserProfile = {
  firstName: 'Ori',
  lastName: 'Uniqx',
  email: 'oriuniqx@gmail.com',
  phone: '+46 8 123 45 67',
  shippingAddress: {
    street: '128 Vasagatan',
    city: 'Stockholm',
    state: 'Stockholm',
    postalCode: '111 20',
    country: 'Sweden'
  },
  billingAddress: {
    street: '128 Vasagatan',
    city: 'Stockholm',
    state: 'Stockholm',
    postalCode: '111 20',
    country: 'Sweden'
  },
  preferences: ['Tailored Minimalist', 'Architectural Outerwear']
};

export default function App() {
  // --- Persistent States ---
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(GUEST_PROFILE);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [userBookings, setUserBookings] = useState<Booking[]>([]);

  // --- Auth & Sync States ---
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState(false);

  // --- UI/UX Flow States ---
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState(false);
  const [isCheckoutMode, setIsCheckoutMode] = useState(false);

  // --- Newsletter Form state ---
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState(false);

  // Load Cart from LocalStorage on mount
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem('kallan_cart');
      if (storedCart) setCartItems(JSON.parse(storedCart));
    } catch (e) {
      console.error('Error hydrating cart state: ', e);
    }
  }, []);

  // --- Auth State Subscription & Sync ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        
        // 1. Fetch or create Firestore user profile
        try {
          const profileDocRef = doc(db, 'users', user.uid);
          let profileDoc;
          try {
            profileDoc = await getDoc(profileDocRef);
          } catch (getErr) {
            handleFirestoreError(getErr, OperationType.GET, `users/${user.uid}`);
            return;
          }
          
          if (profileDoc.exists()) {
            setUserProfile(profileDoc.data() as UserProfile);
          } else {
            const nameParts = (user.displayName || '').split(' ');
            const firstName = nameParts[0] || 'Member';
            const lastName = nameParts.slice(1).join(' ') || 'Atelier';
            const initialProfile: UserProfile = {
              firstName,
              lastName,
              email: user.email || '',
              phone: '',
              shippingAddress: { street: '', city: '', state: '', postalCode: '', country: 'Sweden' },
              billingAddress: { street: '', city: '', state: '', postalCode: '', country: 'Sweden' },
              preferences: ['Tailored Minimalist']
            };
            try {
              await setDoc(profileDocRef, initialProfile);
            } catch (setErr) {
              handleFirestoreError(setErr, OperationType.CREATE, `users/${user.uid}`);
            }
            setUserProfile(initialProfile);
          }
        } catch (err) {
          console.error('Error fetching/setting user profile in Firestore:', err);
        }

        // 2. Fetch user orders from Firestore
        try {
          const ordersRef = collection(db, 'orders');
          const q = query(ordersRef, where('userId', '==', user.uid));
          let querySnapshot;
          try {
            querySnapshot = await getDocs(q);
          } catch (getDocsErr) {
            handleFirestoreError(getDocsErr, OperationType.LIST, 'orders');
            return;
          }
          const fetchedOrders: Order[] = [];
          querySnapshot.forEach((doc) => {
            fetchedOrders.push({ id: doc.id, ...doc.data() } as Order);
          });
          // Sort client-side to avoid needing a Firestore composite index
          fetchedOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setOrderHistory(fetchedOrders);
        } catch (err) {
          console.error('Error fetching user orders from Firestore:', err);
          setOrderHistory([]);
        }

        // 2b. Fetch user bookings from Firestore
        try {
          const bookingsRef = collection(db, 'bookings');
          const bookingsQuery = query(bookingsRef, where('userId', '==', user.uid));
          let bookingsSnapshot;
          try {
            bookingsSnapshot = await getDocs(bookingsQuery);
          } catch (getDocsErr) {
            handleFirestoreError(getDocsErr, OperationType.LIST, 'bookings');
            return;
          }
          const fetchedBookings: Booking[] = [];
          bookingsSnapshot.forEach((docSnap) => {
            fetchedBookings.push({ id: docSnap.id, ...docSnap.data() } as Booking);
          });
          fetchedBookings.sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());
          setUserBookings(fetchedBookings);
        } catch (err) {
          console.error('Error fetching user bookings:', err);
          setUserBookings([]);
        }

        // 3. Handle pending checkout redirection
        if (pendingCheckout) {
          setIsCheckoutMode(true);
          setPendingCheckout(false);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(GUEST_PROFILE);
        setOrderHistory([]);
        setUserBookings([]);
        setIsCheckoutMode(false);
      }
    });

    return () => unsubscribe();
  }, [pendingCheckout]);

  // --- Handle sign out ---
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsProfileOpen(false);
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  const fetchUserBookings = async (uid: string) => {
    try {
      const bookingsRef = collection(db, 'bookings');
      const bookingsQuery = query(bookingsRef, where('userId', '==', uid));
      let bookingsSnapshot;
      try {
        bookingsSnapshot = await getDocs(bookingsQuery);
      } catch (getDocsErr) {
        handleFirestoreError(getDocsErr, OperationType.LIST, 'bookings');
        return;
      }
      const fetchedBookings: Booking[] = [];
      bookingsSnapshot.forEach((docSnap) => {
        fetchedBookings.push({ id: docSnap.id, ...docSnap.data() } as Booking);
      });
      fetchedBookings.sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());
      setUserBookings(fetchedBookings);
    } catch (err) {
      console.error('Error fetching user bookings:', err);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status: 'Cancelled'
        });
      } catch (updateErr) {
        handleFirestoreError(updateErr, OperationType.UPDATE, `bookings/${bookingId}`);
      }
      setUserBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
      );
    } catch (err) {
      console.error('Error cancelling booking:', err);
    }
  };

  // Save Cart to LocalStorage on updates
  const updateCartAndPersist = (newCart: CartItem[]) => {
    setCartItems(newCart);
    localStorage.setItem('kallan_cart', JSON.stringify(newCart));
  };

  // --- Cart Actions ---
  const handleAddToCart = (product: Product, size: string) => {
    const existingIndex = cartItems.findIndex(
      (item) => item.product.id === product.id && item.selectedSize === size
    );

    if (existingIndex > -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += 1;
      updateCartAndPersist(updated);
    } else {
      const updated = [...cartItems, { product, quantity: 1, selectedSize: size }];
      updateCartAndPersist(updated);
    }
  };

  const handleUpdateQuantity = (productId: string, size: string, change: number) => {
    const updated = cartItems
      .map((item) => {
        if (item.product.id === productId && item.selectedSize === size) {
          const newQty = item.quantity + change;
          return { ...item, quantity: newQty };
        }
        return item;
      })
      .filter((item) => item.quantity > 0);

    updateCartAndPersist(updated);
  };

  const handleRemoveItem = (productId: string, size: string) => {
    const updated = cartItems.filter(
      (item) => !(item.product.id === productId && item.selectedSize === size)
    );
    updateCartAndPersist(updated);
  };

  // --- Profile Actions ---
  const handleUpdateProfile = async (updated: UserProfile) => {
    setUserProfile(updated);
    localStorage.setItem('kallan_profile', JSON.stringify(updated));
    if (currentUser) {
      try {
        await setDoc(doc(db, 'users', currentUser.uid), updated, { merge: true });
      } catch (err) {
        console.error('Error updating user profile in Firestore:', err);
        handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    }
  };

  const handleUpdateProfileAddress = (shippingAddress: Address) => {
    const updated = {
      ...userProfile,
      shippingAddress,
      billingAddress: shippingAddress // Sync both for ease of mock
    };
    handleUpdateProfile(updated);
  };

  // --- Order Checkout Actions ---
  const handleOrderPlaced = async (order: Order) => {
    if (currentUser) {
      try {
        const orderData = {
          ...order,
          userId: currentUser.uid
        };
        await setDoc(doc(db, 'orders', order.id), orderData);
        setOrderHistory((prev) => [order, ...prev]);
      } catch (err) {
        console.error('Error saving order to Firestore:', err);
        setOrderHistory((prev) => [order, ...prev]);
        handleFirestoreError(err, OperationType.CREATE, `orders/${order.id}`);
      }
    } else {
      const updatedOrders = [order, ...orderHistory];
      setOrderHistory(updatedOrders);
    }
    
    // Clear shopping bag post secure checkout
    updateCartAndPersist([]);
  };

  // --- Newsletter Action ---
  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      setNewsletterError(true);
      return;
    }
    setNewsletterError(false);
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    
    setTimeout(() => {
      setNewsletterSubscribed(false);
    }, 4000);
  };

  // Filter products based on selected tab
  const filteredProducts = activeCategory === 'all'
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === activeCategory);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div id="kallan-studio-app" className="min-h-screen flex flex-col justify-between bg-[#fdfbf7] selection:bg-neutral-900 selection:text-white">
      
      {/* 1. Header & Navigation */}
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => {
          if (currentUser) {
            setIsProfileOpen(true);
          } else {
            setIsAuthOpen(true);
          }
        }}
        onNavigateToCategory={(cat) => {
          setActiveCategory(cat);
          setIsCheckoutMode(false); // Close checkout view if user clicks a nav link
        }}
        activeCategory={isCheckoutMode ? '' : activeCategory}
        isLoggedIn={!!currentUser}
        userDisplayName={userProfile.firstName ? `${userProfile.firstName} ${userProfile.lastName}` : ''}
        userEmail={currentUser?.email || ''}
        onOpenAdminPortal={() => setIsAdminPortalOpen(true)}
      />

      <AnimatePresence mode="wait">
        {isCheckoutMode ? (
          /* =======================================
             SECURE CHECKOUT MODE
             ======================================= */
          <motion.div
            key="checkout-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <CheckoutFlow
              cartItems={cartItems}
              userProfile={userProfile}
              onUpdateProfileAddress={handleUpdateProfileAddress}
              onOrderPlaced={handleOrderPlaced}
              onClose={() => {
                setIsCheckoutMode(false);
                setIsProfileOpen(true); // Open profile straight away so they see order tracking!
              }}
            />
          </motion.div>
        ) : (
          /* =======================================
             STANDARD CATALOG MODE (Home Page)
             ======================================= */
          <motion.div
            key="catalog-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Elegant Hero Campaign Section */}
            <section id="hero-campaign" className="relative h-[65vh] sm:h-[75vh] w-full overflow-hidden border-b border-[#ece7de] bg-neutral-100">
              <img
                src={heroImg}
                alt="Källan Autumn Campaign"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.01] hover:scale-[1.02] transition-transform duration-7000 ease-out"
              />
              {/* Overlay with custom luxury card */}
              <div className="absolute inset-0 bg-black/10 flex items-center justify-start p-6 sm:p-12 md:p-16 lg:p-24">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.7 }}
                  className="bg-[#fdfbf7]/90 backdrop-blur-md p-6 sm:p-10 max-w-md sm:max-w-xl border border-[#ece7de]/80 rounded-sm shadow-xl"
                >
                  <span className="text-[10px] font-semibold tracking-[0.3em] text-neutral-400 uppercase font-mono block mb-2.5">
                    ARCHIVAL PRE-SEASON MENSWEAR OUTLINE
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-serif text-neutral-900 tracking-tight leading-none mb-4 font-medium">
                    The Modernist Men's Uniform
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-sans mb-6">
                    A study of refined masculine structures, tailored architectural outlines, and organic merino wool. Designed exclusively for men in our Stockholm studio with ultimate lifetime durability.
                  </p>
                  <div className="flex flex-wrap gap-3.5">
                    <button
                      id="btn-hero-outerwear"
                      onClick={() => {
                        setActiveCategory('outerwear');
                        const target = document.getElementById('catalog-grid-section');
                        if (target) target.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="h-11 px-6 bg-neutral-900 text-[#fdfbf7] text-[11px] font-bold tracking-widest uppercase rounded-sm hover:bg-neutral-800 transition-colors shadow-sm flex items-center space-x-2"
                    >
                      <span>SHOP OUTERWEAR</span>
                      <ArrowRight size={13} />
                    </button>
                    <button
                      id="btn-hero-knits"
                      onClick={() => {
                        setActiveCategory('knits');
                        const target = document.getElementById('catalog-grid-section');
                        if (target) target.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="h-11 px-6 border border-[#ece7de] bg-white text-neutral-800 text-[11px] font-bold tracking-widest uppercase rounded-sm hover:border-neutral-400 transition-colors bg-white/60"
                    >
                      EXPLORE KNITS
                    </button>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Campaign Quote / Brand Philosophy */}
            <section id="brand-philosophy" className="py-12 sm:py-20 px-4 sm:px-8 border-b border-[#ece7de] text-center max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="space-y-4"
              >
                <span className="text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase font-semibold">
                  OUR PHILOSOPHY
                </span>
                <blockquote className="text-xl sm:text-2xl font-serif text-neutral-800 tracking-tight leading-relaxed font-medium">
                  “We reject transient fashion seasons. Instead, we create exquisite, long-lasting physical garments with structural clarity and absolute architectural honesty.”
                </blockquote>
                <div className="h-[1px] w-16 bg-[#ece7de] mx-auto mt-4" />
                <p className="text-xs text-neutral-400 uppercase tracking-widest font-mono mt-2">
                  STOCKHOLM EST. 2024
                </p>
              </motion.div>
            </section>

            {/* Atelier Bespoke Fitting Booking Banner */}
            <section id="bespoke-atelier-booking" className="py-16 bg-[#fcfaf5] border-b border-[#ece7de] px-4 sm:px-8 text-center">
              <div className="max-w-3xl mx-auto space-y-6">
                <span className="text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase font-semibold">
                  THE ATELIER EXPERIENCE
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-medium text-neutral-900">
                  Private Fitting & Measurement Sessions
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed font-sans max-w-xl mx-auto">
                  Secure an exclusive appointment at our Stockholm studio. Consult with our master tailors, select ultra-premium wool-blend fabrics, and receive meticulous sartorial measurements for bespoke suits, outerwear, or shirts.
                </p>
                <div className="pt-2">
                  <button
                    id="btn-book-atelier-homepage"
                    onClick={() => setIsBookingModalOpen(true)}
                    className="h-12 px-8 bg-neutral-900 hover:bg-black text-[#fdfbf7] text-[11px] font-bold tracking-widest uppercase rounded-sm transition-all focus:outline-none shadow-sm"
                  >
                    SCHEDULE ATELIER SESSION
                  </button>
                </div>
              </div>
            </section>

            {/* Catalog Grid Section */}
            <section id="catalog-grid-section" className="py-16 sm:py-24 px-4 sm:px-8 max-w-7xl mx-auto scroll-mt-10">
              
              {/* Header filter title row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-5 border-b border-[#ece7de]">
                <div>
                  <span className="text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase font-semibold">
                    DISCOVER PIECES
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-medium text-neutral-900 mt-1">
                    {activeCategory === 'all' ? 'All Seasonal Outlines' : `${activeCategory} Collection`}
                  </h2>
                </div>
                {/* Category selectors on page */}
                <div className="flex flex-wrap gap-2.5 mt-5 md:mt-0 font-mono">
                  {['all', 'outerwear', 'knits', 'shirts', 'trousers', 'accessories'].map((cat) => (
                    <button
                      key={cat}
                      id={`btn-filter-${cat}`}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-2 text-[10px] font-bold tracking-widest uppercase transition-all rounded-sm border ${
                        activeCategory === cat
                          ? 'border-neutral-900 bg-neutral-900 text-white font-semibold'
                          : 'border-[#ece7de] bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid content */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-neutral-200 rounded-sm">
                  <Compass size={40} className="text-neutral-300 mx-auto mb-3" />
                  <p className="text-xs text-neutral-500 font-mono">NO ITEMS DISCOVERED IN THIS ARCHIVE</p>
                </div>
              ) : (
                <div id="catalog-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Core Sustainable Brand Commitments Panel */}
            <section id="brand-commitments" className="bg-[#fcfaf5] border-t border-b border-[#ece7de] py-16 px-4 sm:px-8">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
                
                {/* Commitment 1 */}
                <div className="flex flex-col items-center text-center space-y-3 p-4">
                  <div className="h-11 w-11 rounded-full bg-neutral-900 text-white flex items-center justify-center">
                    <ShieldCheck size={20} />
                  </div>
                  <h4 className="text-sm font-serif font-semibold text-neutral-900 tracking-wide uppercase">
                    5-Year Atelier Guarantee
                  </h4>
                  <p className="text-xs text-neutral-500 leading-relaxed max-w-xs font-sans">
                    Every garment is built for ultimate structural endurance. We provide complimentary custom repairs and adjustments on all buttons and seam structures.
                  </p>
                </div>

                {/* Commitment 2 */}
                <div className="flex flex-col items-center text-center space-y-3 p-4">
                  <div className="h-11 w-11 rounded-full bg-neutral-900 text-white flex items-center justify-center">
                    <Leaf size={20} />
                  </div>
                  <h4 className="text-sm font-serif font-semibold text-neutral-900 tracking-wide uppercase">
                    Ethical Material Pedigree
                  </h4>
                  <p className="text-xs text-neutral-500 leading-relaxed max-w-xs font-sans">
                    We use strictly organic, OEKO-TEX non-toxic dyes, certified animal-friendly wool structures, and recycled synthetics where technical support is required.
                  </p>
                </div>

                {/* Commitment 3 */}
                <div className="flex flex-col items-center text-center space-y-3 p-4">
                  <div className="h-11 w-11 rounded-full bg-neutral-900 text-white flex items-center justify-center">
                    <Gift size={18} />
                  </div>
                  <h4 className="text-sm font-serif font-semibold text-neutral-900 tracking-wide uppercase">
                    Signature Preservation Box
                  </h4>
                  <p className="text-xs text-neutral-500 leading-relaxed max-w-xs font-sans">
                    All deliveries are wrapped lovingly in soft archival acid-free tissue paper and shipped inside our heavyweight custom dustboxes for lifetime protection.
                  </p>
                </div>

              </div>
            </section>

            {/* Newsletter Subscription Panel */}
            <section id="newsletter-signup" className="py-20 px-4 sm:px-8 max-w-4xl mx-auto text-center">
              <div className="bg-white border border-[#ece7de] rounded-sm p-8 sm:p-12 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-2.5 bg-[#fdfbf7] rounded-full border border-[#ece7de]">
                  <Sparkles size={16} className="text-neutral-400" />
                </div>
                
                <span className="text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase font-semibold">
                  SECURE FIRST PREVIEW
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-medium text-neutral-900 mt-2 mb-4">
                  Join the Atelier Circle
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto leading-relaxed mb-8">
                  Sign up to receive early access lookbooks, private pre-season ordering sessions, and our dedicated architectural digest column.
                </p>

                <AnimatePresence mode="wait">
                  {newsletterSubscribed ? (
                    <motion.div
                      id="newsletter-success-banner"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center py-4 text-emerald-700"
                    >
                      <Check size={28} className="bg-emerald-50 border border-emerald-200 p-1.5 rounded-full mb-2" />
                      <p className="text-xs font-semibold uppercase tracking-wider font-mono">Subscription Confirmed</p>
                      <p className="text-[11px] text-neutral-400 mt-1 font-sans">You have secured early access privileges.</p>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto font-sans">
                      <div className="flex-1">
                        <input
                          type="email"
                          id="input-newsletter-email"
                          value={newsletterEmail}
                          onChange={(e) => setNewsletterEmail(e.target.value)}
                          placeholder="Your email address"
                          className="w-full h-11 px-4 border border-[#ece7de] text-sm rounded-sm bg-[#fbf9f4] focus:border-neutral-500 focus:bg-white focus:outline-none transition-all"
                          required
                        />
                        {newsletterError && (
                          <p id="newsletter-error-msg" className="text-[10px] text-red-500 mt-1 text-left font-mono">
                            Please enter a valid email address.
                          </p>
                        )}
                      </div>
                      <button
                        type="submit"
                        id="btn-newsletter-subscribe"
                        className="h-11 px-6 bg-neutral-900 text-white text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-neutral-800 transition-colors shadow-sm"
                      >
                        SUBSCRIBE
                      </button>
                    </form>
                  )}
                </AnimatePresence>
              </div>
            </section>

          </motion.div>
        )}
      </AnimatePresence>

      {/* =======================================
         MODAL & DRAWER OVERLAYS
         ======================================= */}

      {/* Product Details Modal */}
      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, s) => {
          handleAddToCart(p, s);
          setSelectedProduct(null); // Close modal
          setIsCartOpen(true);       // Open cart drawer for feedback!
        }}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setIsCartOpen(false);
          if (currentUser) {
            setIsCheckoutMode(true);
          } else {
            setPendingCheckout(true);
            setIsAuthOpen(true);
          }
        }}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={handleUpdateProfile}
        orderHistory={orderHistory}
        bookings={userBookings}
        onSignOut={handleSignOut}
        onCancelBooking={handleCancelBooking}
      />

      {/* Book Atelier Fitting Modal */}
      <BookFittingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        userProfile={userProfile}
        onOpenAuth={() => setIsAuthOpen(true)}
        onBookingCreated={() => {
          if (currentUser) {
            fetchUserBookings(currentUser.uid);
          }
        }}
      />

      {/* Admin Portal Control Panel */}
      <AdminPortal
        isOpen={isAdminPortalOpen}
        onClose={() => setIsAdminPortalOpen(false)}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingCheckout(false);
        }}
        onAuthSuccess={() => {}}
      />

      {/* =======================================
         PREMIUM ARCHITECTURAL FOOTER
         ======================================= */}
      <footer id="app-footer" className="bg-[#1c1917] text-[#fdfbf7] pt-16 pb-8 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex flex-col">
              <span className="text-base font-semibold tracking-[0.25em] text-[#fdfbf7]">KÄLLAN</span>
              <span className="text-[8px] tracking-[0.4em] text-neutral-400 uppercase font-mono mt-0.5">MENSWEAR ATELIER</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed font-sans max-w-xs">
              Exquisite modern menswear uniforms tailored lovingly in Stockholm. Combining masculine architectural geometry with soft, natural sustainable textiles.
            </p>
          </div>

          {/* Col 2: Customer Help */}
          <div>
            <h4 className="text-[10px] font-mono tracking-[0.2em] uppercase text-neutral-300 font-bold mb-4">
              ATELIER SERVICE
            </h4>
            <ul className="space-y-2 text-[11px] text-neutral-400 font-sans">
              <li><span className="cursor-pointer hover:text-white transition-colors">Shipping & Dispatches</span></li>
              <li><span className="cursor-pointer hover:text-white transition-colors">Atelier Custom Tailoring</span></li>
              <li><span className="cursor-pointer hover:text-white transition-colors">Lifetime Guarantee Policy</span></li>
              <li><span className="cursor-pointer hover:text-white transition-colors">Gift Consultations</span></li>
            </ul>
          </div>

          {/* Col 3: Legal Policy */}
          <div>
            <h4 className="text-[10px] font-mono tracking-[0.2em] uppercase text-neutral-300 font-bold mb-4">
              TRANSPARENCY
            </h4>
            <ul className="space-y-2 text-[11px] text-neutral-400 font-sans">
              <li><span className="cursor-pointer hover:text-white transition-colors">Material Pedigree Registry</span></li>
              <li><span className="cursor-pointer hover:text-white transition-colors">Swedish Design Audits</span></li>
              <li><span className="cursor-pointer hover:text-white transition-colors">Secure Data Policy</span></li>
              <li><span className="cursor-pointer hover:text-white transition-colors">Terms of Atelier Membership</span></li>
            </ul>
          </div>

          {/* Col 4: Store locations */}
          <div>
            <h4 className="text-[10px] font-mono tracking-[0.2em] uppercase text-neutral-300 font-bold mb-4">
              BOUTIQUES
            </h4>
            <ul className="space-y-2 text-[11px] text-neutral-400 font-sans">
              <li><span>Vasagatan 128, Stockholm, Sweden</span></li>
              <li><span>Torstrasse 43, Berlin, Germany</span></li>
              <li><span>Mercer Street 87, New York, USA</span></li>
            </ul>
          </div>

        </div>

        {/* Footer Base bottom bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-neutral-400">
          <p>© 2026 KÄLLAN Studio AB. Stockholm. All rights reserved.</p>
          <div className="flex items-center space-x-1.5 mt-4 sm:mt-0 uppercase tracking-widest text-[9px]">
            <span>256-Bit SSL Encrypted Connection Protected</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
