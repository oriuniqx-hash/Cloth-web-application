import { X, User, MapPin, ClipboardList, Sliders, Check, ChevronDown, ChevronUp, Package, Truck, ArrowRight, LogOut, Calendar, Clock, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, FormEvent, useEffect } from 'react';
import { UserProfile, Address, Order, Booking } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  orderHistory: Order[];
  bookings: Booking[];
  onSignOut: () => void;
  onCancelBooking?: (bookingId: string) => void;
}

export default function UserProfileModal({
  isOpen,
  onClose,
  userProfile,
  onUpdateProfile,
  orderHistory,
  bookings = [],
  onSignOut,
  onCancelBooking
}: UserProfileModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'orders' | 'preferences' | 'bookings'>('orders');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Form states initialized from props
  const [firstName, setFirstName] = useState(userProfile.firstName);
  const [lastName, setLastName] = useState(userProfile.lastName);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);

  const [shippingAddress, setShippingAddress] = useState<Address>({ ...userProfile.shippingAddress });
  const [billingAddress, setBillingAddress] = useState<Address>({ ...userProfile.billingAddress });

  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(userProfile.preferences);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Sync form states with userProfile props when user changes
  useEffect(() => {
    setFirstName(userProfile.firstName);
    setLastName(userProfile.lastName);
    setEmail(userProfile.email);
    setPhone(userProfile.phone || "");
    setShippingAddress({ ...userProfile.shippingAddress });
    setBillingAddress({ ...userProfile.billingAddress });
    setSelectedPrefs(userProfile.preferences || []);
  }, [userProfile]);

  if (!isOpen) return null;

  const stylePreferences = [
    'Tailored Minimalist',
    'Chunky Organic Knits',
    'Unstructured Linen & Cottons',
    'Architectural Outerwear',
    'Monochromatic Palettes',
    'Earthy & Raw Textures'
  ];

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      firstName,
      lastName,
      email,
      phone
    });
    triggerSuccess('profile');
  };

  const handleSaveAddresses = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      shippingAddress,
      billingAddress
    });
    triggerSuccess('addresses');
  };

  const handleTogglePreference = (pref: string) => {
    const updated = selectedPrefs.includes(pref)
      ? selectedPrefs.filter((p) => p !== pref)
      : [...selectedPrefs, pref];
    
    setSelectedPrefs(updated);
  };

  const handleSavePreferences = () => {
    onUpdateProfile({
      ...userProfile,
      preferences: selectedPrefs
    });
    triggerSuccess('preferences');
  };

  const triggerSuccess = (key: string) => {
    setSaveSuccess(key);
    setTimeout(() => {
      setSaveSuccess(null);
    }, 2000);
  };

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  // Status mapping for visual tracker
  const getStatusStep = (status: Order['status']) => {
    switch (status) {
      case 'Processing': return 1;
      case 'Shipped': return 2;
      case 'Delivered': return 3;
      default: return 1;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm pointer-events-auto"
        />

        {/* Modal panel container */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ type: 'spring', damping: 24, stiffness: 210 }}
          id="user-profile-management-modal"
          className="relative bg-[#fdfbf7] w-full max-w-4xl rounded-sm border border-[#ece7de] shadow-2xl overflow-hidden z-10 max-h-[85vh] flex flex-col md:flex-row"
        >
          {/* Close button */}
          <button
            id="btn-close-profile"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/85 hover:bg-white text-neutral-800 hover:text-black shadow-sm transition-all focus:outline-none"
          >
            <X size={18} />
          </button>

          {/* Left: Sidebar Navigation */}
          <div className="w-full md:w-64 bg-[#fbf9f4] border-b md:border-b-0 md:border-r border-[#ece7de] p-6 flex flex-col justify-between">
            <div className="pt-2">
              <div className="flex items-center space-x-3 mb-8">
                <div className="h-10 w-10 rounded-full bg-neutral-900 text-[#fdfbf7] flex items-center justify-center font-bold text-sm tracking-widest uppercase font-mono">
                  {userProfile.firstName ? userProfile.firstName[0] : 'U'}
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight text-neutral-900">
                    {userProfile.firstName ? `${userProfile.firstName} ${userProfile.lastName}` : 'Guest User'}
                  </h3>
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                    Atelier Member
                  </span>
                </div>
              </div>

              <nav className="space-y-1">
                {[
                  { id: 'orders', label: 'Order History', icon: ClipboardList },
                  { id: 'bookings', label: 'Atelier Fittings', icon: Calendar },
                  { id: 'profile', label: 'Personal Info', icon: User },
                  { id: 'addresses', label: 'Addresses', icon: MapPin },
                  { id: 'preferences', label: 'Styling Preferences', icon: Sliders }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      id={`tab-profile-${tab.id}`}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-sm text-xs font-semibold tracking-widest uppercase transition-all ${
                        activeTab === tab.id
                          ? 'bg-neutral-900 text-[#fdfbf7]'
                          : 'text-neutral-500 hover:text-neutral-900 hover:bg-[#f4f0e8]'
                      }`}
                    >
                      <Icon size={14} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-6 border-t border-[#ece7de]/60 space-y-4">
              <button
                id="btn-profile-signout"
                onClick={onSignOut}
                className="w-full h-10 border border-[#ece7de] bg-white text-neutral-800 text-xs font-semibold tracking-widest uppercase rounded-sm hover:bg-neutral-50 hover:text-black transition-colors flex items-center justify-center space-x-2"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
              <div className="hidden md:block text-[10px] font-mono text-neutral-400">
                <p>© 2026 Källan Studio</p>
                <p className="mt-1">Stockholm, Sweden</p>
              </div>
            </div>
          </div>

          {/* Right: Tab Workspaces */}
          <div className="flex-1 p-6 sm:p-8 overflow-y-auto h-full max-h-[85vh] min-h-[400px]">
            
            {/* TAB 1: ORDER HISTORY */}
            {activeTab === 'orders' && (
              <div id="panel-profile-orders" className="space-y-6">
                <div className="border-b border-[#f4f0e8] pb-3 mb-4">
                  <h2 className="text-lg font-serif font-medium text-neutral-900">Order History & Tracking</h2>
                  <p className="text-xs text-neutral-400 mt-1">Track status and review records of all your atelier purchases.</p>
                </div>

                {orderHistory.length === 0 ? (
                  <div className="text-center py-12 bg-white border border-[#ece7de] rounded-sm">
                    <ClipboardList size={36} className="text-neutral-300 mx-auto mb-3" />
                    <p className="text-xs text-neutral-500 font-mono">NO COMPLETED PURCHASES FOUND</p>
                    <p className="text-[11px] text-neutral-400 max-w-xs mx-auto mt-2 leading-relaxed">
                      Items purchased in this session will populate here immediately with real-time fulfillment tracking.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orderHistory.map((order) => {
                      const isExpanded = expandedOrderId === order.id;
                      const currentStep = getStatusStep(order.status);
                      
                      return (
                        <div
                          key={order.id}
                          id={`order-block-${order.id}`}
                          className="bg-white border border-[#ece7de] rounded-sm overflow-hidden shadow-sm"
                        >
                          {/* Order collapsed header */}
                          <div
                            onClick={() => toggleOrderExpand(order.id)}
                            className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between cursor-pointer hover:bg-neutral-50 transition-colors"
                          >
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 flex-1 pr-4">
                              <div>
                                <span className="text-[9px] font-semibold tracking-widest text-neutral-400 uppercase font-mono">ORDER ID</span>
                                <p className="text-xs font-bold text-neutral-800 mt-0.5">{order.id}</p>
                              </div>
                              <div>
                                <span className="text-[9px] font-semibold tracking-widest text-neutral-400 uppercase font-mono">DATE</span>
                                <p className="text-xs text-neutral-700 mt-0.5">{order.date}</p>
                              </div>
                              <div>
                                <span className="text-[9px] font-semibold tracking-widest text-neutral-400 uppercase font-mono">TOTAL</span>
                                <p className="text-xs font-semibold text-neutral-900 font-mono mt-0.5">${order.total.toFixed(2)}</p>
                              </div>
                              <div>
                                <span className="text-[9px] font-semibold tracking-widest text-neutral-400 uppercase font-mono">STATUS</span>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold mt-1 font-sans ${
                                  order.status === 'Delivered'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}>
                                  {order.status}
                                </span>
                              </div>
                            </div>
                            <div className="self-end sm:self-auto mt-4 sm:mt-0 pl-4 border-l border-[#ece7de]/60">
                              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </div>
                          </div>

                          {/* Order expanded detailed tracking panel */}
                          {isExpanded && (
                            <div className="bg-[#fcfaf5] border-t border-[#ece7de] p-4 sm:p-6 space-y-6">
                              
                              {/* 1. Interactive Tracking Stepper */}
                              <div>
                                <h4 className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono mb-4">
                                  REAL-TIME ATELIER STATUS
                                </h4>
                                <div className="flex items-center justify-between max-w-md">
                                  {[
                                    { label: 'Packing', desc: ' Stockholm Atelier', step: 1, icon: Package },
                                    { label: 'In Transit', desc: 'Global Logistics', step: 2, icon: Truck },
                                    { label: 'Delivered', desc: 'Secure Handover', step: 3, icon: Check }
                                  ].map((track) => {
                                    const TrackIcon = track.icon;
                                    const isDone = currentStep >= track.step;
                                    const isCurrent = currentStep === track.step;
                                    
                                    return (
                                      <div key={track.step} className="flex-1 flex flex-col items-center relative">
                                        <div className={`h-8 w-8 rounded-full border flex items-center justify-center transition-colors ${
                                          isCurrent
                                            ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                                            : isDone
                                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                            : 'border-neutral-200 bg-white text-neutral-300'
                                        }`}>
                                          <TrackIcon size={14} />
                                        </div>
                                        <span className={`text-[10px] font-bold mt-1.5 ${isCurrent ? 'text-neutral-900' : 'text-neutral-400'}`}>
                                          {track.label}
                                        </span>
                                        <span className="text-[8px] text-neutral-400 text-center font-mono">{track.desc}</span>
                                        
                                        {track.step < 3 && (
                                          <div className={`absolute top-4 left-[calc(50%+16px)] right-[calc(-50%+16px)] h-[1.5px] ${
                                            currentStep > track.step ? 'bg-emerald-600' : 'bg-neutral-200'
                                          }`} />
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* 2. Items Bought List */}
                              <div className="border-t border-[#ece7de] pt-5">
                                <h4 className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono mb-3">
                                  PURCHASED PIECES
                                </h4>
                                <div className="space-y-3.5">
                                  {order.items.map((item) => (
                                    <div key={`${item.product.id}-${item.selectedSize}`} className="flex justify-between items-center bg-white border border-[#f4f0e8] p-3 rounded-sm">
                                      <div className="flex items-center space-x-3">
                                        <div className="h-12 w-9 bg-neutral-100 rounded-sm overflow-hidden shrink-0">
                                          <img src={item.product.image} alt={item.product.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                                        </div>
                                        <div>
                                          <p className="text-xs font-semibold text-neutral-800">{item.product.name}</p>
                                          <p className="text-[10px] font-mono text-neutral-400 uppercase mt-0.5">SIZE {item.selectedSize} · QTY {item.quantity}</p>
                                        </div>
                                      </div>
                                      <span className="text-xs font-bold font-mono text-neutral-800">
                                        ${(item.product.price * item.quantity).toFixed(2)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* 3. Address and payment summaries */}
                              <div className="border-t border-[#ece7de] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-600">
                                <div>
                                  <span className="text-[10px] font-mono font-semibold text-neutral-400 uppercase">DELIVERY DESTINATION</span>
                                  <p className="font-semibold text-neutral-800 mt-0.5">
                                    {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-[10px] font-mono font-semibold text-neutral-400 uppercase">PAYMENT RECEIPT</span>
                                  <p className="font-semibold text-neutral-800 mt-0.5">
                                    Authorized via {order.paymentMethod.type} (Ending in {order.paymentMethod.last4})
                                  </p>
                                </div>
                              </div>

                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PERSONAL INFO EDITOR */}
            {activeTab === 'profile' && (
              <form id="panel-profile-info" onSubmit={handleSaveProfile} className="space-y-6">
                <div className="border-b border-[#f4f0e8] pb-3 mb-4">
                  <h2 className="text-lg font-serif font-medium text-neutral-900">Personal Account Identity</h2>
                  <p className="text-xs text-neutral-400 mt-1">Manage core registry credentials for secure checkout dispatching.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">First Name</label>
                    <input
                      type="text"
                      id="input-profile-firstname"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">Last Name</label>
                    <input
                      type="text"
                      id="input-profile-lastname"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">Email Address</label>
                    <input
                      type="email"
                      id="input-profile-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      id="input-profile-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#f4f0e8] flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 font-mono">ALL TRANSACTIONS ENCRYPTED</span>
                  <button
                    type="submit"
                    id="btn-save-profile"
                    className="h-11 px-8 bg-neutral-900 text-white text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-neutral-800 transition-colors flex items-center space-x-2"
                  >
                    {saveSuccess === 'profile' ? (
                      <>
                        <Check size={14} />
                        <span>CHANGES RECORDED</span>
                      </>
                    ) : (
                      <span>UPDATE IDENTITY</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: ADDRESS MANAGEMENT */}
            {activeTab === 'addresses' && (
              <form id="panel-profile-addresses" onSubmit={handleSaveAddresses} className="space-y-6">
                <div className="border-b border-[#f4f0e8] pb-3 mb-4">
                  <h2 className="text-lg font-serif font-medium text-neutral-900">Address Book</h2>
                  <p className="text-xs text-neutral-400 mt-1">Preset destination addresses for lightning-fast secure checkout checkout operations.</p>
                </div>

                {/* Shipping Address Sub-form */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold tracking-widest text-neutral-900 uppercase font-mono border-b border-[#f4f0e8] pb-1.5 mb-2">
                    DEFAULT SHIPPING ADDRESS
                  </h3>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">Street Address</label>
                    <input
                      type="text"
                      id="input-profile-shipping-street"
                      value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                      className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">City</label>
                      <input
                        type="text"
                        id="input-profile-shipping-city"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">Postal Code / Zip</label>
                      <input
                        type="text"
                        id="input-profile-shipping-postal"
                        value={shippingAddress.postalCode}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">State / Region</label>
                      <input
                        type="text"
                        id="input-profile-shipping-state"
                        value={shippingAddress.state}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">Country</label>
                      <input
                        type="text"
                        id="input-profile-shipping-country"
                        value={shippingAddress.country}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#f4f0e8] flex justify-end">
                  <button
                    type="submit"
                    id="btn-save-addresses"
                    className="h-11 px-8 bg-neutral-900 text-white text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-neutral-800 transition-colors flex items-center space-x-2"
                  >
                    {saveSuccess === 'addresses' ? (
                      <>
                        <Check size={14} />
                        <span>ADDRESS BOOK SECURED</span>
                      </>
                    ) : (
                      <span>SAVE ADDRESSES</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 4: PERSONALIZED PREFERENCES */}
            {activeTab === 'preferences' && (
              <div id="panel-profile-preferences" className="space-y-6">
                <div className="border-b border-[#f4f0e8] pb-3 mb-4">
                  <h2 className="text-lg font-serif font-medium text-neutral-900">Styling Preferences</h2>
                  <p className="text-xs text-neutral-400 mt-1">Calibrate your profile options to prioritize matching pieces on our catalog grids.</p>
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono block">
                    MY CURRENT CODES & SILHOUETTES
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {stylePreferences.map((pref) => {
                      const isSelected = selectedPrefs.includes(pref);
                      return (
                        <div
                          key={pref}
                          onClick={() => handleTogglePreference(pref)}
                          className={`p-4 border rounded-sm cursor-pointer select-none transition-all flex items-center justify-between ${
                            isSelected
                              ? 'border-neutral-900 bg-neutral-900 text-white font-semibold'
                              : 'border-[#ece7de] bg-white text-neutral-700 hover:border-neutral-400'
                          }`}
                        >
                          <span className="text-xs tracking-wide">{pref}</span>
                          <div className={`h-4.5 w-4.5 rounded-sm border flex items-center justify-center ${
                            isSelected ? 'bg-white text-neutral-900 border-white' : 'border-neutral-200'
                          }`}>
                            {isSelected && <Check size={10} strokeWidth={3} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-neutral-50 border border-[#f4f0e8] p-4 rounded-sm text-xs text-neutral-500 leading-relaxed font-sans">
                  <strong>Atelier Tailored Assistant Recommendation:</strong> Based on your selections, we will automatically tailor recommendation panels and exclusive new-season alerts for you.
                </div>

                <div className="pt-4 border-t border-[#f4f0e8] flex justify-end">
                  <button
                    id="btn-save-preferences"
                    onClick={handleSavePreferences}
                    className="h-11 px-8 bg-neutral-900 text-white text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-neutral-800 transition-colors flex items-center space-x-2"
                  >
                    {saveSuccess === 'preferences' ? (
                      <>
                        <Check size={14} />
                        <span>CALIBRATIONS RECORDED</span>
                      </>
                    ) : (
                      <span>SAVE PREFERENCES</span>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: ATELIER FITTINGS TRACKING */}
            {activeTab === 'bookings' && (
              <div id="panel-profile-bookings" className="space-y-6">
                <div className="border-b border-[#f4f0e8] pb-3 mb-4">
                  <h2 className="text-lg font-serif font-medium text-neutral-900">Atelier Bookings</h2>
                  <p className="text-xs text-neutral-400 mt-1">Monitor the status of your tailored consultations and measurement slots.</p>
                </div>

                {bookings.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-neutral-200 rounded-sm">
                    <Calendar className="text-neutral-200 mx-auto mb-3" size={32} />
                    <p className="text-xs text-neutral-500 font-mono">NO APPOINTMENTS SCHEDULED</p>
                    <p className="text-[11px] text-neutral-400 mt-1 max-w-xs mx-auto">
                      Schedule a fitting directly from the main studio banner to design bespoke wool-blend coats or trousers.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="border border-[#ece7de] rounded-sm bg-white p-5 space-y-4 shadow-sm"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#f4f0e8] pb-3">
                          <div className="space-y-0.5">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-mono font-bold text-neutral-900 uppercase">
                                {booking.id}
                              </span>
                              <span className="text-[10px] text-neutral-400 font-mono">
                                Requested {new Date(booking.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <span className="inline-block px-2 py-0.5 rounded-sm bg-neutral-100 text-neutral-800 text-[9px] font-mono uppercase tracking-widest border border-neutral-200">
                              {booking.type}
                            </span>
                          </div>

                          <div className="mt-3 sm:mt-0 flex items-center space-x-2.5">
                            <span className={`px-2.5 py-1 rounded-sm text-[9px] font-mono uppercase tracking-wider font-bold ${
                              booking.status === 'Confirmed' ? 'bg-green-50 text-green-700 border border-green-100' :
                              booking.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                              booking.status === 'Completed' ? 'bg-neutral-900 text-white' :
                              booking.status === 'Rescheduled' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                              'bg-red-50 text-red-700 border border-red-100'
                            }`}>
                              {booking.status}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div className="flex items-center space-x-2.5 text-neutral-700">
                            <Calendar size={14} className="text-neutral-400 shrink-0" />
                            <span>Scheduled Date: <strong>{booking.date}</strong></span>
                          </div>
                          <div className="flex items-center space-x-2.5 text-neutral-700">
                            <Clock size={14} className="text-neutral-400 shrink-0" />
                            <span>Requested Slot: <strong>{booking.time}</strong></span>
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="bg-[#fbf9f4] p-3 border border-[#ece7de] rounded-sm text-[11px] text-neutral-600 leading-relaxed font-sans">
                            <strong>My Bespoke Notes:</strong> "{booking.notes}"
                          </div>
                        )}

                        {booking.status === 'Pending' && onCancelBooking && (
                          <div className="flex justify-end pt-1">
                            <button
                              id={`btn-cancel-pending-${booking.id}`}
                              onClick={() => onCancelBooking(booking.id)}
                              className="text-[10px] font-mono tracking-widest text-red-500 hover:text-red-700 uppercase font-bold"
                            >
                              Cancel Request
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
