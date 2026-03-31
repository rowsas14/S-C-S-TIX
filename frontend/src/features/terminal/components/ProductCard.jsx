import React from 'react';
import { Plus, ShoppingCart, LayoutGrid } from 'lucide-react';

export const ProductCard = ({ product, onAdd }) => {
  const { name, price, stock, category, imageUrl } = product;

  return (
    <div 
      onClick={() => onAdd(product)}
      className="group bg-white border border-[#D1D5DB] rounded-[6px] overflow-hidden flex flex-col hover:border-[#2563EB] hover:shadow-[0_8px_30px_rgb(37,99,235,0.1)] transition-all cursor-pointer active:scale-[0.98]"
    >
      {/* 1. High-Impact Image Area */}
      <div className="h-32 bg-slate-50 flex items-center justify-center overflow-hidden border-b border-slate-100">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-100">
             <LayoutGrid className="w-8 h-8 text-slate-300" strokeWidth={1} />
          </div>
        )}
      </div>

      {/* 2. Item Info & Action Row */}
      <div className="p-3 flex flex-col flex-1">
        <div className="mb-auto">
          <h3 className="font-bold text-[#111827] text-[14px] leading-tight line-clamp-2 uppercase tracking-tight">{name}</h3>
          <p className="text-[#6B7280] text-[10px] font-bold uppercase tracking-wider mt-1">{category?.name || 'General'}</p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest leading-none mb-1">Price</span>
            <span className="font-black text-[#111827] text-[16px] tabular-nums">£{(price || 0).toFixed(2)}</span>
          </div>

          <div className="w-[44px] h-[44px] bg-[#2563EB] text-white rounded-[4px] flex items-center justify-center shadow-lg shadow-[#2563EB]/20 group-hover:brightness-110 active:scale-95 transition-all">
            <Plus className="w-5 h-5" strokeWidth={3} />
          </div>
        </div>
      </div>
    </div>
  );
};
