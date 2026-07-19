import { Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  key?: string;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <motion.div
      id={`product-card-${product.id}`}
      className="group relative flex flex-col bg-[#fdfbf7] border border-[#ece7de] rounded-sm overflow-hidden hover:shadow-lg transition-shadow duration-300"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {/* Product Image container */}
      <div 
        onClick={() => onSelect(product)}
        className="aspect-[3/4] w-full overflow-hidden bg-neutral-100 relative cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        {product.isNew && (
          <span 
            id={`badge-new-${product.id}`}
            className="absolute top-3 left-3 bg-neutral-900 text-white text-[9px] font-medium uppercase tracking-widest px-2 py-1 rounded-sm"
          >
            New
          </span>
        )}
        
        {/* Quick View Hover Overlay */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
          <button
            id={`btn-quickview-${product.id}`}
            className="bg-white/95 backdrop-blur-sm text-neutral-900 text-xs font-semibold tracking-widest uppercase px-5 py-2.5 rounded-sm shadow-md hover:bg-neutral-900 hover:text-white transition-colors duration-200 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
          >
            Quick View
          </button>
        </div>
      </div>

      {/* Info Panel */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
        <div>
          {/* Category */}
          <span className="text-[9px] font-semibold tracking-[0.15em] text-neutral-400 uppercase font-mono mb-1.5 block">
            {product.category}
          </span>
          {/* Product Name */}
          <h3 
            onClick={() => onSelect(product)}
            className="text-sm font-medium text-neutral-900 tracking-tight cursor-pointer hover:text-neutral-600 transition-colors"
          >
            {product.name}
          </h3>
          {/* Star Rating */}
          <div className="flex items-center mt-1.5 space-x-1">
            <div className="flex text-amber-500">
              <Star size={11} fill="currentColor" />
            </div>
            <span className="text-[11px] font-medium text-neutral-500 font-mono mt-0.5">
              {product.rating.toFixed(1)}
            </span>
          </div>
        </div>
        {/* Price */}
        <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#f4f0e8]">
          <span className="text-sm font-semibold text-neutral-900 font-mono">
            ${product.price.toFixed(2)}
          </span>
          <button
            id={`btn-card-select-${product.id}`}
            onClick={() => onSelect(product)}
            className="text-[11px] font-bold tracking-widest uppercase text-neutral-900 hover:text-neutral-500 transition-colors"
          >
            Select Option
          </button>
        </div>
      </div>
    </motion.div>
  );
}
