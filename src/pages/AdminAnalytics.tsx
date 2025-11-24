/**
 * Admin Analytics Page
 * Comprehensive analytics and reporting dashboard
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { RefreshCw } from 'lucide-react';
import { getOrderAnalytics } from '../services/orders';
import { AnalyticsDashboard } from '../components/admin/AnalyticsDashboard';

function AdminAnalytics() {
  const { user, isAuth } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      router.push('/');
      return;
    }
    loadAnalytics();
  }, [isAuth, user, navigate]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const analyticsData = await getOrderAnalytics();
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Analytics & Reports
          </h1>
          <p className="text-slate-400">Comprehensive insights into your order performance</p>
        </div>
        <button
          onClick={loadAnalytics}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 active:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-medium text-sm transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Analytics Content */}
      {analytics ? (
        <AnalyticsDashboard analytics={analytics} loading={loading} />
      ) : (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-48 bg-slate-900/40 rounded-2xl animate-pulse border border-white/10" />
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminAnalytics;

