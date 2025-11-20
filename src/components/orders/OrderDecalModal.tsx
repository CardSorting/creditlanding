/**
 * Order Decal Modal - Allows users to order decals from their gallery sets
 */

import { useState, useEffect } from 'react';
import { X, ShoppingCart, AlertCircle } from 'lucide-react';
import { createPrintOrder, CreatePrintOrderInput, VariantType } from '../../services/orders';
import { DesignSet } from '../../services/userDesigns';

interface OrderDecalModalProps {
  isOpen: boolean;
  onClose: () => void;
  designSet: DesignSet;
  onSuccess?: () => void;
}

export const OrderDecalModal = ({
  isOpen,
  onClose,
  designSet,
  onSuccess,
}: OrderDecalModalProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variantType, setVariantType] = useState<VariantType>('both');
  const [quantity, setQuantity] = useState(1);
  const [formData, setFormData] = useState({
    shippingName: '',
    shippingEmail: '',
    shippingAddressLine1: '',
    shippingAddressLine2: '',
    shippingCity: '',
    shippingState: '',
    shippingPostalCode: '',
    shippingCountry: 'US',
    shippingPhone: '',
    notes: '',
  });

  const alphaDesign = designSet.designs.find(d => d.variant_type === 'alpha');
  const betaDesign = designSet.designs.find(d => d.variant_type === 'beta');
  
  // Set default variant type based on available designs
  useEffect(() => {
    if (!alphaDesign && !betaDesign) {
      return;
    }
    
    // If only one variant exists, set it as default
    if (alphaDesign && !betaDesign && variantType !== 'alpha') {
      setVariantType('alpha');
    } else if (betaDesign && !alphaDesign && variantType !== 'beta') {
      setVariantType('beta');
    }
  }, [alphaDesign, betaDesign]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const input: CreatePrintOrderInput = {
        designSetId: designSet.setId,
        variantType,
        quantity,
        ...formData,
      };

      await createPrintOrder(input);
      onSuccess?.();
      onClose();
      // Reset form
      setFormData({
        shippingName: '',
        shippingEmail: '',
        shippingAddressLine1: '',
        shippingAddressLine2: '',
        shippingCity: '',
        shippingState: '',
        shippingPostalCode: '',
        shippingCountry: 'US',
        shippingPhone: '',
        notes: '',
      });
      setVariantType('both');
      setQuantity(1);
    } catch (err: any) {
      setError(err.message || 'Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-white/10 p-4 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
              <ShoppingCart className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-display font-bold text-white">
                Order Decal
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Order a physical decal of your design
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6">
          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          {/* Variant Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Select Variant
            </label>
            <div className="grid grid-cols-3 gap-3">
              {alphaDesign && (
                <button
                  type="button"
                  onClick={() => setVariantType('alpha')}
                  className={`p-3 rounded-xl border transition-all ${
                    variantType === 'alpha'
                      ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                      : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-medium mb-1">Alpha</div>
                </button>
              )}
              {betaDesign && (
                <button
                  type="button"
                  onClick={() => setVariantType('beta')}
                  className={`p-3 rounded-xl border transition-all ${
                    variantType === 'beta'
                      ? 'bg-fuchsia-500/20 border-fuchsia-500/50 text-fuchsia-300'
                      : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-medium mb-1">Beta</div>
                </button>
              )}
              {alphaDesign && betaDesign && (
                <button
                  type="button"
                  onClick={() => setVariantType('both')}
                  className={`p-3 rounded-xl border transition-all ${
                    variantType === 'both'
                      ? 'bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/20 border-indigo-500/50 text-white'
                      : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-medium mb-1">Both</div>
                </button>
              )}
              {!alphaDesign && !betaDesign && (
                <div className="col-span-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs text-center">
                  No designs available in this set
                </div>
              )}
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Quantity (1-10)
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
              className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
              required
            />
          </div>

          {/* Shipping Information */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-white">Shipping Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.shippingName}
                onChange={(e) => setFormData({ ...formData, shippingName: e.target.value })}
                className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={formData.shippingEmail}
                onChange={(e) => setFormData({ ...formData, shippingEmail: e.target.value })}
                className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Address Line 1 *
              </label>
              <input
                type="text"
                value={formData.shippingAddressLine1}
                onChange={(e) => setFormData({ ...formData, shippingAddressLine1: e.target.value })}
                className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Address Line 2
              </label>
              <input
                type="text"
                value={formData.shippingAddressLine2}
                onChange={(e) => setFormData({ ...formData, shippingAddressLine2: e.target.value })}
                className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={formData.shippingCity}
                  onChange={(e) => setFormData({ ...formData, shippingCity: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  State *
                </label>
                <input
                  type="text"
                  value={formData.shippingState}
                  onChange={(e) => setFormData({ ...formData, shippingState: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Postal Code *
                </label>
                <input
                  type="text"
                  value={formData.shippingPostalCode}
                  onChange={(e) => setFormData({ ...formData, shippingPostalCode: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.shippingCountry}
                  onChange={(e) => setFormData({ ...formData, shippingCountry: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.shippingPhone}
                onChange={(e) => setFormData({ ...formData, shippingPhone: e.target.value })}
                className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 resize-none"
              maxLength={1000}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-xl text-slate-300 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-medium transition-colors"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

