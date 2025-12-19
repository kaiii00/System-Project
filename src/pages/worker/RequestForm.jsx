import React, { useEffect, useState } from "react";
import { authFetch } from "../../api/api";
import { 
  PackagePlus, Loader2, CheckCircle2, 
  AlertCircle, Info, ArrowRight, Image as ImageIcon,
  Minus, Plus, ShoppingBag
} from "lucide-react";

export default function RequestForm() {
  const [materials, setMaterials] = useState([]);
  const [materialId, setMaterialId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const API_BASE = "http://localhost:8080";
  const selectedMaterial = materials.find(m => m.id === Number(materialId));
  const isOverStock = selectedMaterial && quantity > selectedMaterial.stockQuantity;

  useEffect(() => {
    authFetch("/api/admin/materials")
      .then((res) => res.json())
      .then((data) => setMaterials(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, []);

  const adjustQuantity = (amount) => {
    setQuantity(prev => Math.max(1, prev + amount));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!materialId || isOverStock) return;

    setLoading(true);
    try {
      const res = await authFetch("/api/worker/requests", {
        method: "POST",
        body: JSON.stringify({
          materialId: Number(materialId),
          quantity: Number(quantity),
        }),
      });

      if (!res.ok) throw new Error("Request failed");
      setSuccess(true);
      setMaterialId("");
      setQuantity(1);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row items-center gap-6 border-b border-slate-100 pb-8">
        <div className="bg-gradient-to-br from-red-500 to-red-600 w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-xl shadow-red-200 shrink-0">
          <PackagePlus className="text-white" size={36} />
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Material Requisition</h1>
          <p className="text-slate-500 font-medium text-lg">Inventory Request Management System</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        
        {/* FORM SIDE (LEFT) */}
        <div className="lg:col-span-7 bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 p-10 border border-slate-50 relative overflow-hidden group">
          {/* Success Overlay */}
          {success && (
            <div className="absolute inset-0 bg-emerald-500/95 backdrop-blur-md flex flex-col items-center justify-center z-30 animate-in fade-in zoom-in duration-500">
              <div className="bg-white p-6 rounded-full mb-6 shadow-2xl">
                <CheckCircle2 className="text-emerald-500" size={60} />
              </div>
              <p className="font-black text-white text-3xl tracking-tight">Request Sent!</p>
              <p className="text-emerald-100 font-bold mt-2">Inventory updated successfully.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Step 1: Material Selection */}
            <div className="space-y-4">
              <label className="flex items-center gap-3 text-slate-400 font-black uppercase text-xs tracking-widest ml-1">
                <span className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">1</span> 
                Select Resource
              </label>
              <div className="relative group">
                <select
                  value={materialId}
                  required
                  onChange={(e) => setMaterialId(e.target.value)}
                  className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 focus:border-red-500 focus:bg-white rounded-3xl text-slate-900 font-black capitalize transition-all outline-none appearance-none shadow-sm cursor-pointer hover:border-slate-300"
                >
                  <option value="" className="normal-case">Browse Material Catalog...</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id} className="capitalize">
                      {m.name.toLowerCase()} — Available: {m.stockQuantity} {m.unit}
                    </option>
                  ))}
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <ArrowRight size={18} className="rotate-90" />
                </div>
              </div>
            </div>

            {/* Step 2: Quantity Selection */}
            <div className="space-y-4">
              <label className="flex items-center gap-3 text-slate-400 font-black uppercase text-xs tracking-widest ml-1">
                <span className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">2</span> 
                Specify Quantity
              </label>
              
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="relative w-full">
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className={`w-full pl-8 pr-20 py-6 bg-slate-50 border-2 rounded-[2rem] text-3xl font-black transition-all outline-none text-black ${
                      isOverStock ? 'border-red-500 bg-red-50 text-red-600' : 'border-slate-100 focus:border-red-500 focus:bg-white'
                    }`}
                  />
                  {selectedMaterial && (
                    <span className="absolute right-8 top-1/2 -translate-y-1/2 font-black text-slate-400 uppercase text-sm tracking-tighter">
                      {selectedMaterial.unit}
                    </span>
                  )}
                </div>
                
                {/* Quick Controls */}
                <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                  <button type="button" onClick={() => adjustQuantity(1)} className="flex-1 p-4 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-900 transition-colors"><Plus size={24} /></button>
                  <button type="button" onClick={() => adjustQuantity(-1)} className="flex-1 p-4 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-900 transition-colors"><Minus size={24} /></button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !materialId || isOverStock}
              className="w-full bg-slate-900 hover:bg-red-600 text-white font-black py-6 rounded-[2.5rem] shadow-2xl shadow-slate-300 transition-all hover:-translate-y-1 active:scale-95 disabled:bg-slate-100 disabled:text-slate-300 disabled:shadow-none flex items-center justify-center gap-4 group mt-4"
            >
              {loading ? <Loader2 className="animate-spin" /> : (
                <>
                  Confirm Requisition <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* PREVIEW SIDE (RIGHT) */}
        <div className="lg:col-span-5 sticky top-8">
          <div className="bg-slate-900 rounded-[3rem] p-1 shadow-2xl overflow-hidden">
             <div className="bg-white rounded-[2.8rem] p-8 flex flex-col items-center min-h-[480px] justify-between text-center border border-white/10">
                {selectedMaterial ? (
                  <div className="animate-in fade-in slide-in-from-right-8 duration-500 w-full flex flex-col h-full">
                    <div className="relative w-full aspect-square rounded-[2rem] bg-slate-50 border border-slate-100 mb-8 overflow-hidden flex items-center justify-center shadow-inner group-hover:shadow-lg transition-shadow">
                       {selectedMaterial.imageUrl ? (
                         <img src={`${API_BASE}${selectedMaterial.imageUrl}`} className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700" alt="Selected" />
                       ) : (
                         <div className="flex flex-col items-center gap-3 opacity-20">
                            <ImageIcon size={80} className="text-slate-400" />
                            <span className="font-black text-xs tracking-widest uppercase">No Image Preview</span>
                         </div>
                       )}
                       
                       <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-2xl border border-slate-100">
                          <span className="text-[10px] font-black text-slate-500 uppercase">Stock ID: #{selectedMaterial.id}</span>
                       </div>
                    </div>

                    <div className="space-y-6 flex-grow">
                        <div className="inline-block px-4 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-black uppercase tracking-widest mb-2">
                          Material Selected
                        </div>
                        <h3 className="text-4xl font-black text-slate-900 capitalize tracking-tight leading-none">{selectedMaterial.name.toLowerCase()}</h3>
                        
                        <div className="grid grid-cols-2 gap-4 mt-8">
                          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Available</p>
                            <p className="text-2xl font-black text-slate-900">{selectedMaterial.stockQuantity}</p>
                          </div>
                          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Unit</p>
                            <p className="text-2xl font-black text-slate-900 capitalize">{selectedMaterial.unit}</p>
                          </div>
                        </div>

                        {isOverStock && (
                          <div className="flex items-center justify-center gap-3 text-red-600 bg-red-50 p-5 rounded-3xl border border-red-100 animate-pulse mt-4">
                            <AlertCircle size={24} />
                            <span className="text-xs font-black uppercase tracking-tight">Quantity exceeds current stock level</span>
                          </div>
                        )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-10">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                      <ShoppingBag size={48} className="text-slate-200" />
                    </div>
                    <h4 className="text-slate-900 font-black text-xl mb-2">Awaiting Selection</h4>
                    <p className="text-slate-400 text-sm font-medium px-10">Choose a material from the catalog to view its current stock level and details.</p>
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}