/**
 * Admin Settings Page
 * System configuration and settings
 */

'use client';

import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';

function AdminSettings() {
  const { user, isAuth } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      router.push('/');
      return;
    }
  }, [isAuth, user, navigate]);

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
          Settings
        </h1>
        <p className="text-slate-400">System configuration and preferences</p>
      </div>

      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4">
          <SettingsIcon className="w-8 h-8 text-purple-400" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">Coming Soon</h3>
        <p className="text-slate-400">Settings and configuration options will be available here</p>
      </div>
    </div>
  );
}

export default AdminSettings;

