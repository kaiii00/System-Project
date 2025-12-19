import React, { useEffect, useState } from "react";
import { authFetch } from "../api/api";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from "recharts";
import { 
  LayoutDashboard, Clock, CheckCircle2, AlertCircle, 
  History, ShieldCheck, Package, Boxes, ListChecks, PlusCircle, TrendingUp
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function Dashboard() {
  const role = localStorage.getItem("role");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [workerStatsData, setWorkerStatsData] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (role === "ADMIN") {
          const [alertRes, logRes, pendingRes] = await Promise.all([
            authFetch("/api/admin/inventory/alerts"),
            authFetch("/api/admin/logs/recent"),
            authFetch("/api/admin/requests/pending")
          ]);
          setAlerts(await alertRes.json());
          setLogs(await logRes.json());
          const pending = await pendingRes.json();
          setPendingCount(pending.length);
        } else {
          const res = await authFetch("/api/worker/requests/my-summary");
          const data = await res.json();
          setWorkerStatsData(data);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [role]);

  // DATA FOR GRAPHS
  const workerChartData = [
    { name: "Approved", value: workerStatsData.approved, color: "#10b981" },
    { name: "Pending", value: workerStatsData.pending, color: "#f59e0b" },
    { name: "Rejected", value: workerStatsData.rejected || 0, color: "#ef4444" },
  ];

  const adminChartData = [
    { name: "Critical Stock", count: alerts.length, fill: "#ef4444" },
    { name: "Pending Approval", count: pendingCount, fill: "#f59e0b" },
    { name: "Healthy Stock", count: 12, fill: "#10b981" }, // Placeholder for healthy items
  ];

  const adminCards = [
    { label: "System Health", value: "Optimal", icon: <ShieldCheck />, color: "text-green-600", bg: "bg-green-50", link: "#" },
    { label: "Pending Approvals", value: pendingCount.toString().padStart(2, '0'), icon: <Clock />, color: "text-yellow-600", bg: "bg-yellow-50", link: "/admin/pending" },
    { label: "Manage Inventory", value: "Stock", icon: <Boxes />, color: "text-blue-600", bg: "bg-blue-50", link: "/admin/materials" },
    { label: "Critical Stock", value: alerts.length.toString().padStart(2, '0'), icon: <AlertCircle />, color: "text-red-600", bg: "bg-red-50", link: "/admin/materials" },
  ];

  const workerCards = [
    { label: "Material Catalog", value: "Browse", icon: <Package />, color: "text-blue-600", bg: "bg-blue-50", link: "/worker/catalog", filter: "ALL" },
    { label: "My Requests", value: workerStatsData.total.toString(), icon: <ListChecks />, color: "text-purple-600", bg: "bg-purple-50", link: "/worker/my-requests", filter: "ALL" },
    { label: "Approved Items", value: workerStatsData.approved.toString(), icon: <CheckCircle2 />, color: "text-green-600", bg: "bg-green-50", link: "/worker/my-requests", filter: "APPROVED" },
    { label: "Pending", value: workerStatsData.pending.toString(), icon: <Clock />, color: "text-yellow-600", bg: "bg-yellow-50", link: "/worker/my-requests", filter: "PENDING" },
  ];

  const currentCards = role === "ADMIN" ? adminCards : workerCards;

  if (loading) return (
    <div className="p-20 flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="font-black text-gray-400 uppercase tracking-widest animate-pulse">Syncing Command Center...</p>
    </div>
  );

  return (
    <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <LayoutDashboard className="text-red-600" size={32} />
            {role === "ADMIN" ? "Admin Command Center" : "Worker Portal"}
          </h1>
          <p className="text-gray-500 font-medium mt-1">Inventory and logistics overview.</p>
        </div>
        <Link 
          to={role === "ADMIN" ? "/admin/pending" : "/worker/request"} 
          className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black shadow-xl hover:bg-red-600 hover:scale-105 transition-all text-center"
        >
          {role === "ADMIN" ? "Review Requests" : "New Request"}
        </Link>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {currentCards.map((stat, i) => (
          <button 
            key={i} 
            onClick={() => stat.link !== "#" && navigate(stat.link, { state: { filter: stat.filter } })} 
            className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 flex items-center gap-5 hover:border-red-200 hover:shadow-md transition-all text-left group"
          >
            <div className={`p-4 rounded-2xl transition-transform group-hover:scale-110 ${stat.bg} ${stat.color}`}>{stat.icon}</div>
            <div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-black text-gray-900">{stat.value}</h3>
            </div>
          </button>
        ))}
      </div>

      {/* GRAPHS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Card */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
              <TrendingUp className="text-red-600" size={24} />
              {role === "ADMIN" ? "System Inventory Status" : "My Request Analytics"}
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {role === "ADMIN" ? (
                <BarChart data={adminChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 700, fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                  <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="count" radius={[10, 10, 0, 0]} barSize={60} />
                </BarChart>
              ) : (
                <PieChart>
                  <Pie
                    data={workerChartData}
                    innerRadius={80}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {workerChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Side Info Panel */}
        <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-black mb-2">Efficiency Report</h3>
            <p className="text-gray-400 text-sm">Based on recent activity logs and stock movement.</p>
          </div>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-400">Response Time</span>
              <span className="text-emerald-400 font-black">Fast</span>
            </div>
            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
              <div className="bg-red-600 h-full w-[85%]"></div>
            </div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black">System Load: 24%</p>
          </div>

          <button onClick={() => navigate(role === "ADMIN" ? "/admin/logs" : "/worker/my-requests")} className="w-full py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-black transition-all">
            View Full Report
          </button>
        </div>
      </div>

      {/* QUICK LINKS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <QuickNav to={role === "ADMIN" ? "/admin/materials" : "/worker/catalog"} icon={<Package />} title="Stock Center" desc="Check availability" />
          <QuickNav to={role === "ADMIN" ? "/admin/pending" : "/worker/request"} icon={<PlusCircle />} title="Action Hub" desc="Manage active tasks" />
          <QuickNav to={role === "ADMIN" ? "/admin/logs" : "/worker/my-requests"} icon={<ListChecks />} title="Audit History" desc="Track past movements" />
      </div>

    </div>
  );
}

function QuickNav({ to, icon, title, desc }) {
  return (
    <Link to={to} className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-gray-100 hover:border-red-200 hover:shadow-lg transition-all group">
      <div className="p-3 bg-red-50 text-red-600 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-colors">{icon}</div>
      <div>
        <h4 className="font-bold text-gray-900">{title}</h4>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </Link>
  );
}