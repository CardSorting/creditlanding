/**
 * Order Decal Page - Allows users to order decals from their gallery sets
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createPrintOrder, CreatePrintOrderInput, VariantType } from '../services/orders';
import { getMyDesigns, DesignSet } from '../services/userDesigns';
import { ProtectedRoute } from '../components/ProtectedRoute';

function OrderDecal() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();
  const { setId } = useParams<{ setId: string }>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [designSet, setDesignSet] = useState<DesignSet | null>(null);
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

  useEffect(() => {
    if (!isAuth) {
      navigate('/signin');
      return;
    }

    if (!setId) {
      navigate('/gallery');
      return;
    }

    loadDesignSet();
  }, [isAuth, navigate, setId]);

  const loadDesignSet = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getMyDesigns({ limit: 100 });
      
      // Find the design set by ID
      const set = result.sets.find(s => s.setId === setId);
      
      if (!set) {
        setError('Design set not found');
        return;
      }

      setDesignSet(set);
      
      // Set default variant type based on available designs
      const alphaDesign = set.designs.find(d => d.variant_type === 'alpha');
      const betaDesign = set.designs.find(d => d.variant_type === 'beta');
      
      if (alphaDesign && !betaDesign) {
        setVariantType('alpha');
      } else if (betaDesign && !alphaDesign) {
        setVariantType('beta');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load design set');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!designSet || !setId) return;

    setError(null);
    setSubmitting(true);

    try {
      const input: CreatePrintOrderInput = {
        designSetId: setId,
        variantType,
        quantity,
        ...formData,
      };

      await createPrintOrder(input);
      setSuccess(true);
      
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

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/gallery');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to create order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuth) {
    return null;
  }

  const alphaDesign = designSet?.designs.find(d => d.variant_type === 'alpha');
  const betaDesign = designSet?.designs.find(d => d.variant_type === 'beta');

  const getSetName = () => {
    if (!designSet) return 'Design Set';
    if (alphaDesign) {
      return alphaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    if (betaDesign) {
      return betaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    return 'Design Set';
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
        {/* Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
          <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] bg-fuchsia-600/10 rounded-full blur-[120px] animate-float-delayed mix-blend-screen" />
        </div>

        {/* Header */}
        <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 h-14 sm:h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0 flex-1">
              <button
                onClick={() => navigate('/gallery')}
                className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-900/50 hover:bg-slate-800/50 active:bg-slate-700/50 border border-white/10 hover:border-indigo-500/50 transition-all group touch-manipulation"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
              </button>
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                <div className="relative p-1.5 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl bg-slate-900/50 shadow-lg overflow-hidden border border-white/10 shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 opacity-20"></div>
                  <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 relative z-10" />
                </div>
                <h1 className="text-base sm:text-lg md:text-xl font-display font-bold tracking-tight text-white truncate">
                  Order <span className="text-indigo-400">Decal</span>
                </h1>
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
          {loading ? (
            <div className="space-y-4">
              <div className="h-64 bg-slate-900/30 rounded-xl animate-pulse" />
              <div className="h-96 bg-slate-900/30 rounded-xl animate-pulse" />
            </div>
          ) : error ? (
            <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-red-300 font-bold mb-2">Error</h3>
                <p className="text-red-400/80 text-sm">{error}</p>
                <button
                  onClick={() => navigate('/gallery')}
                  className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-xl text-red-300 font-medium transition-colors"
                >
                  Back to Gallery
                </button>
              </div>
            </div>
          ) : success ? (
            <div className="max-w-2xl mx-auto text-center py-12">
              <div className="mb-6 flex justify-center">
                <div className="p-4 bg-green-500/20 rounded-full border border-green-500/30">
                  <CheckCircle2 className="w-12 h-12 text-green-400" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">Order Placed Successfully!</h2>
              <p className="text-slate-400 mb-6">
                Your order has been submitted and will be processed shortly. You'll receive a confirmation email soon.
              </p>
              <p className="text-sm text-slate-500">Redirecting to gallery...</p>
            </div>
          ) : designSet ? (
            <div className="max-w-2xl mx-auto">
              {/* Design Preview */}
              <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
                <h2 className="text-lg sm:text-xl font-display font-bold text-white mb-2">
                  {getSetName()}
                </h2>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  {alphaDesign && (
                    <div className="relative aspect-square rounded-lg overflow-hidden border border-white/10">
                      <img
                        src={alphaDesign.image_data_url}
                        alt="Alpha variant"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 px-2 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded text-xs font-medium text-indigo-300">
                        ALPHA
                      </div>
                    </div>
                  )}
                  {betaDesign && (
                    <div className="relative aspect-square rounded-lg overflow-hidden border border-white/10">
                      <img
                        src={betaDesign.image_data_url}
                        alt="Beta variant"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 px-2 py-1 bg-fuchsia-500/20 border border-fuchsia-400/30 rounded text-xs font-medium text-fuchsia-300">
                        BETA
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Error Message */}
                {error && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-300">{error}</p>
                  </div>
                )}

                {/* Variant Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Select Variant
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {alphaDesign && (
                      <button
                        type="button"
                        onClick={() => setVariantType('alpha')}
                        className={`p-4 rounded-xl border transition-all ${
                          variantType === 'alpha'
                            ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                            : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                        }`}
                      >
                        <div className="text-sm font-medium mb-1">Alpha</div>
                        {alphaDesign && (
                          <img
                            src={alphaDesign.image_data_url}
                            alt="Alpha"
                            className="w-full h-24 object-cover rounded-lg mt-2"
                          />
                        )}
                      </button>
                    )}
                    {betaDesign && (
                      <button
                        type="button"
                        onClick={() => setVariantType('beta')}
                        className={`p-4 rounded-xl border transition-all ${
                          variantType === 'beta'
                            ? 'bg-fuchsia-500/20 border-fuchsia-500/50 text-fuchsia-300'
                            : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                        }`}
                      >
                        <div className="text-sm font-medium mb-1">Beta</div>
                        {betaDesign && (
                          <img
                            src={betaDesign.image_data_url}
                            alt="Beta"
                            className="w-full h-24 object-cover rounded-lg mt-2"
                          />
                        )}
                      </button>
                    )}
                    {alphaDesign && betaDesign && (
                      <button
                        type="button"
                        onClick={() => setVariantType('both')}
                        className={`p-4 rounded-xl border transition-all ${
                          variantType === 'both'
                            ? 'bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/20 border-indigo-500/50 text-white'
                            : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                        }`}
                      >
                        <div className="text-sm font-medium mb-1">Both</div>
                        <div className="grid grid-cols-2 gap-1 mt-2">
                          {alphaDesign && (
                            <img
                              src={alphaDesign.image_data_url}
                              alt="Alpha"
                              className="w-full h-12 object-cover rounded"
                            />
                          )}
                          {betaDesign && (
                            <img
                              src={betaDesign.image_data_url}
                              alt="Beta"
                              className="w-full h-12 object-cover rounded"
                            />
                          )}
                        </div>
                      </button>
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
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
                    required
                  />
                </div>

                {/* Shipping Information */}
                <div className="space-y-4 p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
                  <h3 className="text-lg font-semibold text-white mb-4">Shipping Information</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.shippingName}
                      onChange={(e) => setFormData({ ...formData, shippingName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                      className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                      className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                      className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                      className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50"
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
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500/50 resize-none"
                    maxLength={1000}
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => navigate('/gallery')}
                    className="flex-1 px-4 py-2.5 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-xl text-slate-300 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-medium transition-colors"
                  >
                    {submitting ? 'Processing...' : 'Place Order'}
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default OrderDecal;

