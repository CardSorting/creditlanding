'use client';

/**
 * Admin Sidebar Navigation Component
 * Provides navigation between different admin sections
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  BarChart3,
  Settings,
  Users,
  FileText,
  ChevronRight,
  LogOut,
  Store,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

const navItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Home',
    icon: <LayoutDashboard className="w-5 h-5" />,
    path: '/admin',
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: <Package className="w-5 h-5" />,
    path: '/admin/orders',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: <BarChart3 className="w-5 h-5" />,
    path: '/admin/analytics',
  },
  {
    id: 'users',
    label: 'Customers',
    icon: <Users className="w-5 h-5" />,
    path: '/admin/users',
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <FileText className="w-5 h-5" />,
    path: '/admin/reports',
  },
];

const bottomItems: NavItem[] = [
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-5 h-5" />,
    path: '/admin/settings',
  },
];

interface AdminSidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function AdminSidebar({ isCollapsed = false, onToggleCollapse }: AdminSidebarProps) {
  const pathname = usePathname();
  const currentPath = pathname ?? '';

  const isActive = (path: string) => {
    if (path === '/admin') {
      return currentPath === '/admin';
    }
    return currentPath.startsWith(path);
  };

  return (
    <aside
      className={`bg-[#1a1a1a] text-[#a1a1a1] h-screen sticky top-0 flex flex-col transition-all duration-300 border-r border-zinc-800 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header */}
      <div className="h-16 flex items-center px-4 border-b border-zinc-800/50 justify-between">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
          <div className="w-8 h-8 bg-green-400 rounded-lg flex items-center justify-center shrink-0">
            <Store className="w-5 h-5 text-zinc-900" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-zinc-100 leading-none">Store Admin</h1>
              <p className="text-xs text-zinc-500 mt-1">manage your store</p>
            </div>
          )}
        </div>
        {!isCollapsed && onToggleCollapse && (
          <button 
            onClick={onToggleCollapse}
            className="p-1 hover:bg-zinc-800 rounded-md text-zinc-500 hover:text-zinc-300"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {isCollapsed && onToggleCollapse && (
        <button 
          onClick={onToggleCollapse}
          className="mx-auto mt-2 p-1 hover:bg-zinc-800 rounded-md text-zinc-500 hover:text-zinc-300"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        <div className={`mb-2 px-3 text-xs font-medium uppercase tracking-wider text-zinc-600 ${isCollapsed ? 'text-center' : ''}`}>
          {isCollapsed ? '...' : 'Menu'}
        </div>
        {navItems.map((item) => {
          const active = isActive(item.path);

          return (
            <Link
              key={item.id}
              href={item.path}
              className={`group flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 ${
                active
                  ? 'bg-zinc-800/50 text-zinc-100'
                  : 'hover:bg-zinc-800/30 hover:text-zinc-200'
              } ${isCollapsed ? 'justify-center' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <div className={`${active ? 'text-green-400' : 'text-zinc-500 group-hover:text-zinc-400'}`}>
                {item.icon}
              </div>
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sm font-medium">{item.label}</span>
                  {active && <ChevronRight className="w-4 h-4 text-zinc-600" />}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-zinc-800/50 space-y-1">
        {bottomItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.id}
              href={item.path}
              className={`group flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 ${
                active
                  ? 'bg-zinc-800/50 text-zinc-100'
                  : 'hover:bg-zinc-800/30 hover:text-zinc-200'
              } ${isCollapsed ? 'justify-center' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <div className="text-zinc-500 group-hover:text-zinc-400">
                {item.icon}
              </div>
              {!isCollapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
        
        <Link
          href="/"
          className={`group flex items-center gap-3 px-3 py-2 rounded-md hover:bg-zinc-800/30 hover:text-zinc-200 transition-all duration-200 ${isCollapsed ? 'justify-center' : ''}`}
          title={isCollapsed ? 'Back to Site' : undefined}
        >
          <LogOut className="w-5 h-5 text-zinc-500 group-hover:text-zinc-400" />
          {!isCollapsed && (
            <span className="text-sm font-medium">Back to Site</span>
          )}
        </Link>
      </div>
    </aside>
  );
}
