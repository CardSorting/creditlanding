import { useState, useEffect, useCallback } from 'react';
import { X, Send, AlertCircle, Search, User, CheckCircle, Loader2 } from 'lucide-react';
import { transferToken, searchUsers, lookupUser, UserLookupResult } from '../../services/drops';
import { useDebounce } from '../../hooks/useDebounce';

interface TransferTokenModalProps {
  tokenId: string;
  tokenTitle: string;
  tokenNumber: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function TransferTokenModal({
  tokenId,
  tokenTitle,
  tokenNumber,
  isOpen,
  onClose,
  onSuccess,
}: TransferTokenModalProps) {
  const [step, setStep] = useState<'search' | 'confirm'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserLookupResult[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<UserLookupResult | null>(null);
  const [transferType, setTransferType] = useState<'transfer' | 'gift'>('transfer');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Search users when query changes
  useEffect(() => {
    if (debouncedSearch.length >= 2) {
      setSearching(true);
      searchUsers(debouncedSearch, 10)
        .then(results => {
          setSearchResults(results);
          setError(null);
        })
        .catch(err => {
          setError(err?.message || 'Failed to search users');
          setSearchResults([]);
        })
        .finally(() => {
          setSearching(false);
        });
    } else {
      setSearchResults([]);
    }
  }, [debouncedSearch]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setStep('search');
      setSearchQuery('');
      setSearchResults([]);
      setSelectedRecipient(null);
      setNote('');
      setTransferType('transfer');
      setError(null);
    }
  }, [isOpen]);

  const handleSelectRecipient = async (user: UserLookupResult) => {
    try {
      // Validate user exists
      const validated = await lookupUser(user.userId);
      setSelectedRecipient(validated);
      setStep('confirm');
      setError(null);
    } catch (err: any) {
      setError('User not found or invalid');
    }
  };

  const handleConfirmTransfer = async () => {
    if (!selectedRecipient) return;

    setError(null);
    setLoading(true);

    try {
      await transferToken(tokenId, {
        toUserId: selectedRecipient.userId,
        transferType,
        note: note || undefined,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to transfer token');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 border border-white/10 p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Transfer Token</h2>
          <p className="text-sm text-slate-400">
            {step === 'search' 
              ? `Find recipient for token #${tokenNumber} - ${tokenTitle}`
              : `Confirm transfer to ${selectedRecipient?.displayName || selectedRecipient?.userId}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-500/20 border border-red-500/30 p-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 'search' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Search for Recipient
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by username..."
                  className="w-full rounded-lg bg-slate-800/60 border border-white/10 pl-12 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                />
                {searching && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                  </div>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Enter at least 2 characters to search
              </p>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="max-h-64 overflow-y-auto rounded-lg bg-slate-800/40 border border-white/10">
                {searchResults.map((user) => (
                  <button
                    key={user.userId}
                    onClick={() => handleSelectRecipient(user)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-slate-700/40 transition-colors border-b border-white/5 last:border-b-0"
                  >
                    <div className="rounded-full bg-slate-700 p-2">
                      <User className="h-4 w-4 text-slate-300" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-white">
                        {user.displayName || user.username || 'User'}
                      </p>
                      <p className="text-xs text-slate-400">{user.userId}</p>
                    </div>
                    <Send className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>
            )}

            {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
              <div className="rounded-lg bg-slate-800/40 border border-white/10 p-4 text-center">
                <p className="text-sm text-slate-400">No users found</p>
              </div>
            )}

            {/* Manual User ID Entry */}
            <div className="pt-4 border-t border-white/10">
              <p className="text-xs text-slate-400 mb-2 text-center">Or enter user ID directly:</p>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="User ID"
                className="w-full rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
              />
              {searchQuery.length > 0 && searchQuery.length < 36 && (
                <button
                  onClick={async () => {
                    try {
                      const user = await lookupUser(searchQuery);
                      handleSelectRecipient(user);
                    } catch (err: any) {
                      setError('User not found');
                    }
                  }}
                  className="mt-2 w-full rounded-lg bg-amber-500/20 border border-amber-400/30 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500/30 transition-all"
                >
                  Validate User ID
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Recipient Info */}
            <div className="rounded-lg bg-slate-800/40 border border-white/10 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-green-500/20 p-2">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">
                    {selectedRecipient?.displayName || selectedRecipient?.username || 'User'}
                  </p>
                  <p className="text-xs text-slate-400">{selectedRecipient?.userId}</p>
                </div>
              </div>
            </div>

            {/* Transfer Type */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Transfer Type
              </label>
              <select
                value={transferType}
                onChange={(e) => setTransferType(e.target.value as 'transfer' | 'gift')}
                className="w-full rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
              >
                <option value="transfer">Transfer (Free)</option>
                <option value="gift">Gift</option>
              </select>
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Note (Optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="w-full rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/50 resize-none"
                placeholder="Add a note..."
              />
            </div>

            {/* Warning */}
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3">
              <p className="text-xs text-amber-200">
                ⚠️ This action cannot be undone. The token will be permanently transferred to the recipient.
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4 mt-6">
          {step === 'confirm' && (
            <button
              type="button"
              onClick={() => setStep('search')}
              className="flex-1 rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/60 transition-colors"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/60 transition-colors"
          >
            Cancel
          </button>
          {step === 'confirm' && (
            <button
              onClick={handleConfirmTransfer}
              disabled={loading || !selectedRecipient}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 border border-amber-400/30 px-4 py-2.5 text-sm font-semibold text-white hover:from-amber-500/30 hover:to-fuchsia-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Transferring...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Confirm Transfer
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
