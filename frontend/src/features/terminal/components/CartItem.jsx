import React from 'react';
import { Trash2, Plus, Minus } from 'lucide-react';

export const CartItem = ({ item, onUpdateQty, onRemove }) => {
  const { id, name, price, qty, variant, image } = item;
  
  return (
    <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm flex gap-4 items-center group mb-4">
      {/* Product Image */}
      <div className="w-20 h-20 rounded-2xl bg-slate-50 flex-shrink-0 flex items-center justify-center p-2">
        {image ? (
          <img src={image} alt={name} className="max-w-full max-h-full object-contain" />
        ) : (
          <div className="w-full h-full bg-slate-100 rounded-xl" />
        )}
      </div>
      
      {/* Info & Controls */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div className="min-w-0">
            <h4 className="font-extrabold text-brand-navy text-base truncate">{name}</h4>
            <div className="flex gap-2 mt-1">
               {variant?.size && (
                 <span className="text-[11px] font-bold text-slate-400 uppercase">SIZE {variant.size}</span>
               )}
               {variant?.color && (
                 <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: variant.color.toLowerCase() }} />
                    {variant.color}
                 </span>
               )}
            </div>
          </div>
          <button 
            onClick={() => onRemove(id)}
            className="p-2 text-slate-300 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
            <button 
              onClick={() => onUpdateQty(id, qty - 1)}
              className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 disabled:opacity-30"
              disabled={qty <= 1}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-black text-brand-navy">{qty.toString().padStart(2, '0')}</span>
            <button 
              onClick={() => onUpdateQty(id, qty + 1)}
              className="p-1.5 bg-brand-lightBlue text-white shadow-md shadow-brand-blue/20 rounded-lg transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="font-black text-brand-blue">£{(price * qty).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
