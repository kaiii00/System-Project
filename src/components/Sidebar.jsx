import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Package, 
  ClipboardList, 
  History, 
  Settings, 
  FileText, 
  Layers 
} from "lucide-react";

export default function Sidebar() {
  const role = localStorage.getItem("role"); 
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  // Utility component for Nav Links
  const NavLink = ({ to, icon: Icon, children }) => (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
        isActive(to)
          ? "bg-red-600 text-white shadow-lg shadow-red-900/20"
          : "text-gray-400 hover:bg-gray-800/50 hover:text-yellow-400"
      }`}
    >
      <Icon size={20} className={`${isActive(to) ? "text-white" : "group-hover:text-yellow-400"}`} />
      <span className="font-medium">{children}</span>
    </Link>
  );

  return (
    <div className="w-64 min-h-screen bg-[#0f172a] text-white flex flex-col p-6 shadow-2xl rounded-r-[2rem] shrink-0 border-r border-white/5">
      
      {/* Logo Section */}
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="p-2 bg-yellow-400 rounded-xl shadow-lg shadow-yellow-500/20">
          <img 
            src="/logo.jpeg" 
            alt="Logo" 
            className="w-8 h-8 object-cover rounded-md"
            onError={(e) => { 
              e.target.parentElement.style.display = 'none'; 
            }}
          />
        </div>
        <h2 className="text-2xl font-black tracking-tighter text-white">
          EMVES<span className="text-yellow-400">.</span>
        </h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col space-y-2">
        <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-2 px-4">
          General
        </p>
        
        <NavLink to="/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>

        {/* Worker Section */}
        {role === "WORKER" && (
          <>
            <div className="pt-4 pb-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold px-4">
                Operations
              </p>
            </div>
            <NavLink to="/worker/catalog" icon={Layers}>Material Catalog</NavLink>
            <NavLink to="/worker/request" icon={ClipboardList}>Request Material</NavLink>
            {/* UPDATED: Changed from /worker/requests to /worker/my-requests */}
            <NavLink to="/worker/my-requests" icon={History}>My Requests</NavLink>
          </>
        )}

        {/* Admin Section */}
        {role === "ADMIN" && (
          <>
            <div className="pt-4 pb-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold px-4">
                Management
              </p>
            </div>
            <NavLink to="/admin/pending" icon={ClipboardList}>Pending Requests</NavLink>
            <NavLink to="/admin/materials" icon={Package}>Manage Materials</NavLink>
            <NavLink to="/admin/logs" icon={FileText}>System Logs</NavLink>
          </>
        )}
      </nav>
      
      {/* Footer area */}
      <div className="mt-auto pt-6 border-t border-white/5 px-4 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Version</span>
          <span className="text-gray-400 text-xs font-medium">1.0.4</span>
        </div>
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
      </div>
    </div>
  );
}