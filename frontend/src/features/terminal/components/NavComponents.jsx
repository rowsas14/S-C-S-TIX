import React from 'react';
import { 
  Settings, 
  Search, 
  User, 
  ChevronLeft, 
  UserPlus, 
  History, 
  LayoutGrid 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';

export const POSHeader = ({ onSetCustomer }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="h-14 bg-white border-b border-slate-100 px-8 flex items-center justify-between flex-shrink-0 z-50">
      <div className="flex items-center gap-10">
        {/* Brand/App Title - Clear & Professional */}
        <div className="flex items-center gap-4 cursor-pointer group" onClick={() => navigate('/pos')}>
          <span className="text-xl font-black text-brand-navy tracking-[0.1em] uppercase">S-C-S-TIX</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Utility Actions */}
        <div className="flex items-center gap-2">
           <HeaderButton icon={UserPlus} onClick={onSetCustomer} label="Customer" color="blue" />
           <HeaderButton icon={Settings} onClick={() => navigate('/settings')} label="Settings" color="slate" />
           <HeaderButton icon={History} onClick={() => navigate('/history')} label="Orders" color="slate" />
        </div>

        <div className="h-8 w-px bg-slate-200" />

        {/* User Profile - High Visibility */}
        <button 
          onClick={() => navigate('/profile')}
          className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
        >
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase text-slate-400 leading-none mb-1">Cashier</p>
            <p className="text-sm font-bold text-brand-navy">{user?.name || 'Administrator'}</p>
          </div>
          <div className="w-10 h-10 bg-brand-secondary rounded-xl flex items-center justify-center shadow-md shadow-brand-secondary/10">
            <User className="w-5 h-5 text-black" />
          </div>
        </button>
      </div>
    </div>
  );
};

export const SearchBar = ({ onSearch, searchInputRef }) => (
  <div className="px-8 pt-3 pb-2">
    <div className="relative group">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-primary transition-colors" />
      <input
        ref={searchInputRef}
        type="text"
        placeholder="Search products, barcodes (F1)..."
        onChange={(e) => onSearch(e.target.value)}
        className="w-full bg-slate-100 border-2 border-transparent rounded-2xl py-3.5 pl-12 pr-4 text-[15px] font-semibold text-brand-navy focus:bg-white focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all outline-none placeholder:text-slate-400 shadow-sm"
      />
    </div>
  </div>
);

const HeaderButton = ({ icon: Icon, onClick, label, color }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-[13px] transition-all active:scale-95 border
      ${color === 'blue' ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/20 hover:bg-brand-primary hover:text-white' : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'}`}
  >
    <Icon className="w-4 h-4" />
    <span className="hidden lg:inline">{label}</span>
  </button>
);

export const CategoryTabs = ({ categories, activeCategory, onSelectCategory }) => {
  return (
    <div className="bg-white border-b border-slate-100 px-8 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar scroll-smooth">
      {categories.map((cat) => (
        <button
          key={cat.id || cat.name}
          onClick={() => {
            const nextCat = activeCategory === cat.id ? 'all' : cat.id;
            onSelectCategory(nextCat);
          }}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all shrink-0 border-2
            ${activeCategory === cat.id 
              ? 'bg-brand-secondary border-brand-secondary text-black shadow-lg shadow-brand-secondary/20' 
              : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};
