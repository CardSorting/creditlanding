/**
 * Order Notes Panel Component
 * Displays and manages order notes
 */

'use client';

import { useState } from 'react';
import { MessageSquare, Plus, Trash2, User, Shield, Bot } from 'lucide-react';
import { OrderNote, addOrderNote, deleteOrderNote, CreateOrderNoteInput } from '../../services/orders';

interface OrderNotesPanelProps {
  orderId: string;
  notes: OrderNote[];
  onNotesChange: () => void;
}

export function OrderNotesPanel({ orderId, notes, onNotesChange }: OrderNotesPanelProps) {
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState<'customer' | 'admin'>('admin');
  const [isInternal, setIsInternal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    setLoading(true);
    try {
      const input: CreateOrderNoteInput = {
        content: newNote.trim(),
        noteType,
        isInternal,
      };
      await addOrderNote(orderId, input);
      setNewNote('');
      setIsInternal(false);
      setNoteType('admin');
      onNotesChange();
    } catch (err: any) {
      alert(err.message || 'Failed to add note');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await deleteOrderNote(orderId, noteId);
      onNotesChange();
    } catch (err: any) {
      alert(err.message || 'Failed to delete note');
    }
  };

  const getNoteIcon = (type: string) => {
    switch (type) {
      case 'admin':
        return <Shield className="w-4 h-4" />;
      case 'system':
        return <Bot className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const getNoteColor = (type: string, isInternal: boolean) => {
    if (isInternal) return 'bg-purple-500/10 border-purple-500/30 text-purple-300';
    if (type === 'admin') return 'bg-blue-500/10 border-blue-500/30 text-blue-300';
    if (type === 'system') return 'bg-slate-500/10 border-slate-500/30 text-slate-300';
    return 'bg-green-500/10 border-green-500/30 text-green-300';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-slate-400" />
        <h3 className="text-lg font-semibold text-white">Notes</h3>
      </div>

      {/* Add Note Form */}
      <div className="bg-slate-800/50 border border-white/10 rounded-xl p-4 space-y-3">
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Add a note..."
          rows={3}
          className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 resize-none"
        />
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={noteType}
            onChange={(e) => setNoteType(e.target.value as 'customer' | 'admin')}
            className="px-3 py-1.5 bg-slate-900/50 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500/50"
          >
            <option value="admin">Admin Note</option>
            <option value="customer">Customer Note</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(e) => setIsInternal(e.target.checked)}
              className="w-4 h-4 rounded border-white/10 bg-slate-900/50 text-indigo-500 focus:ring-indigo-500"
            />
            Internal Only
          </label>
          <button
            onClick={handleAddNote}
            disabled={loading || !newNote.trim()}
            className="ml-auto px-4 py-1.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {loading ? 'Adding...' : 'Add Note'}
          </button>
        </div>
      </div>

      {/* Notes List */}
      <div className="space-y-3">
        {notes.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No notes yet</p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className={`p-4 border rounded-xl ${getNoteColor(note.note_type, note.is_internal)}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getNoteIcon(note.note_type)}
                    <span className="text-xs font-medium capitalize">
                      {note.note_type}
                      {note.is_internal && ' (Internal)'}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(note.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                </div>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors shrink-0"
                  title="Delete note"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

