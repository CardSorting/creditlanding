/**
 * Order Tracking Timeline Component
 * Displays order status history as a timeline
 */

import { Clock, CheckCircle2, Truck, XCircle, RefreshCw, Package } from 'lucide-react';
import { OrderStatusHistory, OrderStatus } from '../../services/orders';

interface OrderTrackingTimelineProps {
  statusHistory: OrderStatusHistory[];
  currentStatus: OrderStatus;
}

export function OrderTrackingTimeline({ statusHistory, currentStatus }: OrderTrackingTimelineProps) {
  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5" />;
      case 'processing':
        return <RefreshCw className="w-5 h-5" />;
      case 'shipped':
        return <Truck className="w-5 h-5" />;
      case 'delivered':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-400';
      case 'processing':
        return 'text-blue-400';
      case 'shipped':
        return 'text-indigo-400';
      case 'delivered':
        return 'text-green-400';
      case 'cancelled':
        return 'text-red-400';
      default:
        return 'text-slate-400';
    }
  };

  const getStatusBgColor = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 border-yellow-500/30';
      case 'processing':
        return 'bg-blue-500/20 border-blue-500/30';
      case 'shipped':
        return 'bg-indigo-500/20 border-indigo-500/30';
      case 'delivered':
        return 'bg-green-500/20 border-green-500/30';
      case 'cancelled':
        return 'bg-red-500/20 border-red-500/30';
      default:
        return 'bg-slate-500/20 border-slate-500/30';
    }
  };

  // Sort by date descending (most recent first)
  const sortedHistory = [...statusHistory].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white mb-4">Status History</h3>
      
      {sortedHistory.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No status history available</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-white/10" />
          
          <div className="space-y-6">
            {sortedHistory.map((entry, index) => (
              <div key={entry.id} className="relative flex gap-4">
                {/* Timeline dot */}
                <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 ${getStatusBgColor(entry.status)} ${getStatusColor(entry.status)}`}>
                  {getStatusIcon(entry.status)}
                </div>
                
                {/* Content */}
                <div className="flex-1 pb-6">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-semibold capitalize ${getStatusColor(entry.status)}`}>
                          {entry.status}
                        </span>
                        {entry.previous_status && (
                          <>
                            <span className="text-slate-500">from</span>
                            <span className="text-sm text-slate-400 capitalize">
                              {entry.previous_status}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(entry.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  {entry.tracking_number && (
                    <div className="mb-2">
                      <span className="text-xs text-slate-400">Tracking:</span>
                      <span className="text-sm text-white font-mono ml-2">
                        {entry.tracking_number}
                      </span>
                    </div>
                  )}
                  
                  {entry.notes && (
                    <div className="mt-2 p-3 bg-slate-800/50 rounded-lg">
                      <p className="text-sm text-slate-300">{entry.notes}</p>
                    </div>
                  )}
                  
                  <div className="text-xs text-slate-500 mt-2">
                    Performed by: {entry.performed_by === 'system' ? 'System' : entry.performed_by}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

