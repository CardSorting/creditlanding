/**
 * Admin Orders Page - Comprehensive admin panel for managing print orders
 * Enhanced with analytics, bulk operations, advanced filters, and more
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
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
      router.push('/');
      return;
    }
    loadOrders();
    loadStats();
  }, [isAuth, user, router, statusFilter]);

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
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800 border border-indigo-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">
            Orders
          </h1>
          <p className="text-sm text-gray-600">Manage and track all orders</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExportDialog(true)}
            className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium text-sm transition-colors flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors flex items-center gap-2 shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
              {/* Quick Stats Section - Collapsible */}
              {stats && (
                <section className="bg-white rounded-lg border border-gray-200 shadow-sm mb-6">
                  <button
                    onClick={() => setStatsExpanded(!statsExpanded)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors group border-b border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-50">
                        <BarChart3 className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div className="text-left">
                        <h2 className="text-base font-semibold text-gray-900">Quick Overview</h2>
                        <p className="text-sm text-gray-600">Order statistics at a glance</p>
                      </div>
                    </div>
                    {statsExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    )}
                  </button>
                  {statsExpanded && (
                    <div className="px-6 pb-6 pt-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Total</div>
                          <div className="text-2xl font-semibold text-gray-900 leading-tight">{stats.total}</div>
                          <div className="text-xs text-gray-500 mt-1">All orders</div>
                        </div>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Pending</div>
                          <div className="text-2xl font-semibold text-gray-900 leading-tight">{stats.pending}</div>
                          <div className="text-xs text-gray-500 mt-1">Awaiting</div>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Processing</div>
                          <div className="text-2xl font-semibold text-gray-900 leading-tight">{stats.processing}</div>
                          <div className="text-xs text-gray-500 mt-1">In progress</div>
                        </div>
                        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Shipped</div>
                          <div className="text-2xl font-semibold text-gray-900 leading-tight">{stats.shipped}</div>
                          <div className="text-xs text-gray-500 mt-1">In transit</div>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Delivered</div>
                          <div className="text-2xl font-semibold text-gray-900 leading-tight">{stats.delivered}</div>
                          <div className="text-xs text-gray-500 mt-1">Completed</div>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Cancelled</div>
                          <div className="text-2xl font-semibold text-gray-900 leading-tight">{stats.cancelled}</div>
                          <div className="text-xs text-gray-500 mt-1">Terminated</div>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Search & Filters Section - Collapsible */}
              <section className="bg-white rounded-lg border border-gray-200 shadow-sm mb-6">
                <button
                  onClick={() => setFiltersExpanded(!filtersExpanded)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors group border-b border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-50">
                      <Filter className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <h2 className="text-base font-semibold text-gray-900">Search & Filters</h2>
                      <p className="text-sm text-gray-600">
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
                        className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        Clear all
                      </button>
                    )}
                    {filtersExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    )}
                  </div>
                </button>
                {filtersExpanded && (
                  <div className="px-6 pb-6 pt-4 space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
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
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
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
                                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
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
              <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-50">
                        <List className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-gray-900">Orders</h2>
                        <p className="text-sm text-gray-600">
                          {loading ? 'Loading...' : `${orders.length} ${orders.length === 1 ? 'order' : 'orders'} found`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {loading ? (
                  <div className="p-6 space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-16 bg-gray-50 rounded-lg animate-pulse border border-gray-200" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4 border border-gray-200">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders found</h3>
                    <p className="text-gray-600 mb-4">Try adjusting your filters or search terms</p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setAdvancedFilters({});
                        setStatusFilter('all');
                        loadOrders();
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-3 text-left">
                            <button
                              onClick={toggleSelectAll}
                              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                              title="Select all"
                            >
                              {selectedOrders.size === orders.length ? (
                                <CheckSquare className="w-5 h-5 text-indigo-600" />
                              ) : (
                                <Square className="w-5 h-5 text-gray-400" />
                              )}
                            </button>
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Order
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Design Set
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Quantity
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {orders.map((order) => (
                          <tr
                            key={order.id}
                            className={`group hover:bg-gray-50 transition-colors cursor-pointer ${
                              selectedOrders.has(order.id) ? 'bg-indigo-50' : ''
                            }`}
                            onClick={() => router.push(`/admin/orders/${order.id}`)}
                          >
                            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => toggleOrderSelection(order.id)}
                                className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                              >
                                {selectedOrders.has(order.id) ? (
                                  <CheckSquare className="w-5 h-5 text-indigo-600" />
                                ) : (
                                  <Square className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
                                )}
                              </button>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-mono text-sm font-semibold text-gray-900">
                                {order.order_number || order.id.slice(0, 8)}...
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-gray-900">{order.shipping_name}</div>
                              <div className="text-xs text-gray-500 mt-0.5">{order.shipping_email}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-700">{order.design_set_name || 'N/A'}</div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(
                                  order.status
                                )}`}
                              >
                                {getStatusIcon(order.status)}
                                <span className="capitalize">{order.status}</span>
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-gray-900">
                                {order.quantity} × <span className="text-gray-600 capitalize">{order.variant_type}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900">
                                {new Date(order.created_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </div>
                              <div className="text-xs text-gray-500 mt-0.5">
                                {new Date(order.created_at).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                            </td>
                            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => router.push(`/admin/orders/${order.id}`)}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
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
