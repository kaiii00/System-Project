import React, { useEffect, useState } from "react";
import { authFetch } from "../../api/api";
import { 
  Clock, CheckCircle, XCircle, Loader2, 
  User, Package, ChevronRight, AlertCircle 
} from "lucide-react";

export default function PendingRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchPending = () => {
    setLoading(true);
    authFetch("/api/admin/requests/pending")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data) => setRequests(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleAction = async (id, status) => {
    if (!window.confirm(`Are you sure you want to set this request to ${status}?`)) return;
    
    setProcessingId(id);
    try {
      const res = await authFetch(`/api/admin/requests/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: status }),
      });
      
      if (res.ok) {
        fetchPending();
      } else {
        // Updated to catch the "Insufficient Stock" message from your backend
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.message || "Action failed: Check stock levels.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-32 space-y-4">
      <Loader2 className="animate-spin text-red-600" size={40} />
      <p className="text-gray-400 font-bold animate-pulse uppercase tracking-widest text-xs">Loading Requests...</p>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* HEADER CARD */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-5">
            <div className="bg-yellow-400 p-4 rounded-2xl shadow-lg shadow-yellow-400/20">
              <Clock className="text-slate-900" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight">Pending Approvals</h1>
              <p className="text-slate-400 font-medium">Items awaiting your technical review</p>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10">
            <span className="text-yellow-400 text-4xl font-black">{requests.length}</span>
            <span className="ml-3 text-sm font-bold text-slate-300 uppercase tracking-tighter">Active Tasks</span>
          </div>
        </div>
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-red-600/10 rounded-full blur-3xl"></div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Worker Details</th>
              <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Material Requested</th>
              <th className="px-8 py-6 text-center text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Qty</th>
              <th className="px-8 py-6 text-right text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {requests.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-32 text-center">
                  <div className="flex flex-col items-center opacity-20">
                    <CheckCircle size={64} className="mb-4" />
                    <p className="text-2xl font-black italic">No requests pending review.</p>
                  </div>
                </td>
              </tr>
            ) : (
              requests.map((req) => {
                // --- STOCK VALIDATION LOGIC ---
                const isOutOfStock = (req.material?.stockQuantity || 0) < req.quantity;

                return (
                  <tr key={req.id} className="group hover:bg-slate-50/80 transition-all duration-200">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:shadow-sm transition-all border border-transparent group-hover:border-slate-100">
                          <User size={18} />
                        </div>
                        <span className="font-extrabold text-slate-800 text-lg uppercase tracking-tight">
                          {req.worker?.username || "Unknown Worker"}
                        </span>
                      </div>
                    </td>
                    
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                          <Package size={18} />
                        </div>
                        <div>
                          <span className="font-bold text-slate-700 block text-base capitalize">
                            {req.material?.name?.toLowerCase()}
                          </span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            Ref ID: #{req.id.toString().padStart(4, '0')}
                          </span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-8 py-6 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className="inline-block bg-slate-900 text-white px-4 py-1.5 rounded-xl font-black text-lg min-w-[3rem]">
                          {req.quantity}
                        </span>
                        {/* --- INSUFFICIENT STOCK BADGE --- */}
                        {isOutOfStock && (
                          <span className="flex items-center gap-1 text-[9px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full uppercase tracking-tighter border border-rose-100 animate-pulse">
                            <AlertCircle size={10} />
                            Low Stock: {req.material?.stockQuantity || 0}
                          </span>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-8 py-6">
                      <div className="flex justify-end gap-3">
                        {processingId === req.id ? (
                          <div className="px-4 py-2 flex items-center gap-2 bg-slate-50 rounded-xl">
                            <Loader2 className="animate-spin text-slate-400" size={18} />
                            <span className="text-[10px] font-black uppercase text-slate-400">Updating...</span>
                          </div>
                        ) : (
                          <>
                            <button 
                              onClick={() => handleAction(req.id, "APPROVED")} 
                              disabled={isOutOfStock}
                              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-bold text-sm border shadow-sm ${
                                isOutOfStock 
                                ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-60" 
                                : "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-600 hover:text-white shadow-emerald-100"
                              }`}
                            >
                              <CheckCircle size={18} />
                              Approve
                            </button>
                            
                            <button 
                              onClick={() => handleAction(req.id, "REJECTED")} 
                              className="flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-xl hover:bg-rose-600 hover:text-white transition-all font-bold text-sm border border-rose-100"
                            >
                              <XCircle size={18} />
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* FOOTER INFO */}
      <div className="flex items-center gap-2 text-slate-400 px-4">
        <AlertCircle size={14} />
        <p className="text-[10px] font-bold uppercase tracking-widest">
          Approval will immediately update the material inventory levels
        </p>
      </div>
    </div>
  );
}