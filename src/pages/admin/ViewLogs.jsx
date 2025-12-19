import React, { useEffect, useState } from "react";
import { authFetch } from "../../api/api";
import { ShieldCheck, Calendar, User, Package, Hash } from "lucide-react";

export default function ViewLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    authFetch("/api/admin/logs")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch logs");
        return res.json();
      })
      .then(setLogs)
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-4 bg-gray-900 text-white rounded-2xl shadow-lg">
          <ShieldCheck size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Audit Logs</h1>
          <p className="text-gray-500 font-medium">History of all administrative actions and system events.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <th className="px-8 py-6">Log ID</th>
                <th className="px-8 py-6">Action</th>
                <th className="px-8 py-6">Request Details</th>
                <th className="px-8 py-6">Administrator</th>
                <th className="px-8 py-6 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/50 transition-all">
                  <td className="px-8 py-5 text-xs font-mono text-gray-400">#{log.id}</td>
                  
                  <td className="px-8 py-5">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tight ${
                      log.action?.includes("APPROVED") 
                        ? "bg-green-100 text-green-700" 
                        : "bg-red-100 text-red-700"
                    }`}>
                      {log.action}
                    </span>
                  </td>

                  {/* NEW COLUMN: WORKER, MATERIAL, QUANTITY */}
                  <td className="px-8 py-5">
                    {log.requestId ? (
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                          <User size={14} className="text-blue-500" /> 
                          {log.workerName || "Unknown Worker"}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <Package size={14} className="text-orange-500" /> 
                          {log.materialName || "Unknown Item"} 
                          <span className="ml-1 px-1.5 py-0.5 bg-gray-100 rounded text-gray-600 font-black">
                            x{log.quantity || 0}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">No request data</span>
                    )}
                  </td>

                  <td className="px-8 py-5 text-sm font-semibold text-gray-700">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-gray-900 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                        {log.adminUsername?.charAt(0).toUpperCase() || "A"}
                      </div>
                      {log.adminUsername}
                    </div>
                  </td>

                  <td className="px-8 py-5 text-right text-xs text-gray-500 font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <Calendar size={12} className="text-gray-400" /> 
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : "N/A"}
                    </div>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center text-gray-400 italic font-medium">
                    No logs found in the system.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}