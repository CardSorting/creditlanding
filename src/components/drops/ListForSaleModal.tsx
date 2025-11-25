'use client';

import { useState } from 'react';
import { X, ShoppingBag, AlertCircle, Coins } from 'lucide-react';
import { listTokenForSale } from '../../services/drops';

interface ListForSaleModalProps {
  tokenId: string;
  tokenTitle: string;
  tokenNumber: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ListForSaleModal({
  tokenId,
  tokenTitle,
  tokenNumber,
  isOpen,
  onClose,
  onSuccess,
}: ListForSaleModalProps) {
  const [priceCredits, setPriceCredits] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const price = parseInt(priceCredits, 10);
    if (!price || price <= 0) {
      setError('Please enter a valid price');
      return;
    }

    setLoading(true);

    try {
      await listTokenForSale(tokenId, price);
      onSuccess();
      onClose();
      setPriceCredits('');
    } catch (err: any) {
      setError(err?.message || 'Failed to list token for sale');
    } finally {
      setLoading(false);
    }
  };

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
          <div className="flex items-center gap-2 mb-2">
            <ShoppingBag className="h-5 w-5 text-green-400" />
            <h2 className="text-2xl font-bold text-white">List for Sale</h2>
          </div>
          <p className="text-sm text-slate-400">
            List token #{tokenNumber} - {tokenTitle} on the secondary market
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-500/20 border border-red-500/30 p-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Listing Price (Credits) *
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <Coins className="h-5 w-5 text-amber-400" />
              </div>
              <input
                type="number"
                value={priceCredits}
                onChange={(e) => setPriceCredits(e.target.value)}
                required
                min="1"
                className="w-full rounded-lg bg-slate-800/60 border border-white/10 pl-12 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                placeholder="Enter price in credits"
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Once listed, other users can purchase this token. You can cancel the listing anytime.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/60 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !priceCredits}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 px-4 py-2.5 text-sm font-semibold text-white hover:from-green-500/30 hover:to-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                'Listing...'
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  List for Sale
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

