/**
 * Admin Users Page
 * User and customer management
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Users as UsersIcon, Search, User, Mail, Calendar, Package, RefreshCw } from 'lucide-react';
import { searchUsers } from '../services/drops';
import { getOrders } from '../services/orders';
import { useDebounce } from '../hooks/useDebounce';

interface UserSearchResult {
  userId: string;
  email: string | null;
  displayName: string | null;
  username: string | null;
  exists: boolean;
}

function AdminUsers() {
  const { user, isAuth } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(null);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const debouncedSearch = useDebounce(searchQuery, 500);

  useEffect(() => {
    if (!isAuth || user?.role !== 'admin') {
      router.push('/');
      return;
    }
  }, [isAuth, user, router]);

  useEffect(() => {
    if (debouncedSearch.trim().length >= 2) {
      performSearch(debouncedSearch);
    } else {
      setSearchResults([]);
    }
  }, [debouncedSearch]);

  const performSearch = async (query: string) => {
    try {
      setLoading(true);
      const results = await searchUsers(query, 20);
      setSearchResults(results);
    } catch (err: any) {
      console.error('Failed to search users:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadUserOrders = useCallback(async (userId: string) => {
    try {
      setLoadingOrders(true);
      // Use getOrders with userId parameter (admin-only feature)
      const response = await getOrders({
        userId,
        limit: 50,
        sortBy: 'created_at',
        sortOrder: 'desc',
      });
      setUserOrders(response.orders || []);
    } catch (err: any) {
      console.error('Failed to load user orders:', err);
      setUserOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (selectedUser) {
      loadUserOrders(selectedUser.userId);
    }
  }, [selectedUser, loadUserOrders]);

  if (!isAuth || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
          User <span className="text-indigo-400">Management</span>
        </h1>
        <p className="text-slate-400">Search and manage users and customers</p>
      </div>

      {/* Search Section */}
      <div className="mb-6 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 p-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users by username or handle... (min 2 characters)"
            className="w-full pl-12 pr-4 py-3 bg-slate-800/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
          {loading && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
            </div>
          )}
        </div>
        {searchQuery.trim().length > 0 && searchQuery.trim().length < 2 && (
          <p className="mt-2 text-sm text-amber-400">Please enter at least 2 characters to search</p>
        )}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="mb-6 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
            <h2 className="text-base font-semibold text-white">
              Search Results ({searchResults.length})
            </h2>
          </div>
          <div className="divide-y divide-white/10">
            {searchResults.map((result) => (
              <button
                key={result.userId}
                onClick={() => setSelectedUser(result)}
                className={`w-full px-6 py-4 text-left hover:bg-slate-800/30 transition-colors ${
                  selectedUser?.userId === result.userId ? 'bg-indigo-500/10 border-l-4 border-indigo-500' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                      <User className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {result.displayName || result.username || 'Unknown User'}
                      </div>
                      {result.email && (
                        <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {result.email}
                        </div>
                      )}
                      <div className="text-xs text-slate-500 mt-1">ID: {result.userId.slice(0, 8)}...</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400">
                    {result.exists ? 'Active' : 'Inactive'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected User Details */}
      {selectedUser && (
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-slate-800/30">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">User Details</h2>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Close
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                  Display Name
                </label>
                <div className="flex items-center gap-2 text-white">
                  <User className="w-4 h-4 text-slate-400" />
                  {selectedUser.displayName || selectedUser.username || 'Not set'}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                  Username
                </label>
                <div className="text-white">{selectedUser.username || 'Not set'}</div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                  Email
                </label>
                <div className="flex items-center gap-2 text-white">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {selectedUser.email || 'Not available'}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                  User ID
                </label>
                <div className="text-white font-mono text-sm">{selectedUser.userId}</div>
              </div>
            </div>

            {/* User Orders Section */}
            <div className="border-t border-white/10 pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-slate-400" />
                <h3 className="text-sm font-semibold text-white">Order History</h3>
              </div>
              {loadingOrders ? (
                <div className="text-sm text-slate-400">Loading orders...</div>
              ) : userOrders.length > 0 ? (
                <div className="space-y-2">
                  {userOrders.map((order) => (
                    <a
                      key={order.id}
                      href={`/admin/orders/${order.id}`}
                      className="block p-3 bg-slate-800/30 rounded-lg border border-white/10 hover:bg-slate-800/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-white">
                            Order #{order.order_number || order.id.slice(0, 8)}
                          </div>
                          {order.design_set_name && (
                            <div className="text-xs text-slate-400 mt-1">{order.design_set_name}</div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className={`text-xs px-2 py-1 rounded-full ${
                            order.status === 'delivered' ? 'bg-green-500/20 text-green-300' :
                            order.status === 'shipped' ? 'bg-blue-500/20 text-blue-300' :
                            order.status === 'processing' ? 'bg-yellow-500/20 text-yellow-300' :
                            order.status === 'pending' ? 'bg-slate-500/20 text-slate-300' :
                            'bg-red-500/20 text-red-300'
                          }`}>
                            {order.status}
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            {new Date(order.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-slate-400">
                  No orders found for this user.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {searchQuery.trim().length === 0 && searchResults.length === 0 && !selectedUser && (
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl shadow-black/20 p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4">
            <UsersIcon className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Search for Users</h3>
          <p className="text-slate-400">Enter a username or handle above to search for users</p>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;

