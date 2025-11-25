/**
 * Gift Message Panel Component
 * Manages gift messages for orders
 */

'use client';

import { useState, useEffect } from 'react';
import { Gift, Edit2, Trash2, Save, X } from 'lucide-react';
import {
  GiftMessage,
  getGiftMessage,
  setGiftMessage as saveGiftMessage,
  deleteGiftMessage,
} from '../../services/orders';

interface GiftMessagePanelProps {
  orderId: string;
}

export function GiftMessagePanel({ orderId }: GiftMessagePanelProps) {
  const [giftMessage, setGiftMessage] = useState<GiftMessage | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ message: '', fromName: '' });

  useEffect(() => {
    loadGiftMessage();
  }, [orderId]);

  const loadGiftMessage = async () => {
    try {
      setLoading(true);
      const data = await getGiftMessage(orderId);
      setGiftMessage(data);
      if (data) {
        setFormData({ message: data.message, fromName: data.from_name || '' });
      }
    } catch (err) {
      console.error('Failed to load gift message:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.message.trim()) {
      alert('Message is required');
      return;
    }

    try {
      await saveGiftMessage(orderId, formData.message.trim(), formData.fromName.trim() || undefined);
      setEditing(false);
      await loadGiftMessage();
    } catch (err: any) {
      alert(err.message || 'Failed to save gift message');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete the gift message?')) return;

    try {
      await deleteGiftMessage(orderId);
      setGiftMessage(null);
      setFormData({ message: '', fromName: '' });
    } catch (err: any) {
      alert(err.message || 'Failed to delete gift message');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Loading gift message...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Gift className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Gift Message</h3>
        </div>
        {giftMessage && !editing && (
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(true)}
              className="px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 rounded-lg text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-colors flex items-center gap-2"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-sm font-medium text-red-300 hover:text-red-200 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      {!giftMessage && !editing ? (
        <div className="text-center py-8 text-slate-500">
          <Gift className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="mb-4">No gift message</p>
          <button
            onClick={() => setEditing(true)}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-sm font-medium text-white transition-colors"
          >
            Add Gift Message
          </button>
        </div>
      ) : (
        <div className="bg-slate-800/50 border border-white/10 rounded-xl p-4 space-y-4">
          {editing ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  From Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.fromName}
                  onChange={(e) => setFormData({ ...formData, fromName: e.target.value })}
                  placeholder="John Doe"
                  className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Message *
                </label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Enter your gift message..."
                  rows={4}
                  className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setEditing(false);
                    if (giftMessage) {
                      setFormData({ message: giftMessage.message, fromName: giftMessage.from_name || '' });
                    } else {
                      setFormData({ message: '', fromName: '' });
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!formData.message.trim()}
                  className="flex-1 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
              </div>
            </>
          ) : (
            giftMessage && (
              <div className="space-y-3">
                {giftMessage.from_name && (
                  <div>
                    <div className="text-xs text-slate-400 mb-1">From</div>
                    <div className="text-sm font-medium text-white">{giftMessage.from_name}</div>
                  </div>
                )}
                <div>
                  <div className="text-xs text-slate-400 mb-1">Message</div>
                  <div className="text-sm text-white whitespace-pre-wrap">{giftMessage.message}</div>
                </div>
                <div className="text-xs text-slate-500">
                  Added {new Date(giftMessage.created_at).toLocaleString()}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

