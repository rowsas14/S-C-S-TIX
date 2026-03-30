import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Eye,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Loader2,
  Tag as TagIcon,
  Layers,
  Image as ImageIcon,
  Barcode
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { ProductModal } from '../components/ProductModal';
import { CategoryModal } from '../components/CategoryModal';
import { useAuth } from '../../../features/auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';

const StatusBadge = ({ status }) => {
  const isActive = status === 'active';
  return (
    <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest ${
      isActive 
        ? 'bg-emerald-100 text-emerald-600' 
        : 'bg-slate-100 text-slate-500'
    }`}>
      {status}
    </span>
  );
};

export default function ProductListView() {
  const { token } = useAuth();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [categories, setCategories] = useState([]);
  
  // Modals
  const [productModal, setProductModal] = useState({ open: false, data: null });
  const [categoryModal, setCategoryModal] = useState({ open: false, data: null });

  useEffect(() => {
    fetchData();
    fetchCategories();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/products', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (err) {
      toast.error("Failed to fetch products");
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/products/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const handleSaveProduct = async (formData) => {
    try {
      const url = productModal.data 
        ? `http://localhost:3000/api/products/${productModal.data.id}` 
        : 'http://localhost:3000/api/products';
      
      const res = await fetch(url, {
        method: productModal.data ? 'PUT' : 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const result = await res.json();
      if (result.success) {
        toast.success(productModal.data ? "Product updated" : "Product created");
        setProductModal({ open: false, data: null });
        fetchData();
      } else {
        toast.error(result.error?.message || "Failed to save product");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const handleSaveCategory = async (formData) => {
    try {
      const url = categoryModal.data 
        ? `http://localhost:3000/api/products/categories/${categoryModal.data.id}` 
        : 'http://localhost:3000/api/products/categories';
      
      const res = await fetch(url, {
        method: categoryModal.data ? 'PUT' : 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const result = await res.json();
      if (result.success) {
        toast.success("Category saved");
        setCategoryModal({ open: false, data: null });
        fetchCategories();
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      const res = await fetch(`http://localhost:3000/api/products/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Category deleted");
        setCategoryModal({ open: false, data: null });
        fetchCategories();
      } else {
        toast.error(result.error?.message || "Cannot delete category");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.sku.toLowerCase().includes(search.toLowerCase()) ||
                          p.barcodes?.some(b => b.barcode.includes(search));
    const matchesCategory = category === 'All' || p.category?.name === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-[1400px] mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-4xl font-black text-brand-navy tracking-tight">Product Catalogue</h2>
            <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-widest text-[10px] flex items-center gap-2">
              <Package className="w-4 h-4 text-brand-orange" />
              Unified Inventory Master Repository
            </p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setCategoryModal({ open: true, data: null })}
              className="flex items-center gap-2 bg-white text-brand-navy border-2 border-slate-100 px-6 py-3 rounded-2xl font-black text-sm shadow-sm hover:bg-slate-50 transition-all"
            >
              <TagIcon className="w-5 h-5 text-slate-400" />
              Taxonomy
            </button>
            <button 
              onClick={() => setProductModal({ open: true, data: null })}
              className="flex items-center gap-2 bg-brand-navy text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl shadow-brand-navy/20 hover:scale-105 transition-all"
            >
              <Plus className="w-5 h-5 text-brand-orange" />
              Initialize Product
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 group hover:border-brand-orange/20 transition-all">
            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Package className="w-8 h-8" />
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Master SKU count</div>
              <div className="text-2xl font-black text-brand-navy">{products.length}</div>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 group hover:border-brand-orange/20 transition-all">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Active Inventory</div>
              <div className="text-2xl font-black text-brand-navy">{products.filter(p => p.status === 'active').length}</div>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 group hover:border-brand-orange/20 transition-all">
            <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Category Coverage</div>
              <div className="text-2xl font-black text-brand-navy">{categories.length} Units</div>
            </div>
          </div>
        </div>

        {/* Filters & Actions */}
        <div className="bg-white p-2 rounded-[32px] border border-slate-100 shadow-sm flex flex-col lg:flex-row gap-2 border-l-4 border-l-brand-orange">
          <div className="relative flex-1 group pl-4">
            <Search className="w-5 h-5 text-slate-300 absolute left-8 top-1/2 -translate-y-1/2 group-focus-within:text-brand-orange transition-colors" />
            <input 
              type="text" 
              placeholder="Search by SKU, Barcode, or Product Name..."
              className="w-full bg-transparent py-4 pl-12 pr-4 text-sm font-bold text-brand-navy focus:outline-none transition-all placeholder:text-slate-300"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <div className="bg-slate-50 group px-4 rounded-2xl flex items-center gap-3 border-2 border-transparent focus-within:border-brand-orange/10 transition-all">
              <Filter className="w-4 h-4 text-slate-300" />
              <select 
                className="bg-transparent py-4 pr-10 text-xs font-black uppercase tracking-widest text-slate-500 outline-none appearance-none cursor-pointer"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
            <button className="p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
              <MoreVertical className="w-5 h-5 text-slate-300" />
            </button>
          </div>
        </div>

        {/* Product Table */}
        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden min-h-[400px]">
          {loading ? (
            <div className="h-[400px] flex flex-col items-center justify-center text-slate-400 gap-4">
              <Loader2 className="w-12 h-12 animate-spin text-brand-orange" />
              <p className="font-black text-xs uppercase tracking-widest">Architecting Master Data...</p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full no-scrollbar">
              <table className="w-full text-left min-w-[1000px]">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest">Product Entity</th>
                    <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest">Classification</th>
                    <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest">Inventory Specs</th>
                    <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest">Pricing</th>
                    <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredProducts.length > 0 ? filteredProducts.map((p) => {
                    const stock = p.inventory?.reduce((acc, i) => acc + Number(i.qtyOnHand), 0) || 0;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/30 transition-all group">
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-100">
                              {p.imageUrl ? (
                                <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon className="w-7 h-7 text-slate-200" />
                              )}
                            </div>
                            <div>
                              <div className="text-base font-black text-brand-navy group-hover:text-brand-orange transition-colors">{p.name}</div>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg uppercase tracking-wider">SKU: {p.sku}</span>
                                {p.barcodes?.length > 0 && (
                                   <div className="flex items-center gap-1">
                                      <Barcode className="w-3 h-3 text-brand-orange" />
                                      <span className="text-[10px] font-bold text-slate-400">{p.barcodes[0].barcode}</span>
                                   </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <div className="flex flex-col gap-1">
                             <span className="text-xs font-black text-brand-navy">{p.category?.name || 'Unclassified'}</span>
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter italic">Lvl 1 Registry</span>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                               <Layers className="w-3.5 h-3.5 text-blue-400" />
                               <span className="text-xs font-black text-slate-600">{p.variants?.length || 0} Variants</span>
                            </div>
                            <div className="flex items-center gap-2">
                               <div className={`w-1.5 h-1.5 rounded-full ${stock > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                               <span className="text-[11px] font-bold text-slate-400">{stock} Units Available</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <div className="text-base font-black text-brand-navy">${Number(p.retailPrice).toFixed(2)}</div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">MSRP Base</div>
                        </td>
                        <td className="px-10 py-6 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                            <button 
                               onClick={() => setProductModal({ open: true, data: p })}
                               className="p-3 bg-white border border-slate-100 rounded-2xl hover:bg-brand-navy hover:text-white transition-all shadow-sm"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button className="p-3 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 text-slate-400 transition-all shadow-sm">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="5" className="py-32 text-center">
                         <div className="flex flex-col items-center gap-4 text-slate-200">
                            <Package className="w-20 h-20 opacity-20" />
                            <p className="font-black text-sm uppercase tracking-widest">Repository scan yielded 0 results.</p>
                         </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="px-10 py-8 bg-slate-50/30 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Listing {filteredProducts.length} of {products.length} Registry Entries</span>
            <div className="flex gap-3">
              <button className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-300 hover:text-brand-navy transition-all disabled:opacity-30">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-300 hover:text-brand-navy transition-all disabled:opacity-30">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ProductModal 
        open={productModal.open}
        data={productModal.data}
        categories={categories}
        onClose={() => setProductModal({ open: false, data: null })}
        onSave={handleSaveProduct}
      />

      <CategoryModal 
        open={categoryModal.open}
        data={categoryModal.data}
        parentCategories={categories}
        onClose={() => setCategoryModal({ open: false, data: null })}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategory}
      />
    </DashboardLayout>
  );
}
