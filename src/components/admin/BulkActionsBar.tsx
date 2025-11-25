/**
 * Bulk Actions Bar Component
 * Displays bulk action controls when orders are selected
 * Floating sticky bar design
 */

'use client';

import { useState, useEffect } from 'react';
import { Trash2, RefreshCw, X } from 'lucide-react';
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
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (selectedCount > 0) {
      setIsVisible(true);
    } else {
      const timer = setTimeout(() => setIsVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [selectedCount]);

  const handleBulkStatusUpdate = async (status: OrderStatus) => {
    if (!confirm(`Update ${selectedCount} orders to ${status}?`)) return;
    
    setLoading(true);
    try {
      const result = await onBulkAction({
        operation: 'update_status',
        orderIds: selectedOrderIds,
        params: { status },
      });
      
      // Show toast/notification here in real app
      console.log(`Updated ${result.success} orders`);
      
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
      
      console.log(`Deleted ${result.success} orders`);
      
      onRefresh();
      onClearSelection();
    } catch (err: any) {
      alert(err.message || 'Failed to delete orders');
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible && selectedCount === 0) return null;

  return (
    <div 
      className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 transform ${
        selectedCount > 0 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-zinc-900 text-white rounded-full shadow-xl border border-zinc-700 px-6 py-3 flex items-center gap-6 min-w-[320px]">
        <div className="flex items-center gap-3 pr-4 border-r border-zinc-700">
          <div className="bg-zinc-800 p-1 rounded-full">
            <span className="text-sm font-semibold w-5 h-5 flex items-center justify-center">
              {selectedCount}
            </span>
          </div>
          <span className="text-sm font-medium text-zinc-300">Selected</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              disabled={loading}
              className="px-3 py-1.5 hover:bg-zinc-800 rounded-md text-sm font-medium text-zinc-200 transition-colors flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Update Status
            </button>
            
            {showStatusMenu && (
              <div className="absolute bottom-full left-0 mb-2 bg-white text-gray-900 border border-gray-200 rounded-lg shadow-lg overflow-hidden min-w-[150px]">
                {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleBulkStatusUpdate(status)}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 capitalize"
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
            className="px-3 py-1.5 hover:bg-red-900/30 text-red-400 hover:text-red-300 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>

        <button 
          onClick={onClearSelection}
          className="ml-auto p-1 hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-zinc-300"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
