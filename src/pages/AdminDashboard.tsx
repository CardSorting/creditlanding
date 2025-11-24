/**
 * Admin Dashboard Page
 * Overview and quick stats for admin panel
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import {
  Package,
  BarChart3,
  Users,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  ChevronRight
} from 'lucide-react';
import { getOrderStats, OrderStats } from '../services/orders';

export default function AdminDashboard() {
  const { user, isAuth } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      router.push('/');
      return;
    }
    loadStats();
  }, [isAuth, user, router]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const statsData = await getOrderStats();
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Orders',
      description: 'Manage and fulfillment',
      icon: <Package className="w-5 h-5" />,
      path: '/admin/orders',
      count: stats?.total,
    },
    {
      title: 'Customers',
      description: 'View customer details',
      icon: <Users className="w-5 h-5" />,
      path: '/admin/users',
    },
    {
      title: 'Analytics',
      description: 'Sales and performance',
      icon: <BarChart3 className="w-5 h-5" />,
      path: '/admin/analytics',
    },
  ];

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Here's what's happening with your store today.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">Last updated: {new Date().toLocaleTimeString()}</span>
          <button 
            onClick={loadStats}
            className="p-2 text-gray-400 hover:text-indigo-600 transition-colors rounded-full hover:bg-indigo-50"
          >
            <TrendingUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Orders"
            value={stats.total}
            icon={<Package className="w-5 h-5 text-gray-500" />}
            trend="+12.5%"
          />
          <StatsCard
            title="Pending"
            value={stats.pending}
            icon={<Clock className="w-5 h-5 text-amber-500" />}
            status="warning"
          />
          <StatsCard
            title="Processing"
            value={stats.processing}
            icon={<Truck className="w-5 h-5 text-blue-500" />}
            status="info"
          />
          <StatsCard
            title="Delivered"
            value={stats.delivered}
            icon={<CheckCircle2 className="w-5 h-5 text-green-500" />}
            status="success"
          />
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {quickActions.map((action) => (
              <button
                key={action.path}
                onClick={() => router.push(action.path)}
                className="w-full px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors group text-left"
              >
                <div className="p-2.5 bg-gray-100 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all">
                  {action.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-gray-900">{action.title}</h3>
                    {action.count !== undefined && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-xs font-medium text-gray-600">
                        {action.count}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{action.description}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
              </button>
            ))}
          </div>
        </div>

        {/* System Status / Helper */}
        <div className="bg-indigo-900 rounded-xl p-6 text-white flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 bg-indigo-800 rounded-lg flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-indigo-200" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Needs Attention</h3>
            <p className="text-indigo-200 text-sm">
              You have {stats?.pending || 0} pending orders that need to be processed. 
              Reviewing them early helps improve delivery times.
            </p>
          </div>
          <button 
            onClick={() => router.push('/admin/orders')}
            className="mt-6 py-2 px-4 bg-white text-indigo-900 text-sm font-medium rounded-lg hover:bg-indigo-50 transition-colors w-fit"
          >
            Review Orders
          </button>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ 
  title, 
  value, 
  icon, 
  trend,
  status
}: { 
  title: string; 
  value: number | string; 
  icon: React.ReactNode;
  trend?: string;
  status?: 'warning' | 'info' | 'success';
}) {
  const getStatusColor = () => {
    switch (status) {
      case 'warning': return 'text-amber-600';
      case 'info': return 'text-blue-600';
      case 'success': return 'text-green-600';
      default: return 'text-gray-900';
    }
  };

  return (
    <div className={`bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all ${status ? 'border-l-4' : ''} ${
      status === 'warning' ? 'border-l-amber-500' :
      status === 'info' ? 'border-l-blue-500' :
      status === 'success' ? 'border-l-green-500' : ''
    }`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-gray-500 text-sm font-medium">{title}</span>
        {icon}
      </div>
      <div className="flex items-end justify-between">
        <span className={`text-2xl font-bold ${getStatusColor()}`}>{value}</span>
        {trend && (
          <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
