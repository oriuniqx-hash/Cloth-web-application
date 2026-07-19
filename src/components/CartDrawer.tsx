import { X, Minus, Plus, Trash2, ArrowRight, ShieldCheck, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, size: string, change: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout
}: CartDrawerProps) {
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShippingThreshold = 150;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingRemaining = freeShippingThreshold - subtotal;
  const progressPercent = Math.min((subtotal / freeShippingThreshold) * 100, 100);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm pointer-events-auto"
        />

        {/* Panel container */}
        <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: 'easeOut' }}
            id="shopping-bag-drawer"
            className="w-screen max-w-md bg-[#fdfbf7] border-l border-[#ece7de] shadow-2xl flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-[#ece7de] flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <ShoppingBag size={18} className="text-neutral-900" />
                <h2 className="text-sm font-semibold tracking-widest text-neutral-900 uppercase font-mono">
                  SHOPPING BAG ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})
                </h2>
              </div>
              <button
                id="btn-close-cart"
                onClick={onClose}
                className="p-1.5 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-all focus:outline-none"
              >
                <X size={18} />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Shipping Progress bar */}
              {cartItems.length > 0 && (
                <div className="p-4 bg-neutral-50 border border-[#f4f0e8] rounded-sm">
                  <p className="text-xs text-neutral-700 leading-relaxed font-sans mb-2.5">
                    {isFreeShipping ? (
                      <span className="font-semibold text-emerald-700 flex items-center gap-1.5">
                        ✓ Your order qualifies for free Express Shipping
                      </span>
                    ) : (
                      <span>
                        Add <strong className="font-mono font-semibold">${shippingRemaining.toFixed(2)}</strong> more to receive free Express Shipping.
                      </span>
                    )}
                  </p>
                  <div className="w-full bg-[#f4f0e8] h-1.5 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full ${isFreeShipping ? 'bg-emerald-600' : 'bg-neutral-800'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>
              )}

              {cartItems.length === 0 ? (
                /* Empty Cart State */
                <div id="empty-cart-state" className="h-full flex flex-col items-center justify-center py-20 text-center">
                  <ShoppingBag size={48} className="text-neutral-300 stroke-[1.25] mb-4" />
                  <p className="text-base font-serif text-neutral-900 font-medium">Your bag is empty</p>
                  <p className="text-xs text-neutral-500 mt-1.5 max-w-xs font-sans leading-relaxed">
                    Explore our seasonal collection and select your signature investment pieces.
                  </p>
                  <button
                    id="btn-cart-continue-shop"
                    onClick={onClose}
                    className="mt-6 text-xs font-bold tracking-widest uppercase bg-neutral-900 text-white px-6 py-3 rounded-sm hover:bg-neutral-800 transition-colors shadow-sm"
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              ) : (
                /* Listed Items */
                <div id="cart-items-container" className="divide-y divide-[#f4f0e8]">
                  {cartItems.map((item, index) => (
                    <motion.div
                      key={`${item.product.id}-${item.selectedSize}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      id={`cart-item-${item.product.id}-${item.selectedSize}`}
                      className="flex py-5 first:pt-0 last:pb-0 group"
                    >
                      {/* Product Thumbnail */}
                      <div className="w-20 h-26 bg-neutral-100 rounded-sm overflow-hidden shrink-0 border border-[#ece7de]">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>

                      {/* Detail Column */}
                      <div className="ml-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between">
                            <h3 className="text-sm font-medium text-neutral-900 leading-tight">
                              {item.product.name}
                            </h3>
                            <button
                              id={`btn-remove-${item.product.id}-${item.selectedSize}`}
                              onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                              className="text-neutral-400 hover:text-neutral-700 transition-colors p-0.5 ml-2"
                              title="Remove item"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          {/* Size Tag */}
                          <div className="text-[11px] font-mono font-medium text-neutral-400 uppercase mt-1">
                            Size: <span className="text-neutral-800 font-semibold">{item.selectedSize}</span>
                          </div>
                        </div>

                        {/* Quantity and Price adjustment bar */}
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center border border-[#ece7de] rounded-sm bg-white overflow-hidden">
                            <button
                              id={`btn-quantity-minus-${item.product.id}-${item.selectedSize}`}
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, -1)}
                              disabled={item.quantity <= 1}
                              className="px-2.5 py-1 text-neutral-500 hover:text-neutral-950 disabled:opacity-40"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={11} />
                            </button>
                            <span className="px-3 text-xs font-semibold font-mono text-neutral-800">
                              {item.quantity}
                            </span>
                            <button
                              id={`btn-quantity-plus-${item.product.id}-${item.selectedSize}`}
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, 1)}
                              className="px-2.5 py-1 text-neutral-500 hover:text-neutral-950"
                              aria-label="Increase quantity"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          <span className="text-sm font-semibold font-mono text-neutral-900">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

            </div>

            {/* Footer Summary & Action */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-[#ece7de] bg-neutral-50">
                <div className="space-y-2.5 mb-5 text-sm">
                  {/* Subtotal */}
                  <div className="flex justify-between items-center text-neutral-800">
                    <span>Subtotal</span>
                    <span className="font-mono font-medium">${subtotal.toFixed(2)}</span>
                  </div>
                  {/* Shipping */}
                  <div className="flex justify-between items-center text-neutral-500">
                    <span>Shipping</span>
                    <span className="text-xs font-mono">
                      {isFreeShipping ? <span className="text-emerald-700 font-semibold font-sans uppercase">Free</span> : '$15.00'}
                    </span>
                  </div>
                  {/* Total Divider */}
                  <div className="border-t border-[#ece7de] pt-3 flex justify-between items-center text-neutral-900 font-bold">
                    <span className="text-xs tracking-wider uppercase font-mono">Estimated Total</span>
                    <span className="text-base font-mono">${(subtotal + (isFreeShipping ? 0 : 15)).toFixed(2)}</span>
                  </div>
                </div>

                <button
                  id="btn-cart-checkout"
                  onClick={onCheckout}
                  className="w-full h-12 bg-neutral-900 text-white text-xs font-bold tracking-widest uppercase flex items-center justify-center space-x-2 rounded-sm hover:bg-neutral-800 transition-colors shadow-sm hover:shadow-md"
                >
                  <span>PROCEED TO SECURE CHECKOUT</span>
                  <ArrowRight size={14} />
                </button>

                <div className="mt-4 flex items-center justify-center space-x-1.5 text-[10px] text-neutral-400 uppercase font-mono">
                  <ShieldCheck size={12} className="text-emerald-600" />
                  <span>256-Bit SSL Encrypted Connection</span>
                </div>
              </div>
            )}

          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
