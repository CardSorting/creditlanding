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
      {/* Key Metrics Section */}
      <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Key Performance Metrics</h2>
              <p className="text-xs text-slate-400">Overview of order fulfillment performance</p>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 backdrop-blur-xl border border-indigo-500/20 rounded-xl p-5 hover:border-indigo-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-indigo-500/20">
                  <Package className="w-5 h-5 text-indigo-300" />
                </div>
                <div className="text-sm font-medium text-slate-300">Total Orders</div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{analytics.totalOrders}</div>
              <div className="text-xs text-slate-400">All time orders</div>
            </div>

            <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-xl border border-green-500/20 rounded-xl p-5 hover:border-green-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-green-500/20">
                  <TrendingUp className="w-5 h-5 text-green-300" />
                </div>
                <div className="text-sm font-medium text-slate-300">Fulfillment Rate</div>
              </div>
              <div className="text-3xl font-bold text-green-300 mb-1">
                {analytics.fulfillmentRate.toFixed(1)}%
              </div>
              <div className="text-xs text-slate-400">Successfully delivered</div>
            </div>

            <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-xl border border-blue-500/20 rounded-xl p-5 hover:border-blue-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-blue-500/20">
                  <Clock className="w-5 h-5 text-blue-300" />
                </div>
                <div className="text-sm font-medium text-slate-300">Avg Fulfillment Time</div>
              </div>
              <div className="text-3xl font-bold text-blue-300 mb-1">
                {analytics.averageFulfillmentTime.toFixed(1)} days
              </div>
              <div className="text-xs text-slate-400">Average processing time</div>
            </div>

            <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-xl border border-red-500/20 rounded-xl p-5 hover:border-red-500/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-red-500/20">
                  <BarChart3 className="w-5 h-5 text-red-300" />
                </div>
                <div className="text-sm font-medium text-slate-300">Cancellation Rate</div>
              </div>
              <div className="text-3xl font-bold text-red-300 mb-1">
                {analytics.cancellationRate.toFixed(1)}%
              </div>
              <div className="text-xs text-slate-400">Cancelled orders</div>
            </div>
          </div>
        </div>
      </section>

      {/* Orders by Status Chart */}
      <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <BarChart3 className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Orders by Status</h3>
              <p className="text-xs text-slate-400">Distribution across order statuses</p>
            </div>
          </div>
        </div>
        <div className="p-6">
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
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5">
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
      </section>

      {/* Orders by Month Chart */}
      {analytics.ordersByMonth.length > 0 && (
        <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Orders by Month</h3>
                <p className="text-xs text-slate-400">Monthly order trends</p>
              </div>
            </div>
          </div>
          <div className="p-6">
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
                    <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5">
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
        </section>
      )}

      {/* Top Design Sets */}
      {analytics.topDesignSets.length > 0 && (
        <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <Package className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Top Design Sets</h3>
                <p className="text-xs text-slate-400">Most popular design sets</p>
              </div>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {analytics.topDesignSets.map((designSet, index) => (
                <div
                  key={designSet.designSetId}
                  className="flex items-center justify-between p-4 bg-gradient-to-br from-slate-800/60 to-slate-800/40 rounded-xl border border-white/10 hover:border-white/20 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-sm font-bold text-indigo-300">
                      {index + 1}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">
                        {designSet.designSetName || 'Unknown'}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">{designSet.designSetId.slice(0, 8)}...</div>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-indigo-300">
                    {designSet.orderCount} {designSet.orderCount === 1 ? 'order' : 'orders'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

