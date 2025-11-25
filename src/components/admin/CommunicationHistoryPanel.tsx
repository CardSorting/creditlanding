/**
 * Communication History Panel Component
 * Displays order communication history (emails, SMS, phone, chat)
 */

'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Mail, Phone, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import {
  OrderCommunication,
  getOrderCommunications,
  createCommunication,
  markCommunicationAsRead,
  getUnreadCount,
} from '../../services/orders';

interface CommunicationHistoryPanelProps {
  orderId: string;
}

export function CommunicationHistoryPanel({ orderId }: CommunicationHistoryPanelProps) {
  const [communications, setCommunications] = useState<OrderCommunication[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [newComm, setNewComm] = useState({
    type: 'email' as 'email' | 'sms' | 'phone' | 'chat',
    subject: '',
    content: '',
    direction: 'outbound' as 'inbound' | 'outbound',
  });

  useEffect(() => {
    loadCommunications();
    loadUnreadCount();
  }, [orderId]);

  const loadCommunications = async () => {
    try {
      setLoading(true);
      const data = await getOrderCommunications(orderId);
      setCommunications(data || []);
    } catch (err) {
      console.error('Failed to load communications:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const count = await getUnreadCount(orderId);
      setUnreadCount(count.count);
    } catch (err) {
      console.error('Failed to load unread count:', err);
    }
  };

  const handleSend = async () => {
    if (!newComm.content.trim()) {
      alert('Content is required');
      return;
    }

    try {
      await createCommunication(orderId, {
        type: newComm.type,
        subject: newComm.subject.trim() || undefined,
        content: newComm.content.trim(),
        direction: newComm.direction,
      });
      setNewComm({
        type: 'email',
        subject: '',
        content: '',
        direction: 'outbound',
      });
      setShowCompose(false);
      await loadCommunications();
      await loadUnreadCount();
    } catch (err: any) {
      alert(err.message || 'Failed to send communication');
    }
  };

  const handleMarkAsRead = async (commId: string) => {
    try {
      await markCommunicationAsRead(commId);
      await loadCommunications();
      await loadUnreadCount();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="w-4 h-4" />;
      case 'sms':
        return <MessageSquare className="w-4 h-4" />;
      case 'phone':
        return <Phone className="w-4 h-4" />;
      case 'chat':
        return <MessageCircle className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'email':
        return 'text-blue-400';
      case 'sms':
        return 'text-green-400';
      case 'phone':
        return 'text-purple-400';
      case 'chat':
        return 'text-indigo-400';
      default:
        return 'text-slate-400';
    }
  };

  // Sort by date descending
  const sortedComms = [...communications].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Communication</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 bg-red-500/20 border border-red-500/30 rounded-full text-xs font-medium text-red-300">
              {unreadCount} unread
            </span>
          )}
        </div>
        <button
          onClick={() => setShowCompose(!showCompose)}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          Compose
        </button>
      </div>

      {/* Compose Form */}
      {showCompose && (
        <div className="bg-slate-800/50 border border-white/10 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Type</label>
              <select
                value={newComm.type}
                onChange={(e) => setNewComm({ ...newComm, type: e.target.value as any })}
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500/50"
              >
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="phone">Phone</option>
                <option value="chat">Chat</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Direction</label>
              <select
                value={newComm.direction}
                onChange={(e) => setNewComm({ ...newComm, direction: e.target.value as any })}
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500/50"
              >
                <option value="outbound">Outbound</option>
                <option value="inbound">Inbound</option>
              </select>
            </div>
          </div>
          {newComm.type === 'email' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Subject</label>
              <input
                type="text"
                value={newComm.subject}
                onChange={(e) => setNewComm({ ...newComm, subject: e.target.value })}
                placeholder="Email subject"
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Content *</label>
            <textarea
              value={newComm.content}
              onChange={(e) => setNewComm({ ...newComm, content: e.target.value })}
              placeholder="Enter message..."
              rows={4}
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowCompose(false);
                setNewComm({
                  type: 'email',
                  subject: '',
                  content: '',
                  direction: 'outbound',
                });
              }}
              className="flex-1 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={!newComm.content.trim()}
              className="flex-1 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </div>
      )}

      {/* Communications List */}
      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading communications...</p>
        </div>
      ) : sortedComms.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No communications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedComms.map((comm) => (
            <div
              key={comm.id}
              className={`p-4 border rounded-xl ${
                comm.is_read
                  ? 'bg-slate-800/50 border-white/10'
                  : 'bg-indigo-500/10 border-indigo-500/30'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <span className={getTypeColor(comm.type)}>{getTypeIcon(comm.type)}</span>
                  <span className="text-sm font-medium text-white capitalize">{comm.type}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    comm.direction === 'inbound'
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-green-500/20 text-green-300'
                  }`}>
                    {comm.direction}
                  </span>
                  {!comm.is_read && (
                    <span className="w-2 h-2 bg-indigo-400 rounded-full"></span>
                  )}
                </div>
                <div className="text-xs text-slate-400">
                  {new Date(comm.created_at).toLocaleString()}
                </div>
              </div>
              {comm.subject && (
                <div className="mb-2">
                  <div className="text-xs text-slate-400 mb-1">Subject</div>
                  <div className="text-sm font-medium text-white">{comm.subject}</div>
                </div>
              )}
              <div className="mb-2">
                <div className="text-sm text-slate-300 whitespace-pre-wrap">{comm.content}</div>
              </div>
              {!comm.is_read && (
                <button
                  onClick={() => handleMarkAsRead(comm.id)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  Mark as read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

