/**
 * Admin Sidebar Navigation Component
 * Provides navigation between different admin sections
 */

import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  BarChart3,
  Settings,
  Users,
  FileText,
  Home,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  description?: string;
}

const navItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
    path: '/admin',
    description: 'Overview and quick stats',
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: <Package className="w-5 h-5" />,
    path: '/admin/orders',
    description: 'Manage all orders',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: <BarChart3 className="w-5 h-5" />,
    path: '/admin/analytics',
    description: 'Reports and insights',
  },
  {
    id: 'users',
    label: 'Users',
    icon: <Users className="w-5 h-5" />,
    path: '/admin/users',
    description: 'Manage users and customers',
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <FileText className="w-5 h-5" />,
    path: '/admin/reports',
    description: 'Generate reports',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-5 h-5" />,
    path: '/admin/settings',
    description: 'System configuration',
  },
];

interface AdminSidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function AdminSidebar({ isCollapsed = false, onToggleCollapse }: AdminSidebarProps) {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`bg-slate-900/95 backdrop-blur-xl border-r border-white/10 h-screen sticky top-0 transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-72'
      } flex flex-col shadow-xl shadow-black/20`}
    >
      {/* Header */}
      <div className="p-6 border-b border-white/10">
        {!isCollapsed ? (
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 shadow-lg shadow-indigo-500/10 overflow-hidden border border-indigo-500/30">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 to-violet-600/30 opacity-50"></div>
              <Package className="w-6 h-6 text-indigo-300 relative z-10" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-display font-bold tracking-tight text-white truncate">
                Admin Panel
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Management Console</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 shadow-lg shadow-indigo-500/10 overflow-hidden border border-indigo-500/30">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 to-violet-600/30 opacity-50"></div>
              <Package className="w-6 h-6 text-indigo-300 relative z-10" />
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const hovered = hoveredItem === item.id;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 shadow-md shadow-indigo-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent hover:border-white/10'
                }`
              }
            >
              <div
                className={`shrink-0 transition-transform ${
                  active ? 'text-indigo-300' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              >
                {item.icon}
              </div>
              {!isCollapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{item.label}</div>
                    {item.description && (
                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        {item.description}
                      </div>
                    )}
                  </div>
                  {active && (
                    <ChevronRight className="w-4 h-4 text-indigo-300 shrink-0" />
                  )}
                </>
              )}
              {active && !isCollapsed && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer - Back to Home */}
      <div className="p-4 border-t border-white/10">
        <NavLink
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-all border border-transparent hover:border-white/10 group"
        >
          <Home className="w-5 h-5 shrink-0" />
          {!isCollapsed && (
            <span className="text-sm font-medium">Back to Home</span>
          )}
        </NavLink>
      </div>
    </aside>
  );
}

