/**
 * Admin Orders Page - Comprehensive admin panel for managing print orders
 * Enhanced with analytics, bulk operations, advanced filters, and more
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Package,
  ArrowLeft,
  RefreshCw,
  Search,
  BarChart3,
  Download,
  CheckSquare,
  Square,
} from 'lucide-react';
import {
  getOrders,
  getOrderStats,
  searchOrders,
  getOrderAnalytics,
  executeBulkOperation,
  BulkOperation,
  BulkOperationResult,
  PrintOrder,
  OrderStatus,
  OrderStats,
  SearchFilters,
} from '../services/orders';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { BulkActionsBar } from '../components/admin/BulkActionsBar';
import { AdvancedFilters } from '../components/admin/AdvancedFilters';
import { ExportDialog } from '../components/admin/ExportDialog';
import { AnalyticsDashboard } from '../components/admin/AnalyticsDashboard';

type ViewMode = 'orders' | 'analytics';

function AdminOrders() {
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<PrintOrder[]>([]);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [advancedFilters, setAdvancedFilters] = useState<SearchFilters>({});
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('orders');
  const [analytics, setAnalytics] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadOrders();
    loadStats();
  }, [isAuth, user, navigate, statusFilter]);

  // Debounced search effect
  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') return;
    
    const timer = setTimeout(() => {
      loadOrders();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (viewMode === 'analytics') {
      loadAnalytics();
    }
  }, [viewMode]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use enhanced search if advanced filters are set, otherwise use basic getOrders
      if (Object.keys(advancedFilters).length > 0 || searchTerm) {
        const filters: SearchFilters = {
          ...advancedFilters,
          searchTerm: searchTerm || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          limit: 100,
        };
        const result = await searchOrders(filters);
        setOrders(result.orders);
      } else {
        const result = await getOrders({
          status: statusFilter !== 'all' ? statusFilter : undefined,
          limit: 100,
          sortBy: 'created_at',
          sortOrder: 'desc',
        });
        setOrders(result.orders);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await getOrderStats();
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const loadAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const analyticsData = await getOrderAnalytics();
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setAnalyticsLoading(false);
    }
  };


  const handleBulkAction = async (operation: BulkOperation): Promise<BulkOperationResult> => {
    return await executeBulkOperation(operation);
  };

  const handleRefresh = () => {
    loadOrders();
    loadStats();
    if (viewMode === 'analytics') {
      loadAnalytics();
    }
  };

  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrders((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedOrders.size === orders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(orders.map((o) => o.id)));
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300';
      case 'processing':
        return 'bg-blue-500/20 border-blue-500/30 text-blue-300';
      case 'shipped':
        return 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300';
      case 'delivered':
        return 'bg-green-500/20 border-green-500/30 text-green-300';
      case 'cancelled':
        return 'bg-red-500/20 border-red-500/30 text-red-300';
      default:
        return 'bg-slate-500/20 border-slate-500/30 text-slate-300';
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <Package className="w-4 h-4" />;
      case 'processing':
        return <RefreshCw className="w-4 h-4" />;
      case 'shipped':
        return <Package className="w-4 h-4" />;
      case 'delivered':
        return <Package className="w-4 h-4" />;
      case 'cancelled':
        return <Package className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  return (
    <ProtectedRoute requireRole="admin">
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
        {/* Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
          <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
        </div>

        {/* Header */}
        <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50 shadow-lg shadow-black/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <button
                onClick={() => navigate('/')}
                className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 active:bg-slate-700/80 border border-white/10 hover:border-indigo-500/50 transition-all group shadow-sm"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-slate-300 group-hover:text-indigo-400 transition-colors" />
              </button>
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 shadow-lg shadow-indigo-500/10 overflow-hidden border border-indigo-500/30 shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 to-violet-600/30 opacity-50"></div>
                  <Package className="w-6 h-6 text-indigo-300 relative z-10" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-white truncate">
                    Order <span className="text-indigo-400">Management</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5 hidden sm:block">
                    Manage and track all orders
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode(viewMode === 'orders' ? 'analytics' : 'orders')}
                className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 sm:gap-2 shrink-0"
              >
                <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">{viewMode === 'orders' ? 'Analytics' : 'Orders'}</span>
              </button>
              {viewMode === 'orders' && (
                <button
                  onClick={() => setShowExportDialog(true)}
                  className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 sm:gap-2 shrink-0"
                >
                  <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Export</span>
                </button>
              )}
              <button
                onClick={handleRefresh}
                className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 active:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 sm:gap-2 shrink-0 touch-manipulation"
              >
                <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Refresh</span>
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
          {viewMode === 'analytics' ? (
            <AnalyticsDashboard analytics={analytics} loading={analyticsLoading} />
          ) : (
            <>
              {/* Stats Cards */}
              {stats && (
                <div className="mb-8">
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 px-1">
                    Overview
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 transition-all hover:border-white/20 hover:-translate-y-0.5">
                      <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Total</div>
                      <div className="text-2xl sm:text-3xl font-bold text-white leading-tight">{stats.total}</div>
                      <div className="text-xs text-slate-500 mt-1">All orders</div>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-500/15 to-yellow-600/10 backdrop-blur-xl border border-yellow-500/30 rounded-2xl p-5 shadow-lg shadow-yellow-500/10 hover:shadow-xl hover:shadow-yellow-500/20 transition-all hover:border-yellow-500/40 hover:-translate-y-0.5">
                      <div className="text-xs font-medium text-yellow-400 mb-2 uppercase tracking-wide">Pending</div>
                      <div className="text-2xl sm:text-3xl font-bold text-yellow-300 leading-tight">{stats.pending}</div>
                      <div className="text-xs text-yellow-500/70 mt-1">Awaiting</div>
                    </div>
                    <div className="bg-gradient-to-br from-blue-500/15 to-blue-600/10 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-5 shadow-lg shadow-blue-500/10 hover:shadow-xl hover:shadow-blue-500/20 transition-all hover:border-blue-500/40 hover:-translate-y-0.5">
                      <div className="text-xs font-medium text-blue-400 mb-2 uppercase tracking-wide">Processing</div>
                      <div className="text-2xl sm:text-3xl font-bold text-blue-300 leading-tight">{stats.processing}</div>
                      <div className="text-xs text-blue-500/70 mt-1">In progress</div>
                    </div>
                    <div className="bg-gradient-to-br from-indigo-500/15 to-indigo-600/10 backdrop-blur-xl border border-indigo-500/30 rounded-2xl p-5 shadow-lg shadow-indigo-500/10 hover:shadow-xl hover:shadow-indigo-500/20 transition-all hover:border-indigo-500/40 hover:-translate-y-0.5">
                      <div className="text-xs font-medium text-indigo-400 mb-2 uppercase tracking-wide">Shipped</div>
                      <div className="text-2xl sm:text-3xl font-bold text-indigo-300 leading-tight">{stats.shipped}</div>
                      <div className="text-xs text-indigo-500/70 mt-1">In transit</div>
                    </div>
                    <div className="bg-gradient-to-br from-green-500/15 to-green-600/10 backdrop-blur-xl border border-green-500/30 rounded-2xl p-5 shadow-lg shadow-green-500/10 hover:shadow-xl hover:shadow-green-500/20 transition-all hover:border-green-500/40 hover:-translate-y-0.5">
                      <div className="text-xs font-medium text-green-400 mb-2 uppercase tracking-wide">Delivered</div>
                      <div className="text-2xl sm:text-3xl font-bold text-green-300 leading-tight">{stats.delivered}</div>
                      <div className="text-xs text-green-500/70 mt-1">Completed</div>
                    </div>
                    <div className="bg-gradient-to-br from-red-500/15 to-red-600/10 backdrop-blur-xl border border-red-500/30 rounded-2xl p-5 shadow-lg shadow-red-500/10 hover:shadow-xl hover:shadow-red-500/20 transition-all hover:border-red-500/40 hover:-translate-y-0.5">
                      <div className="text-xs font-medium text-red-400 mb-2 uppercase tracking-wide">Cancelled</div>
                      <div className="text-2xl sm:text-3xl font-bold text-red-300 leading-tight">{stats.cancelled}</div>
                      <div className="text-xs text-red-500/70 mt-1">Terminated</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Filters Section */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                    Filters & Search
                  </h2>
                  {(searchTerm || Object.keys(advancedFilters).length > 0 || statusFilter !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setAdvancedFilters({});
                        setStatusFilter('all');
                        loadOrders();
                      }}
                      className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by order number, customer name, email..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          loadOrders();
                        }
                      }}
                      className="w-full pl-12 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all shadow-sm"
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {(['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                          statusFilter === status
                            ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-md shadow-indigo-500/20'
                            : 'bg-slate-800/60 border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-300 hover:bg-slate-800/80'
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                    <AdvancedFilters
                      filters={advancedFilters}
                      onFiltersChange={setAdvancedFilters}
                      onApply={loadOrders}
                      onReset={() => {
                        setAdvancedFilters({});
                        loadOrders();
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Bulk Actions Bar */}
              <BulkActionsBar
                selectedCount={selectedOrders.size}
                selectedOrderIds={Array.from(selectedOrders)}
                onBulkAction={handleBulkAction}
                onClearSelection={() => setSelectedOrders(new Set())}
                onRefresh={handleRefresh}
              />

              {/* Error Message */}
              {error && (
                <div className="mb-4 sm:mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                  <Package className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              {/* Orders Table */}
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-16 bg-slate-900/40 rounded-xl animate-pulse border border-white/5" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800/50 mb-4">
                    <Package className="w-8 h-8 text-slate-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">No orders found</h3>
                  <p className="text-slate-400">Try adjusting your filters or search terms</p>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                      Orders ({orders.length})
                    </h2>
                  </div>
                  <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-slate-800/60 border-b border-white/10">
                          <tr>
                            <th className="px-5 py-4 text-left">
                              <button
                                onClick={toggleSelectAll}
                                className="p-1.5 hover:bg-slate-700/50 rounded-lg transition-colors"
                                title="Select all"
                              >
                                {selectedOrders.size === orders.length ? (
                                  <CheckSquare className="w-5 h-5 text-indigo-400" />
                                ) : (
                                  <Square className="w-5 h-5 text-slate-500" />
                                )}
                              </button>
                            </th>
                            <th className="px-5 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                              Order
                            </th>
                            <th className="px-5 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                              Customer
                            </th>
                            <th className="px-5 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                              Design Set
                            </th>
                            <th className="px-5 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-5 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                              Quantity
                            </th>
                            <th className="px-5 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                              Date
                            </th>
                            <th className="px-5 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {orders.map((order) => (
                            <tr
                              key={order.id}
                              className={`group hover:bg-slate-800/40 transition-all cursor-pointer ${
                                selectedOrders.has(order.id) ? 'bg-indigo-500/5' : ''
                              }`}
                              onClick={() => navigate(`/admin/orders/${order.id}`)}
                            >
                              <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => toggleOrderSelection(order.id)}
                                  className="p-1.5 hover:bg-slate-700/50 rounded-lg transition-colors"
                                >
                                  {selectedOrders.has(order.id) ? (
                                    <CheckSquare className="w-5 h-5 text-indigo-400" />
                                  ) : (
                                    <Square className="w-5 h-5 text-slate-500 group-hover:text-slate-400" />
                                  )}
                                </button>
                              </td>
                              <td className="px-5 py-4">
                                <div className="font-mono text-sm font-semibold text-white">
                                  {order.order_number || order.id.slice(0, 8)}...
                                </div>
                              </td>
                              <td className="px-5 py-4">
                                <div className="text-sm font-medium text-white">{order.shipping_name}</div>
                                <div className="text-xs text-slate-400 mt-0.5">{order.shipping_email}</div>
                              </td>
                              <td className="px-5 py-4">
                                <div className="text-sm text-slate-300">{order.design_set_name || 'N/A'}</div>
                              </td>
                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${getStatusColor(
                                    order.status
                                  )}`}
                                >
                                  {getStatusIcon(order.status)}
                                  <span className="capitalize">{order.status}</span>
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                <div className="text-sm font-medium text-slate-300">
                                  {order.quantity} × <span className="text-slate-400 capitalize">{order.variant_type}</span>
                                </div>
                              </td>
                              <td className="px-5 py-4">
                                <div className="text-sm text-slate-400">
                                  {new Date(order.created_at).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })}
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5">
                                  {new Date(order.created_at).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              </td>
                              <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => navigate(`/admin/orders/${order.id}`)}
                                  className="px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 rounded-lg text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-all shadow-sm hover:shadow-md hover:shadow-indigo-500/20"
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {/* Export Dialog */}
        <ExportDialog
          isOpen={showExportDialog}
          onClose={() => setShowExportDialog(false)}
          filters={{
            ...advancedFilters,
            searchTerm: searchTerm || undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
          }}
        />
      </div>
    </ProtectedRoute>
  );
}

export default AdminOrders;
