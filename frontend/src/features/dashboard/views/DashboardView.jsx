import React, { useState, useEffect } from 'react';
import { Package, TrendingUp, DollarSign, ArrowUpRight, ArrowDownRight, RefreshCw, Smartphone, Monitor, BarChart3, FileText, Loader2, DatabaseZap } from 'lucide-react';
import DashboardLayout from '../../../layouts/DashboardLayout';

const MetricCard = ({ title, value, type, trend, isPositive }) => (
  <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex items-center justify-between">
    <div>
      <div className="text-slate-400 font-bold text-[13px] tracking-wide mb-2 flex items-center gap-2">
        {type === 'products' && <Package className="w-4 h-4 text-brand-blue" />}
        {type === 'sales' && <TrendingUp className="w-4 h-4 text-brand-orange" />}
        {type === 'income' && <DollarSign className="w-4 h-4 text-green-500" />}
        {type === 'expenses' && <RefreshCw className="w-4 h-4 text-red-500" />}
        {title}
      </div>
      <div className="text-3xl font-extrabold text-brand-navy">{value}</div>
    </div>
    <div className={`flex items-center justify-center w-12 h-12 rounded-2xl ${
      isPositive ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'
    }`}>
      {isPositive ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownRight className="w-6 h-6" />}
    </div>
  </div>
);

export default function DashboardView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Note: If you have an Auth system, pass the token here.
    // We are fetching from the backend reporting API overhauled in P0.
    fetch('http://localhost:3000/api/reports/dashboard', {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer dev-super-admin'
        }
    })
      .then(res => res.json())
      .then(resData => {
         // The backend wraps success payloads in { success: true, data: { ... } }
         if (resData.success) {
            setData(resData.data);
         } else {
            throw new Error(resData.error?.message || "Failed to load dashboard payload");
         }
         setLoading(false);
      })
      .catch(err => {
         console.error("Dashboard fetch error:", err);
         setError(err.message);
         setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
         <div className="w-full h-full flex flex-col items-center justify-center text-brand-navy space-y-4 pt-32">
            <Loader2 className="w-12 h-12 animate-spin text-brand-orange" />
            <h2 className="text-xl font-extrabold tracking-tight">Fetching Unified DB Payload...</h2>
         </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
     return (
       <DashboardLayout>
          <div className="w-full h-full flex flex-col items-center justify-center pt-32">
             <div className="bg-red-50 p-6 rounded-3xl border border-red-100 flex flex-col items-center text-center">
                 <DatabaseZap className="w-10 h-10 text-red-500 mb-4" />
                 <h2 className="text-xl font-extrabold text-red-600 mb-2">API Connection Error</h2>
                 <p className="text-sm font-bold text-slate-500">{error || "Could not retrieve data."}</p>
                 <p className="text-xs text-slate-400 mt-4 max-w-sm">Ensure your backend server is running on port 5000 and auth is valid.</p>
             </div>
          </div>
       </DashboardLayout>
     );
  }

  // Map real icons directly from the string sent by backend
  // For the sake of matching UI strings to lucide icons:
  const iconMap = {
     'Smartphone': Smartphone,
     'Monitor': Monitor,
     'Package': Package
  };

  return (
    <DashboardLayout>
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <MetricCard title="Total Products" value={data.metrics.totalProducts.toLocaleString()} type="products" isPositive={true} />
        <MetricCard title="Total Sales" value={data.metrics.totalSales.toLocaleString()} type="sales" isPositive={true} />
        <MetricCard title="Total Income" value={data.metrics.totalIncome} type="income" isPositive={true} />
        <MetricCard title="Total Returns" value={data.metrics.totalReturns.toLocaleString()} type="expenses" isPositive={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (Chart + Activity) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Sales Chart */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm h-[400px] flex flex-col relative overflow-hidden">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-lg font-extrabold text-brand-navy flex items-center gap-3">
                <BarChart3 className="w-5 h-5 text-slate-400" /> 
                Sales Revenue
              </h2>
              <div className="flex gap-4">
                <button className="text-sm font-bold bg-slate-100 text-brand-navy px-4 py-2 rounded-xl">Monthly</button>
                <button className="text-sm font-bold text-slate-400 hover:text-slate-600 px-4 py-2">Quarterly</button>
                <button className="text-sm font-bold text-slate-400 hover:text-slate-600 px-4 py-2">Yearly</button>
              </div>
            </div>

            {/* CSS Bar Chart */}
            <div className="flex-1 flex items-end justify-between px-4 pb-4 gap-4 relative">
              {/* Y Axis Guides */}
              <div className="absolute left-0 top-0 bottom-10 right-0 flex flex-col justify-between pointer-events-none opacity-20 z-0">
                 <div className="border-b-2 border-dashed border-slate-300 w-full h-0"></div>
                 <div className="border-b-2 border-dashed border-slate-300 w-full h-0"></div>
                 <div className="border-b-2 border-dashed border-slate-300 w-full h-0"></div>
                 <div className="border-b-2 border-dashed border-slate-300 w-full h-0"></div>
              </div>

              {data.barData.map((d, i) => (
                <div key={i} className="flex flex-col items-center flex-1 h-full justify-end z-10 group relative cursor-pointer">
                  {/* Tooltip */}
                  <div className="absolute -top-16 opacity-0 group-hover:opacity-100 transition-opacity bg-brand-navy text-white text-xs font-bold py-2 px-3 rounded-lg shadow-xl whitespace-nowrap pointer-events-none">
                    Revenue: ${d.actualRevenue.toLocaleString()}
                  </div>
                  
                  {/* The Bar */}
                  <div className="w-full max-w-[48px] bg-brand-blue/10 rounded-t-lg md:rounded-t-xl h-full flex items-end overflow-hidden">
                    <div 
                      className="w-full bg-brand-blue rounded-t-lg md:rounded-t-xl transition-all duration-1000 group-hover:bg-brand-orange" 
                      style={{ height: `${d.revenue}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] md:text-xs font-black text-slate-400 mt-4 uppercase tracking-widest">{d.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm flex flex-col h-[350px]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-lg font-extrabold text-brand-navy">Recent Activity</h2>
              <button className="text-sm font-bold bg-slate-50 text-slate-600 border border-slate-200 px-5 py-2 rounded-xl hover:bg-slate-100 transition-colors">See All</button>
            </div>
            
            <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 no-scrollbar">
              {data.recentActivity.map((act) => (
                <div key={act.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-50 hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center 
                      ${act.color === 'blue' ? 'bg-brand-blue/10 text-brand-blue' : 
                        act.color === 'red' ? 'bg-red-50 text-red-500' : 
                        act.color === 'orange' ? 'bg-brand-orange/10 text-brand-orange' : 'bg-slate-100 text-slate-500'}`}>
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-brand-navy text-[15px]">{act.text}</div>
                      <div className="text-[13px] font-semibold text-slate-400 mt-0.5">{act.subtext}</div>
                    </div>
                  </div>
                  <div className={`text-[12px] font-bold px-4 py-1.5 rounded-full
                      ${act.color === 'blue' ? 'text-brand-blue' : 
                        act.color === 'red' ? 'text-red-500' : 
                        act.color === 'orange' ? 'text-brand-orange' : 'text-slate-500'}`}>
                    {act.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Categories + Products + Tills) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Live Till Status Card */}
          <div className="bg-brand-navy p-8 rounded-[32px] shadow-lg shadow-brand-navy/20 flex flex-col relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <h2 className="text-lg font-extrabold text-white">Live Till Status</h2>
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                <Monitor className="w-4 h-4 text-brand-orange" />
              </div>
            </div>
            
            <div className="flex items-end gap-3 mb-8 relative z-10">
              <span className="text-4xl font-black text-white">04</span>
              <span className="text-xs font-bold text-white/50 mb-2 uppercase tracking-widest">Active Registers</span>
            </div>

            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                <span className="text-[11px] font-black text-white/50 uppercase tracking-widest">Today's Variance</span>
                <span className="text-sm font-black text-emerald-400">+$12.40</span>
              </div>
              <button 
                onClick={() => window.location.href='/dashboard/tills'}
                className="w-full py-3 bg-brand-orange text-white rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-white hover:text-brand-navy transition-all flex items-center justify-center gap-2"
              >
                Auditing Center
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Top Categories Donut Chart */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm h-[380px] flex flex-col items-center relative">
            <div className="flex items-center justify-between w-full mb-8">
              <h2 className="text-lg font-extrabold text-brand-navy">Top Categories</h2>
              <button className="text-sm font-bold text-slate-400 hover:text-brand-navy">See All</button>
            </div>
            
            {/* CSS Conic Gradient Donut (Dynamic) */}
            <div className="relative w-48 h-48 rounded-full flex items-center justify-center transition-transform hover:scale-105"
                 style={{ background: 'conic-gradient(#E6701E 0% 25%, #2471E7 25% 65%, #5BB3FD 65% 100%)' }}>
                 
              {/* Donut Hole */}
              <div className="absolute w-[140px] h-[140px] bg-white rounded-full flex flex-col items-center justify-center shadow-inner">
                 <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Total Sales</span>
                 <span className="text-2xl font-black text-brand-navy mt-1">${(data.topCategories.reduce((acc, cat) => acc + cat.value, 0) / 1000).toLocaleString()}k</span>
              </div>
            </div>

            {/* Dynamic Legend */}
             <div className="w-full mt-auto space-y-3">
              {data.topCategories.length > 0 ? data.topCategories.map((cat, i) => {
                const colors = ['bg-brand-blue', 'bg-brand-lightBlue', 'bg-brand-orange'];
                return (
                  <div key={cat.name} className="flex items-center justify-between font-bold text-[13px]">
                    <div className="flex items-center gap-2 text-slate-500"><span className={`w-3 h-3 rounded-full ${colors[i % 3]}`}></span>{cat.name}</div>
                    <div className="font-extrabold text-brand-navy">{cat.percentage}%</div>
                  </div>
                )
              }) : (
                <div className="text-center text-sm font-bold text-slate-400">No category data</div>
              )}
            </div>
          </div>

          {/* Top Products Table */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm flex flex-col h-[350px]">
            <h2 className="text-lg font-extrabold text-brand-navy mb-6">Top Products</h2>
            
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-3 text-[12px] font-black text-slate-400 uppercase tracking-widest w-1/2">Product</th>
                  <th className="py-3 text-[12px] font-black text-slate-400 uppercase tracking-widest text-right">Sales</th>
                  <th className="py-3 text-[12px] font-black text-slate-400 uppercase tracking-widest text-right">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {data.topProducts.map((p, i) => {
                  const Icon = iconMap[p.iconStr] || Package;
                  return (
                    <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-slate-500" />
                          </div>
                          <div className="font-bold text-brand-navy text-[13px]">{p.name}</div>
                        </div>
                      </td>
                      <td className="py-4 text-right font-bold text-brand-navy text-[13px]">{p.sales}</td>
                      <td className="py-4 text-right font-extrabold text-brand-orange text-[13px]">{p.earnings}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
