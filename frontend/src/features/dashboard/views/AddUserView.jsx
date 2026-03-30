import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Save, 
  User, 
  Mail, 
  Shield, 
  Phone,
  Key,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MapPin
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { useAuth } from '../../auth/context/AuthContext';

export default function AddUserView() {
  const navigate = useNavigate();
  const { token, user: currentUser } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [roles, setRoles] = useState([]);
  const [outlets, setOutlets] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    roleId: '',
    phone: '',
    outletId: ''
  });

  useEffect(() => {
    fetchRoles();
    fetchOutlets();
    generatePassword(); // Initial random password
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/users/roles', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRoles(data.data);
        // Default to first role (usually super_admin or supervisor)
        if (data.data.length > 0) {
          setFormData(prev => ({ ...prev, roleId: data.data[0].id }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch roles", err);
    }
  };

  const fetchOutlets = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/outlets/outlets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setOutlets(data.data);
    } catch (err) {
      console.error("Failed to fetch outlets", err);
    }
  };

  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, password: pass }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('http://localhost:3000/api/users', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          ...formData,
          roleId: parseInt(formData.roleId),
          outletId: formData.outletId ? parseInt(formData.outletId) : undefined
        })
      });

      const data = await res.json();

      if (data.success) {
        alert("Staff member created successfully!");
        navigate('/dashboard/staff');
      } else {
        setError(data.error?.message || "Failed to create user");
        if (data.error?.details) console.error("Validation details:", data.error.details);
      }
    } catch (err) {
      setError("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (currentUser?.role !== 'super_admin') {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
             <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-brand-navy">Access Denied</h2>
          <p className="text-slate-500 font-bold mt-2">Only Super Admins can onboard new staff records.</p>
          <Link to="/dashboard/staff" className="mt-6 text-brand-blue font-black underline">Return to Staff List</Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-4xl mx-auto pb-10">
        {/* Header toolbar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard/staff" className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
              <ArrowLeft className="w-5 h-5 text-slate-500" />
            </Link>
            <div>
              <h2 className="text-2xl font-black text-brand-navy tracking-tight">Onboard Staff Member</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Master Personnel Data</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-brand-navy text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl shadow-brand-navy/20 hover:scale-105 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Create Account
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-100 p-4 rounded-2XL flex items-center gap-3 text-red-600 font-bold text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* Form Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Info */}
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm md:col-span-2">
            <div className="flex items-center gap-3 mb-8 text-blue-500">
              <User className="w-6 h-6" />
              <h3 className="text-lg font-black text-brand-navy tracking-tight">General Information</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input 
                  required
                  type="text" 
                  placeholder="e.g., John Doe"
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                  <input 
                    required
                    type="email" 
                    placeholder="staff@epos.com"
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Role</label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                  <select 
                    required
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy appearance-none"
                    value={formData.roleId}
                    onChange={(e) => setFormData({...formData, roleId: e.target.value})}
                  >
                    <option value="" disabled>Select Role...</option>
                    {roles.map(r => (
                      <option key={r.id} value={r.id}>{r.name.replace('_', ' ').toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone (Optional)</label>
                <div className="relative group">
                  <Phone className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="tel" 
                    placeholder="+1 234 567 890"
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between mb-0.5">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Login Password</label>
                  <button 
                    type="button" 
                    onClick={generatePassword}
                    className="text-[10px] font-black text-brand-blue uppercase hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Auto-Gen
                  </button>
                </div>
                <div className="relative group">
                  <Key className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                  <input 
                    required
                    type="text" 
                    placeholder="Min 6 characters"
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Initial Outlet (Optional)</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                  <select 
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy appearance-none"
                    value={formData.outletId}
                    onChange={(e) => setFormData({...formData, outletId: e.target.value})}
                  >
                    <option value="">No specific outlet / Floating</option>
                    {outlets.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
