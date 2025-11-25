/**
 * Packing List Viewer Component
 * Displays and downloads order packing lists for warehouse/shipping
 */

'use client';

import { useState } from 'react';
import { Package, Download, Eye, Printer } from 'lucide-react';
import { getOrderPackingListHTML, getOrderPackingListPDF } from '../../services/orders';

interface PackingListViewerProps {
  orderId: string;
}

export function PackingListViewer({ orderId }: PackingListViewerProps) {
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const loadPackingListHTML = async () => {
    setLoading(true);
    try {
      const html = await getOrderPackingListHTML(orderId);
      setHtmlContent(html);
      setShowPreview(true);
    } catch (err: any) {
      alert(err.message || 'Failed to load packing list');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setLoading(true);
    try {
      const blob = await getOrderPackingListPDF(orderId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `packing-list-${orderId}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || 'Failed to download packing list');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintPDF = () => {
    if (!htmlContent) {
      alert('Please preview the packing list first');
      return;
    }
    
    // Open print dialog which allows saving as PDF
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Package className="w-5 h-5 text-slate-400" />
        <h3 className="text-lg font-semibold text-white">Packing List</h3>
      </div>

      <p className="text-sm text-slate-400 mb-4">
        Generate a professional packing list for warehouse operations. This comprehensive document ensures accurate order fulfillment, quality control, and proper shipment preparation. Includes detailed item verification checklist and shipping destination information.
      </p>

      <div className="flex gap-3 flex-wrap">
        <button
          onClick={loadPackingListHTML}
          disabled={loading}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          {loading ? 'Generating...' : 'Preview Packing List'}
        </button>
        <button
          onClick={handleDownloadPDF}
          disabled={loading}
          className="px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {loading ? 'Preparing...' : 'Download HTML'}
        </button>
        {htmlContent && (
          <button
            onClick={handlePrintPDF}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Print to PDF
          </button>
        )}
      </div>
      {htmlContent && (
        <p className="text-xs text-slate-500 mt-2">
          💡 Tip: Use "Print to PDF" button or download HTML and open in browser, then use browser's print function (Ctrl+P / Cmd+P) to save as PDF
        </p>
      )}

      {showPreview && htmlContent && (
        <div className="mt-4 border border-white/10 rounded-xl overflow-hidden">
          <div className="bg-slate-800/50 border-b border-white/10 p-3 flex items-center justify-between">
            <span className="text-sm font-medium text-white">Packing List Preview - Warehouse Document</span>
            <button
              onClick={() => setShowPreview(false)}
              className="text-slate-400 hover:text-white transition-colors text-xl leading-none"
            >
              ×
            </button>
          </div>
          <div className="bg-white p-6 max-h-96 overflow-y-auto">
            <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
          </div>
        </div>
      )}
    </div>
  );
}

