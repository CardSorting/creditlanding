/**
 * Order Metadata Panel Component
 * Manages custom fields/metadata for orders
 */

import { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import {
  OrderMetadata,
  getOrderMetadata,
  setOrderMetadata,
  setOrderMetadataBulk,
  deleteOrderMetadata,
} from '../../services/orders';

interface OrderMetadataPanelProps {
  orderId: string;
}

export function OrderMetadataPanel({ orderId }: OrderMetadataPanelProps) {
  const [metadata, setMetadata] = useState<OrderMetadata>({});
  const [loading, setLoading] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadMetadata();
  }, [orderId]);

  const loadMetadata = async () => {
    try {
      setLoading(true);
      const data = await getOrderMetadata(orderId);
      setMetadata(data || {});
    } catch (err) {
      console.error('Failed to load metadata:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMetadata = async () => {
    if (!newKey.trim() || !newValue.trim()) return;

    try {
      await setOrderMetadata(orderId, newKey.trim(), newValue.trim());
      setNewKey('');
      setNewValue('');
      setShowAddForm(false);
      await loadMetadata();
    } catch (err: any) {
      alert(err.message || 'Failed to add metadata');
    }
  };

  const handleUpdateMetadata = async (key: string, value: string | number | boolean) => {
    try {
      await setOrderMetadata(orderId, key, value);
      setEditingKey(null);
      await loadMetadata();
    } catch (err: any) {
      alert(err.message || 'Failed to update metadata');
    }
  };

  const handleDeleteMetadata = async (key: string) => {
    if (!confirm(`Delete metadata key "${key}"?`)) return;

    try {
      await deleteOrderMetadata(orderId, key);
      await loadMetadata();
    } catch (err: any) {
      alert(err.message || 'Failed to delete metadata');
    }
  };

  const getValueType = (value: any): 'string' | 'number' | 'boolean' => {
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'number') return 'number';
    return 'string';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Custom Fields</h3>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Field
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-slate-800/50 border border-white/10 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Key</label>
              <input
                type="text"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="field_name"
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Value</label>
              <input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="value"
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewKey('');
                setNewValue('');
              }}
              className="flex-1 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddMetadata}
              disabled={!newKey.trim() || !newValue.trim()}
              className="flex-1 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      )}

      {/* Metadata List */}
      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading metadata...</p>
        </div>
      ) : Object.keys(metadata).length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <Tag className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No custom fields</p>
        </div>
      ) : (
        <div className="space-y-2">
          {Object.entries(metadata).map(([key, value]) => (
            <div
              key={key}
              className="bg-slate-800/50 border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3"
            >
              {editingKey === key ? (
                <div className="flex-1 flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-300">{key}:</span>
                  <input
                    type={getValueType(value) === 'number' ? 'number' : getValueType(value) === 'boolean' ? 'checkbox' : 'text'}
                    value={value as string | number}
                    checked={value as boolean}
                    onChange={(e) => {
                      const newValue = getValueType(value) === 'number'
                        ? parseFloat(e.target.value) || 0
                        : getValueType(value) === 'boolean'
                        ? e.target.checked
                        : e.target.value;
                      handleUpdateMetadata(key, newValue);
                    }}
                    className="flex-1 px-3 py-1.5 bg-slate-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500/50"
                  />
                  <button
                    onClick={() => setEditingKey(null)}
                    className="p-1.5 hover:bg-slate-700 rounded transition-colors"
                  >
                    <X className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-slate-300">{key}:</span>{' '}
                    <span className="text-sm text-white">
                      {typeof value === 'boolean' ? (value ? 'true' : 'false') : String(value)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingKey(key)}
                      className="p-1.5 hover:bg-slate-700 rounded transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteMetadata(key)}
                      className="p-1.5 hover:bg-red-500/20 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

