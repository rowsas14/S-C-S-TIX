import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Trash2, 
  Plus, 
  User, 
  MapPin, 
  Shield, 
  Mail, 
  Phone,
  CheckCircle2,
  X,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { useAuth } from '../../auth/context/AuthContext';

export default function UserDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user: currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [selectedOutlet, setSelectedOutlet] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [uRes, rRes, oRes] = await Promise.all([
        fetch(`http://localhost:3000/api/users/${id}`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`http://localhost:3000/api/users/roles`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`http://localhost:3000/api/outlets/outlets`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      if (!uRes.ok || !rRes.ok || !oRes.ok) {
          throw new Error('One or more API requests failed');
      }

      const uData = await uRes.json();
      const rData = await rRes.json();
      const oData = await oRes.json();

      if (uData.success) setUser(uData.data);
      if (rData.success) setRoles(rData.data);
      if (oData.success) setOutlets(oData.data);
    } catch (err) {
      console.error("Fetch failed", err);
    }
    setLoading(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: user.name,
        email: user.email,
        roleId: user.roleId,
        phone: user.phone || null,
        status: user.status
      };

      const res = await fetch(`http://localhost:3000/api/users/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        alert("Staff updated successfully!");
        navigate('/dashboard/staff');
      } else {
        alert(`Update failed: ${data.error?.message || 'Unknown error'}`);
        if (data.error?.details) console.error("Validation details:", data.error.details);
      }
    } catch (err) {
      console.error("Save failed", err);
    }
    setSaving(false);
  };

  const handleAssignOutlet = async () => {
    if (!selectedOutlet) return;
    try {
      const res = await fetch(`http://localhost:3000/api/users/outlets`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          userId: parseInt(id),
          outletId: parseInt(selectedOutlet)
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchData(); // Refresh to see updated list
        setSelectedOutlet('');
      } else {
          alert(data.error?.message || "Assignment failed");
      }
    } catch (err) {
      console.error("Assignment failed", err);
    }
  };

  const handleRemoveOutlet = async (outletId) => {
    try {
      const res = await fetch(`http://localhost:3000/api/users/${id}/outlets/${outletId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) fetchData();
    } catch (err) {
      console.error("Removal failed", err);
    }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-brand-orange" />
        <p className="font-bold tracking-tight">Accessing Secure Personnel Records...</p>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-6xl mx-auto">
        {/* Header toolbar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard/staff" className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
              <ArrowLeft className="w-5 h-5 text-slate-500" />
            </Link>
            <div>
              <h2 className="text-2xl font-black text-brand-navy tracking-tight">{user?.name || 'Loading...'}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Employee Profile</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="text-xs font-extrabold text-brand-blue uppercase tracking-widest">{user?.role?.name || '...'}</span>
              </div>
            </div>
          </div>
          {currentUser?.role === 'super_admin' && (
            <div className="flex items-center gap-3">
              <button 
                type="submit"
                form="user-form"
                disabled={saving}
                className="flex items-center gap-2 bg-brand-navy text-white px-4 lg:px-8 py-3 rounded-2xl font-black text-sm shadow-xl shadow-brand-navy/20 hover:scale-105 transition-all"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span className="hidden sm:inline">Save Profile</span>
                <span className="sm:hidden text-xs">Save</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Core Info - Only editable by Super Admin */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-8 text-blue-500">
                <User className="w-6 h-6" />
                <h3 className="text-lg font-black text-brand-navy tracking-tight">Personal Details</h3>
              </div>
              
              <form id="user-form" onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                      value={user.name}
                      readOnly={currentUser?.role !== 'super_admin'}
                      onChange={(e) => setUser({...user, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
                    <div className="relative group">
                      <Mail className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                      <input 
                        type="email" 
                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                        value={user.email}
                        readOnly={currentUser?.role !== 'super_admin'}
                        onChange={(e) => setUser({...user, email: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">System Role</label>
                    <div className="relative group">
                      <Shield className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                      <select 
                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy appearance-none"
                        value={user.roleId}
                        disabled={currentUser?.role !== 'super_admin'}
                        onChange={(e) => setUser({...user, roleId: parseInt(e.target.value)})}
                      >
                        {roles.map(r => (
                          <option key={r.id} value={r.id}>{r.name.replace('_', ' ').toUpperCase()}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                    <div className="relative group">
                      <Phone className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                      <input 
                        type="tel" 
                        className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                        value={user.phone || ''}
                        readOnly={currentUser?.role !== 'super_admin'}
                        onChange={(e) => setUser({...user, phone: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {currentUser?.role === 'super_admin' && (
                   <div className="pt-6 border-t border-slate-50">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Account Status</label>
                      <div className="flex gap-4">
                         {['active', 'inactive'].map(s => (
                           <button 
                             key={s}
                             type="button"
                             className={`flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                               user.status === s 
                                 ? 'bg-brand-navy text-white shadow-lg' 
                                 : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                             }`}
                             onClick={() => setUser({...user, status: s})}
                           >
                             {s}
                           </button>
                         ))}
                      </div>
                   </div>
                )}
              </form>
            </div>
          </div>

          {/* Outlet Management */}
          <div className="flex flex-col gap-6">
            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6 text-purple-500">
                <MapPin className="w-6 h-6" />
                <h3 className="text-lg font-black text-brand-navy tracking-tight">Outlet Assign</h3>
              </div>
              
              <div className="space-y-6">
                <div className="flex gap-2">
                   <select 
                      className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none"
                      value={selectedOutlet}
                      onChange={(e) => setSelectedOutlet(e.target.value)}
                   >
                     <option value="">Select Outlet...</option>
                     {outlets.map(o => (
                       <option key={o.id} value={o.id}>{o.name}</option>
                     ))}
                   </select>
                   <button 
                      onClick={handleAssignOutlet}
                      className="p-3 bg-brand-navy text-white rounded-2xl hover:bg-brand-blue transition-all"
                   >
                     <Plus className="w-5 h-5" />
                   </button>
                </div>

                <div className="space-y-3">
                   {user.outlets?.length > 0 ? user.outlets.map((uo, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100 group">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-slate-100 shadow-sm">
                               <MapPin className="w-4 h-4 text-brand-navy" />
                            </div>
                            <div className="text-[13px] font-black text-brand-navy">{uo.outlet.name}</div>
                         </div>
                         <button 
                            onClick={() => handleRemoveOutlet(uo.outletId)}
                            className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                         >
                            <X className="w-4 h-4" />
                         </button>
                      </div>
                   )) : (
                     <div className="py-10 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">No assigned outlets</p>
                     </div>
                   )}
                </div>

                <div className="bg-blue-50/50 p-4 rounded-3xl flex items-start gap-3">
                   <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                   <p className="text-[11px] font-bold text-blue-700 leading-tight uppercase tracking-tight">
                     Assigning to an outlet allows the user to log into that specific terminal.
                   </p>
                </div>
              </div>
            </div>

            {/* Danger Zone for Super Admin */}
            {currentUser?.role === 'super_admin' && (
               <div className="bg-red-50/30 p-8 rounded-[40px] border border-red-100/50 shadow-sm">
                 <div className="flex items-center gap-3 mb-6 text-red-500">
                   <AlertTriangle className="w-6 h-6" />
                   <h3 className="text-lg font-black text-red-900 tracking-tight">Danger Zone</h3>
                 </div>
                 <button className="w-full flex items-center justify-center gap-2 py-4 bg-white border-2 border-red-100 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white hover:border-red-600 transition-all shadow-sm">
                   <Trash2 className="w-4 h-4" />
                   Permanently Delete Account
                 </button>
               </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
