import React from "react";
import { LogOut, User, Bell, ChevronDown } from "lucide-react";

export default function Header({ toggleSidebar }) {
  const username = localStorage.getItem("username") || "Admin";
  const role = localStorage.getItem("role") || "Staff";

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 h-16 flex items-center justify-between px-6 sticky top-0 z-30 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Toggle */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 md:hidden transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Welcome Text */}
        <div className="hidden md:block">
          <h2 className="text-sm font-medium text-gray-500">System Dashboard</h2>
          <p className="text-xs text-gray-400">Welcome back, {username}</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Notifications Icon (Visual Only) */}
        <button className="relative p-2 text-gray-400 hover:text-yellow-500 transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {/* Vertical Divider */}
        <div className="h-8 w-[1px] bg-gray-100"></div>

        {/* Profile & Logout Section */}
        <div className="flex items-center gap-3 group">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-800 leading-none">{username}</p>
            <p className="text-[10px] font-semibold text-yellow-600 uppercase tracking-wider mt-1">
              {role}
            </p>
          </div>
          
          <div className="relative group/menu">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-yellow-400 to-yellow-600 flex items-center justify-center text-white shadow-lg shadow-yellow-200">
                <User size={20} />
              </div>
              <ChevronDown size={14} className="text-gray-400 group-hover/menu:text-gray-600 transition-colors" />
            </div>

            {/* Dropdown Menu (Appears on Hover) */}
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-2xl shadow-xl opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all duration-200 translate-y-2 group-hover/menu:translate-y-0 p-2">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              >
                <LogOut size={18} />
                Logout Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}