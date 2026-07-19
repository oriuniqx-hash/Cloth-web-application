import { X, Star, Heart, Check, RefreshCcw, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Product } from '../types';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string) => void;
}

export default function ProductDetailsModal({
  product,
  onClose,
  onAddToCart
}: ProductDetailsModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeSection, setActiveSection] = useState<'details' | 'care' | 'shipping'>('details');
  const [sizeError, setSizeError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [addedSuccessfully, setAddedSuccessfully] = useState(false);

  if (!product) return null;

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    setIsAdding(true);

    // Simulate luxury brand premium adding experience
    setTimeout(() => {
      setIsAdding(false);
      setAddedSuccessfully(true);
      onAddToCart(product, selectedSize);

      setTimeout(() => {
        setAddedSuccessfully(false);
      }, 1500);
    }, 850);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm pointer-events-auto"
        />

        {/* Modal Panel */}
        <motion.div
          initial={{ scale: 0.95, y: 15, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 15, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          id={`product-details-modal-${product.id}`}
          className="relative bg-[#fdfbf7] w-full max-w-4xl rounded-sm border border-[#ece7de] shadow-2xl overflow-hidden z-10 max-h-[90vh] overflow-y-auto"
        >
          {/* Close Button */}
          <button
            id="btn-close-details"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/85 hover:bg-white text-neutral-800 hover:text-black shadow-sm transition-all focus:outline-none"
            aria-label="Close panel"
          >
            <X size={18} />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* Left: Product Image */}
            <div className="bg-neutral-100 relative aspect-[4/5] md:aspect-auto md:h-full min-h-[350px] md:min-h-[500px]">
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center absolute inset-0"
              />
              {product.isNew && (
                <span className="absolute top-4 left-4 bg-neutral-900 text-white text-[9px] font-medium uppercase tracking-widest px-2.5 py-1 rounded-sm">
                  NEW SEASON
                </span>
              )}
            </div>

            {/* Right: Product Details Form */}
            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                {/* Category & Rating Row */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase font-mono">
                    {product.category}
                  </span>
                  <div className="flex items-center space-x-1.5">
                    <Star size={12} className="text-amber-500" fill="currentColor" />
                    <span className="text-xs font-medium text-neutral-600 font-mono">
                      {product.rating.toFixed(1)} / 5.0
                    </span>
                  </div>
                </div>

                {/* Name */}
                <h2 className="text-2xl font-serif text-neutral-900 tracking-tight font-medium mb-2">
                  {product.name}
                </h2>

                {/* Price */}
                <div className="text-lg font-semibold text-neutral-900 font-mono mb-4">
                  ${product.price.toFixed(2)}
                </div>

                {/* Description */}
                <p className="text-sm text-neutral-600 leading-relaxed mb-6 font-sans">
                  {product.description}
                </p>

                {/* Size Selector */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2.5">
                    <label className="text-[11px] font-semibold tracking-widest text-neutral-900 uppercase font-mono">
                      SELECT SIZE
                    </label>
                    <span className="text-[11px] text-neutral-400 underline cursor-pointer hover:text-neutral-600 font-sans">
                      Sizing Guide
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        id={`btn-size-${size}`}
                        onClick={() => {
                          setSelectedSize(size);
                          setSizeError(false);
                        }}
                        className={`min-w-[48px] h-11 px-3 border rounded-sm flex items-center justify-center text-xs font-mono tracking-widest transition-all ${
                          selectedSize === size
                            ? 'border-neutral-900 bg-neutral-900 text-white font-semibold'
                            : 'border-[#ece7de] bg-white text-neutral-700 hover:border-neutral-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  {sizeError && (
                    <p id="size-selection-error" className="text-xs text-red-500 font-mono mt-2">
                      Please select a size to proceed.
                    </p>
                  )}
                </div>

                {/* Interactive Add to Cart & Wishlist Controls */}
                <div className="flex space-x-3 mb-8">
                  <button
                    id="btn-add-to-cart-modal"
                    onClick={handleAddToCart}
                    disabled={isAdding}
                    className={`flex-1 h-12 flex items-center justify-center text-xs font-bold tracking-widest uppercase transition-all duration-300 rounded-sm shadow-sm ${
                      addedSuccessfully
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-neutral-900 hover:bg-neutral-800 text-white hover:shadow-md'
                    } disabled:opacity-85`}
                  >
                    {isAdding ? (
                      <div className="flex items-center space-x-2">
                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>SECURING ITEM...</span>
                      </div>
                    ) : addedSuccessfully ? (
                      <div className="flex items-center space-x-2">
                        <Check size={16} />
                        <span>ADDED TO BAG</span>
                      </div>
                    ) : (
                      <span>ADD TO SHOPPING BAG</span>
                    )}
                  </button>
                  <button
                    id="btn-add-wishlist"
                    className="w-12 h-12 border border-[#ece7de] rounded-sm flex items-center justify-center text-neutral-600 hover:text-red-500 hover:border-neutral-300 transition-colors bg-white shadow-sm"
                    title="Add to Wishlist"
                  >
                    <Heart size={18} />
                  </button>
                </div>
              </div>

              {/* Informational Accordion Tabs */}
              <div className="border-t border-[#ece7de] pt-5">
                <div className="flex border-b border-[#ece7de] mb-4 text-xs font-medium tracking-widest uppercase font-mono">
                  <button
                    id="btn-tab-details"
                    onClick={() => setActiveSection('details')}
                    className={`pb-2.5 mr-6 relative transition-colors ${
                      activeSection === 'details' ? 'text-neutral-900 font-bold' : 'text-neutral-400 hover:text-neutral-600'
                    }`}
                  >
                    DETAILS
                    {activeSection === 'details' && (
                      <motion.div layoutId="tabUnderline" className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900" />
                    )}
                  </button>
                  <button
                    id="btn-tab-care"
                    onClick={() => setActiveSection('care')}
                    className={`pb-2.5 mr-6 relative transition-colors ${
                      activeSection === 'care' ? 'text-neutral-900 font-bold' : 'text-neutral-400 hover:text-neutral-600'
                    }`}
                  >
                    MATERIALS & CARE
                    {activeSection === 'care' && (
                      <motion.div layoutId="tabUnderline" className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900" />
                    )}
                  </button>
                  <button
                    id="btn-tab-shipping"
                    onClick={() => setActiveSection('shipping')}
                    className={`pb-2.5 relative transition-colors ${
                      activeSection === 'shipping' ? 'text-neutral-900 font-bold' : 'text-neutral-400 hover:text-neutral-600'
                    }`}
                  >
                    SHIPPING
                    {activeSection === 'shipping' && (
                      <motion.div layoutId="tabUnderline" className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900" />
                    )}
                  </button>
                </div>

                <div className="min-h-[100px] text-[12.5px] text-neutral-600 leading-relaxed font-sans">
                  {activeSection === 'details' && (
                    <ul className="list-disc pl-4 space-y-1.5">
                      {product.details.map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                  )}
                  {activeSection === 'care' && (
                    <div className="space-y-3">
                      <p>{product.fabricCare}</p>
                      <div className="bg-neutral-50 border border-[#f4f0e8] p-3 rounded-sm flex items-start space-x-2.5">
                        <RefreshCcw size={16} className="text-neutral-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-neutral-800 text-xs">Sustainability Commitment</p>
                          <p className="text-[11px] text-neutral-500 mt-0.5">Källan designs with high longevity. Every fabric is sourced using strict ethical and environmental audits.</p>
                        </div>
                      </div>
                    </div>
                  )}
                  {activeSection === 'shipping' && (
                    <div className="space-y-3 font-sans">
                      <div className="flex items-center space-x-2 text-neutral-800">
                        <Truck size={15} />
                        <span className="font-semibold text-xs">Complimentary Express Shipping</span>
                      </div>
                      <p>Enjoy free carbon-neutral shipping on all orders over $150. Delivery takes 2-4 business days.</p>
                      <p><strong>Returns:</strong> Complimentary returns within 14 days of delivery. Pre-paid shipping label included in the box.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
