import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Monitor, 
  ArrowLeft, 
  TrendingUp, 
  AlertCircle, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  User, 
  Clock, 
  History,
  Loader2,
  Calendar,
  DollarSign
} from 'lucide-react';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { useAuth } from '../../auth/context/AuthContext';

export default function TillSessionDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSessionDetails();
  }, [id]);

  const fetchSessionDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/api/tills/sessions/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSession(data.data);
      } else {
        setError(data.error?.message || "Failed to fetch session details");
      }
    } catch (err) {
      setError("Network error fetching session data");
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-brand-orange" />
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Retrieving Session Audit...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !session) {
    return (
      <DashboardLayout>
        <div className="h-[60vh] flex flex-col items-center justify-center gap-6 text-center">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500">
            <AlertCircle className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-brand-navy">Data Fetch Error</h2>
            <p className="text-slate-500 font-bold mt-2">{error || "Could not find this session."}</p>
          </div>
          <button 
            onClick={() => navigate('/dashboard/tills')}
            className="px-8 py-3 bg-brand-navy text-white rounded-2xl font-black text-sm uppercase tracking-widest"
          >
            Go Back
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        
        {/* Breadcrumb / Back Button */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard/tills')}
            className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-brand-navy hover:border-brand-navy/20 transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
               <h2 className="text-2xl font-black text-brand-navy tracking-tight uppercase">
                Session Audit #{session.sessionRef?.split('-').pop() || session.id}
              </h2>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest 
                ${session.closedAt ? 'bg-slate-100 text-slate-400' : 'bg-emerald-500 text-white shadow-lg'}`}>
                {session.closedAt ? 'Archived Shift' : 'Active Shift'}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              Register: {session.till?.name} • Outlet: {session.till?.outlet?.name}
            </p>
          </div>
        </div>

        {/* Global Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SummaryCard title="Opening Float" value={session.openingFloat} color="blue" icon={DollarSign} />
          <SummaryCard title="Sales Revenue" value={session.totalSales || 0} color="emerald" icon={TrendingUp} />
          <SummaryCard title="Manual Adj." value={((session.totalDrops || 0) - (session.totalLifts || 0))} color="orange" icon={History} />
          <SummaryCard 
            title="Expected Cash" 
            value={session.expectedCash} 
            color="navy" 
            icon={Monitor} 
            highlight={session.closedAt && parseFloat(session.variance) !== 0} 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Reconciliation Table */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
               <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                  <h3 className="text-sm font-black text-brand-navy uppercase tracking-widest flex items-center gap-3">
                    <History className="w-5 h-5 text-brand-orange" />
                    Cash Movement Timeline
                  </h3>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {session.cashMovements?.length || 0} Events Recorded
                  </div>
               </div>
               
               <div className="divide-y divide-slate-50">
                  {session.cashMovements?.length > 0 ? (
                    session.cashMovements.map((move) => (
                      <div key={move.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all group">
                         <div className="flex items-center gap-5">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 
                              ${move.type === 'lift' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                              {move.type === 'lift' ? <ArrowUpCircle className="w-6 h-6" /> : <ArrowDownCircle className="w-6 h-6" />}
                            </div>
                            <div>
                               <div className="text-[15px] font-black text-brand-navy capitalize">Cash {move.type}</div>
                               <div className="text-xs font-bold text-slate-400 mt-0.5">{move.reason}</div>
                            </div>
                         </div>
                         <div className="text-right">
                            <div className={`text-lg font-black ${move.type === 'lift' ? 'text-red-500' : 'text-emerald-500'}`}>
                               {move.type === 'lift' ? '-' : '+'}£{Number(move.amount).toFixed(2)}
                            </div>
                            <div className="text-[10px] font-black text-slate-300 uppercase mt-1 tracking-tighter">
                               {new Date(move.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                         </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-20 flex flex-col items-center justify-center text-slate-300 gap-4 opacity-40">
                       <History className="w-12 h-12" />
                       <span className="text-xs font-black uppercase tracking-[0.2em]">No Manual Movements</span>
                    </div>
                  )}
               </div>
            </div>
          </div>

          {/* Sidebar Reconciliation Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            
            {/* Shift Summary Card */}
            <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm space-y-6">
               <h3 className="text-sm font-black text-brand-navy uppercase tracking-widest flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-brand-blue" />
                  Shift Info
               </h3>

               <div className="space-y-6">
                 <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                          <User className="w-5 h-5" />
                       </div>
                       <div>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cashier</div>
                          <div className="text-sm font-black text-brand-navy">{session.openedByUser?.name}</div>
                       </div>
                    </div>
                 </div>

                 <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                          <Clock className="w-5 h-5" />
                       </div>
                       <div>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Shift Timing</div>
                          <div className="text-xs font-bold text-brand-navy mt-1">
                             {new Date(session.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                             {session.closedAt && (
                                <> – {new Date(session.closedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>
                             )}
                          </div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">
                             {new Date(session.openedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                       </div>
                    </div>
                 </div>
               </div>
            </div>

            {/* Reconciliation Final Count */}
            {session.closedAt && (
               <div className={`rounded-[32px] p-8 border shadow-xl transition-all hover:scale-[1.02] duration-300
                  ${parseFloat(session.variance) === 0 
                    ? 'bg-emerald-500 border-emerald-400 shadow-emerald-500/20' 
                    : 'bg-red-500 border-red-400 shadow-red-500/20'}`}>
                  
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-black text-white uppercase tracking-widest">Final Tally</h3>
                    <AlertCircle className="w-6 h-6 text-white/40" />
                  </div>

                  <div className="space-y-6">
                    <div className="flex justify-between items-end border-b border-white/10 pb-6">
                       <span className="text-[11px] font-black text-white/70 uppercase">Actual Counted</span>
                       <span className="text-3xl font-black text-white">£{Number(session.actualCash).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[11px] font-black text-white/70 uppercase">Variance</span>
                       <span className={`text-xl font-black ${parseFloat(session.variance) < 0 ? 'text-white' : 'text-white'}`}>
                          {parseFloat(session.variance) > 0 ? '+' : ''}{Number(session.variance).toFixed(2)}
                       </span>
                    </div>
                  </div>

                  {parseFloat(session.variance) !== 0 && (
                     <div className="mt-6 flex items-center gap-2 text-[10px] font-black text-white/80 uppercase tracking-widest bg-black/10 p-3 rounded-xl">
                        <AlertCircle className="w-3 h-3" /> Potential Error in Handling
                     </div>
                  )}
               </div>
            )}

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

const SummaryCard = ({ title, value, color, icon: Icon, highlight }) => {
  const colorMap = {
    blue: 'text-brand-blue bg-brand-blue/5 border-brand-blue/10',
    emerald: 'text-emerald-500 bg-emerald-50 border-emerald-100',
    orange: 'text-brand-orange bg-brand-orange/5 border-brand-orange/10',
    navy: 'text-brand-navy bg-white border-slate-100 shadow-sm'
  };

  return (
    <div className={`p-6 rounded-3xl border transition-all hover:shadow-lg ${colorMap[color]} 
      ${highlight ? 'ring-4 ring-red-500/10 border-red-500 shadow-red-500/5' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{title}</span>
        <Icon className="w-4 h-4 opacity-50" />
      </div>
      <div className="text-2xl font-black">£{Number(value).toFixed(2)}</div>
    </div>
  );
};
