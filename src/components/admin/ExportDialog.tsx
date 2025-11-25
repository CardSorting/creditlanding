/**
 * Export Dialog Component
 * Allows exporting orders in CSV or JSON format
 */

'use client';

import { useState } from 'react';
import { X, Download, FileText } from 'lucide-react';
import { exportOrders, SearchFilters } from '../../services/orders';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filters?: SearchFilters;
}

export function ExportDialog({ isOpen, onClose, filters }: ExportDialogProps) {
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const blob = await exportOrders(format, filters);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to export orders');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-50 w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Download className="w-5 h-5" />
              Export Orders
            </h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Export Format
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setFormat('csv')}
                  className={`p-4 border-2 rounded-xl transition-all flex flex-col items-center gap-2 ${
                    format === 'csv'
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <FileText className="w-6 h-6 text-slate-400" />
                  <span className="text-sm font-medium text-slate-300">CSV</span>
                  <span className="text-xs text-slate-500">Spreadsheet</span>
                </button>
                <button
                  onClick={() => setFormat('json')}
                  className={`p-4 border-2 rounded-xl transition-all flex flex-col items-center gap-2 ${
                    format === 'json'
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <FileText className="w-6 h-6 text-slate-400" />
                  <span className="text-sm font-medium text-slate-300">JSON</span>
                  <span className="text-xs text-slate-500">API Data</span>
                </button>
              </div>
            </div>

            {filters && Object.keys(filters).length > 0 && (
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-xs text-slate-400 mb-1">Current filters will be applied</p>
                <p className="text-sm text-slate-300">
                  {Object.entries(filters).filter(([_, v]) => v !== undefined && v !== null).length} filter(s) active
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-xl text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-xl text-sm font-medium text-white transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Export
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

