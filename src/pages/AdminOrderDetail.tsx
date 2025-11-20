/**
 * Admin Order Detail Page
 * Dynamic page for viewing and managing order details
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, MessageSquare, Clock, RotateCcw, Package, Truck, Tag, Gift, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import {
  PrintOrder,
  OrderStatus,
  OrderTracking,
  getOrderById,
  getOrderTracking,
  updateOrderStatus,
} from '../services/orders';
import { OrderNotesPanel } from '../components/admin/OrderNotesPanel';
import { OrderTrackingTimeline } from '../components/admin/OrderTrackingTimeline';
import { OrderReturnsPanel } from '../components/admin/OrderReturnsPanel';
import { ShippingLabelGenerator } from '../components/admin/ShippingLabelGenerator';
import { InvoiceViewer } from '../components/admin/InvoiceViewer';
import { OrderMetadataPanel } from '../components/admin/OrderMetadataPanel';
import { GiftMessagePanel } from '../components/admin/GiftMessagePanel';
import { CommunicationHistoryPanel } from '../components/admin/CommunicationHistoryPanel';

type Tab = 'details' | 'notes' | 'history' | 'returns' | 'shipping' | 'invoice' | 'metadata' | 'gift' | 'communication';

function AdminOrderDetail() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { user, isAuth } = useAuth();
  const [order, setOrder] = useState<PrintOrder | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('details');
  const [trackingData, setTrackingData] = useState<OrderTracking | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingTracking, setLoadingTracking] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      navigate('/admin/orders');
      return;
    }
    if (orderId) {
      loadOrder();
    }
  }, [orderId, isAuth, user, navigate]);

  useEffect(() => {
    if (order) {
      loadTrackingData();
      setTrackingNumber(order.tracking_number || '');
    }
  }, [order?.id]);

  const loadOrder = async () => {
    if (!orderId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getOrderById(orderId);
      setOrder(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const loadTrackingData = async () => {
    if (!order) return;
    setLoadingTracking(true);
    try {
      const data = await getOrderTracking(order.id);
      setTrackingData(data);
    } catch (err) {
      console.error('Failed to load tracking data:', err);
    } finally {
      setLoadingTracking(false);
    }
  };

  const handleStatusUpdate = async (newStatus: OrderStatus, trackingNum?: string) => {
    if (!order) return;
    try {
      setUpdatingStatus(true);
      await updateOrderStatus(order.id, {
        status: newStatus,
        trackingNumber: trackingNum,
      });
      await loadOrder();
      await loadTrackingData();
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    } finally {
      setUpdatingStatus(false);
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

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'details', label: 'Details', icon: <Package className="w-4 h-4" /> },
    { id: 'notes', label: 'Notes', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'history', label: 'History', icon: <Clock className="w-4 h-4" /> },
    { id: 'returns', label: 'Returns', icon: <RotateCcw className="w-4 h-4" /> },
    { id: 'shipping', label: 'Shipping', icon: <Truck className="w-4 h-4" /> },
    { id: 'invoice', label: 'Invoice', icon: <FileText className="w-4 h-4" /> },
    { id: 'metadata', label: 'Metadata', icon: <Tag className="w-4 h-4" /> },
    { id: 'gift', label: 'Gift', icon: <Gift className="w-4 h-4" /> },
    { id: 'communication', label: 'Messages', icon: <Mail className="w-4 h-4" /> },
  ];

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  if (loading) {
    return (
      <ProtectedRoute requireRole="admin">
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Loading order...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !order) {
    return (
      <ProtectedRoute requireRole="admin">
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <button
              onClick={() => navigate('/admin/orders')}
              className="mb-6 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Orders
            </button>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
              <p className="text-red-300">{error || 'Order not found'}</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <button
                onClick={() => navigate('/admin/orders')}
                className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-white/10 hover:border-indigo-500/50 transition-all shadow-sm"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-slate-300 hover:text-indigo-400 transition-colors" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-xl sm:text-2xl font-display font-bold text-white truncate">
                    Order {order.order_number || order.id.slice(0, 8)}
                  </h1>
                  <span
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border ${getStatusColor(order.status)}`}
                  >
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-slate-400 truncate">
                  Created {new Date(order.created_at).toLocaleString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Tabs */}
          <div className="mb-6">
            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-lg shadow-black/20">
              <div className="flex gap-1 overflow-x-auto scrollbar-hide">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2.5 text-sm font-medium transition-all rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      activeTab === tab.id
                        ? 'bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 shadow-md shadow-indigo-500/20'
                        : 'border border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    {tab.icon}
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/20">
            {activeTab === 'details' && (
              <div className="space-y-8">
                {/* Order Info Section */}
                <div>
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Order Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                      <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Order ID</div>
                      <div className="text-sm font-mono font-semibold text-white break-all">{order.id}</div>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                      <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Status</div>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                      <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Quantity</div>
                      <div className="text-lg font-bold text-white">
                        {order.quantity} × <span className="text-sm text-slate-300 capitalize">{order.variant_type}</span>
                      </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                      <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Design Set</div>
                      <div className="text-sm font-semibold text-white">{order.design_set_name || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Shipping Information */}
                <div>
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Shipping Information</h2>
                  <div className="bg-gradient-to-br from-slate-800/60 to-slate-800/40 rounded-xl p-6 border border-white/10 shadow-lg">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Name</div>
                        <div className="text-base font-semibold text-white">{order.shipping_name}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Email</div>
                        <div className="text-base text-white">{order.shipping_email}</div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Address</div>
                        <div className="text-base text-white">{order.shipping_address_line1}</div>
                        {order.shipping_address_line2 && (
                          <div className="text-base text-white mt-1">{order.shipping_address_line2}</div>
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">City</div>
                        <div className="text-base font-medium text-white">{order.shipping_city}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">State</div>
                        <div className="text-base font-medium text-white">{order.shipping_state}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Postal Code</div>
                        <div className="text-base font-mono font-semibold text-white">{order.shipping_postal_code}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Country</div>
                        <div className="text-base font-medium text-white">{order.shipping_country}</div>
                      </div>
                      {order.shipping_phone && (
                        <div>
                          <div className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Phone</div>
                          <div className="text-base text-white">{order.shipping_phone}</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tracking & Notes */}
                {(order.tracking_number || order.admin_notes || order.notes) && (
                  <div>
                    <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Additional Information</h2>
                    <div className="space-y-4">
                      {order.tracking_number && (
                        <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                          <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Tracking Number</div>
                          <div className="text-lg font-mono font-bold text-indigo-300">{order.tracking_number}</div>
                        </div>
                      )}
                      {order.admin_notes && (
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                          <div className="text-xs font-medium text-blue-400 mb-2 uppercase tracking-wide">Admin Notes</div>
                          <div className="text-sm text-white whitespace-pre-wrap">{order.admin_notes}</div>
                        </div>
                      )}
                      {order.notes && (
                        <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4">
                          <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Customer Notes</div>
                          <div className="text-sm text-white whitespace-pre-wrap">{order.notes}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="pt-6 border-t border-white/10">
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Actions</h2>
                  <div className="space-y-3">
                    {order.status === 'pending' && (
                      <button
                        onClick={() => handleStatusUpdate('processing')}
                        disabled={updatingStatus}
                        className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 rounded-xl text-white font-semibold transition-all shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5"
                      >
                        {updatingStatus ? 'Processing...' : 'Start Processing'}
                      </button>
                    )}
                    {order.status === 'processing' && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">
                            Tracking Number
                          </label>
                          <input
                            type="text"
                            placeholder="Enter tracking number"
                            value={trackingNumber}
                            onChange={(e) => setTrackingNumber(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-800/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                          />
                        </div>
                        <button
                          onClick={() => handleStatusUpdate('shipped', trackingNumber)}
                          disabled={updatingStatus || !trackingNumber}
                          className="w-full px-6 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-xl text-white font-semibold transition-all shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-0.5 flex items-center justify-center gap-2"
                        >
                          <Truck className="w-5 h-5" />
                          {updatingStatus ? 'Updating...' : 'Mark as Shipped'}
                        </button>
                      </div>
                    )}
                    {order.status === 'shipped' && (
                      <button
                        onClick={() => handleStatusUpdate('delivered')}
                        disabled={updatingStatus}
                        className="w-full px-6 py-3 bg-green-500 hover:bg-green-600 disabled:opacity-50 rounded-xl text-white font-semibold transition-all shadow-lg shadow-green-500/20 hover:shadow-xl hover:shadow-green-500/30 hover:-translate-y-0.5"
                      >
                        {updatingStatus ? 'Updating...' : 'Mark as Delivered'}
                      </button>
                    )}
                    {order.status !== 'cancelled' && order.status !== 'delivered' && (
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to cancel this order?')) {
                            handleStatusUpdate('cancelled');
                          }
                        }}
                        disabled={updatingStatus}
                        className="w-full px-6 py-3 bg-red-500/20 hover:bg-red-500/30 disabled:opacity-50 border-2 border-red-500/30 rounded-xl text-red-300 font-semibold transition-all hover:border-red-500/50"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notes' && trackingData && (
              <OrderNotesPanel
                orderId={order.id}
                notes={trackingData.notes}
                onNotesChange={loadTrackingData}
              />
            )}

            {activeTab === 'history' && (
              <div>
                {loadingTracking ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400">Loading history...</p>
                  </div>
                ) : trackingData ? (
                  <OrderTrackingTimeline
                    statusHistory={trackingData.statusHistory}
                    currentStatus={order.status}
                  />
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No history available</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'returns' && (
              <OrderReturnsPanel orderId={order.id} isAdmin={true} />
            )}

            {activeTab === 'shipping' && (
              <ShippingLabelGenerator
                orderId={order.id}
                onLabelGenerated={(trackingNumber) => {
                  setTrackingNumber(trackingNumber);
                  loadOrder();
                }}
              />
            )}

            {activeTab === 'invoice' && (
              <InvoiceViewer orderId={order.id} />
            )}

            {activeTab === 'metadata' && (
              <OrderMetadataPanel orderId={order.id} />
            )}

            {activeTab === 'gift' && (
              <GiftMessagePanel orderId={order.id} />
            )}

            {activeTab === 'communication' && (
              <CommunicationHistoryPanel orderId={order.id} />
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default AdminOrderDetail;

