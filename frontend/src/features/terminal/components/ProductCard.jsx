import React from 'react';
import { Plus, ShoppingCart } from 'lucide-react';

export const ProductCard = ({ product, onAdd }) => {
  const { name, shortDescription, retailPrice, stock, imageUrl } = product;
  
  return (
    <div 
      onClick={() => onAdd(product)}
      className="bg-white rounded-[24px] p-4 border border-slate-200 hover:shadow-xl hover:border-brand-primary/50 transition-all cursor-pointer group flex flex-col relative"
    >
      {/* Image with Stock Badge */}
      <div className="relative mb-5">
        <div className="w-full h-48 bg-slate-50 flex items-center justify-center overflow-hidden rounded-[20px]">
          {imageUrl ? (
            <img src={imageUrl} alt={name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-100">
               <Layout className="w-12 h-12 text-slate-300" strokeWidth={1} />
            </div>
          )}
        </div>
        
        {/* Stock Badge - Professional Neutral */}
        {stock !== undefined && (
          <div className="absolute -top-1 -right-1 px-3 py-1.5 bg-brand-navy text-white rounded-xl text-[11px] font-black shadow-lg z-10">
            {stock} IN STOCK
          </div>
        )}
      </div>
      
      {/* Info - High Visibility */}
      <div className="flex flex-col gap-1 mb-4">
        <h3 className="text-lg font-bold text-brand-navy leading-tight line-clamp-2 tracking-tight group-hover:text-brand-primary transition-colors h-14">
          {name}
        </h3>
        <p className="text-[11px] text-slate-400 line-clamp-1 uppercase tracking-[0.1em] font-bold">
          {shortDescription || 'General Merchandise'}
        </p>
      </div>
      
      <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none text-left">Price</span>
          <span className="text-xl font-black text-brand-navy tabular-nums">£{Number(retailPrice).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
