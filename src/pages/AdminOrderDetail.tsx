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
        <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <button
                onClick={() => navigate('/admin/orders')}
                className="p-2 rounded-lg bg-slate-900/50 hover:bg-slate-800/50 border border-white/10 hover:border-indigo-500/50 transition-all"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-slate-400 hover:text-indigo-400 transition-colors" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-display font-bold text-white truncate">
                  Order {order.order_number || order.id.slice(0, 8)}
                </h1>
                <p className="text-sm text-slate-400 truncate">
                  Created {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Tabs */}
          <div className="border-b border-white/10 mb-6">
            <div className="flex gap-1 overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 sm:px-4 py-3 text-xs sm:text-sm font-medium transition-colors border-b-2 flex items-center gap-1 sm:gap-2 whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-300'
                      : 'border-transparent text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-4 sm:p-6">
            {activeTab === 'details' && (
              <div className="space-y-6">
                {/* Order Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Order ID</div>
                    <div className="text-sm font-mono text-white">{order.id}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Status</div>
                    <div className="text-sm text-white capitalize">{order.status}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Quantity</div>
                    <div className="text-sm text-white">
                      {order.quantity} × {order.variant_type}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Design Set</div>
                    <div className="text-sm text-white">{order.design_set_name || 'N/A'}</div>
                  </div>
                </div>

                {/* Shipping Information */}
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">Shipping Information</h3>
                  <div className="bg-slate-800/50 rounded-xl p-4 space-y-2 text-sm">
                    <div>
                      <span className="text-slate-400">Name:</span>{' '}
                      <span className="text-white">{order.shipping_name}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Email:</span>{' '}
                      <span className="text-white">{order.shipping_email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Address:</span>{' '}
                      <span className="text-white">{order.shipping_address_line1}</span>
                    </div>
                    {order.shipping_address_line2 && (
                      <div>
                        <span className="text-slate-400">Address 2:</span>{' '}
                        <span className="text-white">{order.shipping_address_line2}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-400">City:</span>{' '}
                      <span className="text-white">{order.shipping_city}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">State:</span>{' '}
                      <span className="text-white">{order.shipping_state}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Postal Code:</span>{' '}
                      <span className="text-white">{order.shipping_postal_code}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Country:</span>{' '}
                      <span className="text-white">{order.shipping_country}</span>
                    </div>
                    {order.shipping_phone && (
                      <div>
                        <span className="text-slate-400">Phone:</span>{' '}
                        <span className="text-white">{order.shipping_phone}</span>
                      </div>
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
                    <div className="text-sm text-white bg-slate-800/50 rounded-lg p-3">
                      {order.admin_notes}
                    </div>
                  </div>
                )}

                {order.notes && (
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Customer Notes</div>
                    <div className="text-sm text-white bg-slate-800/50 rounded-lg p-3">
                      {order.notes}
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="pt-4 border-t border-white/10 space-y-3">
                  {order.status === 'pending' && (
                    <button
                      onClick={() => handleStatusUpdate('processing')}
                      disabled={updatingStatus}
                      className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 rounded-xl text-white font-medium transition-colors"
                    >
                      {updatingStatus ? 'Processing...' : 'Start Processing'}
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
                        onClick={() => handleStatusUpdate('shipped', trackingNumber)}
                        disabled={updatingStatus || !trackingNumber}
                        className="w-full px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-xl text-white font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <Truck className="w-4 h-4" />
                        {updatingStatus ? 'Updating...' : 'Mark as Shipped'}
                      </button>
                    </div>
                  )}
                  {order.status === 'shipped' && (
                    <button
                      onClick={() => handleStatusUpdate('delivered')}
                      disabled={updatingStatus}
                      className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 rounded-xl text-white font-medium transition-colors"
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
                      className="w-full px-4 py-2 bg-red-500/20 hover:bg-red-500/30 disabled:opacity-50 border border-red-500/30 rounded-xl text-red-300 font-medium transition-colors"
                    >
                      Cancel Order
                    </button>
                  )}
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

