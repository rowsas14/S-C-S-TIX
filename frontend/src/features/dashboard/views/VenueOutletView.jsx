import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Store, 
  MapPin, 
  Plus, 
  Edit2, 
  Trash2, 
  MoreVertical, 
  X, 
  Save, 
  Loader2,
  ChevronRight,
  Shield,
  Monitor,
  AlertCircle,
  Search,
  Filter
} from 'lucide-react';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';

// --- Modals ---

const VenueModal = ({ venue, onClose, onSuccess, token }) => {
    const toast = useToast();
    const isEdit = !!venue;
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: venue?.name || '',
        address: venue?.address || '',
        city: venue?.city || '',
        country: venue?.country || 'UK'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = isEdit ? `http://localhost:3000/api/venues/${venue.id}` : 'http://localhost:3000/api/venues';
            const res = await fetch(url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (data.success) {
                toast.success(isEdit ? "Venue updated" : "Venue created");
                onSuccess();
            } else {
                toast.error(data.error?.message || "Operation failed");
            }
        } catch (err) { toast.error("Connection error"); }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-brand-navy/20 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-black text-brand-navy tracking-tight">{isEdit ? 'Edit Venue' : 'Create Venue'}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Venue Name</label>
                        <input required className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all" 
                            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Wembley Stadium" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Address</label>
                        <input className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all" 
                            value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">City</label>
                            <input className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all" 
                                value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Country</label>
                            <input className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all" 
                                value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-brand-navy text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-navy/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        {isEdit ? 'Apply Changes' : 'Initialize Venue'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const OutletModal = ({ outlet, venueId, venues, onClose, onSuccess, token }) => {
    const toast = useToast();
    const isEdit = !!outlet;
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: outlet?.name || '',
        type: outlet?.type || 'shop',
        venueId: venueId || outlet?.venueId || (venues.length > 0 ? venues[0].id : '')
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.venueId) {
            toast.error("Please select a venue first");
            return;
        }
        setLoading(true);
        try {
            const url = isEdit ? `http://localhost:3000/api/outlets/${outlet.id}` : 'http://localhost:3000/api/outlets';
            const res = await fetch(url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (data.success) {
                toast.success(isEdit ? "Outlet updated" : "Outlet created successfully");
                onSuccess();
            } else {
                toast.error(data.error?.message || "Operation failed");
            }
        } catch (err) { toast.error("Connection error"); }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-brand-navy/20 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-black text-brand-navy tracking-tight">{isEdit ? 'Edit Outlet' : 'Add Outlet'}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Venue</label>
                        <div className="relative">
                            <Building2 className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                            <select 
                                required 
                                className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all appearance-none text-brand-navy disabled:opacity-60"
                                value={formData.venueId} 
                                onChange={e => setFormData({...formData, venueId: parseInt(e.target.value)})}
                                disabled={isEdit || !!venueId}
                            >
                                <option value="">Select a Venue</option>
                                {venues.map(v => (
                                    <option key={v.id} value={v.id}>{v.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Outlet Name</label>
                        <div className="relative">
                            <Store className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                            <input required className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all" 
                                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. North Kiosk 01" />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Retail Type</label>
                        <select className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all appearance-none text-brand-navy"
                            value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                            <option value="shop">Main Shop</option>
                            <option value="counter">Service Counter</option>
                            <option value="kiosk">Quick Kiosk</option>
                            <option value="back_office">Back Office</option>
                        </select>
                    </div>

                    <button type="submit" disabled={loading || venues.length === 0} className="w-full bg-brand-navy text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-navy/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:bg-slate-200 disabled:shadow-none">
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        {isEdit ? 'Update Outlet' : 'Confirm Registration'}
                    </button>

                    {venues.length === 0 && (
                        <p className="text-[10px] font-bold text-rose-500 text-center uppercase tracking-wider">
                            <AlertCircle className="w-3 h-3 inline mr-1" />
                            Create a venue before adding outlets
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
};

const TillModal = ({ outlet, onClose, onSuccess, token }) => {
    const toast = useToast();
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:3000/api/tills`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ outletId: outlet.id, name })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Till added to " + outlet.name);
                onSuccess();
            } else {
                toast.error(data.error?.message || "Operation failed");
            }
        } catch (err) { toast.error("Connection error"); }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-brand-navy/30 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-sm bg-white rounded-[32px] shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-xl text-brand-blue"><Monitor className="w-5 h-5" /></div>
                        <h3 className="text-xl font-black text-brand-navy tracking-tight">Add New Till</h3>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-colors"><X className="w-5 h-5 text-slate-400" /></button>
                </div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">Outlet: {outlet.name}</p>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Terminal ID / Name</label>
                        <input required className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3 px-5 text-sm font-bold focus:outline-none transition-all" 
                            value={name} onChange={e => setName(e.target.value)} placeholder="e.g. POS-01" />
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-brand-navy text-white py-4 rounded-xl font-black text-sm uppercase tracking-widest shadow-xl hover:bg-brand-blue transition-all disabled:opacity-50">
                        {loading ? 'Initializing...' : 'Add Terminal'}
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- Main View ---

export default function VenueOutletView() {
    const { token, user } = useAuth();
    const toast = useToast();
    const [venues, setVenues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // UI State
    const [viewMode, setViewMode] = useState('grid'); // 'grid' (Venues) or 'table' (All Outlets)
    const [allOutlets, setAllOutlets] = useState([]);
    const [expandedVenueId, setExpandedVenueId] = useState(null);
    const [activeOutlet, setActiveOutlet] = useState(null);
    
    // Modal State
    const [venueModal, setVenueModal] = useState({ open: false, data: null });
    const [outletModal, setOutletModal] = useState({ open: false, data: null, venueId: null });
    const [tillModal, setTillModal] = useState({ open: false, outlet: null });

    useEffect(() => {
        fetchVenues();
        fetchAllOutlets();
    }, []);

    const fetchVenues = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:3000/api/venues', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setVenues(data.data);
        } catch (err) { toast.error("Failed to load venues"); }
        setLoading(false);
    };

    const fetchAllOutlets = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/outlets', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setAllOutlets(data.data);
        } catch (err) { console.error("Failed to load outlets"); }
    };

    const handleDeactivateVenue = async (id, currentStatus) => {
        try {
            const res = await fetch(`http://localhost:3000/api/venues/${id}/deactivate`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Venue deactivated");
                fetchVenues();
            } else {
                toast.error(data.error?.message || "Failed to deactivate");
            }
        } catch (err) { toast.error("Network error"); }
    };

    const handleDeactivateOutlet = async (id) => {
        try {
            const res = await fetch(`http://localhost:3000/api/outlets/${id}/deactivate`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Outlet deactivated");
                fetchAllOutlets();
                fetchVenues();
            } else {
                toast.error(data.error?.message || "Failed to deactivate");
            }
        } catch (err) { toast.error("Network error"); }
    };

    const filteredVenues = venues.filter(v => 
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.city?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredOutlets = allOutlets.filter(o => 
        o.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.venue?.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <DashboardLayout>
            <div className="max-w-[1400px] mx-auto space-y-8">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-brand-navy tracking-tight mb-2">Venues & Outlets</h1>
                        <p className="text-slate-400 font-bold uppercase text-xs tracking-widest flex items-center gap-2">
                           <MapPin className="w-4 h-4 text-brand-orange" />
                           Regional Location Infrastructure Management
                        </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-4">
                        <button 
                            onClick={() => setOutletModal({ open: true, data: null, venueId: null })}
                            className="bg-white text-brand-navy border-2 border-slate-100 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all flex items-center gap-3 active:scale-95"
                        >
                            <Plus className="w-5 h-5 text-brand-orange" />
                            Add Outlet
                        </button>
                        <button 
                            onClick={() => setVenueModal({ open: true, data: null })}
                            className="bg-brand-navy text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-navy/20 hover:scale-105 transition-all flex items-center gap-3 active:scale-95"
                        >
                            <Plus className="w-5 h-5" />
                            Initialize New Venue
                        </button>
                    </div>
                </div>

                {/* Filters & View Toggle */}
                <div className="flex flex-col lg:flex-row items-center gap-4">
                    <div className="flex-1 w-full flex items-center gap-4 bg-white p-2 pl-6 rounded-[24px] border border-slate-100 shadow-sm overflow-hidden border-l-4 border-l-brand-orange">
                        <Search className="w-5 h-5 text-slate-300" />
                        <input 
                            type="text" 
                            placeholder={viewMode === 'grid' ? "Search venues..." : "Search outlets or venues..."} 
                            className="flex-1 bg-transparent py-4 text-sm font-bold text-brand-navy outline-none placeholder:text-slate-300"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="h-10 w-[1px] bg-slate-100 mx-2 hidden md:block"></div>
                        <button className="hidden md:flex items-center gap-2 px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest hover:text-brand-orange transition-colors">
                            <Filter className="w-4 h-4" />
                            Active Only
                        </button>
                    </div>

                    <div className="bg-slate-100/50 p-1.5 rounded-2xl flex items-center gap-1">
                        <button 
                            onClick={() => setViewMode('grid')}
                            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                                viewMode === 'grid' ? 'bg-white text-brand-navy shadow-sm' : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            Venues
                        </button>
                        <button 
                            onClick={() => setViewMode('table')}
                            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                                viewMode === 'table' ? 'bg-white text-brand-navy shadow-sm' : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            All Outlets
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 flex flex-col items-center gap-4 text-slate-300">
                        <Loader2 className="w-12 h-12 animate-spin text-brand-orange" />
                        <span className="font-black text-xs uppercase tracking-widest">Architecting Layout...</span>
                    </div>
                ) : (
                    <>
                        {viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                                {filteredVenues.map(venue => (
                                    <VenueCard 
                                        key={venue.id} 
                                        venue={venue} 
                                        isExpanded={expandedVenueId === venue.id}
                                        onExpand={() => setExpandedVenueId(expandedVenueId === venue.id ? null : venue.id)}
                                        onEdit={() => setVenueModal({ open: true, data: venue })}
                                        onDeactivate={() => handleDeactivateVenue(venue.id, venue.status)}
                                        onAddOutlet={() => setOutletModal({ open: true, data: null, venueId: venue.id })}
                                        onEditOutlet={(o) => setOutletModal({ open: true, data: o, venueId: venue.id })}
                                        onAddTill={(o) => setTillModal({ open: true, outlet: o })}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                                <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Outlet Name</th>
                                                <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Venue</th>
                                                <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                                                <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Terminals</th>
                                                <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                                <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {filteredOutlets.map(o => (
                                                <tr key={o.id} className="hover:bg-slate-50/50 transition-colors group">
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-4">
                                                            <div className={`p-2.5 rounded-xl ${
                                                                o.type === 'shop' ? 'bg-orange-50 text-orange-600' : 'bg-indigo-50 text-indigo-600'
                                                            }`}>
                                                                <Store className="w-5 h-5" />
                                                            </div>
                                                            <span className="text-sm font-black text-brand-navy">{o.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <Building2 className="w-4 h-4 text-slate-300" />
                                                            <span className="text-xs font-bold text-slate-600">{o.venue?.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 py-1 bg-slate-100 rounded-lg">
                                                            {o.type.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <Monitor className="w-4 h-4 text-blue-400" />
                                                            <span className="text-xs font-black text-brand-navy">{o._count?.tills || 0}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                                                            o.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                                        }`}>
                                                            {o.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-5 text-right">
                                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                            <button 
                                                                onClick={() => setTillModal({ open: true, outlet: o })}
                                                                className="p-2.5 bg-white border border-slate-100 rounded-xl hover:bg-brand-blue hover:text-white transition-all shadow-sm"
                                                                title="Add Till"
                                                            >
                                                                <Monitor className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                                onClick={() => setOutletModal({ open: true, data: o, venueId: o.venueId })}
                                                                className="p-2.5 bg-white border border-slate-100 rounded-xl hover:bg-brand-navy hover:text-white transition-all shadow-sm"
                                                                title="Edit"
                                                            >
                                                                <Edit2 className="w-4 h-4" />
                                                            </button>
                                                            {o.status === 'active' && (
                                                                <button 
                                                                    onClick={() => handleDeactivateOutlet(o.id)}
                                                                    className="p-2.5 bg-white border border-slate-100 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all shadow-sm"
                                                                    title="Deactivate"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modals */}
            {venueModal.open && (
                <VenueModal 
                    venue={venueModal.data} 
                    onClose={() => setVenueModal({ open: false, data: null })} 
                    onSuccess={() => { setVenueModal({ open: false, data: null }); fetchVenues(); }}
                    token={token} 
                />
            )}
            {outletModal.open && (
                <OutletModal 
                    outlet={outletModal.data} 
                    venueId={outletModal.venueId}
                    venues={venues}
                    onClose={() => setOutletModal({ open: false, data: null, venueId: null })}
                    onSuccess={() => { setOutletModal({ open: false, data: null, venueId: null }); fetchVenues(); }}
                    token={token}
                />
            )}

            {tillModal.open && (
                <TillModal 
                    outlet={tillModal.outlet}
                    onClose={() => setTillModal({ open: false, outlet: null })}
                    onSuccess={() => { setTillModal({ open: false, outlet: null }); fetchVenues(); }}
                    token={token}
                />
            )}
        </DashboardLayout>
    );
}

// --- Internal Helper Components ---

const VenueCard = ({ venue, isExpanded, onExpand, onEdit, onDeactivate, onAddOutlet, onEditOutlet, onAddTill }) => {
    return (
        <div className={`
            bg-white rounded-[32px] border border-slate-100 overflow-hidden transition-all duration-300 shadow-sm group
            ${isExpanded ? 'ring-2 ring-brand-blue/20 shadow-xl' : 'hover:shadow-lg hover:border-slate-200'}
        `}>
            {/* Header / Main Info */}
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                        venue.status === 'active' ? 'bg-blue-50 text-brand-blue' : 'bg-slate-50 text-slate-400'
                    }`}>
                        <Building2 className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={onEdit} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-brand-blue transition-colors">
                            <Edit2 className="w-4 h-4" />
                         </button>
                         {venue.status === 'active' && (
                             <button onClick={onDeactivate} className="p-2 hover:bg-rose-50 rounded-xl text-slate-400 hover:text-rose-600 transition-colors">
                                <Trash2 className="w-4 h-4" />
                             </button>
                         )}
                    </div>
                </div>

                <div className="space-y-1">
                    <h4 className="text-xl font-black text-brand-navy tracking-tight uppercase">{venue.name}</h4>
                    <p className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3" />
                        {venue.city || 'Location Pending'}
                    </p>
                </div>

                <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Outlets</span>
                            <span className="text-lg font-black text-brand-navy">{venue._count?.outlets || 0}</span>
                        </div>
                        <div className="w-[1px] h-8 bg-slate-100"></div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Status</span>
                            <span className={`text-[10px] font-black uppercase tracking-widest mt-1 px-2 py-0.5 rounded-lg ${
                                venue.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                            }`}>
                                {venue.status}
                            </span>
                        </div>
                    </div>

                    <button 
                        onClick={onExpand}
                        className={`p-3 rounded-2xl transition-all ${
                            isExpanded ? 'bg-brand-navy text-white rotate-90 shadow-lg shadow-brand-navy/20' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                        }`}
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Outlets Area */}
            {isExpanded && (
                <div className="border-t border-slate-50 bg-slate-50/30 animate-in slide-in-from-top-4 duration-300 p-6 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Linked Retail Points</h5>
                        <button onClick={onAddOutlet} className="text-[10px] font-black text-brand-blue uppercase hover:underline flex items-center gap-1">
                             <Plus className="w-3 h-3" /> Add Outlet
                        </button>
                    </div>

                    {venue.outlets?.length > 0 ? (
                        <div className="space-y-3">
                            {venue.outlets.map(o => (
                                <div key={o.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm group/outlet">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-2 rounded-xl ${
                                                o.type === 'shop' ? 'bg-orange-50 text-orange-600' : 'bg-indigo-50 text-indigo-600'
                                            }`}>
                                                <Store className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-brand-navy">{o.name}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    {o.type.replace('_', ' ')} • {o._count?.tills || 0} Tills
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 opacity-0 group-hover/outlet:opacity-100 transition-opacity">
                                             <button onClick={() => onAddTill(o)} className="p-1.5 bg-slate-50 rounded-lg text-slate-400 hover:text-brand-blue transition-colors shadow-sm border border-slate-200/50">
                                                <Monitor className="w-3.5 h-3.5" />
                                             </button>
                                             <button onClick={() => onEditOutlet(o)} className="p-1.5 bg-slate-50 rounded-lg text-slate-400 hover:text-brand-navy transition-colors">
                                                <Edit2 className="w-3.5 h-3.5" />
                                             </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-8 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                             <p className="text-xs font-bold text-slate-300 italic tracking-tight uppercase">Infrastructure Empty</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
