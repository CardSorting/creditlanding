/**
 * Analytics Dashboard Component
 * Displays order analytics with charts and metrics
 */

import { BarChart3, TrendingUp, Package, Clock } from 'lucide-react';
import { OrderAnalytics } from '../../services/orders';

interface AnalyticsDashboardProps {
  analytics: OrderAnalytics;
  loading?: boolean;
}

export function AnalyticsDashboard({ analytics, loading }: AnalyticsDashboardProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-48 bg-slate-900/30 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  const maxStatusCount = Math.max(...Object.values(analytics.ordersByStatus));
  const maxMonthCount = analytics.ordersByMonth.length > 0
    ? Math.max(...analytics.ordersByMonth.map(m => m.count))
    : 0;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5 text-indigo-400" />
            <div className="text-sm text-slate-400">Total Orders</div>
          </div>
          <div className="text-3xl font-bold text-white">{analytics.totalOrders}</div>
        </div>

        <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
            <div className="text-sm text-slate-400">Fulfillment Rate</div>
          </div>
          <div className="text-3xl font-bold text-green-300">
            {analytics.fulfillmentRate.toFixed(1)}%
          </div>
        </div>

        <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-blue-400" />
            <div className="text-sm text-slate-400">Avg Fulfillment Time</div>
          </div>
          <div className="text-3xl font-bold text-blue-300">
            {analytics.averageFulfillmentTime.toFixed(1)} days
          </div>
        </div>

        <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-5 h-5 text-red-400" />
            <div className="text-sm text-slate-400">Cancellation Rate</div>
          </div>
          <div className="text-3xl font-bold text-red-300">
            {analytics.cancellationRate.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Orders by Status Chart */}
      <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Orders by Status
        </h3>
        <div className="space-y-4">
          {Object.entries(analytics.ordersByStatus).map(([status, count]) => {
            const percentage = maxStatusCount > 0 ? (count / maxStatusCount) * 100 : 0;
            return (
              <div key={status} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-300 capitalize">
                    {status}
                  </span>
                  <span className="text-sm font-bold text-white">{count}</span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      status === 'pending'
                        ? 'bg-yellow-500'
                        : status === 'processing'
                        ? 'bg-blue-500'
                        : status === 'shipped'
                        ? 'bg-indigo-500'
                        : status === 'delivered'
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Orders by Month Chart */}
      {analytics.ordersByMonth.length > 0 && (
        <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Orders by Month</h3>
          <div className="space-y-4">
            {analytics.ordersByMonth.map((month) => {
              const percentage = maxMonthCount > 0 ? (month.count / maxMonthCount) * 100 : 0;
              return (
                <div key={month.month} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">
                      {new Date(month.month + '-01').toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="text-sm font-bold text-white">{month.count}</span>
                  </div>
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Design Sets */}
      {analytics.topDesignSets.length > 0 && (
        <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Top Design Sets</h3>
          <div className="space-y-3">
            {analytics.topDesignSets.map((designSet, index) => (
              <div
                key={designSet.designSetId}
                className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-sm font-bold text-indigo-300">
                    {index + 1}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">
                      {designSet.designSetName || 'Unknown'}
                    </div>
                    <div className="text-xs text-slate-400">{designSet.designSetId.slice(0, 8)}...</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-indigo-300">
                  {designSet.orderCount} orders
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

