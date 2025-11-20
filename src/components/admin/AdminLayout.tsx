/**
 * Admin Layout Component
 * Wraps admin pages with sidebar navigation and consistent layout
 */

import { Outlet } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { useState } from 'react';
import { Menu, X, Package } from 'lucide-react';

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
      </div>

      <div className="flex relative z-10">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <AdminSidebar isCollapsed={!sidebarOpen} />
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileSidebarOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="fixed left-0 top-0 bottom-0 z-50 lg:hidden">
              <AdminSidebar />
            </div>
          </>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Mobile Header */}
          <header className="lg:hidden border-b border-white/10 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-30 shadow-lg shadow-black/20">
            <div className="px-4 py-3 flex items-center justify-between">
              <button
                onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-white/10 hover:border-indigo-500/50 transition-all"
                aria-label="Toggle sidebar"
              >
                {mobileSidebarOpen ? (
                  <X className="w-5 h-5 text-slate-300" />
                ) : (
                  <Menu className="w-5 h-5 text-slate-300" />
                )}
              </button>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 shadow-lg shadow-indigo-500/10 overflow-hidden border border-indigo-500/30">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 to-violet-600/30 opacity-50"></div>
                  <Package className="w-5 h-5 text-indigo-300 relative z-10" />
                </div>
                <h1 className="text-lg font-display font-bold text-white">Admin</h1>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="relative z-10">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

