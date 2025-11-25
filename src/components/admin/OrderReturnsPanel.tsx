/**
 * Order Returns Panel Component
 * Manages order returns and refunds
 */

'use client';

import { useState, useEffect } from 'react';
import { RotateCcw, Plus, CheckCircle2, XCircle, Clock } from 'lucide-react';
import {
  OrderReturn,
  getOrderReturns,
  createReturn,
  updateReturn,
  cancelReturn,
  CreateReturnInput,
  UpdateReturnInput,
} from '../../services/orders';

interface OrderReturnsPanelProps {
  orderId: string;
  isAdmin?: boolean;
}

export function OrderReturnsPanel({ orderId, isAdmin = false }: OrderReturnsPanelProps) {
  const [returns, setReturns] = useState<OrderReturn[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newReturn, setNewReturn] = useState({ reason: '', notes: '' });

  useEffect(() => {
    loadReturns();
  }, [orderId]);

  const loadReturns = async () => {
    try {
      setLoading(true);
      const data = await getOrderReturns(orderId);
      setReturns(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load returns:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReturn = async () => {
    if (!newReturn.reason.trim()) return;

    try {
      const input: CreateReturnInput = {
        reason: newReturn.reason.trim(),
        notes: newReturn.notes.trim() || undefined,
      };
      await createReturn(orderId, input);
      setNewReturn({ reason: '', notes: '' });
      setShowCreateForm(false);
      await loadReturns();
    } catch (err: any) {
      alert(err.message || 'Failed to create return request');
    }
  };

  const handleUpdateReturn = async (returnId: string, status: 'approved' | 'rejected', notes?: string) => {
    if (!isAdmin) return;

    try {
      const input: UpdateReturnInput = {
        status,
        notes,
      };
      await updateReturn(returnId, input);
      await loadReturns();
    } catch (err: any) {
      alert(err.message || 'Failed to update return');
    }
  };

  const handleCancelReturn = async (returnId: string) => {
    if (!confirm('Are you sure you want to cancel this return request?')) return;

    try {
      await cancelReturn(returnId);
      await loadReturns();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel return');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-slate-400" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-500/10 border-green-500/30 text-green-300';
      case 'rejected':
        return 'bg-red-500/10 border-red-500/30 text-red-300';
      case 'cancelled':
        return 'bg-slate-500/10 border-slate-500/30 text-slate-300';
      default:
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <RotateCcw className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Returns</h3>
        </div>
        {!isAdmin && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Request Return
          </button>
        )}
      </div>

      {/* Create Return Form */}
      {showCreateForm && (
        <div className="bg-slate-800/50 border border-white/10 rounded-xl p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Return Reason *
            </label>
            <select
              value={newReturn.reason}
              onChange={(e) => setNewReturn({ ...newReturn, reason: e.target.value })}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500/50"
            >
              <option value="">Select a reason</option>
              <option value="defective">Defective Product</option>
              <option value="wrong_item">Wrong Item</option>
              <option value="not_as_described">Not as Described</option>
              <option value="damaged">Damaged in Shipping</option>
              <option value="changed_mind">Changed Mind</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Additional Notes
            </label>
            <textarea
              value={newReturn.notes}
              onChange={(e) => setNewReturn({ ...newReturn, notes: e.target.value })}
              placeholder="Provide additional details..."
              rows={3}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowCreateForm(false);
                setNewReturn({ reason: '', notes: '' });
              }}
              className="flex-1 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateReturn}
              disabled={!newReturn.reason.trim()}
              className="flex-1 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors"
            >
              Submit Request
            </button>
          </div>
        </div>
      )}

      {/* Returns List */}
      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading returns...</p>
        </div>
      ) : returns.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <RotateCcw className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No return requests</p>
        </div>
      ) : (
        <div className="space-y-3">
          {returns.map((returnRequest) => (
            <div
              key={returnRequest.id}
              className={`p-4 border rounded-xl ${getStatusColor(returnRequest.status)}`}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  {getStatusIcon(returnRequest.status)}
                  <span className="text-sm font-semibold capitalize">{returnRequest.status}</span>
                </div>
                <div className="text-xs text-slate-400">
                  {new Date(returnRequest.created_at).toLocaleString()}
                </div>
              </div>

              <div className="mb-3">
                <div className="text-xs text-slate-400 mb-1">Reason</div>
                <div className="text-sm text-white capitalize">{returnRequest.reason}</div>
              </div>

              {returnRequest.notes && (
                <div className="mb-3">
                  <div className="text-xs text-slate-400 mb-1">Notes</div>
                  <div className="text-sm text-white">{returnRequest.notes}</div>
                </div>
              )}

              {/* Admin Actions */}
              {isAdmin && returnRequest.status === 'pending' && (
                <div className="flex gap-2 pt-3 border-t border-white/10">
                  <button
                    onClick={() => {
                      const notes = prompt('Add admin notes (optional):');
                      handleUpdateReturn(returnRequest.id, 'approved', notes || undefined);
                    }}
                    className="flex-1 px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg text-sm font-medium text-green-300 transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      const notes = prompt('Add rejection reason (optional):');
                      handleUpdateReturn(returnRequest.id, 'rejected', notes || undefined);
                    }}
                    className="flex-1 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-sm font-medium text-red-300 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}

              {/* Cancel Action */}
              {returnRequest.status === 'pending' && (
                <div className="pt-3 border-t border-white/10">
                  <button
                    onClick={() => handleCancelReturn(returnRequest.id)}
                    className="w-full px-3 py-1.5 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    Cancel Request
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

