import { useState } from 'react';
import { X, Send, AlertCircle } from 'lucide-react';
import { transferToken, TransferType } from '../../services/drops';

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
  const [toUserId, setToUserId] = useState('');
  const [transferType, setTransferType] = useState<TransferType>('transfer');
  const [transferPrice, setTransferPrice] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await transferToken(tokenId, {
        toUserId,
        transferType,
        transferPrice: transferPrice ? parseInt(transferPrice, 10) : undefined,
        note: note || undefined,
      });
      onSuccess();
      onClose();
      // Reset form
      setToUserId('');
      setTransferPrice('');
      setNote('');
      setTransferType('transfer');
    } catch (err: any) {
      setError(err?.message || 'Failed to transfer token');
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
          <h2 className="text-2xl font-bold text-white mb-2">Transfer Token</h2>
          <p className="text-sm text-slate-400">
            Transfer token #{tokenNumber} - {tokenTitle}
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
              Recipient User ID *
            </label>
            <input
              type="text"
              value={toUserId}
              onChange={(e) => setToUserId(e.target.value)}
              required
              className="w-full rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
              placeholder="Enter user ID"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Transfer Type
            </label>
            <select
              value={transferType}
              onChange={(e) => setTransferType(e.target.value as TransferType)}
              className="w-full rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            >
              <option value="transfer">Transfer (Free)</option>
              <option value="gift">Gift</option>
              <option value="sale">Sale</option>
            </select>
          </div>

          {transferType === 'sale' && (
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Sale Price (Credits)
              </label>
              <input
                type="number"
                value={transferPrice}
                onChange={(e) => setTransferPrice(e.target.value)}
                min="1"
                className="w-full rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                placeholder="Enter price"
              />
            </div>
          )}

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
              disabled={loading || !toUserId}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 border border-amber-400/30 px-4 py-2.5 text-sm font-semibold text-white hover:from-amber-500/30 hover:to-fuchsia-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                'Transferring...'
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Transfer Token
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

