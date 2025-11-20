/**
 * Invoice Viewer Component
 * Displays and downloads order invoices
 */

import { useState, useEffect } from 'react';
import { FileText, Download, Mail, Eye } from 'lucide-react';
import { getOrderInvoiceHTML, getOrderInvoicePDF } from '../../services/orders';

interface InvoiceViewerProps {
  orderId: string;
}

export function InvoiceViewer({ orderId }: InvoiceViewerProps) {
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const loadInvoiceHTML = async () => {
    setLoading(true);
    try {
      const html = await getOrderInvoiceHTML(orderId);
      setHtmlContent(html);
      setShowPreview(true);
    } catch (err: any) {
      alert(err.message || 'Failed to load invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setLoading(true);
    try {
      const blob = await getOrderInvoicePDF(orderId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || 'Failed to download invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-slate-400" />
        <h3 className="text-lg font-semibold text-white">Invoice</h3>
      </div>

      <div className="flex gap-3">
        <button
          onClick={loadInvoiceHTML}
          disabled={loading}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          {loading ? 'Loading...' : 'View Invoice'}
        </button>
        <button
          onClick={handleDownloadPDF}
          disabled={loading}
          className="px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Download PDF
        </button>
      </div>

      {showPreview && htmlContent && (
        <div className="mt-4 border border-white/10 rounded-xl overflow-hidden">
          <div className="bg-slate-800/50 border-b border-white/10 p-3 flex items-center justify-between">
            <span className="text-sm font-medium text-white">Invoice Preview</span>
            <button
              onClick={() => setShowPreview(false)}
              className="text-slate-400 hover:text-white transition-colors"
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

