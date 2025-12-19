import React, { useEffect, useState } from "react";
import { authFetch } from "../../api/api";
import { useLocation } from "react-router-dom";
import { Package, Loader2, Calendar, ClipboardList, CheckCircle2, XCircle, Clock } from "lucide-react";

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  
  // This allows the dashboard "Approved" card to filter the view automatically
  const [activeFilter, setActiveFilter] = useState(location.state?.filter || "ALL");

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await authFetch("/api/worker/requests");
      if (!res.ok) throw new Error("Failed to fetch requests");
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status?.toUpperCase()) {
      case "APPROVED": 
        return { style: "bg-emerald-50 text-emerald-700 border-emerald-100", icon: <CheckCircle2 size={14} />, label: "Approved" };
      case "REJECTED": 
        return { style: "bg-rose-50 text-rose-700 border-rose-100", icon: <XCircle size={14} />, label: "Rejected" };
      default: 
        return { style: "bg-amber-50 text-amber-700 border-amber-100", icon: <Clock size={14} className="animate-pulse" />, label: "Pending Review" };
    }
  };

  const filteredRequests = requests.filter(req => {
    if (activeFilter === "ALL") return true;
    return req.status === activeFilter;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <ClipboardList className="text-red-600" size={38} />
            My Requests
          </h1>
          <p className="text-slate-500 font-medium mt-2">Track the status of your material requisitions</p>
        </div>
        
        {/* Filter Tabs to match your Dashboard cards */}
        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-5 py-2 rounded-xl text-[10px] font-black transition-all ${
                activeFilter === f ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Material</th>
              <th className="px-8 py-6 text-center text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Quantity</th>
              <th className="px-8 py-6 text-center text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
              <th className="px-8 py-6 text-right text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Requested Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan="4" className="py-24 text-center">
                  <Loader2 className="animate-spin text-red-600 mx-auto" size={32} />
                </td>
              </tr>
            ) : filteredRequests.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-24 text-center">
                   <div className="opacity-20 flex flex-col items-center">
                     <Package size={64} className="mb-4" />
                     <p className="text-xl font-black">No {activeFilter.toLowerCase()} requests found.</p>
                   </div>
                </td>
              </tr>
            ) : (
              filteredRequests.map((req) => {
                const config = getStatusConfig(req.status);
                return (
                  <tr key={req.id} className="group hover:bg-slate-50/50 transition-all duration-200">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-500 group-hover:bg-white transition-colors">
                          <Package size={18} />
                        </div>
                        <span className="font-extrabold text-slate-800 text-lg capitalize">
                          {req.material?.name?.toLowerCase() || "Unknown Material"}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className="text-lg font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-xl">
                        {req.quantity}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex justify-center">
                        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border font-black text-[11px] uppercase tracking-tight shadow-sm ${config.style}`}>
                          {config.icon}
                          {config.label}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex flex-col items-end">
                        <div className="flex items-center gap-2 text-slate-700 font-bold">
                          <Calendar size={14} className="text-slate-300" />
                          {req.requestedAt ? new Date(req.requestedAt).toLocaleDateString() : "N/A"}
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          {req.requestedAt ? new Date(req.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}