import { ArrowLeft, ShieldCheck, CheckCircle, CreditCard, Calendar, Lock, Truck, Info, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CartItem, Address, UserProfile, Order } from '../types';

interface CheckoutFlowProps {
  cartItems: CartItem[];
  userProfile: UserProfile;
  onUpdateProfileAddress: (address: Address) => void;
  onOrderPlaced: (order: Order) => void;
  onClose: () => void;
}

export default function CheckoutFlow({
  cartItems,
  userProfile,
  onUpdateProfileAddress,
  onOrderPlaced,
  onClose
}: CheckoutFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: Shipping, 2: Payment, 3: Review, 4: Success
  const [shippingAddress, setShippingAddress] = useState<Address>({
    street: userProfile.shippingAddress.street || '',
    city: userProfile.shippingAddress.city || '',
    state: userProfile.shippingAddress.state || '',
    postalCode: userProfile.shippingAddress.postalCode || '',
    country: userProfile.shippingAddress.country || 'Sweden'
  });
  
  const [contactInfo, setContactInfo] = useState({
    email: userProfile.email || '',
    firstName: userProfile.firstName || '',
    lastName: userProfile.lastName || '',
    phone: userProfile.phone || ''
  });

  const [paymentInfo, setPaymentInfo] = useState({
    cardholderName: `${contactInfo.firstName} ${contactInfo.lastName}`.trim(),
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  });

  const [saveShippingToProfile, setSaveShippingToProfile] = useState(true);
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('express');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const isFreeShipping = subtotal >= 150;
  const shippingCost = shippingMethod === 'express' ? (isFreeShipping ? 0 : 15) : 0;
  const tax = subtotal * 0.08; // 8% sales tax
  const total = subtotal + shippingCost + tax;

  const validateShipping = () => {
    const newErrors: Record<string, string> = {};
    if (!contactInfo.email.includes('@')) newErrors.email = 'Please enter a valid email.';
    if (!contactInfo.firstName) newErrors.firstName = 'First name is required.';
    if (!contactInfo.lastName) newErrors.lastName = 'Last name is required.';
    if (!shippingAddress.street) newErrors.street = 'Street address is required.';
    if (!shippingAddress.city) newErrors.city = 'City is required.';
    if (!shippingAddress.postalCode) newErrors.postalCode = 'Postal code is required.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePayment = () => {
    const newErrors: Record<string, string> = {};
    const cardClean = paymentInfo.cardNumber.replace(/\s/g, '');
    if (cardClean.length < 15 || cardClean.length > 16) newErrors.cardNumber = 'Please enter a valid 15 or 16-digit card number.';
    if (!paymentInfo.expiryDate.includes('/') || paymentInfo.expiryDate.length !== 5) newErrors.expiryDate = 'Format must be MM/YY.';
    if (paymentInfo.cvv.length < 3 || paymentInfo.cvv.length > 4) newErrors.cvv = 'CVV must be 3 or 4 digits.';
    if (!paymentInfo.cardholderName) newErrors.cardholderName = 'Cardholder name is required.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateShipping()) {
        if (saveShippingToProfile) {
          onUpdateProfileAddress(shippingAddress);
        }
        setStep(2);
      }
    } else if (step === 2) {
      if (validatePayment()) {
        setStep(3);
      }
    }
  };

  const handlePlaceOrder = () => {
    setIsProcessing(true);
    
    // Simulate real authorization and secure connection delays
    setTimeout(() => {
      setIsProcessing(false);
      const generatedOrderId = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      
      const newOrder: Order = {
        id: generatedOrderId,
        date: new Date().toISOString().split('T')[0],
        items: [...cartItems],
        subtotal,
        shipping: shippingCost,
        tax,
        total,
        status: 'Processing',
        shippingAddress: { ...shippingAddress },
        paymentMethod: {
          type: paymentInfo.cardNumber.startsWith('4') ? 'Visa' : 'MasterCard',
          last4: paymentInfo.cardNumber.replace(/\s/g, '').slice(-4)
        }
      };

      setPlacedOrder(newOrder);
      onOrderPlaced(newOrder);
      setStep(4);
    }, 2200);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return `${v.slice(0, 2)}/${v.slice(2, 4)}`;
    }
    return v;
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header navigation bar */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-[#ece7de]">
          {step < 4 ? (
            <button
              id="btn-back-checkout"
              onClick={() => {
                if (step === 1) onClose();
                else if (step === 2) setStep(1);
                else if (step === 3) setStep(2);
              }}
              className="flex items-center space-x-2 text-xs font-semibold tracking-widest uppercase text-neutral-600 hover:text-neutral-900 transition-colors focus:outline-none"
            >
              <ArrowLeft size={14} />
              <span>{step === 1 ? 'BACK TO CATALOG' : 'PREVIOUS STEP'}</span>
            </button>
          ) : (
            <div className="w-1" />
          )}

          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold tracking-[0.2em] text-neutral-950 font-sans">KÄLLAN STUDIO</span>
            <span className="text-[9px] tracking-[0.1em] text-neutral-400 uppercase font-mono">SECURE PLATFORM</span>
          </div>

          <div className="flex items-center space-x-1.5 text-emerald-700 text-xs font-semibold tracking-wider font-mono bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-sm">
            <Lock size={12} />
            <span>256-BIT SSL</span>
          </div>
        </div>

        {/* Wizard Progress Stepper */}
        {step < 4 && (
          <div className="mb-10 max-w-xl mx-auto">
            <div className="flex items-center justify-between">
              {[
                { s: 1, label: 'SHIPPING' },
                { s: 2, label: 'PAYMENT' },
                { s: 3, label: 'CONFIRM' }
              ].map((stepper) => (
                <div key={stepper.s} className="flex-1 flex flex-col items-center relative">
                  {/* Circle indicator */}
                  <div
                    id={`stepper-circle-${stepper.s}`}
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-mono font-bold border transition-colors duration-300 ${
                      step === stepper.s
                        ? 'border-neutral-950 bg-neutral-950 text-white shadow-sm'
                        : step > stepper.s
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-[#ece7de] bg-white text-neutral-400'
                    }`}
                  >
                    {step > stepper.s ? '✓' : stepper.s}
                  </div>
                  {/* Label */}
                  <span className={`text-[9px] font-bold tracking-widest mt-2 font-mono ${
                    step === stepper.s ? 'text-neutral-900' : 'text-neutral-400'
                  }`}>
                    {stepper.label}
                  </span>
                  
                  {/* Line Divider */}
                  {stepper.s < 3 && (
                    <div className="absolute top-4 left-[calc(50%+20px)] right-[calc(-50%+20px)] h-[1px] bg-[#ece7de]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content columns */}
        {step === 4 ? (
          /* SUCCESS LANDING PAGE */
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            id="checkout-success-view"
            className="bg-white border border-[#ece7de] rounded-sm p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-sm"
          >
            <div className="flex justify-center mb-6">
              <CheckCircle size={56} className="text-emerald-600 stroke-[1.25]" />
            </div>
            <h2 className="text-3xl font-serif text-neutral-900 tracking-tight font-medium mb-3">
              Order Placed Successfully
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-md mx-auto mb-6">
              Thank you for choosing Källan Studio. Your order has been registered securely and is now processing at our atelier.
            </p>

            {/* Receipt Box */}
            <div className="bg-neutral-50 border border-[#f4f0e8] p-5 rounded-sm mb-8 text-left space-y-4">
              <div className="flex justify-between border-b border-[#ece7de] pb-3 text-xs tracking-wider uppercase font-mono text-neutral-400">
                <span>Receipt Summary</span>
                <span>ID: <strong className="text-neutral-900">{placedOrder?.id}</strong></span>
              </div>
              <div className="grid grid-cols-2 gap-y-2 text-xs">
                <div>
                  <span className="text-neutral-400">Estimated Delivery:</span>
                  <p className="font-semibold text-neutral-800 mt-0.5">3-4 Business Days</p>
                </div>
                <div>
                  <span className="text-neutral-400">Shipping Method:</span>
                  <p className="font-semibold text-neutral-800 mt-0.5 uppercase tracking-wide">Express Air Cargo</p>
                </div>
                <div className="col-span-2 border-t border-[#ece7de] pt-3">
                  <span className="text-neutral-400">Delivering To:</span>
                  <p className="font-medium text-neutral-800 mt-0.5">
                    {placedOrder?.shippingAddress.street}, {placedOrder?.shippingAddress.city}, {placedOrder?.shippingAddress.postalCode}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 justify-center">
              <button
                id="btn-success-view-profile"
                onClick={onClose}
                className="text-xs font-bold tracking-widest uppercase bg-neutral-900 text-white px-8 h-12 rounded-sm hover:bg-neutral-800 transition-colors shadow-sm"
              >
                GO TO PROFILE & ORDERS
              </button>
            </div>
          </motion.div>
        ) : (
          /* STANDARD FORM WITH SUMMARY COLUMN */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Form actions */}
            <div className="lg:col-span-7 bg-white border border-[#ece7de] rounded-sm p-6 sm:p-8 shadow-sm">
              
              {/* STEP 1: SHIPPING INFORMATION */}
              {step === 1 && (
                <div id="checkout-step-shipping" className="space-y-6">
                  <h3 className="text-base font-serif font-medium text-neutral-900 border-b border-[#f4f0e8] pb-3 mb-4">
                    Shipping & Contact Details
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* First Name */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        First Name
                      </label>
                      <input
                        type="text"
                        id="input-shipping-firstname"
                        value={contactInfo.firstName}
                        onChange={(e) => setContactInfo({ ...contactInfo, firstName: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                      />
                      {errors.firstName && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.firstName}</p>}
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Last Name
                      </label>
                      <input
                        type="text"
                        id="input-shipping-lastname"
                        value={contactInfo.lastName}
                        onChange={(e) => setContactInfo({ ...contactInfo, lastName: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                      />
                      {errors.lastName && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Email */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Email Address (for order updates)
                      </label>
                      <input
                        type="email"
                        id="input-shipping-email"
                        value={contactInfo.email}
                        onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                      />
                      {errors.email && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.email}</p>}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="input-shipping-phone"
                        value={contactInfo.phone}
                        onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                        placeholder="+46 XX XXX XX"
                      />
                    </div>
                  </div>

                  {/* Street address */}
                  <div>
                    <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                      Street Address
                    </label>
                    <input
                      type="text"
                      id="input-shipping-street"
                      value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                      placeholder="Street address, apartment, building"
                      className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                    />
                    {errors.street && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.street}</p>}
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {/* City */}
                    <div className="col-span-2">
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        City
                      </label>
                      <input
                        type="text"
                        id="input-shipping-city"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                      />
                      {errors.city && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.city}</p>}
                    </div>

                    {/* Postal Code */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        id="input-shipping-postal"
                        value={shippingAddress.postalCode}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                      />
                      {errors.postalCode && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.postalCode}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* State */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Region / State
                      </label>
                      <input
                        type="text"
                        id="input-shipping-state"
                        value={shippingAddress.state}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none"
                      />
                    </div>

                    {/* Country */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Country
                      </label>
                      <select
                        id="input-shipping-country"
                        value={shippingAddress.country}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm bg-white focus:border-neutral-500 focus:outline-none"
                      >
                        <option value="Sweden">Sweden</option>
                        <option value="Norway">Norway</option>
                        <option value="Denmark">Denmark</option>
                        <option value="Finland">Finland</option>
                        <option value="Germany">Germany</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="United States">United States</option>
                      </select>
                    </div>
                  </div>

                  {/* Profile Address Saving Preference */}
                  <div className="pt-4 flex items-center space-x-3 border-t border-[#f4f0e8]">
                    <input
                      type="checkbox"
                      id="checkbox-save-shipping"
                      checked={saveShippingToProfile}
                      onChange={(e) => setSaveShippingToProfile(e.target.checked)}
                      className="h-4.5 w-4.5 accent-neutral-900 border-[#ece7de] rounded-sm"
                    />
                    <label htmlFor="checkbox-save-shipping" className="text-xs text-neutral-600 font-sans cursor-pointer select-none">
                      Save shipping address to my profile settings
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 2: SECURE PAYMENT DETAILS */}
              {step === 2 && (
                <div id="checkout-step-payment" className="space-y-6">
                  <div className="flex items-center justify-between border-b border-[#f4f0e8] pb-3 mb-4">
                    <h3 className="text-base font-serif font-medium text-neutral-900">
                      Secure Card Authorization
                    </h3>
                    <div className="flex space-x-1">
                      <div className="h-6 w-9 bg-neutral-100 rounded-sm border border-neutral-200 flex items-center justify-center text-[8px] font-bold font-mono">VISA</div>
                      <div className="h-6 w-9 bg-neutral-100 rounded-sm border border-neutral-200 flex items-center justify-center text-[8px] font-bold font-mono">MC</div>
                      <div className="h-6 w-9 bg-neutral-100 rounded-sm border border-neutral-200 flex items-center justify-center text-[8px] font-bold font-mono">AMEX</div>
                    </div>
                  </div>

                  {/* Payment Card Simulation graphics panel */}
                  <div className="relative bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-950 p-6 rounded-md text-white shadow-lg overflow-hidden max-w-sm mx-auto mb-6">
                    <div className="absolute top-0 right-0 p-8 opacity-10 font-mono text-[70px] pointer-events-none select-none">KÄLLAN</div>
                    <div className="flex justify-between items-start mb-10">
                      <div className="h-9 w-12 bg-amber-400/25 border border-amber-300/30 rounded-sm flex items-center justify-center opacity-70">
                        <div className="grid grid-cols-3 gap-0.5 w-7 h-5 opacity-40">
                          <div className="bg-neutral-900 rounded-sm"></div>
                          <div className="bg-neutral-900 rounded-sm"></div>
                          <div className="bg-neutral-900 rounded-sm"></div>
                        </div>
                      </div>
                      <Lock size={16} className="text-neutral-400" />
                    </div>
                    <div>
                      {/* Card Number display */}
                      <p className="font-mono text-base tracking-[0.15em] mb-4 min-h-[24px]">
                        {paymentInfo.cardNumber || '•••• •••• •••• ••••'}
                      </p>
                      <div className="flex justify-between items-end font-mono">
                        <div>
                          <p className="text-[8px] text-neutral-400 uppercase tracking-widest">Cardholder</p>
                          <p className="text-[11px] font-bold tracking-wide uppercase min-h-[16px]">
                            {paymentInfo.cardholderName || 'Name'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[8px] text-neutral-400 uppercase tracking-widest">Expires</p>
                          <p className="text-[11px] font-bold min-h-[16px]">{paymentInfo.expiryDate || 'MM/YY'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Inputs */}
                  <div className="space-y-4">
                    {/* Cardholder Name */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        id="input-cardholder-name"
                        value={paymentInfo.cardholderName}
                        onChange={(e) => setPaymentInfo({ ...paymentInfo, cardholderName: e.target.value })}
                        className="w-full h-11 border border-[#ece7de] px-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none uppercase"
                      />
                      {errors.cardholderName && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.cardholderName}</p>}
                    </div>

                    {/* Card Number */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                        Card Number (Secure encryption)
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          id="input-card-number"
                          value={paymentInfo.cardNumber}
                          onChange={(e) => setPaymentInfo({ ...paymentInfo, cardNumber: formatCardNumber(e.target.value) })}
                          maxLength={19}
                          placeholder="4242 4242 4242 4242"
                          className="w-full h-11 border border-[#ece7de] pl-10 pr-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none font-mono"
                        />
                        <CreditCard size={16} className="absolute left-3.5 top-3.5 text-neutral-400" />
                      </div>
                      {errors.cardNumber && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.cardNumber}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Expiration Date */}
                      <div>
                        <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                          Expiration Date
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            id="input-card-expiry"
                            value={paymentInfo.expiryDate}
                            onChange={(e) => setPaymentInfo({ ...paymentInfo, expiryDate: formatExpiry(e.target.value) })}
                            maxLength={5}
                            placeholder="MM/YY"
                            className="w-full h-11 border border-[#ece7de] pl-10 pr-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none font-mono"
                          />
                          <Calendar size={16} className="absolute left-3.5 top-3.5 text-neutral-400" />
                        </div>
                        {errors.expiryDate && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.expiryDate}</p>}
                      </div>

                      {/* CVV */}
                      <div>
                        <label className="block text-[10px] font-semibold tracking-widest text-neutral-500 uppercase font-mono mb-1.5">
                          Security CVV
                        </label>
                        <div className="relative">
                          <input
                            type="password"
                            id="input-card-cvv"
                            value={paymentInfo.cvv}
                            onChange={(e) => setPaymentInfo({ ...paymentInfo, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                            maxLength={4}
                            placeholder="•••"
                            className="w-full h-11 border border-[#ece7de] pl-10 pr-4 text-sm rounded-sm focus:border-neutral-500 focus:outline-none font-mono"
                          />
                          <Lock size={15} className="absolute left-3.5 top-3.5 text-neutral-400" />
                        </div>
                        {errors.cvv && <p className="text-[10px] text-red-500 mt-1 font-mono">{errors.cvv}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="bg-neutral-50 border border-neutral-100 p-4 rounded-sm flex items-start space-x-3 text-xs text-neutral-500">
                    <ShieldCheck size={16} className="text-emerald-600 mt-0.5 shrink-0" />
                    <p className="leading-relaxed">
                      Your credit card information is processed fully sandboxed, encrypted with AES-256 standard, and never saved on our server clusters.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 3: ORDER REVIEW & CONFIRMATION */}
              {step === 3 && (
                <div id="checkout-step-review" className="space-y-6">
                  <h3 className="text-base font-serif font-medium text-neutral-900 border-b border-[#f4f0e8] pb-3 mb-4">
                    Order Verification
                  </h3>

                  <div className="divide-y divide-[#f4f0e8]">
                    
                    {/* Delivery Block */}
                    <div className="py-4 first:pt-0">
                      <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono block mb-1">
                        SHIPPING ADDRESS
                      </span>
                      <p className="text-sm font-medium text-neutral-800">
                        {contactInfo.firstName} {contactInfo.lastName}
                      </p>
                      <p className="text-xs text-neutral-600 mt-0.5">
                        {shippingAddress.street}, {shippingAddress.city}, {shippingAddress.postalCode}, {shippingAddress.country}
                      </p>
                      <p className="text-xs text-neutral-600 mt-0.5">Phone: {contactInfo.phone}</p>
                    </div>

                    {/* Payment Block */}
                    <div className="py-4">
                      <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono block mb-1">
                        PAYMENT METHOD
                      </span>
                      <div className="flex items-center space-x-2 text-sm text-neutral-800 font-medium">
                        <CreditCard size={15} className="text-neutral-500" />
                        <span>
                          {paymentInfo.cardNumber.startsWith('4') ? 'Visa' : 'MasterCard'} ending in {paymentInfo.cardNumber.replace(/\s/g, '').slice(-4)}
                        </span>
                      </div>
                    </div>

                    {/* Shipping Method Block */}
                    <div className="py-4 last:pb-0">
                      <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono block mb-1">
                        SHIPPING SPEED
                      </span>
                      <div className="flex items-center space-x-2 text-xs text-neutral-800">
                        <Truck size={15} className="text-neutral-500" />
                        <div>
                          <p className="font-semibold text-neutral-800">Complimentary Atelier Express (3-4 Business Days)</p>
                          <p className="text-neutral-500 text-[11px] mt-0.5">Dispatched directly from Stockholm with fully tracked carbon-neutral shipping.</p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Action buttons footer */}
              <div className="mt-8 border-t border-[#ece7de] pt-6 flex justify-end">
                {step < 3 ? (
                  <button
                    id="btn-checkout-next"
                    onClick={handleNextStep}
                    className="w-full sm:w-auto h-12 px-10 bg-neutral-900 text-white text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-neutral-800 transition-colors shadow-sm"
                  >
                    CONTINUE TO {step === 1 ? 'PAYMENT' : 'VERIFICATION'}
                  </button>
                ) : (
                  <button
                    id="btn-checkout-place-order"
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                    className="w-full sm:w-auto h-12 px-12 bg-neutral-900 text-white text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-neutral-800 transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:opacity-85"
                  >
                    {isProcessing ? (
                      <div className="flex items-center space-x-2">
                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>PROCESSING TRUSTED ENCRYPTION...</span>
                      </div>
                    ) : (
                      <span>PLACE SECURE ORDER (${total.toFixed(2)})</span>
                    )}
                  </button>
                )}
              </div>

            </div>

            {/* Right Column: Order Summary (Scannable Sticky Card) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Order summary box */}
              <div className="bg-[#fcfaf5] border border-[#ece7de] rounded-sm p-6 shadow-sm">
                <h3 className="text-xs font-semibold tracking-widest text-neutral-900 uppercase font-mono border-b border-[#ece7de] pb-3.5 mb-4">
                  BAG SUMMARY ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})
                </h3>

                {/* Items loop */}
                <div className="divide-y divide-[#ece7de]/60 max-h-60 overflow-y-auto mb-6 pr-1">
                  {cartItems.map((item) => (
                    <div key={`${item.product.id}-${item.selectedSize}`} className="flex py-3.5 first:pt-0 last:pb-0">
                      <div className="h-14 w-11 bg-neutral-100 rounded-sm overflow-hidden shrink-0 border border-[#ece7de]">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="ml-3 flex-1 flex flex-col justify-between text-xs">
                        <div>
                          <p className="font-semibold text-neutral-900 line-clamp-1">{item.product.name}</p>
                          <p className="text-neutral-400 font-mono text-[10px] uppercase mt-0.5">Size: {item.selectedSize}</p>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-neutral-500 font-mono text-[10px]">Qty {item.quantity}</span>
                          <span className="font-bold text-neutral-900 font-mono">${(item.product.price * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary Totals */}
                <div className="border-t border-[#ece7de] pt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between items-center text-neutral-600">
                    <span>Atelier Subtotal</span>
                    <span className="font-mono font-medium">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-neutral-600">
                    <span>Estimated Shipping</span>
                    <span className="font-semibold font-mono">
                      {isFreeShipping ? <span className="text-emerald-700 uppercase font-sans">Free</span> : '$15.00'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-neutral-600">
                    <span>VAT / Sales Tax (8%)</span>
                    <span className="font-mono">${tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-[#ece7de] pt-3 flex justify-between items-center text-neutral-950 font-bold text-sm">
                    <span className="font-mono tracking-wider uppercase text-[10px]">Total Due</span>
                    <span className="font-mono">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Guarantees Box */}
              <div className="bg-white border border-[#ece7de] rounded-sm p-5 space-y-3.5 shadow-sm text-xs">
                <div className="flex items-start space-x-2.5 text-neutral-700">
                  <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Encrypted Checkout Shield</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Secure payment authorization is fully protected using state-of-the-art tokenized security protocols.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-2.5 text-neutral-700">
                  <Info size={16} className="text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Exquisite Packaging Included</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Every order is sent wrapped carefully in silk tissue and sealed inside our signature heavy linen-texture boxes.</p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
