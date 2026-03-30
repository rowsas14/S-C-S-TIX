import React from 'react';
import { 
  BarChart3, 
  Package, 
  ShoppingCart, 
  Users, 
  FileText, 
  Settings, 
  HelpCircle,
  RefreshCw,
  Search,
  Bell,
  SunMoon,
  LayoutDashboard,
  Menu,
  X,
  MapPin
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../features/auth/context/AuthContext';
import { LogOut } from 'lucide-react';

const NavItem = ({ icon: Icon, label, path, active, hasDropdown }) => (
  <Link 
    to={path || '#'} 
    className={`flex items-center justify-between px-4 py-3 rounded-xl mb-1 transition-all ${
      active 
        ? 'bg-brand-blue/10 text-brand-blue font-bold' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 font-semibold'
    }`}
  >
    <div className="flex items-center gap-3">
      <Icon className={`w-5 h-5 ${active ? 'text-brand-blue' : 'text-slate-400'}`} />
      <span className="text-[14px]">{label}</span>
    </div>
    {hasDropdown && (
      <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    )}
  </Link>
);

export default function DashboardLayout({ children }) {
  const location = useLocation();
  const currentPath = location.pathname;
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const getPageTitle = () => {
    if (currentPath === '/dashboard') return 'Overview';
    if (currentPath.startsWith('/dashboard/products')) return 'Inventory Management';
    if (currentPath.startsWith('/dashboard/orders')) return 'Order History';
    return 'Admin';
  };

  return (
    <div className="flex h-screen w-full bg-slate-50/50 font-sans overflow-hidden relative">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-brand-navy/40 backdrop-blur-sm z-30 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 w-[280px] bg-white border-r border-slate-200/60 
        flex flex-col flex-shrink-0 z-40 shadow-sm transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3 bg-brand-navy rounded-2xl p-3 shadow-lg shadow-brand-navy/20 flex-1">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-brand-orange">S-C-S-TIX</span>
          </div>
          <button 
            className="lg:hidden p-2 text-slate-400 hover:text-slate-600"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 no-scrollbar">
          <div className="mb-8">
            <div className="px-4 text-[11px] font-black text-slate-400 tracking-wider mb-3">MAIN</div>
            <NavItem icon={LayoutDashboard} label="Dashboard" path="/dashboard" active={currentPath === '/dashboard'} />
            <NavItem icon={Users} label="Staff Management" path="/dashboard/staff" active={currentPath.startsWith('/dashboard/staff')} />
            <NavItem icon={MapPin} label="Venues & Outlets" path="/dashboard/venues" active={currentPath.startsWith('/dashboard/venues')} />
            <NavItem icon={Package} label="Products" path="/dashboard/products" active={currentPath.startsWith('/dashboard/products')} hasDropdown />
            <NavItem icon={ShoppingCart} label="Orders" path="/dashboard/orders" active={currentPath.startsWith('/dashboard/orders')} hasDropdown />
            <NavItem icon={RefreshCw} label="Returns" path="/returns" />
            <NavItem icon={Users} label="Customers" />
            <NavItem icon={FileText} label="Reports" />
          </div>

          <div className="mb-6">
            <div className="px-4 text-[11px] font-black text-slate-400 tracking-wider mb-3">SETTINGS</div>
            <NavItem icon={Settings} label="Settings" hasDropdown />
            <NavItem icon={HelpCircle} label="Help Center" />
          </div>

          <div className="px-4 py-2 flex items-center justify-between mt-4 mb-6 text-slate-500 hover:bg-slate-50 rounded-xl cursor-pointer">
            <div className="flex items-center gap-3">
              <SunMoon className="w-5 h-5 text-slate-400" />
              <span className="text-[14px] font-semibold">Dark Mode</span>
            </div>
            <div className="w-10 h-5 bg-slate-200 rounded-full relative">
              <div className="w-4 h-4 max-w-none bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm"></div>
            </div>
          </div>
        </div>

      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full">
        {/* Top Header */}
        <header className="h-[88px] bg-slate-50/50 flex items-center justify-between px-4 lg:px-10 flex-shrink-0 z-10 relative">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-slate-600 bg-white rounded-xl border border-slate-200 shadow-sm active:scale-95 transition-all"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl lg:text-2xl font-extrabold text-slate-800 tracking-tight">{getPageTitle()}</h1>
          </div>
          
          <div className="flex items-center gap-3 lg:gap-6">
            {/* Search - Hidden on mobile */}
            <div className="relative group hidden xl:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 group-hover:text-brand-blue transition-colors" />
              <input 
                type="text" 
                placeholder="Search anything" 
                className="w-80 bg-white border-2 border-slate-100 rounded-full py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/10 transition-all font-bold placeholder-slate-400 text-slate-700 shadow-sm"
              />
            </div>
            
            {/* Notify */}
            <button className="relative p-2 text-slate-400 hover:text-brand-navy transition-colors bg-white rounded-full shadow-sm border border-slate-100">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
            </button>
            
            {/* Profile & Logout */}
            <div className="flex items-center gap-2 lg:gap-3 pl-3 lg:pl-6 border-l-2 border-slate-200 group">
              <div className="flex items-center gap-2 lg:gap-3 cursor-pointer">
                <img 
                  src={`https://ui-avatars.com/api/?name=${user?.name || 'Admin'}&background=0A1C40&color=fff&bold=true`} 
                  alt="Avatar" 
                  className="w-8 h-8 lg:w-10 lg:h-10 rounded-full shadow-md group-hover:ring-4 ring-brand-blue/10 transition-all" 
                />
                <div className="hidden sm:block">
                  <div className="text-[13px] lg:text-sm font-extrabold text-slate-800 line-clamp-1">{user?.name || 'Admin'}</div>
                  <div className="hidden lg:block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{user?.role || 'Owner'}</div>
                </div>
              </div>
              
              <button 
                onClick={logout}
                className="lg:ml-4 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto w-full px-4 lg:px-10 pb-10">
          {children}
        </div>
      </main>
    </div>
  );
}
