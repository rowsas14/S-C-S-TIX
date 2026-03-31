import React, { useState } from 'react';
import { usePOS } from '../context/POSContext';
import { ArrowUpCircle, ArrowDownCircle, X, Loader2, AlertCircle } from 'lucide-react';

export default function TillManagementModal({ isOpen, onClose }) {
  const { recordCashMovement, loading } = usePOS();
  const [mode, setMode] = useState('lift'); // 'lift' or 'drop'
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }

    if (!reason || reason.trim().length < 2) {
      setError("Please provide a valid reason or note for this movement.");
      return;
    }

    const res = await recordCashMovement(mode, parseFloat(amount), reason);
    if (res.success) {
      onClose();
      // Reset form
      setAmount('');
      setReason('');
    } else {
      setError(res.error || `Failed to record ${mode}`);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-slate-200">
        
        {/* Modern Header Tabs */}
        <div className="flex border-b border-slate-100 p-2 bg-slate-50/50">
          <button 
            onClick={() => setMode('lift')}
            className={`flex-1 py-6 rounded-[28px] flex items-center justify-center gap-3 transition-all
              ${mode === 'lift' ? 'bg-brand-error text-black shadow-lg shadow-brand-error/20' : 'text-slate-400 hover:text-brand-navy'}`}
          >
            <ArrowUpCircle className="w-5 h-5" />
            <span className="font-black uppercase tracking-[0.2em] text-[11px]">Audit Lift</span>
          </button>
          <button 
            onClick={() => setMode('drop')}
            className={`flex-1 py-6 rounded-[28px] flex items-center justify-center gap-3 transition-all
              ${mode === 'drop' ? 'bg-brand-success text-black shadow-lg shadow-brand-success/20' : 'text-slate-400 hover:text-brand-navy'}`}
          >
            <ArrowDownCircle className="w-5 h-5" />
            <span className="font-black uppercase tracking-[0.2em] text-[11px]">Audit Drop</span>
          </button>
          <button 
            onClick={onClose}
            className="w-16 flex items-center justify-center text-slate-300 hover:text-brand-error transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-10">
          {error && (
            <div className="mb-8 p-5 bg-brand-error/10 border-2 border-brand-error/20 rounded-[24px] flex items-center gap-4">
              <AlertCircle className="w-6 h-6 text-brand-error flex-shrink-0" />
              <p className="text-sm font-black text-brand-error uppercase tracking-tight leading-tight">{error}</p>
            </div>
          )}

          <div className="mb-8 px-4 py-4 bg-slate-100 rounded-2xl border border-slate-200 italic">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed text-center">
              Logging a manual {mode === 'lift' ? 'removal' : 'deposit'} for drawer audit reconciliation.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-4">
              <label className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 ml-4">
                Adjustment Amount
              </label>
              <div className="relative group">
                <div className="absolute left-10 top-1/2 -translate-y-1/2 text-5xl font-black text-slate-200 group-focus-within:text-brand-primary transition-colors">£</div>
                <input 
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className={`w-full bg-slate-50 border-3 border-transparent rounded-[32px] py-10 pl-20 pr-10 text-6xl font-black text-brand-navy focus:bg-white transition-all outline-none tabular-nums shadow-inner
                    ${mode === 'lift' ? 'focus:border-brand-error' : 'focus:border-brand-success'}`}
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 ml-4">
                Audit Reason / Note
              </label>
              <textarea 
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Discrepancy fix, mid-day lift, initial change..."
                className={`w-full bg-slate-50 border-3 border-transparent rounded-[32px] py-8 px-10 text-base font-bold text-brand-navy placeholder:text-slate-300 transition-all outline-none min-h-[140px] resize-none shadow-inner
                    ${mode === 'lift' ? 'focus:border-brand-error' : 'focus:border-brand-success'}`}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                type="submit"
                disabled={loading || !amount || !reason}
                className={`w-full text-black py-7 rounded-[32px] font-black uppercase tracking-[0.2em] text-sm shadow-2xl transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-30 flex items-center justify-center gap-4
                  ${mode === 'lift' ? 'bg-brand-error shadow-brand-error/30' : 'bg-brand-success shadow-brand-success/30'}`}
              >
                {loading ? <div className="w-7 h-7 border-4 border-black/20 border-t-black rounded-full animate-spin" /> : 
                  `Confirm ${mode === 'lift' ? 'Cash Lift' : 'Cash Drop'}`
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
