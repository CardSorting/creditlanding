/**
 * Admin Reports Page
 * Generate and view reports
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { FileText, Download, RefreshCw, TrendingUp, Package, DollarSign, Clock } from 'lucide-react';
import { getOrderAnalytics, getOrderTrends, exportOrders, OrderAnalytics, OrderTrends } from '../services/orders';
import { StatusMessage } from '../components/common/StatusMessage';

function AdminReports() {
  const { user, isAuth } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<OrderAnalytics | null>(null);
  const [_trends, setTrends] = useState<OrderTrends | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      router.push('/');
      return;
    }
    loadReports();
  }, [isAuth, user, router, dateRange]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const endDate = new Date().toISOString();
      const startDate = dateRange === 'all' 
        ? undefined 
        : new Date(Date.now() - (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90) * 24 * 60 * 60 * 1000).toISOString();

      const [analyticsData, trendsData] = await Promise.all([
        getOrderAnalytics({ startDate, endDate }),
        getOrderTrends(dateRange === 'all' ? undefined : (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90)),
      ]);

      setAnalytics(analyticsData);
      setTrends(trendsData);
    } catch (err: any) {
      console.error('Failed to load reports:', err);
      setStatus({ type: 'error', text: err?.message || 'Failed to load reports' });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      setExporting(true);
      setStatus(null);
      
      const endDate = new Date().toISOString();
      const startDate = dateRange === 'all' 
        ? undefined 
        : new Date(Date.now() - (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90) * 24 * 60 * 60 * 1000).toISOString();

      const blob = await exportOrders(format, {
        dateFrom: startDate,
        dateTo: endDate,
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-report-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setStatus({ type: 'success', text: `Report exported successfully as ${format.toUpperCase()}` });
    } catch (err: any) {
      setStatus({ type: 'error', text: err?.message || 'Failed to export report' });
    } finally {
      setExporting(false);
    }
  };

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Reports
          </h1>
          <p className="text-slate-400">Generate and view detailed order reports</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as '7d' | '30d' | '90d' | 'all')}
            className="px-4 py-2 rounded-xl bg-slate-800/60 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
          <button
            onClick={loadReports}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-medium text-sm transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Status Message */}
      {status && (
        <div className="mb-6">
          <StatusMessage
            type={status.type}
            text={status.text}
            onDismiss={() => setStatus(null)}
          />
        </div>
      )}

      {/* Export Actions */}
      <div className="mb-6 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <FileText className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Export Reports</h3>
              <p className="text-xs text-slate-400">Download order data for analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleExport('csv')}
              disabled={exporting || loading}
              className="px-4 py-2 rounded-xl bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 text-green-300 hover:text-green-200 font-medium text-sm transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              onClick={() => handleExport('json')}
              disabled={exporting || loading}
              className="px-4 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 hover:text-purple-200 font-medium text-sm transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </button>
          </div>
        </div>
      </div>

      {/* Reports Content */}
      {loading ? (
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 bg-slate-900/40 rounded-2xl animate-pulse border border-white/10" />
          ))}
        </div>
      ) : analytics ? (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <ReportCard
              title="Total Orders"
              value={analytics.totalOrders}
              icon={<Package className="w-5 h-5" />}
              color="indigo"
            />
            <ReportCard
              title="Total Revenue"
              value={`$${analytics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              icon={<DollarSign className="w-5 h-5" />}
              color="green"
            />
            <ReportCard
              title="Avg Order Value"
              value={`$${analytics.averageOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              icon={<TrendingUp className="w-5 h-5" />}
              color="blue"
            />
            <ReportCard
              title="Avg Fulfillment"
              value={`${analytics.averageFulfillmentTime.toFixed(1)} days`}
              icon={<Clock className="w-5 h-5" />}
              color="amber"
            />
          </div>

          {/* Order Status Breakdown */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
              <h2 className="text-base font-semibold text-white">Orders by Status</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {Object.entries(analytics.ordersByStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300 capitalize">{status}</span>
                    <div className="flex items-center gap-4">
                      <div className="w-48 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          style={{ width: `${(count / analytics.totalOrders) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-white w-16 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Monthly Trends */}
          {analytics.ordersByMonth.length > 0 && (
            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
                <h2 className="text-base font-semibold text-white">Monthly Trends</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {analytics.ordersByMonth.slice(-6).map((month) => (
                    <div key={month.month} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-300">{month.month}</span>
                      <div className="flex items-center gap-6">
                        <span className="text-sm text-slate-400">{month.count} orders</span>
                        <span className="text-sm font-semibold text-green-400">
                          ${month.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Top Design Sets */}
          {analytics.topDesignSets.length > 0 && (
            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
                <h2 className="text-base font-semibold text-white">Top Design Sets</h2>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  {analytics.topDesignSets.slice(0, 5).map((set, index) => (
                    <div key={set.designSetId} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-indigo-400 w-6">#{index + 1}</span>
                        <span className="text-sm font-medium text-slate-300">{set.designSetName || 'Unnamed Set'}</span>
                      </div>
                      <span className="text-sm font-semibold text-white">{set.orderCount} orders</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
            <FileText className="w-8 h-8 text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No Data Available</h3>
          <p className="text-slate-400">No order data found for the selected time period</p>
        </div>
      )}
    </div>
  );
}

function ReportCard({ title, value, icon, color }: { title: string; value: string | number; icon: React.ReactNode; color: 'indigo' | 'green' | 'blue' | 'amber' }) {
  const colorClasses = {
    indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300',
    green: 'bg-green-500/10 border-green-500/20 text-green-300',
    blue: 'bg-blue-500/10 border-blue-500/20 text-blue-300',
    amber: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
  };

  return (
    <div className={`bg-slate-900/40 backdrop-blur-xl border ${colorClasses[color]} rounded-2xl shadow-xl shadow-black/20 p-6`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-400">{title}</span>
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
}

export default AdminReports;

