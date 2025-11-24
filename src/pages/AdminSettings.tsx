/**
 * Admin Settings Page
 * System configuration and settings
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Settings as SettingsIcon, Server, Activity, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiGet } from '../utils/api';

interface SystemHealth {
  status: string;
  timestamp: string;
  environment: string;
  version: string;
}

interface LogLevel {
  level: string;
  format?: string;
}

function AdminSettings() {
  const { user, isAuth } = useAuth();
  const router = useRouter();
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [logLevel, setLogLevel] = useState<LogLevel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      router.push('/');
      return;
    }
    loadSettings();
  }, [isAuth, user, router]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [healthData, logLevelData] = await Promise.all([
        apiGet<SystemHealth>('/api/v1/admin/health'),
        apiGet<LogLevel>('/api/v1/admin/log-level'),
      ]);

      setHealth(healthData);
      setLogLevel(logLevelData);
    } catch (err: any) {
      console.error('Failed to load settings:', err);
      setError(err?.message || 'Failed to load system settings');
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
            Settings
          </h1>
          <p className="text-slate-400">System configuration and preferences</p>
        </div>
        <button
          onClick={loadSettings}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 hover:text-purple-200 font-medium text-sm transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <div>
            <div className="text-sm font-semibold text-red-300">Error Loading Settings</div>
            <div className="text-xs text-red-400/80 mt-1">{error}</div>
          </div>
        </div>
      )}

      {/* Settings Content */}
      {loading ? (
        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-48 bg-slate-900/40 rounded-2xl animate-pulse border border-white/10" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* System Health */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                  <Activity className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">System Health</h2>
                  <p className="text-xs text-slate-400">Current system status and diagnostics</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              {health ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                      Status
                    </label>
                    <div className="flex items-center gap-2">
                      {health.status === 'ok' ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                          <span className="text-white font-semibold capitalize">{health.status}</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-5 h-5 text-red-400" />
                          <span className="text-white font-semibold capitalize">{health.status}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                      Environment
                    </label>
                    <div className="text-white font-semibold capitalize">{health.environment}</div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                      Version
                    </label>
                    <div className="text-white font-mono text-sm">{health.version}</div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                      Last Updated
                    </label>
                    <div className="text-white text-sm">
                      {new Date(health.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-slate-400">Health data unavailable</div>
              )}
            </div>
          </div>

          {/* Logging Configuration */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                  <Server className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Logging Configuration</h2>
                  <p className="text-xs text-slate-400">Current logging level and format</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              {logLevel ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                      Log Level
                    </label>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-white/10">
                      <span className="text-white font-semibold uppercase">{logLevel.level}</span>
                    </div>
                  </div>
                  {logLevel.format && (
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                        Format
                      </label>
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-white/10">
                        <span className="text-white font-semibold capitalize">{logLevel.format}</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-slate-400">Logging configuration unavailable</div>
              )}
            </div>
          </div>

          {/* Additional Settings Placeholder */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <SettingsIcon className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Additional Settings</h2>
                  <p className="text-xs text-slate-400">More configuration options coming soon</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="text-sm text-slate-400">
                Additional system settings such as feature flags, rate limits, and maintenance mode will be available here.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSettings;

