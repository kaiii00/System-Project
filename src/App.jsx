import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

// 1. IMPORT ALL YOUR PAGES
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import PendingRequests from "./pages/admin/PendingRequests";
import ManageMaterials from "./pages/admin/ManageMaterials";
import ViewLogs from "./pages/admin/ViewLogs";
import RequestForm from "./pages/worker/RequestForm";
import MyRequests from "./pages/worker/MyRequests";
import MaterialCatalog from "./pages/MaterialCatalog"; 
import NotFound from "./pages/NotFound"; 

// 2. IMPORT COMPONENTS
import PrivateRoute from "./components/PrivateRoute";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

// 3. LAYOUT COMPONENT
const Layout = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const noSidebarPaths = ["/", "/login", "/register"];
  
  const isAuthPage = noSidebarPaths.includes(location.pathname);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex min-h-screen bg-gray-100">
      {!isAuthPage && location.pathname !== "*" && (
        <>
          <div className="hidden md:flex shrink-0">
            <Sidebar />
          </div>
          <div
            className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 transform transition-transform duration-300 ease-in-out md:hidden ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <Sidebar />
          </div>
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/40 z-40 md:hidden"
              onClick={toggleSidebar}
            ></div>
          )}
        </>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {!isAuthPage && (
          <Header sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        )}
        
        <main className={`flex-1 overflow-y-auto ${isAuthPage ? "" : "p-4 md:p-8"}`}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Shared Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute rolesAllowed={["ADMIN", "WORKER"]}>
                <Dashboard />
              </PrivateRoute>
            }
          />

          {/* Worker Routes */}
          <Route
            path="/worker/catalog"
            element={
              <PrivateRoute rolesAllowed={["WORKER"]}>
                <MaterialCatalog />
              </PrivateRoute>
            }
          />
          <Route
            path="/worker/request"
            element={
              <PrivateRoute rolesAllowed={["WORKER"]}>
                <RequestForm />
              </PrivateRoute>
            }
          />
          {/* FIXED: This route now matches your sidebar/dashboard links */}
          <Route
            path="/worker/my-requests"
            element={
              <PrivateRoute rolesAllowed={["WORKER"]}>
                <MyRequests />
              </PrivateRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/pending"
            element={
              <PrivateRoute rolesAllowed={["ADMIN"]}>
                <PendingRequests />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/materials"
            element={
              <PrivateRoute rolesAllowed={["ADMIN"]}>
                <ManageMaterials />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/logs"
            element={
              <PrivateRoute rolesAllowed={["ADMIN"]}>
                <ViewLogs />
              </PrivateRoute>
            }
          />

          {/* CATCH-ALL ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}