/**
 * Admin Dashboard Page
 * Overview and quick stats for admin panel
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Package,
  BarChart3,
  Users,
  TrendingUp,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { getOrderStats } from '../services/orders';
import { OrderStats } from '../services/orders';

function AdminDashboard() {
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadStats();
  }, [isAuth, user, navigate]);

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
      title: 'Manage Orders',
      description: 'View and manage all orders',
      icon: <Package className="w-6 h-6" />,
      path: '/admin/orders',
      color: 'indigo',
    },
    {
      title: 'View Analytics',
      description: 'Detailed reports and insights',
      icon: <BarChart3 className="w-6 h-6" />,
      path: '/admin/analytics',
      color: 'blue',
    },
    {
      title: 'Manage Users',
      description: 'User and customer management',
      icon: <Users className="w-6 h-6" />,
      path: '/admin/users',
      color: 'purple',
    },
  ];

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
          Welcome back, <span className="text-indigo-400">{user?.username || 'Admin'}</span>
        </h1>
        <p className="text-slate-400">Here's what's happening with your orders today</p>
      </div>

      {/* Quick Stats */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-slate-900/40 rounded-2xl animate-pulse border border-white/10" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 transition-all hover:border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-slate-800/50 border border-white/10">
                <Package className="w-6 h-6 text-slate-300" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.total}</div>
            <div className="text-sm text-slate-400">Total Orders</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500/15 to-yellow-600/10 backdrop-blur-xl border border-yellow-500/30 rounded-2xl p-6 shadow-lg shadow-yellow-500/10 hover:shadow-xl hover:shadow-yellow-500/20 transition-all hover:border-yellow-500/40">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-yellow-500/20 border border-yellow-500/30">
                <Clock className="w-6 h-6 text-yellow-300" />
              </div>
              <AlertCircle className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="text-3xl font-bold text-yellow-300 mb-1">{stats.pending}</div>
            <div className="text-sm text-yellow-500/70">Pending Orders</div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/15 to-blue-600/10 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6 shadow-lg shadow-blue-500/10 hover:shadow-xl hover:shadow-blue-500/20 transition-all hover:border-blue-500/40">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-blue-500/20 border border-blue-500/30">
                <Package className="w-6 h-6 text-blue-300" />
              </div>
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-blue-300 mb-1">{stats.processing}</div>
            <div className="text-sm text-blue-500/70">Processing</div>
          </div>

          <div className="bg-gradient-to-br from-green-500/15 to-green-600/10 backdrop-blur-xl border border-green-500/30 rounded-2xl p-6 shadow-lg shadow-green-500/10 hover:shadow-xl hover:shadow-green-500/20 transition-all hover:border-green-500/40">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/30">
                <CheckCircle2 className="w-6 h-6 text-green-300" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-green-300 mb-1">{stats.delivered}</div>
            <div className="text-sm text-green-500/70">Delivered</div>
          </div>
        </div>
      ) : null}

      {/* Quick Actions */}
      <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
          <h2 className="text-base font-semibold text-white">Quick Actions</h2>
          <p className="text-xs text-slate-400">Navigate to different admin sections</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const colorClasses = {
                indigo: {
                  border: 'hover:border-indigo-500/30',
                  shadow: 'hover:shadow-indigo-500/10',
                  bg: 'bg-indigo-500/10 group-hover:bg-indigo-500/20',
                  borderIcon: 'border-indigo-500/20',
                  text: 'text-indigo-300',
                  textHover: 'text-indigo-400 group-hover:text-indigo-300',
                },
                blue: {
                  border: 'hover:border-blue-500/30',
                  shadow: 'hover:shadow-blue-500/10',
                  bg: 'bg-blue-500/10 group-hover:bg-blue-500/20',
                  borderIcon: 'border-blue-500/20',
                  text: 'text-blue-300',
                  textHover: 'text-blue-400 group-hover:text-blue-300',
                },
                purple: {
                  border: 'hover:border-purple-500/30',
                  shadow: 'hover:shadow-purple-500/10',
                  bg: 'bg-purple-500/10 group-hover:bg-purple-500/20',
                  borderIcon: 'border-purple-500/20',
                  text: 'text-purple-300',
                  textHover: 'text-purple-400 group-hover:text-purple-300',
                },
              }[action.color as 'indigo' | 'blue' | 'purple'];
              
              return (
                <button
                  key={action.path}
                  onClick={() => navigate(action.path)}
                  className={`group relative bg-gradient-to-br from-slate-800/60 to-slate-800/40 border border-white/10 rounded-xl p-6 text-left ${colorClasses.border} transition-all ${colorClasses.shadow} hover:-translate-y-0.5`}
                >
                  <div className={`p-3 rounded-lg ${colorClasses.bg} border ${colorClasses.borderIcon} w-fit mb-4 transition-colors`}>
                    <div className={colorClasses.text}>{action.icon}</div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{action.title}</h3>
                  <p className="text-sm text-slate-400 mb-4">{action.description}</p>
                  <div className={`flex items-center gap-2 text-sm font-medium ${colorClasses.textHover} transition-colors`}>
                    <span>Go to {action.title}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Activity / Status Overview */}
      {stats && (
        <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
            <h2 className="text-base font-semibold text-white">Order Status Overview</h2>
            <p className="text-xs text-slate-400">Current distribution of orders</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center p-4 bg-slate-800/50 rounded-xl border border-white/10">
                <div className="text-2xl font-bold text-white mb-1">{stats.total}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wide">Total</div>
              </div>
              <div className="text-center p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                <div className="text-2xl font-bold text-yellow-300 mb-1">{stats.pending}</div>
                <div className="text-xs text-yellow-500/70 uppercase tracking-wide">Pending</div>
              </div>
              <div className="text-center p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <div className="text-2xl font-bold text-blue-300 mb-1">{stats.processing}</div>
                <div className="text-xs text-blue-500/70 uppercase tracking-wide">Processing</div>
              </div>
              <div className="text-center p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                <div className="text-2xl font-bold text-indigo-300 mb-1">{stats.shipped}</div>
                <div className="text-xs text-indigo-500/70 uppercase tracking-wide">Shipped</div>
              </div>
              <div className="text-center p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                <div className="text-2xl font-bold text-green-300 mb-1">{stats.delivered}</div>
                <div className="text-xs text-green-500/70 uppercase tracking-wide">Delivered</div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default AdminDashboard;

