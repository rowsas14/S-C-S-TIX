import React, { useState, useEffect } from 'react';
import { usePOS } from '../context/POSContext';
import { useAuth } from '../../auth/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Monitor, 
  Calculator, 
  ArrowRight, 
  Loader2, 
  ChevronLeft, 
  X, 
  MessageSquare,
  DollarSign
} from 'lucide-react';

export default function SessionModal({ isOpen, onClose }) {
  const { user, outletId } = useAuth();
  const navigate = useNavigate();
  const { tills, tillId, setTillId, fetchTills, openSession, loading } = usePOS();
  
  const [openingFloat, setOpeningFloat] = useState('');
  const [openingNote, setOpeningNote] = useState('');
  const [step, setStep] = useState(tillId ? 2 : 1);

  useEffect(() => {
    if (outletId && isOpen) {
        fetchTills(outletId);
    }
  }, [outletId, fetchTills, isOpen]);

  useEffect(() => {
    if (tillId) setStep(2);
    else setStep(1);
  }, [tillId, isOpen]);

  if (!isOpen) return null;

  const handleStartShift = async (e) => {
    e.preventDefault();
    if (!tillId || !openingFloat) return;
    
    const res = await openSession(parseInt(tillId), parseFloat(openingFloat), openingNote);
    if (res.success) {
        setOpeningFloat('');
        setOpeningNote('');
        onClose();
    }
  };

  const selectedTill = tills.find(t => t.id === parseInt(tillId));

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 border border-slate-200">
        
        {/* Header Section - Research-Backed Professional */}
        <div className="relative p-10 flex flex-col items-center justify-center border-b border-slate-100 bg-slate-50/50">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-all text-slate-400 hover:text-brand-error"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="w-16 h-16 bg-brand-primary/10 rounded-[24px] flex items-center justify-center mb-6 border border-brand-primary/20">
             {step === 1 ? <Monitor className="w-8 h-8 text-brand-primary" /> : <Calculator className="w-8 h-8 text-brand-primary" />}
          </div>
          <h2 className="text-3xl font-black text-brand-navy tracking-tight">
            {step === 1 ? 'Select Terminal' : 'Shift Float'}
          </h2>
          <p className="text-slate-400 font-black text-[11px] uppercase tracking-[0.2em] mt-3">
            {step === 1 ? 'Hardware Identification' : `Active Station: ${selectedTill?.name}`}
          </p>
        </div>

        {/* Content Body */}
        <div className="p-10">
          {step === 1 ? (
             <div className="space-y-4">
               {tills.map(till => (
                 <button
                   key={till.id}
                   onClick={() => { setTillId(till.id); setStep(2); }}
                   className="w-full p-6 border-2 border-slate-100 rounded-[28px] flex items-center justify-between hover:border-brand-primary/30 hover:bg-slate-50 transition-all group active:scale-[0.98]"
                 >
                   <div className="text-left flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-white border-2 border-slate-50 flex items-center justify-center text-slate-200 group-hover:text-brand-primary group-hover:border-brand-primary/20 transition-all">
                        <Monitor className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="text-xl font-black text-brand-navy leading-tight">
                          {till.name}
                        </div>
                        <div className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
                          {till._count?.sessions > 0 ? 'Busy Session' : 'Ready for Duty'}
                        </div>
                      </div>
                   </div>
                   <ArrowRight className="w-6 h-6 text-slate-200 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                 </button>
               ))}
               {!tills.length && !loading && (
                 <div className="text-center py-20 opacity-30 flex flex-col items-center gap-6">
                    <AlertCircle className="w-16 h-16 text-slate-300" />
                    <span className="text-[11px] font-black uppercase tracking-[0.3em] leading-relaxed">System offline or no hardware detected</span>
                 </div>
               )}
             </div>
          ) : (
            <form onSubmit={handleStartShift} className="space-y-10 animate-in fade-in slide-in-from-right-10 duration-500">
               <div className="space-y-8">
                 {/* Amount Input */}
                 <div className="space-y-4">
                   <label className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 ml-4">
                     Register Opening Balance
                   </label>
                   <div className="relative group">
                     <div className="absolute left-10 top-1/2 -translate-y-1/2 text-5xl font-black text-slate-200 group-focus-within:text-brand-primary transition-colors">£</div>
                     <input 
                      type="number"
                      step="0.01"
                      required
                      autoFocus
                      value={openingFloat}
                      onChange={(e) => setOpeningFloat(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-slate-50 border-3 border-transparent rounded-[32px] py-10 pl-20 pr-10 text-6xl font-black text-brand-navy focus:bg-white focus:border-brand-primary transition-all outline-none tabular-nums shadow-inner"
                     />
                   </div>
                 </div>

                 {/* Note Input */}
                 <div className="space-y-4">
                    <label className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 ml-4">
                      Administrative Notes
                    </label>
                    <div className="relative group">
                       <MessageSquare className="absolute left-8 top-8 w-6 h-6 text-slate-300 group-focus-within:text-brand-primary transition-colors" />
                       <textarea 
                        value={openingNote}
                        onChange={(e) => setOpeningNote(e.target.value)}
                        placeholder="Log any opening discrepancies or shift handovers..."
                        className="w-full bg-slate-50 border-3 border-transparent rounded-[32px] pt-8 pb-8 pl-18 pr-10 text-base font-bold text-brand-navy placeholder:text-slate-300 focus:bg-white focus:border-brand-primary transition-all outline-none min-h-[140px] resize-none shadow-inner"
                       />
                    </div>
                 </div>
               </div>

               <div className="flex gap-5">
                 <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-7 rounded-[28px] font-black uppercase tracking-widest text-xs text-slate-400 hover:bg-slate-50 transition-colors"
                 >
                   Back
                 </button>
                 <button 
                  type="submit"
                  disabled={loading || !openingFloat}
                  className="flex-[2] bg-brand-primary text-white py-7 rounded-[28px] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-brand-primary/20 hover:grid-cols-2 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-30 disabled:scale-100 flex items-center justify-center gap-4 group"
                 >
                   {loading ? <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" /> : (
                      <>
                        Initialize Station
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                   )}
                 </button>
               </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
