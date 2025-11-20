/**
 * Bulk Actions Bar Component
 * Displays bulk action controls when orders are selected
 */

import { useState } from 'react';
import { CheckCircle2, Trash2, RefreshCw } from 'lucide-react';
import { OrderStatus, BulkOperation, BulkOperationResult } from '../../services/orders';

interface BulkActionsBarProps {
  selectedCount: number;
  selectedOrderIds: string[];
  onBulkAction: (operation: BulkOperation) => Promise<BulkOperationResult>;
  onClearSelection: () => void;
  onRefresh: () => void;
}

export function BulkActionsBar({
  selectedCount,
  selectedOrderIds,
  onBulkAction,
  onClearSelection,
  onRefresh,
}: BulkActionsBarProps) {
  const [loading, setLoading] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const handleBulkStatusUpdate = async (status: OrderStatus) => {
    if (!confirm(`Update ${selectedCount} orders to ${status}?`)) return;
    
    setLoading(true);
    try {
      const result = await onBulkAction({
        operation: 'update_status',
        orderIds: selectedOrderIds,
        params: { status },
      });
      
      alert(`Updated ${result.success} orders. ${result.failed} failed.`);
      if (result.errors.length > 0) {
        console.error('Bulk operation errors:', result.errors);
      }
      
      onRefresh();
      onClearSelection();
    } catch (err: any) {
      alert(err.message || 'Failed to update orders');
    } finally {
      setLoading(false);
      setShowStatusMenu(false);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedCount} orders? This action cannot be undone.`)) return;
    
    setLoading(true);
    try {
      const result = await onBulkAction({
        operation: 'delete',
        orderIds: selectedOrderIds,
      });
      
      alert(`Deleted ${result.success} orders. ${result.failed} failed.`);
      if (result.errors.length > 0) {
        console.error('Bulk operation errors:', result.errors);
      }
      
      onRefresh();
      onClearSelection();
    } catch (err: any) {
      alert(err.message || 'Failed to delete orders');
    } finally {
      setLoading(false);
    }
  };

  if (selectedCount === 0) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-500/10 via-indigo-500/5 to-indigo-500/10 border border-indigo-500/30 rounded-xl p-4 shadow-lg shadow-indigo-500/10">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
            <CheckCircle2 className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <span className="text-sm font-semibold text-white block">
              {selectedCount} {selectedCount === 1 ? 'order' : 'orders'} selected
            </span>
            <button
              onClick={onClearSelection}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors mt-0.5"
            >
              Clear selection
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              disabled={loading}
              className="px-4 py-2.5 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 rounded-lg text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm hover:shadow-md hover:shadow-indigo-500/20"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Update Status
            </button>
            
            {showStatusMenu && (
              <div className="absolute top-full left-0 mt-2 bg-slate-900 border border-white/10 rounded-lg shadow-xl z-50 min-w-[150px] overflow-hidden">
                {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleBulkStatusUpdate(status)}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors capitalize border-b border-white/5 last:border-0"
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleBulkDelete}
            disabled={loading}
            className="px-4 py-2.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-sm font-medium text-red-300 hover:text-red-200 transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm hover:shadow-md hover:shadow-red-500/20"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {showStatusMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowStatusMenu(false)}
        />
      )}
    </div>
  );
}

