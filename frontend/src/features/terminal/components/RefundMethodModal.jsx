import React from 'react';
import { X, Banknote, CreditCard, QrCode } from 'lucide-react';

export default function RefundMethodModal({ isOpen, onClose, onSelect, amount }) {
  if (!isOpen) return null;

  const methods = [
    { id: 'cash', label: 'Cash', icon: Banknote, color: 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' },
    { id: 'card', label: 'Card Payment', icon: CreditCard, color: 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100' },
    { id: 'qr', label: 'QR / Digital', icon: QrCode, color: 'bg-purple-50 text-purple-600 border-purple-100 hover:bg-purple-100' }
  ];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-[2px] animate-in fade-in duration-300">
      <div className="bg-white w-[500px] rounded-[12px] border border-[#E5E7EB] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#F3F4F6] flex items-center justify-between bg-slate-50/50">
          <div>
             <h2 className="text-[16px] font-black text-[#111827] uppercase tracking-[0.2em]">Select Refund Method</h2>
             <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-widest mt-1">Total to refund: £{Number(amount).toFixed(2)}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-all border border-transparent hover:border-[#E5E7EB]">
            <X className="w-5 h-5 text-[#9CA3AF]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 grid grid-cols-1 gap-3">
          {methods.map((method) => (
            <button
              key={method.id}
              onClick={() => onSelect(method.id)}
              className={`flex items-center gap-6 px-6 h-[80px] rounded-[10px] border-2 transition-all active:scale-[0.98] group ${method.color}`}
            >
              <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <method.icon className="w-6 h-6" />
              </div>
              <div className="text-left">
                <span className="text-[18px] font-black tracking-tight block">{method.label}</span>
                <span className="text-[11px] font-bold opacity-60 uppercase tracking-widest">Process refund via {method.id}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-[#F3F4F6]">
           <button 
             onClick={onClose}
             className="w-full h-12 bg-white border border-[#D1D5DB] rounded-[8px] font-bold text-[#6B7280] hover:bg-gray-50 active:scale-[0.98] transition-all"
           >
             Cancel
           </button>
        </div>
      </div>
    </div>
  );
}
