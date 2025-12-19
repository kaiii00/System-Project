import React, { useEffect, useState } from "react";
import { authFetch } from "../api/api";
import { Search, Info, Package, Loader2, PlusCircle, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function MaterialCatalog() {
  const [materials, setMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const API_BASE = "http://localhost:8080";

  useEffect(() => {
    authFetch("/api/worker/catalog")
      .then((res) => res.json())
      .then((data) => {
        setMaterials(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading catalog:", err);
        setLoading(false);
      });
  }, []);

  const filtered = materials.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getBadgeStyle = (status) => {
    switch (status) {
      case "IN STOCK": return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "LOW STOCK": return "bg-amber-50 text-amber-600 border-amber-100";
      case "OUT OF STOCK": return "bg-rose-50 text-rose-600 border-rose-100";
      default: return "bg-slate-50 text-slate-600";
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-32 space-y-4">
      <Loader2 className="animate-spin text-red-600" size={40} />
      <p className="text-gray-400 font-bold animate-pulse uppercase tracking-widest text-xs">Accessing Inventory...</p>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Material Catalog</h1>
          <p className="text-slate-500 font-medium text-lg">Browse available resources for your tasks.</p>
        </div>
        
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by material name..." 
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-gray-100 shadow-sm focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all font-medium"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* CATALOG GRID */}
      {filtered.length === 0 ? (
        <div className="text-center py-32 bg-white rounded-[2.5rem] border border-dashed border-gray-200">
          <Package className="mx-auto text-gray-200 mb-4" size={64} />
          <h3 className="text-xl font-bold text-gray-400">No materials found matching "{searchTerm}"</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filtered.map((item) => (
            <div key={item.id} className="group bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
              
              {/* IMAGE CONTAINER */}
              <div className="h-52 bg-slate-50 relative overflow-hidden">
                {item.imageUrl ? (
                  <img 
                    src={`${API_BASE}${item.imageUrl}`} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=400";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-200 bg-slate-50">
                    <Package size={64} />
                  </div>
                )}
                
                {/* FLOATING STATUS BADGE */}
                <div className="absolute top-4 right-4">
                  <span className={`px-4 py-1.5 rounded-xl border backdrop-blur-md font-black text-[10px] uppercase tracking-tighter shadow-sm ${getBadgeStyle(item.stockStatus)}`}>
                    {item.stockStatus}
                  </span>
                </div>
              </div>

              {/* CONTENT SECTION */}
              <div className="p-6">
                <div className="mb-4">
                  <h3 className="text-xl font-black text-slate-900 capitalize group-hover:text-red-600 transition-colors">
                    {item.name.toLowerCase()}
                  </h3>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Standard Unit: {item.unit}
                  </span>
                </div>

                <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 h-10 mb-6 font-medium">
                  {item.description || "Detailed specifications for this material are currently under technical review."}
                </p>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => navigate("/worker/request", { state: { materialId: item.id } })}
                    disabled={item.stockStatus === "OUT OF STOCK"}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${
                      item.stockStatus === "OUT OF STOCK"
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-slate-900 text-white hover:bg-red-600 hover:shadow-lg hover:shadow-red-200"
                    }`}
                  >
                    <PlusCircle size={18} />
                    Request
                  </button>
                  
                  <button className="p-3 rounded-xl bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all border border-transparent hover:border-slate-200">
                    <Info size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FOOTER ADVISORY */}
      <div className="flex items-center gap-3 bg-blue-50/50 p-6 rounded-3xl border border-blue-100/50">
        <div className="bg-blue-500 p-2 rounded-lg text-white">
          <Info size={18} />
        </div>
        <p className="text-xs font-bold text-blue-800 uppercase tracking-wide">
          Inventory statuses are updated in real-time based on approved administrator disbursements.
        </p>
      </div>
    </div>
  );
}