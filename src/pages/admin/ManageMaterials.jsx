import React, { useEffect, useState, useRef } from "react";
import { authFetch } from "../../api/api";
import { 
  Package, Plus, Edit2, Search, CheckCircle2, 
  Filter, Image as ImageIcon, Upload, X, AlertTriangle 
} from "lucide-react";

export default function ManageMaterials() {
  const fileInputRef = useRef(null);
  const [materials, setMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [formData, setFormData] = useState({
    name: "", description: "", unit: "", stockQuantity: 0, minimumStock: 0, imageUrl: ""
  });

  const API_BASE = "http://localhost:8080";

  const filteredMaterials = materials.filter((m) => {
    const matchesSearch = m.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLowStock = filterLowStock ? (m.stockQuantity <= m.minimumStock) : true;
    return matchesSearch && matchesLowStock;
  });

  const fetchMaterials = () => {
    authFetch("/api/admin/materials")
      .then((res) => res.json())
      .then((data) => {
        setMaterials(Array.isArray(data) ? data : []);
      })
      .catch(err => console.error("Fetch materials failed", err));
  };

  useEffect(() => { fetchMaterials(); }, []);

  const openModal = (material = null) => {
    setSelectedFile(null);
    setPreviewUrl("");
    if (material) {
      setEditingId(material.id);
      setFormData({ ...material, imageUrl: material.imageUrl || "" });
    } else {
      setEditingId(null);
      setFormData({ name: "", description: "", unit: "", stockQuantity: 0, minimumStock: 0, imageUrl: "" });
    }
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch(editingId ? `/api/admin/materials/${editingId}` : "/api/admin/materials", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error("Save failed");
      const savedMaterial = await res.json();

      if (selectedFile && savedMaterial.id) {
        const fileData = new FormData();
        fileData.append("file", selectedFile);
        await authFetch(`/api/admin/materials/${savedMaterial.id}/upload-image`, {
          method: "PUT",
          body: fileData 
        });
      }

      setIsModalOpen(false);
      fetchMaterials();
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err) { 
      console.error(err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10 font-sans text-slate-900">
      
      {/* SUCCESS TOAST */}
      {showToast && (
        <div className="fixed top-10 right-10 z-[200] bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-top-10 duration-500">
          <div className="bg-emerald-500 p-1 rounded-full text-white">
            <CheckCircle2 size={18} />
          </div>
          <p className="font-bold">Inventory database updated</p>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
            <Package className="text-red-600" size={36} />
            Inventory <span className="text-gray-400 font-light">Catalog</span>
          </h1>
          <p className="text-gray-500 font-medium mt-2">Manage and track material stock levels</p>
        </div>
        <button 
          onClick={() => openModal()} 
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-red-200 transition-all active:scale-95"
        >
          <Plus size={22} strokeWidth={3} /> Add New Material
        </button>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="bg-white/60 backdrop-blur-md p-4 rounded-[2rem] border border-white shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-600 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by material name..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="w-full bg-white border border-slate-100 rounded-xl py-4 pl-12 font-semibold focus:ring-4 ring-red-50 outline-none transition-all" 
          />
        </div>
        <button 
          onClick={() => setFilterLowStock(!filterLowStock)} 
          className={`px-6 py-4 rounded-xl font-bold flex items-center gap-2 transition-all ${
            filterLowStock 
            ? 'bg-amber-100 text-amber-700 border border-amber-200' 
            : 'bg-slate-100 text-slate-600 border border-transparent hover:bg-slate-200'
          }`}
        >
          <AlertTriangle size={18} /> {filterLowStock ? "Showing Low Stock" : "Filter Low Stock"}
        </button>
      </div>

      {/* MATERIALS TABLE */}
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-50 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-5 text-left text-[11px] font-black uppercase text-slate-400 tracking-widest">Preview</th>
              <th className="px-8 py-5 text-left text-[11px] font-black uppercase text-slate-400 tracking-widest">Material & Unit</th>
              <th className="px-8 py-5 text-center text-[11px] font-black uppercase text-slate-400 tracking-widest">Stock Level</th>
              <th className="px-8 py-5 text-right text-[11px] font-black uppercase text-slate-400 tracking-widest">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredMaterials.map((m) => {
              const isLow = m.stockQuantity <= m.minimumStock;
              return (
                <tr key={m.id} className="hover:bg-slate-50/80 transition-all group">
                  <td className="px-8 py-5">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 p-1 shadow-sm overflow-hidden flex items-center justify-center">
                      {m.imageUrl ? (
                        <img src={`${API_BASE}${m.imageUrl}`} alt={m.name} className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <ImageIcon className="text-slate-200" size={24} />
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="font-bold text-slate-800 text-lg block capitalize">{m.name?.toLowerCase()}</span>
                    <span className="inline-block mt-1 text-[10px] font-black text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded-md tracking-wider">
                      Unit: {m.unit || 'N/A'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-black ${
                      isLow ? 'bg-red-50 text-red-600 ring-1 ring-red-100' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {isLow && <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />}
                      {m.stockQuantity}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => openModal(m)} 
                      className="p-3 text-slate-300 hover:text-slate-900 hover:bg-white rounded-xl shadow-none hover:shadow-md transition-all border border-transparent hover:border-slate-100"
                    >
                      <Edit2 size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300 relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-8 right-8 text-slate-300 hover:text-slate-900 transition-colors"
            >
              <X size={24} />
            </button>

            <h2 className="text-3xl font-black mb-2">{editingId ? "Edit" : "New"} Material</h2>
            <p className="text-gray-400 font-medium mb-8">Fill in the technical details below</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div 
                onClick={() => fileInputRef.current.click()}
                className="w-full h-48 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:border-red-400 hover:bg-red-50/30 transition-all group"
              >
                {previewUrl || formData.imageUrl ? (
                  <img 
                    src={previewUrl || (formData.imageUrl ? `${API_BASE}${formData.imageUrl}` : "")} 
                    className="w-full h-full object-contain p-4" 
                    alt="Preview" 
                  />
                ) : (
                  <div className="text-center">
                    <div className="bg-white p-4 rounded-2xl shadow-sm mb-3 mx-auto w-fit group-hover:scale-110 transition-transform">
                      <Upload className="text-red-500" size={28} />
                    </div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Upload Product Photo</p>
                  </div>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

              <div className="space-y-4">
                <input 
                  value={formData.name} required placeholder="Material Name" 
                  className="w-full bg-slate-50 p-5 rounded-2xl border border-transparent font-bold focus:bg-white focus:border-red-200 outline-none transition-all" 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Stock</label>
                    <input 
                      type="number" value={formData.stockQuantity}
                      className="w-full bg-slate-50 p-5 rounded-2xl border border-transparent font-black outline-none focus:bg-white focus:border-red-200 transition-all" 
                      onChange={(e) => setFormData({...formData, stockQuantity: parseInt(e.target.value) || 0})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit Type</label>
                    <input 
                      placeholder="e.g. KG, Rolls" value={formData.unit} 
                      className="w-full bg-slate-50 p-5 rounded-2xl border border-transparent font-bold outline-none focus:bg-white focus:border-red-200 transition-all" 
                      onChange={(e) => setFormData({...formData, unit: e.target.value})} 
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-slate-200 hover:shadow-red-200 hover:bg-red-600 transition-all mt-4"
              >
                {editingId ? "Apply Changes" : "Register Material"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}