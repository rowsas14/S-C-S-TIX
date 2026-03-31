import React, { useState } from 'react';
import { usePOS } from '../context/POSContext';
import { Calculator, X, Loader2, AlertCircle } from 'lucide-react';

export default function CloseTillModal({ isOpen, onClose }) {
  const { closeSession, loading, activeSale } = usePOS();
  const [closingCash, setClosingCash] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (activeSale && activeSale.lines?.length > 0) {
      setError("Please hold or complete the current order before closing the shift.");
      return;
    }

    if (!closingCash || parseFloat(closingCash) < 0) {
      setError("Please enter a valid closing cash amount.");
      return;
    }

    const res = await closeSession(parseFloat(closingCash));
    if (res.success) {
      onClose();
    } else {
      setError(res.error || "Failed to close shift");
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-slate-200">
        
        {/* Header - High Contrast Research-Backed */}
        <div className="bg-brand-error p-8 text-black flex justify-between items-center border-b border-black/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center border border-black/10">
              <Calculator className="w-7 h-7 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight leading-none mb-1">Finalize Shift</h2>
              <p className="text-black/60 text-[11px] font-black uppercase tracking-[0.2em]">Drawer Audit Required</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-black/5 rounded-xl transition-colors">
            <X className="w-6 h-6 text-black" />
          </button>
        </div>

        {/* Content */}
        <div className="p-10">
          {error && (
            <div className="mb-8 p-5 bg-brand-error/10 border-2 border-brand-error/20 rounded-[24px] flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-brand-error flex-shrink-0" />
              <p className="text-sm font-black text-brand-error uppercase tracking-tight leading-tight">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="relative">
              <label className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 mb-4 block ml-4">
                Total Physical Cash (Audit)
              </label>
              <div className="relative">
                <div className="absolute left-10 top-1/2 -translate-y-1/2 text-5xl font-black text-slate-200">£</div>
                <input 
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  value={closingCash}
                  onChange={(e) => setClosingCash(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border-3 border-transparent rounded-[32px] py-10 pl-20 pr-10 text-6xl font-black text-brand-navy focus:bg-white focus:border-brand-primary transition-all outline-none tabular-nums shadow-inner"
                />
              </div>
              <div className="mt-6 px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 italic">
                <p className="text-[11px] font-bold text-slate-500 leading-relaxed uppercase tracking-widest text-center">
                  Verify all notes and coins carefully before closing. This action is final and will be logged in the system audit trail.
                </p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 py-6 rounded-[24px] font-black uppercase tracking-widest text-xs text-slate-400 hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button 
                type="submit"
                disabled={loading || !closingCash}
                className="flex-[2] bg-brand-error text-black py-6 rounded-[24px] font-black uppercase tracking-widest text-sm shadow-xl shadow-brand-error/30 hover:brightness-110 active:scale-95 transition-all disabled:opacity-30 flex items-center justify-center gap-3 border border-brand-error/50"
              >
                {loading ? <div className="w-6 h-6 border-3 border-black/20 border-t-black rounded-full animate-spin" /> : 'Confirm End Shift'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
