import React from 'react';
import { Plus } from 'lucide-react';

export const ProductCard = ({ product, onAdd }) => {
  const { name, shortDescription, retailPrice, stock, imageUrl } = product;
  
  return (
    <div 
      onClick={() => onAdd(product)}
      className="bg-white rounded-[32px] p-5 shadow-premium hover:shadow-xl transition-all cursor-pointer border border-white group"
    >
      <div className="relative mb-4">

        {/* Image Container */}
        <div className="aspect-[4/3] rounded-[24px] bg-slate-50 flex items-center justify-center p-6 overflow-hidden transition-transform group-hover:scale-105 duration-500">
           {imageUrl ? (
             <img src={imageUrl} alt={name} className="max-w-full max-h-full object-contain" />
           ) : (
             <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-300">
                <Plus className="w-8 h-8 opacity-20" />
             </div>
           )}
        </div>
      </div>
      
      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-lg font-extrabold text-brand-navy leading-tight">{name}</h3>
        <p className="text-sm text-slate-400 font-medium line-clamp-2 min-h-[2.5rem] leading-relaxed">
          {shortDescription}
        </p>
        
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xl font-black text-brand-navy">£{Number(retailPrice).toFixed(2)}</span>
          <button className="p-3 bg-slate-50 text-slate-400 group-hover:bg-brand-blue group-hover:text-white rounded-2xl transition-all active:scale-90">
             <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
