import React, { useState, useEffect } from 'react';
import { 
  X, 
  Tag as TagIcon, 
  Save, 
  Trash2, 
  AlertTriangle,
  Image as ImageIcon
} from 'lucide-react';

export const CategoryModal = ({ open, data, onClose, onSave, onDelete, parentCategories }) => {
  const [formData, setFormData] = useState({
    name: '',
    parentId: null,
    imageUrl: ''
  });

  useEffect(() => {
    if (data) {
      setFormData({
        name: data.name || '',
        parentId: data.parentId || null,
        imageUrl: data.imageUrl || ''
      });
    } else {
      setFormData({ name: '', parentId: null, imageUrl: '' });
    }
  }, [data, open]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-navy/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-300">
        
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-brand-orange/10 text-brand-orange rounded-xl">
              <TagIcon className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-black text-brand-navy tracking-tight">
              {data ? 'Edit Category' : 'New Category'}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-all">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category Name</label>
            <input 
              required
              type="text" 
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all"
              placeholder="e.g. Footwear"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Parent Registry</label>
            <select 
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all appearance-none"
              value={formData.parentId || ''}
              onChange={e => setFormData({...formData, parentId: e.target.value ? parseInt(e.target.value) : null})}
            >
              <option value="">Top Level (Root)</option>
              {parentCategories?.filter(c => c.id !== data?.id).map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cover Image URL</label>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 border border-slate-100 overflow-hidden">
                {formData.imageUrl ? <img src={formData.imageUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-slate-300" />}
              </div>
              <input 
                type="text" 
                className="flex-1 bg-slate-100/50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold outline-none"
                placeholder="https://..."
                value={formData.imageUrl}
                onChange={e => setFormData({...formData, imageUrl: e.target.value})}
              />
            </div>
          </div>

          {data && (
            <div className="pt-4 mt-4 border-t border-slate-50">
               <button 
                 type="button" 
                 onClick={() => onDelete(data.id)}
                 className="w-full flex items-center justify-center gap-2 py-4 text-rose-500 hover:bg-rose-50 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
               >
                 <Trash2 className="w-4 h-4" />
                 Delete Taxonomy Entry
               </button>
            </div>
          )}
        </form>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex gap-4">
           <button onClick={onClose} className="flex-1 px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-brand-navy transition-all">
              Cancel
           </button>
           <button 
             onClick={handleSubmit}
             className="flex-1 bg-brand-navy text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-brand-navy/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
           >
              <Save className="w-4 h-4" />
              Save entry
           </button>
        </div>
      </div>
    </div>
  );
};
