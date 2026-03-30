import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  UserPlus, 
  MoreVertical, 
  Edit2, 
  UserCheck, 
  UserX,
  Eye,
  Mail,
  Shield,
  MapPin,
  Loader2,
  X,
  Key,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Save,
  User,
  Phone
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';

const StatusBadge = ({ status }) => (
  <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest ${
    status === 'active' 
      ? 'bg-emerald-100 text-emerald-600' 
      : 'bg-slate-100 text-slate-500'
  }`}>
    {status}
  </span>
);

export default function UserListView() {
  const toast = useToast();
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [roles, setRoles] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchOutlets();
  }, []);

  const openAddModal = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
    setLoading(false);
  };

  const fetchRoles = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/users/roles', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setRoles(data.data);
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

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                          u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role.name === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black text-brand-navy tracking-tight">Staff Management</h2>
            <p className="text-slate-500 font-bold text-sm mt-1">Manage user roles, outlet permissions and access.</p>
          </div>
          {currentUser?.role === 'super_admin' && (
            <button 
              onClick={openAddModal}
              className="flex items-center gap-2 bg-brand-orange text-white px-6 py-3 rounded-2xl font-black text-sm shadow-lg shadow-brand-orange/20 hover:scale-105 transition-all"
            >
              <UserPlus className="w-5 h-5" />
              Add Staff Member
            </button>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Total Staff</div>
              <div className="text-xl font-black text-brand-navy">{users.length}</div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Administrators</div>
              <div className="text-xl font-black text-brand-navy">{users.filter(u => u.role?.name === 'super_admin').length}</div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Active Sessions</div>
              <div className="text-xl font-black text-brand-navy">{users.filter(u => u.status === 'active').length}</div>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-[32px] border border-slate-100 shadow-sm flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-brand-orange transition-colors" />
            <input 
              type="text" 
              placeholder="Search by Name or Email..."
              className="w-full bg-slate-50 border-2 border-transparent focus:border-brand-orange/20 rounded-2xl py-3 pl-12 pr-4 text-sm font-bold focus:outline-none transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <div className="relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <select 
                className="bg-slate-50 border-2 border-transparent rounded-2xl py-3 pl-10 pr-10 text-sm font-bold focus:outline-none appearance-none min-w-[160px]"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="All">All Roles</option>
                {roles.map(r => (
                  <option key={r.id} value={r.name}>{r.name.replace('_', ' ').toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* User Table */}
        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-brand-orange" />
              <p className="font-bold">Syncing Staff Records...</p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full no-scrollbar">
              <table className="w-full text-left min-w-[800px] lg:min-w-0">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">User Details</th>
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Assigned Outlets</th>
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredUsers.length > 0 ? filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <img 
                            src={`https://ui-avatars.com/api/?name=${u.name}&background=eff6ff&color=3b82f6&bold=true`} 
                            className="w-11 h-11 rounded-2xl border border-blue-50" 
                            alt={u.name} 
                          />
                          <div>
                            <div className="text-sm font-black text-brand-navy group-hover:text-brand-blue transition-colors">{u.name}</div>
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 mt-0.5">
                              <Mail className="w-3 h-3 text-slate-300" />
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                           <Shield className="w-4 h-4 text-purple-400" />
                           <span className="text-[12px] font-black text-slate-600 uppercase tracking-tight">
                             {u.role?.name === 'super_admin' ? 'Super Admin' : u.role?.name?.toUpperCase()}
                           </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-wrap gap-1.5 max-w-[240px]">
                           {u.outlets?.length > 0 ? u.outlets.map((uo, idx) => (
                             <span key={idx} className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-lg text-[10px] font-bold text-slate-500">
                               <MapPin className="w-2.5 h-2.5" />
                               {uo.outlet.name}
                             </span>
                           )) : (
                             <span className="text-[10px] font-bold text-slate-300 italic">No Outlets Assigned</span>
                           )}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <StatusBadge status={u.status} />
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                           <button 
                              onClick={() => openEditModal(u)}
                              className="p-2.5 bg-white border border-slate-100 rounded-xl hover:bg-brand-blue hover:text-white transition-all shadow-sm"
                           >
                             <Edit2 className="w-4 h-4" />
                           </button>
                           <button className="p-2.5 bg-white border border-slate-100 rounded-xl hover:bg-slate-900 hover:text-white transition-all shadow-sm">
                             <MoreVertical className="w-4 h-4" />
                           </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                        No staff members matches your search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Staff Management Modal */}
        {isModalOpen && (
          <StaffModal 
            initialUser={selectedUser}
            onClose={() => setIsModalOpen(false)} 
            onSuccess={() => {
              setIsModalOpen(false);
              fetchUsers();
            }}
            roles={roles}
            outlets={outlets}
            token={token}
          />
        )}
      </div>
    </DashboardLayout>
  );
}

function StaffModal({ initialUser, onClose, onSuccess, roles, outlets, token }) {
  const toast = useToast();
  const isEdit = !!initialUser;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: initialUser?.name || '',
    email: initialUser?.email || '',
    password: '',
    roleId: initialUser?.roleId || roles[0]?.id || '',
    phone: initialUser?.phone || '',
    outletId: '' 
  });

  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 10; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
    setFormData(prev => ({ ...prev, password: pass }));
  };

  useEffect(() => {
    if (!isEdit) generatePassword();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const url = isEdit 
        ? `http://localhost:3000/api/users/${initialUser.id}`
        : 'http://localhost:3000/api/users';
        
      console.log(`[DEBUG] saving staff: ${isEdit ? 'PATCH' : 'POST'} ${url}`);
      
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          roleId: parseInt(formData.roleId),
          phone: formData.phone || null,
          ...(formData.password && { password: formData.password }),
          ...(!isEdit && { outletId: formData.outletId ? parseInt(formData.outletId) : undefined })
        })
      });
      console.log(`[DEBUG] Save Response Status: ${res.status}`);
      const data = await res.json();
      if (data.success) {
        toast.success(isEdit ? "Staff updated successfully" : "New staff onboarded");
        onSuccess();
      } else {
        toast.error(data.error?.message || "Operation failed");
      }
    } catch (err) {
      console.error("Staff Save Exception:", err);
      setError("Network error or server unreachable. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Outlet management for Edit mode
  const handleAssignOutlet = async (outletId) => {
      try {
          const res = await fetch(`http://localhost:3000/api/users/outlets`, {
              method: 'POST',
              headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}` 
              },
              body: JSON.stringify({
                  userId: initialUser.id,
                  outletId: parseInt(outletId)
              })
          });
          const data = await res.json();
          if (data.success) {
              toast.success("Outlet assigned successfully");
              onSuccess();
          } else {
              toast.error(data.error?.message || "Assignment failed");
          }
      } catch (err) { console.error(err); }
  };

  const handleRemoveOutlet = async (outletId) => {
      try {
          const res = await fetch(`http://localhost:3000/api/users/${initialUser.id}/outlets/${outletId}`, {
              method: 'DELETE',
              headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
              toast.success("Outlet removed");
              onSuccess();
          } else {
              toast.error("Failed to remove outlet");
          }
      } catch (err) { console.error(err); }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-navy/40 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl shadow-black/20 overflow-hidden animate-in zoom-in-95 fade-in duration-300">
        <div className="p-8 pb-4 flex items-center justify-between border-b border-slate-50">
          <div>
            <h3 className="text-2xl font-black text-brand-navy tracking-tight">
              {isEdit ? 'Update Personnel' : 'Onboard Staff'}
            </h3>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              {isEdit ? `Editing ID #${initialUser.id}` : 'Create new system credentials'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
          {error && (
            <div className="bg-red-50 border-2 border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 font-bold text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Standard Fields */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative group">
                <User className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                <input required type="text" className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                  value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                <input required type="email" className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                  value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">System Role</label>
              <div className="relative">
                <Shield className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                <select required className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3 pl-12 pr-5 text-sm font-bold focus:outline-none appearance-none transition-all text-brand-navy"
                  value={formData.roleId} onChange={(e) => setFormData({...formData, roleId: e.target.value})}>
                  {roles.map(r => <option key={r.id} value={r.id}>{r.name.replace('_', ' ').toUpperCase()}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone (Optional)</label>
              <div className="relative group">
                <Phone className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                <input type="tel" className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                  value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              </div>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">{isEdit ? 'New Password' : 'Password'}</label>
                  <button type="button" onClick={generatePassword} className="text-[10px] font-black text-brand-blue uppercase hover:underline">Auto-Gen</button>
                </div>
                <div className="relative group">
                  <Key className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                  <input required={!isEdit} type="text" placeholder={isEdit ? "Leave blank to keep current" : "Min 6 chars"}
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3 pl-12 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy tracking-wider"
                    value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                </div>
            </div>

            {/* Outlet Assignment */}
            {!isEdit ? (
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Assign Initial Outlet</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-300 absolute left-5 top-1/2 -translate-y-1/2" />
                    <select className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3 pl-12 pr-5 text-sm font-bold focus:outline-none appearance-none transition-all text-brand-navy"
                      value={formData.outletId} onChange={(e) => setFormData({...formData, outletId: e.target.value})}>
                      <option value="">Floating / No Outlet</option>
                      {outlets.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                  </div>
                </div>
            ) : (
                <div className="space-y-2 flex flex-col justify-end">
                   <div className="bg-blue-50/50 border border-blue-100/50 p-4 rounded-3xl">
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Active Privileges</p>
                      <div className="flex flex-wrap gap-1.5">
                        {initialUser.outlets?.map(uo => (
                          <div key={uo.outletId} className="flex items-center gap-2 bg-white px-2 py-1 rounded-lg border border-blue-100 shadow-sm">
                             <span className="text-[10px] font-bold text-brand-navy">{uo.outlet.name}</span>
                             <button type="button" onClick={() => handleRemoveOutlet(uo.outletId)} className="text-red-400 hover:text-red-600 transition-colors">
                               <X className="w-3 h-3" />
                             </button>
                          </div>
                        ))}
                      </div>
                      <select 
                        className="w-full mt-3 bg-white border-2 border-blue-100/30 rounded-xl py-2 px-3 text-[11px] font-bold text-brand-navy focus:outline-none"
                        onChange={(e) => handleAssignOutlet(e.target.value)}
                        value=""
                      >
                         <option value="">+ Assign New Outlet</option>
                         {outlets.filter(o => !initialUser.outlets?.some(uo => uo.outletId === o.id)).map(o => (
                           <option key={o.id} value={o.id}>{o.name}</option>
                         ))}
                      </select>
                   </div>
                </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-50 mt-4">
            <button type="button" onClick={onClose} className="px-6 py-3 rounded-2xl text-sm font-black text-slate-400 hover:bg-slate-50 transition-colors">Discard</button>
            <button type="submit" disabled={loading} className="flex items-center gap-2 bg-brand-navy text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl shadow-brand-navy/20 hover:scale-105 transition-all disabled:opacity-50">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEdit ? 'Save Changes' : 'Create Staff Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
