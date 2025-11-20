/**
 * Admin Orders Page - Comprehensive admin panel for managing print orders
 * Enhanced with analytics, bulk operations, advanced filters, and more
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Package,
  RefreshCw,
  Search,
  Download,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Filter,
  List,
  BarChart3,
} from 'lucide-react';
import {
  getOrders,
  getOrderStats,
  searchOrders,
  executeBulkOperation,
  BulkOperation,
  BulkOperationResult,
  PrintOrder,
  OrderStatus,
  OrderStats,
  SearchFilters,
} from '../services/orders';
import { BulkActionsBar } from '../components/admin/BulkActionsBar';
import { AdvancedFilters } from '../components/admin/AdvancedFilters';
import { ExportDialog } from '../components/admin/ExportDialog';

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
  const [statsExpanded, setStatsExpanded] = useState(true);
  const [filtersExpanded, setFiltersExpanded] = useState(false);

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

  const handleBulkAction = async (operation: BulkOperation): Promise<BulkOperationResult> => {
    return await executeBulkOperation(operation);
  };

  const handleRefresh = () => {
    loadOrders();
    loadStats();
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Order <span className="text-indigo-400">Management</span>
          </h1>
          <p className="text-slate-400">Manage and track all orders</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExportDialog(true)}
            className="px-4 py-2 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white font-medium text-sm transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 active:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-medium text-sm transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
              {/* Quick Stats Section - Collapsible */}
              {stats && (
                <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
                  <button
                    onClick={() => setStatsExpanded(!statsExpanded)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                        <BarChart3 className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div className="text-left">
                        <h2 className="text-base font-semibold text-white">Quick Overview</h2>
                        <p className="text-xs text-slate-400">Order statistics at a glance</p>
                      </div>
                    </div>
                    {statsExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 group-hover:text-slate-300 transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 group-hover:text-slate-300 transition-colors" />
                    )}
                  </button>
                  {statsExpanded && (
                    <div className="px-6 pb-6 pt-2">
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                        <div className="bg-gradient-to-br from-slate-800/60 to-slate-800/40 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all hover:border-white/20 hover:-translate-y-0.5">
                          <div className="text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Total</div>
                          <div className="text-2xl font-bold text-white leading-tight">{stats.total}</div>
                          <div className="text-xs text-slate-500 mt-1">All orders</div>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-500/15 to-yellow-600/10 backdrop-blur-xl border border-yellow-500/30 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all hover:border-yellow-500/40 hover:-translate-y-0.5">
                          <div className="text-xs font-medium text-yellow-400 mb-1.5 uppercase tracking-wide">Pending</div>
                          <div className="text-2xl font-bold text-yellow-300 leading-tight">{stats.pending}</div>
                          <div className="text-xs text-yellow-500/70 mt-1">Awaiting</div>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500/15 to-blue-600/10 backdrop-blur-xl border border-blue-500/30 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all hover:border-blue-500/40 hover:-translate-y-0.5">
                          <div className="text-xs font-medium text-blue-400 mb-1.5 uppercase tracking-wide">Processing</div>
                          <div className="text-2xl font-bold text-blue-300 leading-tight">{stats.processing}</div>
                          <div className="text-xs text-blue-500/70 mt-1">In progress</div>
                        </div>
                        <div className="bg-gradient-to-br from-indigo-500/15 to-indigo-600/10 backdrop-blur-xl border border-indigo-500/30 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all hover:border-indigo-500/40 hover:-translate-y-0.5">
                          <div className="text-xs font-medium text-indigo-400 mb-1.5 uppercase tracking-wide">Shipped</div>
                          <div className="text-2xl font-bold text-indigo-300 leading-tight">{stats.shipped}</div>
                          <div className="text-xs text-indigo-500/70 mt-1">In transit</div>
                        </div>
                        <div className="bg-gradient-to-br from-green-500/15 to-green-600/10 backdrop-blur-xl border border-green-500/30 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all hover:border-green-500/40 hover:-translate-y-0.5">
                          <div className="text-xs font-medium text-green-400 mb-1.5 uppercase tracking-wide">Delivered</div>
                          <div className="text-2xl font-bold text-green-300 leading-tight">{stats.delivered}</div>
                          <div className="text-xs text-green-500/70 mt-1">Completed</div>
                        </div>
                        <div className="bg-gradient-to-br from-red-500/15 to-red-600/10 backdrop-blur-xl border border-red-500/30 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all hover:border-red-500/40 hover:-translate-y-0.5">
                          <div className="text-xs font-medium text-red-400 mb-1.5 uppercase tracking-wide">Cancelled</div>
                          <div className="text-2xl font-bold text-red-300 leading-tight">{stats.cancelled}</div>
                          <div className="text-xs text-red-500/70 mt-1">Terminated</div>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Search & Filters Section - Collapsible */}
              <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
                <button
                  onClick={() => setFiltersExpanded(!filtersExpanded)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <Filter className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="text-left">
                      <h2 className="text-base font-semibold text-white">Search & Filters</h2>
                      <p className="text-xs text-slate-400">
                        {(searchTerm || Object.keys(advancedFilters).length > 0 || statusFilter !== 'all')
                          ? `${[searchTerm && 'Search', statusFilter !== 'all' && statusFilter, Object.keys(advancedFilters).length > 0 && 'Advanced'].filter(Boolean).join(', ')} active`
                          : 'Find orders quickly'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(searchTerm || Object.keys(advancedFilters).length > 0 || statusFilter !== 'all') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSearchTerm('');
                          setAdvancedFilters({});
                          setStatusFilter('all');
                          loadOrders();
                        }}
                        className="text-xs px-2 py-1 bg-slate-800/60 hover:bg-slate-700/60 rounded-lg text-slate-400 hover:text-slate-300 transition-colors"
                      >
                        Clear all
                      </button>
                    )}
                    {filtersExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 group-hover:text-slate-300 transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 group-hover:text-slate-300 transition-colors" />
                    )}
                  </div>
                </button>
                {filtersExpanded && (
                  <div className="px-6 pb-6 pt-2 space-y-4 border-t border-white/10">
                    <div className="relative">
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
                        className="w-full pl-12 pr-4 py-3 bg-slate-800/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all shadow-sm"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex gap-2 flex-wrap flex-1">
                        {(['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map((status) => (
                          <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                              statusFilter === status
                                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-md shadow-indigo-500/20'
                                : 'bg-slate-800/60 border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-300 hover:bg-slate-800/80'
                            }`}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </button>
                        ))}
                      </div>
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
                )}
              </section>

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
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3 shadow-lg">
                  <Package className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-300 mb-1">Error loading orders</p>
                    <p className="text-xs text-red-400/80">{error}</p>
                  </div>
                </div>
              )}

              {/* Orders Table Section */}
              <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                        <List className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-white">Orders</h2>
                        <p className="text-xs text-slate-400">
                          {loading ? 'Loading...' : `${orders.length} ${orders.length === 1 ? 'order' : 'orders'} found`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {loading ? (
                  <div className="p-6 space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-16 bg-slate-800/40 rounded-xl animate-pulse border border-white/5" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800/50 mb-4 border border-white/10">
                      <Package className="w-8 h-8 text-slate-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">No orders found</h3>
                    <p className="text-slate-400 mb-4">Try adjusting your filters or search terms</p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setAdvancedFilters({});
                        setStatusFilter('all');
                        loadOrders();
                      }}
                      className="px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 rounded-lg text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-all"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-800/40 border-b border-white/10">
                        <tr>
                          <th className="px-6 py-4 text-left">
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
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Order
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Design Set
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Quantity
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {orders.map((order) => (
                          <tr
                            key={order.id}
                            className={`group hover:bg-slate-800/30 transition-all cursor-pointer ${
                              selectedOrders.has(order.id) ? 'bg-indigo-500/5 border-l-2 border-indigo-500/50' : ''
                            }`}
                            onClick={() => navigate(`/admin/orders/${order.id}`)}
                          >
                            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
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
                            <td className="px-6 py-4">
                              <div className="font-mono text-sm font-semibold text-white">
                                {order.order_number || order.id.slice(0, 8)}...
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-white">{order.shipping_name}</div>
                              <div className="text-xs text-slate-400 mt-0.5">{order.shipping_email}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-slate-300">{order.design_set_name || 'N/A'}</div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${getStatusColor(
                                  order.status
                                )}`}
                              >
                                {getStatusIcon(order.status)}
                                <span className="capitalize">{order.status}</span>
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-slate-300">
                                {order.quantity} × <span className="text-slate-400 capitalize">{order.variant_type}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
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
                            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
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
                )}
              </section>
      </div>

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
  );
}

export default AdminOrders;
