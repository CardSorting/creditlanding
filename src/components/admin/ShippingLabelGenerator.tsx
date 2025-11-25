/**
 * Shipping Label Generator Component
 * Generates shipping labels for orders
 */

'use client';

import { useState, useEffect } from 'react';
import { Truck, Download, Package, Loader } from 'lucide-react';
import {
  generateShippingLabel,
  getShippingLabel,
  GenerateShippingLabelInput,
} from '../../services/orders';

interface ShippingLabelGeneratorProps {
  orderId: string;
  onLabelGenerated?: (trackingNumber: string) => void;
}

export function ShippingLabelGenerator({ orderId, onLabelGenerated }: ShippingLabelGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [existingLabel, setExistingLabel] = useState<{ labelUrl: string; trackingNumber: string } | null>(null);
  const [formData, setFormData] = useState({
    carrier: 'usps',
    service: 'priority',
    weight: '',
    length: '',
    width: '',
    height: '',
  });

  const loadExistingLabel = async () => {
    try {
      const label = await getShippingLabel(orderId);
      setExistingLabel(label);
    } catch (err) {
      // Label doesn't exist yet
      setExistingLabel(null);
    }
  };

  const handleGenerate = async () => {
    if (!formData.carrier || !formData.service) {
      alert('Please select carrier and service');
      return;
    }

    setLoading(true);
    try {
      const input: GenerateShippingLabelInput = {
        carrier: formData.carrier,
        service: formData.service,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        dimensions: formData.length && formData.width && formData.height
          ? {
              length: parseFloat(formData.length),
              width: parseFloat(formData.width),
              height: parseFloat(formData.height),
            }
          : undefined,
      };

      const result = await generateShippingLabel(orderId, input);
      setExistingLabel(result);
      setShowForm(false);
      if (onLabelGenerated) {
        onLabelGenerated(result.trackingNumber);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to generate shipping label');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (existingLabel?.labelUrl) {
      window.open(existingLabel.labelUrl, '_blank');
    }
  };

  // Load existing label on mount
  useEffect(() => {
    loadExistingLabel();
  }, [orderId]);

  if (existingLabel) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Truck className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Shipping Label</h3>
        </div>

        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-green-400" />
              <span className="text-sm font-semibold text-green-300">Label Generated</span>
            </div>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download Label
            </button>
          </div>
          <div className="text-sm text-slate-300">
            <div className="mb-1">
              <span className="text-slate-400">Tracking Number:</span>{' '}
              <span className="font-mono font-semibold">{existingLabel.trackingNumber}</span>
            </div>
            <a
              href={existingLabel.labelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 underline"
            >
              View Label
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Shipping Label</h3>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
          >
            <Truck className="w-4 h-4" />
            Generate Label
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-slate-800/50 border border-white/10 rounded-xl p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Carrier *
              </label>
              <select
                value={formData.carrier}
                onChange={(e) => setFormData({ ...formData, carrier: e.target.value })}
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500/50"
              >
                <option value="usps">USPS</option>
                <option value="ups">UPS</option>
                <option value="fedex">FedEx</option>
                <option value="dhl">DHL</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Service *
              </label>
              <select
                value={formData.service}
                onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500/50"
              >
                <option value="priority">Priority</option>
                <option value="express">Express</option>
                <option value="standard">Standard</option>
                <option value="ground">Ground</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Weight (lbs)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              placeholder="0.0"
              className="w-full px-4 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Dimensions (inches)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Length</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.length}
                  onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                  placeholder="L"
                  className="w-full px-3 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Width</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.width}
                  onChange={(e) => setFormData({ ...formData, width: e.target.value })}
                  placeholder="W"
                  className="w-full px-3 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Height</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  placeholder="H"
                  className="w-full px-3 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                setShowForm(false);
                setFormData({
                  carrier: 'usps',
                  service: 'priority',
                  weight: '',
                  length: '',
                  width: '',
                  height: '',
                });
              }}
              className="flex-1 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              disabled={loading || !formData.carrier || !formData.service}
              className="flex-1 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg text-sm font-medium text-white transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4" />
                  Generate Label
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

