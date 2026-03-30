import React, { useState, useEffect } from 'react';
import { usePOS } from '../context/POSContext';
import { useAuth } from '../../auth/context/AuthContext';
import { Monitor, Calculator, ArrowRight, Loader2 } from 'lucide-react';

export default function SessionModal() {
  const { user, outletId } = useAuth();
  const { tills, tillId, setTillId, fetchTills, openSession, loading } = usePOS();
  const [openingFloat, setOpeningFloat] = useState('');
  const [step, setStep] = useState(tillId ? 2 : 1); // 1: Select Till, 2: Opening Float

  useEffect(() => {
    if (outletId) {
        fetchTills(outletId);
    }
  }, [outletId, fetchTills]);

  const handleStartShift = async (e) => {
    e.preventDefault();
    if (!tillId || !openingFloat) return;
    
    const res = await openSession(parseInt(tillId), parseFloat(openingFloat));
    if (res.success) {
        // POSView will now detect activeSession and hide this modal
    }
  };

  const selectedTill = tills.find(t => t.id === parseInt(tillId));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-navy/40 backdrop-blur-md p-4">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="bg-brand-orange p-8 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/30">
            {step === 1 ? <Monitor className="w-8 h-8" /> : <Calculator className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight">
            {step === 1 ? 'Assign Register' : 'Opening Float'}
          </h2>
          <p className="text-white/80 font-bold text-sm mt-1 uppercase tracking-widest">
            {step === 1 ? 'Which till are you using?' : `Register: ${selectedTill?.name}`}
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          {step === 1 ? (
             <div className="space-y-3">
               {tills.map(till => (
                 <button
                   key={till.id}
                   onClick={() => { setTillId(till.id); setStep(2); }}
                   className={`w-full p-5 rounded-3xl border-2 transition-all flex items-center justify-between group
                    ${tillId === till.id ? 'border-brand-orange bg-brand-orange/5' : 'border-slate-100 hover:border-brand-orange/30 hover:bg-slate-50'}`}
                 >
                   <div className="text-left">
                     <div className={`font-black text-lg ${tillId === till.id ? 'text-brand-orange' : 'text-slate-700'}`}>
                        {till.name}
                     </div>
                     <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {till._count?.sessions > 0 ? 'Busy' : 'Available'}
                     </div>
                   </div>
                   <ArrowRight className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${tillId === till.id ? 'text-brand-orange' : 'text-slate-300'}`} />
                 </button>
               ))}
               {!tills.length && (
                 <div className="text-center py-8 text-slate-400 font-bold uppercase tracking-widest text-xs">
                   No registers found for this outlet
                 </div>
               )}
             </div>
          ) : (
            <form onSubmit={handleStartShift} className="space-y-6">
               <div className="relative">
                 <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block ml-4">
                   Amount in Drawer
                 </label>
                 <div className="relative">
                   <div className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300">£</div>
                   <input 
                    type="number"
                    step="0.01"
                    required
                    autoFocus
                    value={openingFloat}
                    onChange={(e) => setOpeningFloat(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl py-6 pl-12 pr-6 text-3xl font-black text-slate-700 focus:border-brand-orange focus:ring-0 transition-all outline-none"
                   />
                 </div>
               </div>

               <div className="flex gap-3">
                 <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-5 rounded-3xl font-black uppercase tracking-widest text-xs text-slate-400 hover:bg-slate-50 transition-colors"
                 >
                   Back
                 </button>
                 <button 
                  type="submit"
                  disabled={loading || !openingFloat}
                  className="flex-[2] bg-brand-blue text-white py-5 rounded-3xl font-black uppercase tracking-widest text-xs shadow-lg shadow-brand-blue/30 hover:translate-y-[-2px] active:translate-y-[0px] transition-all disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
                 >
                   {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Start Shift'}
                 </button>
               </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
