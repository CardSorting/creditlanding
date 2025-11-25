/**
 * Enhanced Order Detail Modal Component
 * Displays order details with tabs for Notes, History, Returns, etc.
 */

'use client';

import { useState, useEffect } from 'react';
import { X, FileText, MessageSquare, Clock, RotateCcw, Package, Truck, Tag, Gift, Mail } from 'lucide-react';
import { PrintOrder, OrderStatus, OrderTracking, getOrderTracking } from '../../services/orders';
import { OrderNotesPanel } from './OrderNotesPanel';
import { OrderTrackingTimeline } from './OrderTrackingTimeline';
import { OrderReturnsPanel } from './OrderReturnsPanel';
import { ShippingLabelGenerator } from './ShippingLabelGenerator';
import { InvoiceViewer } from './InvoiceViewer';
import { OrderMetadataPanel } from './OrderMetadataPanel';
import { GiftMessagePanel } from './GiftMessagePanel';
import { CommunicationHistoryPanel } from './CommunicationHistoryPanel';

interface OrderDetailModalProps {
  order: PrintOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdate: (orderId: string, status: OrderStatus, trackingNumber?: string) => void;
  updatingStatus: string | null;
}

type Tab = 'details' | 'notes' | 'history' | 'returns' | 'shipping' | 'invoice' | 'metadata' | 'gift' | 'communication';

export function OrderDetailModal({
  order,
  isOpen,
  onClose,
  onStatusUpdate,
  updatingStatus,
}: OrderDetailModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>('details');
  const [trackingData, setTrackingData] = useState<OrderTracking | null>(null);
  const [loadingTracking, setLoadingTracking] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');

  useEffect(() => {
    if (order && isOpen) {
      loadTrackingData();
      setTrackingNumber(order.tracking_number || '');
    }
  }, [order?.id, isOpen]);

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

  if (!isOpen || !order) return null;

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-white/10 p-4 sm:p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-white">
              Order {order.order_number || order.id.slice(0, 8)}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Created {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-white/10 px-4 sm:px-6">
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
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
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
                      className="w-full px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-xl text-white font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Truck className="w-4 h-4" />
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
                // Optionally update order status or refresh
                console.log('Label generated with tracking:', trackingNumber);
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
      </div>
    </div>
  );
}

