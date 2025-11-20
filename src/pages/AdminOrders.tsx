/**
 * Admin Orders Page - Comprehensive admin panel for managing print orders
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Package,
  ArrowLeft,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  AlertCircle,
  Eye,
  Edit,
  Download,
} from 'lucide-react';
import {
  getOrders,
  getOrderStats,
  updateOrderStatus,
  PrintOrder,
  OrderStatus,
  OrderStats,
} from '../services/orders';
import { ProtectedRoute } from '../components/ProtectedRoute';

function AdminOrders() {
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<PrintOrder[]>([]);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<PrintOrder | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadOrders();
    loadStats();
  }, [isAuth, user, navigate, statusFilter]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getOrders({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        limit: 100,
        sortBy: 'created_at',
        sortOrder: 'desc',
      });
      setOrders(result.orders);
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

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus, trackingNumber?: string) => {
    try {
      setUpdatingStatus(orderId);
      await updateOrderStatus(orderId, {
        status: newStatus,
        trackingNumber,
      });
      await loadOrders();
      await loadStats();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    } finally {
      setUpdatingStatus(null);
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
        return <Clock className="w-4 h-4" />;
      case 'processing':
        return <RefreshCw className="w-4 h-4" />;
      case 'shipped':
        return <Truck className="w-4 h-4" />;
      case 'delivered':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.shipping_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shipping_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.design_set_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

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
            <button
              onClick={() => {
                loadOrders();
                loadStats();
              }}
              className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 active:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 sm:gap-2 shrink-0 touch-manipulation"
            >
              <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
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
                onChange={(e) => setSearchTerm(e.target.value)}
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
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 sm:mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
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
          ) : filteredOrders.length === 0 ? (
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
                      <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">Order ID</th>
                      <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">Customer</th>
                      <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">Design Set</th>
                      <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">Status</th>
                      <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">Quantity</th>
                      <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">Date</th>
                      <th className="px-4 py-3 text-left text-xs sm:text-sm font-medium text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 text-xs sm:text-sm text-slate-300 font-mono">
                          {order.id.slice(0, 8)}...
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
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-1.5 hover:bg-slate-700/50 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4 text-slate-400" />
                            </button>
                            {order.status === 'pending' && (
                              <button
                                onClick={() => handleStatusUpdate(order.id, 'processing')}
                                disabled={updatingStatus === order.id}
                                className="p-1.5 hover:bg-blue-500/20 rounded-lg transition-colors disabled:opacity-50"
                                title="Start Processing"
                              >
                                <RefreshCw
                                  className={`w-4 h-4 text-blue-400 ${updatingStatus === order.id ? 'animate-spin' : ''}`}
                                />
                              </button>
                            )}
                            {order.status === 'processing' && (
                              <button
                                onClick={() => {
                                  const tracking = prompt('Enter tracking number:');
                                  if (tracking) {
                                    handleStatusUpdate(order.id, 'shipped', tracking);
                                  }
                                }}
                                disabled={updatingStatus === order.id}
                                className="p-1.5 hover:bg-indigo-500/20 rounded-lg transition-colors disabled:opacity-50"
                                title="Mark as Shipped"
                              >
                                <Truck className="w-4 h-4 text-indigo-400" />
                              </button>
                            )}
                            {order.status === 'shipped' && (
                              <button
                                onClick={() => handleStatusUpdate(order.id, 'delivered')}
                                disabled={updatingStatus === order.id}
                                className="p-1.5 hover:bg-green-500/20 rounded-lg transition-colors disabled:opacity-50"
                                title="Mark as Delivered"
                              >
                                <CheckCircle2 className="w-4 h-4 text-green-400" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>

        {/* Order Detail Modal */}
        {selectedOrder && (
          <OrderDetailModal
            order={selectedOrder}
            onClose={() => setSelectedOrder(null)}
            onStatusUpdate={handleStatusUpdate}
            updatingStatus={updatingStatus}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}

function OrderDetailModal({
  order,
  onClose,
  onStatusUpdate,
  updatingStatus,
}: {
  order: PrintOrder;
  onClose: () => void;
  onStatusUpdate: (orderId: string, status: OrderStatus, trackingNumber?: string) => void;
  updatingStatus: string | null;
}) {
  const [trackingNumber, setTrackingNumber] = useState(order.tracking_number || '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-white/10 p-4 sm:p-6 flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-display font-bold text-white">Order Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close"
          >
            <XCircle className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <div className="p-4 sm:p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-400 mb-1">Order ID</div>
              <div className="text-sm font-mono text-white">{order.id}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">Status</div>
              <div className="text-sm text-white">{order.status}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">Quantity</div>
              <div className="text-sm text-white">{order.quantity} × {order.variant_type}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">Created</div>
              <div className="text-sm text-white">{new Date(order.created_at).toLocaleString()}</div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Shipping Information</h3>
            <div className="space-y-2 text-sm">
              <div><span className="text-slate-400">Name:</span> <span className="text-white">{order.shipping_name}</span></div>
              <div><span className="text-slate-400">Email:</span> <span className="text-white">{order.shipping_email}</span></div>
              <div><span className="text-slate-400">Address:</span> <span className="text-white">{order.shipping_address_line1}</span></div>
              {order.shipping_address_line2 && (
                <div><span className="text-slate-400">Address 2:</span> <span className="text-white">{order.shipping_address_line2}</span></div>
              )}
              <div><span className="text-slate-400">City:</span> <span className="text-white">{order.shipping_city}</span></div>
              <div><span className="text-slate-400">State:</span> <span className="text-white">{order.shipping_state}</span></div>
              <div><span className="text-slate-400">Postal Code:</span> <span className="text-white">{order.shipping_postal_code}</span></div>
              <div><span className="text-slate-400">Country:</span> <span className="text-white">{order.shipping_country}</span></div>
              {order.shipping_phone && (
                <div><span className="text-slate-400">Phone:</span> <span className="text-white">{order.shipping_phone}</span></div>
              )}
            </div>
          </div>

          {order.tracking_number && (
            <div>
              <div className="text-xs text-slate-400 mb-1">Tracking Number</div>
              <div className="text-sm text-white font-mono">{order.tracking_number}</div>
            </div>
          )}

          {order.admin_notes && (
            <div>
              <div className="text-xs text-slate-400 mb-1">Admin Notes</div>
              <div className="text-sm text-white">{order.admin_notes}</div>
            </div>
          )}

          {order.notes && (
            <div>
              <div className="text-xs text-slate-400 mb-1">Customer Notes</div>
              <div className="text-sm text-white">{order.notes}</div>
            </div>
          )}

          {/* Status Update Actions */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            {order.status === 'pending' && (
              <button
                onClick={() => onStatusUpdate(order.id, 'processing')}
                disabled={updatingStatus === order.id}
                className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 rounded-xl text-white font-medium transition-colors"
              >
                {updatingStatus === order.id ? 'Processing...' : 'Start Processing'}
              </button>
            )}
            {order.status === 'processing' && (
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Enter tracking number"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                />
                <button
                  onClick={() => onStatusUpdate(order.id, 'shipped', trackingNumber)}
                  disabled={updatingStatus === order.id || !trackingNumber}
                  className="w-full px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-xl text-white font-medium transition-colors"
                >
                  {updatingStatus === order.id ? 'Updating...' : 'Mark as Shipped'}
                </button>
              </div>
            )}
            {order.status === 'shipped' && (
              <button
                onClick={() => onStatusUpdate(order.id, 'delivered')}
                disabled={updatingStatus === order.id}
                className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 rounded-xl text-white font-medium transition-colors"
              >
                {updatingStatus === order.id ? 'Updating...' : 'Mark as Delivered'}
              </button>
            )}
            {order.status !== 'cancelled' && order.status !== 'delivered' && (
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to cancel this order?')) {
                    onStatusUpdate(order.id, 'cancelled');
                  }
                }}
                disabled={updatingStatus === order.id}
                className="w-full px-4 py-2 bg-red-500/20 hover:bg-red-500/30 disabled:opacity-50 border border-red-500/30 rounded-xl text-red-300 font-medium transition-colors"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminOrders;

