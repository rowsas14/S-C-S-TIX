import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Monitor, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2,
  ChevronRight,
  Loader2,
  DollarSign,
  History
} from 'lucide-react';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { useAuth } from '../../auth/context/AuthContext';

export default function TillSessionListView() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/tills/sessions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSessions(data.data);
      } else {
        setError(data.error?.message || "Failed to fetch sessions");
      }
    } catch (err) {
      setError("Network error fetching sessions");
    }
    setLoading(false);
  };

  const getStatusColor = (closedAt) => {
    return closedAt ? 'text-slate-400 bg-slate-50' : 'text-emerald-500 bg-emerald-50';
  };

  const getVarianceColor = (variance) => {
    const v = parseFloat(variance);
    if (v === 0) return 'text-slate-400';
    return v < 0 ? 'text-red-500' : 'text-emerald-500';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-brand-blue transition-colors" />
              <input 
                type="text" 
                placeholder="Search session or cashier..." 
                className="w-full md:w-80 bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm font-bold focus:outline-none focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/5 transition-all"
              />
            </div>
            <div className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-400 group hover:border-brand-blue/20 transition-all cursor-not-allowed">
              <Filter className="w-4 h-4" />
              Audit Log
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={fetchSessions}
              className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              <History className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Sessions Table */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Session / Till</th>
                  <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Cashier</th>
                  <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Timeline</th>
                  <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Expected</th>
                  <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Actual</th>
                  <th className="px-6 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-10 h-10 animate-spin text-brand-orange" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Syncing Sessions...</span>
                      </div>
                    </td>
                  </tr>
                ) : sessions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-20 text-center">
                      <div className="text-slate-300 font-bold uppercase tracking-widest text-xs">No session history found</div>
                    </td>
                  </tr>
                ) : (
                  sessions.map((session) => (
                    <tr 
                      key={session.id} 
                      onClick={() => navigate(`/dashboard/tills/${session.id}`)}
                      className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center 
                            ${session.closedAt ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-500'}`}>
                            <Monitor className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-[15px] font-black text-brand-navy">
                              #{session.sessionRef ? session.sessionRef.split('-').pop() : session.id}
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-tight">{session.till?.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                          <span className="text-sm font-bold text-slate-600">{session.openedByUser?.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(session.closedAt)}`}>
                          {session.closedAt ? 'Closed' : 'Open'}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-xs font-bold text-slate-500">
                          {new Date(session.openedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1 mt-0.5">
                          {new Date(session.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {session.closedAt && (
                            <>
                              <ChevronRight className="w-3 h-3" />
                              {new Date(session.closedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right font-bold text-slate-600 text-sm">
                        £{Number(session.expectedCash || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-5 text-right font-black text-brand-navy text-sm">
                        £{Number(session.actualCash || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className={`text-sm font-black ${getVarianceColor(session.variance)}`}>
                          {Number(session.variance) > 0 ? '+' : ''}{Number(session.variance || 0).toFixed(2)}
                        </div>
                        {parseFloat(session.variance) !== 0 && (
                          <div className="text-[9px] font-black uppercase tracking-tighter text-red-400 mt-0.5 flex items-center justify-end gap-1">
                            <AlertCircle className="w-2.5 h-2.5" /> Out of Balance
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
