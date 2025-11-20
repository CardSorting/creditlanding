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
        <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-14 sm:h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0 flex-1">
              <button
                onClick={() => navigate('/')}
                className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-900/50 hover:bg-slate-800/50 active:bg-slate-700/50 border border-white/10 hover:border-indigo-500/50 transition-all group touch-manipulation"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
              </button>
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                <div className="relative p-1.5 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl bg-slate-900/50 shadow-lg overflow-hidden border border-white/10 shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 opacity-20"></div>
                  <Package className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 relative z-10" />
                </div>
                <h1 className="text-base sm:text-lg md:text-xl font-display font-bold tracking-tight text-white truncate">
                  Order <span className="text-indigo-400">Management</span>
                </h1>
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

        <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
          {viewMode === 'analytics' ? (
            <AnalyticsDashboard analytics={analytics} loading={analyticsLoading} />
          ) : (
            <>
              {/* Stats Cards */}
              {stats && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
                  <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-slate-400 mb-1">Total</div>
                    <div className="text-lg sm:text-2xl font-bold text-white">{stats.total}</div>
                  </div>
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-yellow-400 mb-1">Pending</div>
                    <div className="text-lg sm:text-2xl font-bold text-yellow-300">{stats.pending}</div>
                  </div>
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-blue-400 mb-1">Processing</div>
                    <div className="text-lg sm:text-2xl font-bold text-blue-300">{stats.processing}</div>
                  </div>
                  <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-indigo-400 mb-1">Shipped</div>
                    <div className="text-lg sm:text-2xl font-bold text-indigo-300">{stats.shipped}</div>
                  </div>
                  <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-green-400 mb-1">Delivered</div>
                    <div className="text-lg sm:text-2xl font-bold text-green-300">{stats.delivered}</div>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-red-400 mb-1">Cancelled</div>
                    <div className="text-lg sm:text-2xl font-bold text-red-300">{stats.cancelled}</div>
                  </div>
                </div>
              )}

              {/* Filters */}
              <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        loadOrders();
                      }
                    }}
                    className="w-full pl-10 pr-4 py-2 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="flex gap-2">
                  {(['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                        statusFilter === status
                          ? 'bg-indigo-500/20 border border-indigo-500/50 text-indigo-300'
                          : 'bg-slate-800/50 border border-white/10 text-slate-400 hover:border-white/20'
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
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-20 bg-slate-900/30 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No orders found</p>
                </div>
              ) : (
                <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-800/50 border-b border-white/10">
                        <tr>
                          <th className="px-4 py-3 text-left">
                            <button
                              onClick={toggleSelectAll}
                              className="p-1 hover:bg-slate-700/50 rounded transition-colors"
                            >
                              {selectedOrders.size === orders.length ? (
                                <CheckSquare className="w-4 h-4 text-indigo-400" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400" />
                              )}
                            </button>
                          </th>
                          <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">
                            Order ID
                          </th>
                          <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">
                            Customer
                          </th>
                          <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">
                            Design Set
                          </th>
                          <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">
                            Quantity
                          </th>
                          <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {orders.map((order) => (
                          <tr
                            key={order.id}
                            className="hover:bg-slate-800/30 transition-colors cursor-pointer"
                            onClick={() => navigate(`/admin/orders/${order.id}`)}
                          >
                            <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => toggleOrderSelection(order.id)}
                                className="p-1 hover:bg-slate-700/50 rounded transition-colors"
                              >
                                {selectedOrders.has(order.id) ? (
                                  <CheckSquare className="w-4 h-4 text-indigo-400" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400" />
                                )}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-xs sm:text-sm text-slate-300 font-mono">
                              {order.order_number || order.id.slice(0, 8)}...
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-xs sm:text-sm text-white">{order.shipping_name}</div>
                              <div className="text-xs text-slate-400">{order.shipping_email}</div>
                            </td>
                            <td className="px-4 py-3 text-xs sm:text-sm text-slate-300">
                              {order.design_set_name || 'N/A'}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium border ${getStatusColor(
                                  order.status
                                )}`}
                              >
                                {getStatusIcon(order.status)}
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs sm:text-sm text-slate-300">
                              {order.quantity} × {order.variant_type}
                            </td>
                            <td className="px-4 py-3 text-xs sm:text-sm text-slate-400">
                              {new Date(order.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => navigate(`/admin/orders/${order.id}`)}
                                className="px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 rounded-lg text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors"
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
