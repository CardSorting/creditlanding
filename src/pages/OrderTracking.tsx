/**
 * Order Tracking Page
 * Shows order tracking with status timeline and notes (inspired by Shopify)
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Send,
  Trash2,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { apiGet, apiPost, apiDelete } from '../utils/api';
import { PrintOrder, OrderStatus } from '../services/orders';

interface StatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  previous_status?: OrderStatus | null;
  notes?: string | null;
  tracking_number?: string | null;
  performed_by?: string | null;
  created_at: string;
}

interface OrderNote {
  id: string;
  order_id: string;
  user_id: string;
  note_type: 'customer' | 'admin' | 'system';
  content: string;
  is_internal: boolean;
  created_at: string;
  updated_at: string;
}

interface TrackingData {
  order: PrintOrder;
  statusHistory: StatusHistory[];
  notes: OrderNote[];
}

interface OrderTrackingProps {
  orderId?: string;
}

function OrderTracking({ orderId: orderIdProp }: OrderTrackingProps = {}) {
  const { isAuth, user } = useAuth();
  const router = useRouter();
  // Support both Next.js props and React Router params
  const orderId = orderIdProp || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('orderId') : null) || '';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TrackingData | null>(null);
  const [noteContent, setNoteContent] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuth) {
      router.push('/signin');
      return;
    }

    if (!orderId) {
      router.push('/orders');
      return;
    }

    loadTracking();
  }, [isAuth, navigate, orderId]);

  const loadTracking = async () => {
    try {
      setLoading(true);
      setError(null);
      const trackingData = await apiGet<TrackingData>(`/api/v1/orders/${orderId}/tracking`);
      setData(trackingData);
    } catch (err: any) {
      setError(err.message || 'Failed to load order tracking');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!noteContent.trim() || !orderId) return;

    try {
      setSubmittingNote(true);
      await apiPost(`/api/v1/orders/${orderId}/notes`, {
        content: noteContent.trim(),
        isInternal: false,
      });
      setNoteContent('');
      await loadTracking();
    } catch (err: any) {
      alert(err.message || 'Failed to add note');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?') || !orderId) return;

    try {
      setDeletingNoteId(noteId);
      await apiDelete(`/api/v1/orders/${orderId}/notes/${noteId}`);
      await loadTracking();
    } catch (err: any) {
      alert(err.message || 'Failed to delete note');
    } finally {
      setDeletingNoteId(null);
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-400" />;
      case 'processing':
        return <Package className="w-5 h-5 text-blue-400" />;
      case 'shipped':
        return <Truck className="w-5 h-5 text-indigo-400" />;
      case 'delivered':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Package className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    const labels: Record<OrderStatus, string> = {
      pending: 'Order Placed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };
    return labels[status] || status;
  };

  if (!isAuth) {
    return null;
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
        {/* Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
          <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
        </div>

        {/* Header */}
        <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 h-14 sm:h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0 flex-1">
              <button
                onClick={() => navigate('/orders')}
                className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-900/50 hover:bg-slate-800/50 active:bg-slate-700/50 border border-white/10 hover:border-indigo-500/50 transition-all group touch-manipulation"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
              </button>
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                <div className="relative p-1.5 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl bg-slate-900/50 shadow-lg overflow-hidden border border-white/10 shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 opacity-20"></div>
                  <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 relative z-10" />
                </div>
                <h1 className="text-base sm:text-lg md:text-xl font-display font-bold tracking-tight text-white truncate">
                  Order <span className="text-indigo-400">Tracking</span>
                </h1>
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
          {loading ? (
            <div className="space-y-4">
              <div className="h-64 bg-slate-900/30 rounded-xl animate-pulse" />
            </div>
          ) : error ? (
            <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-red-300">{error}</p>
            </div>
          ) : data ? (
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-sm text-slate-400 mb-1">Order Number</div>
                    <div className="text-lg font-mono text-indigo-400 font-semibold">
                      {data.order.order_number || `#${data.order.id.slice(0, 8)}`}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium border ${
                      data.order.status === 'pending'
                        ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300'
                        : data.order.status === 'processing'
                        ? 'bg-blue-500/20 border-blue-500/30 text-blue-300'
                        : data.order.status === 'shipped'
                        ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300'
                        : data.order.status === 'delivered'
                        ? 'bg-green-500/20 border-green-500/30 text-green-300'
                        : 'bg-red-500/20 border-red-500/30 text-red-300'
                    }`}
                  >
                    {getStatusIcon(data.order.status)}
                    {getStatusLabel(data.order.status)}
                  </span>
                </div>
                {data.order.tracking_number && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="text-sm text-slate-400 mb-1">Tracking Number</div>
                    <div className="text-sm font-mono text-white">{data.order.tracking_number}</div>
                  </div>
                )}
              </div>

              {/* Status Timeline */}
              <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                <h2 className="text-lg font-semibold text-white mb-6">Order Status Timeline</h2>
                <div className="space-y-4">
                  {data.statusHistory.map((history, index) => (
                    <div key={history.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                            index === data.statusHistory.length - 1
                              ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                              : 'bg-slate-800/50 border-slate-600 text-slate-400'
                          }`}
                        >
                          {getStatusIcon(history.status)}
                        </div>
                        {index < data.statusHistory.length - 1 && (
                          <div className="w-0.5 h-full bg-slate-700 mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between mb-1">
                          <div className="font-medium text-white">{getStatusLabel(history.status)}</div>
                          <div className="text-xs text-slate-400">
                            {new Date(history.created_at).toLocaleString()}
                          </div>
                        </div>
                        {history.notes && (
                          <div className="text-sm text-slate-400 mt-1">{history.notes}</div>
                        )}
                        {history.tracking_number && (
                          <div className="text-sm text-indigo-400 mt-1 font-mono">
                            Tracking: {history.tracking_number}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Notes */}
              <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Order Notes
                </h2>

                {/* Add Note Form */}
                <div className="mb-6">
                  <textarea
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Add a note or question about this order..."
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 resize-none mb-2"
                    maxLength={5000}
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={!noteContent.trim() || submittingNote}
                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-medium transition-colors flex items-center gap-2"
                  >
                    {submittingNote ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Add Note
                      </>
                    )}
                  </button>
                </div>

                {/* Notes List */}
                {data.notes.length === 0 ? (
                  <p className="text-slate-400 text-sm">No notes yet</p>
                ) : (
                  <div className="space-y-4">
                    {data.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-4 bg-slate-800/50 rounded-xl border border-white/10"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs px-2 py-1 rounded ${
                                note.note_type === 'admin'
                                  ? 'bg-blue-500/20 text-blue-300'
                                  : note.note_type === 'system'
                                  ? 'bg-slate-500/20 text-slate-300'
                                  : 'bg-indigo-500/20 text-indigo-300'
                              }`}
                            >
                              {note.note_type === 'admin' ? 'Admin' : note.note_type === 'system' ? 'System' : 'You'}
                            </span>
                            {note.is_internal && (
                              <span className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-300">
                                Internal
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400">
                              {new Date(note.created_at).toLocaleString()}
                            </span>
                            {(note.user_id === user?.id || user?.role === 'admin') && (
                              <button
                                onClick={() => handleDeleteNote(note.id)}
                                disabled={deletingNoteId === note.id}
                                className="p-1 hover:bg-red-500/20 rounded text-red-400 transition-colors disabled:opacity-50"
                              >
                                {deletingNoteId === note.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-slate-300 whitespace-pre-wrap">{note.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default OrderTracking;

