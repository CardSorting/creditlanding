/**
 * Order Decal Page - Multi-step checkout flow (inspired by Shopify)
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShoppingCart, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createPrintOrder, CreatePrintOrderInput, VariantType } from '../services/orders';
import { getMyDesigns, DesignSet } from '../services/userDesigns';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { CheckoutProgress } from '../components/checkout/CheckoutProgress';
import { OrderSummary } from '../components/checkout/OrderSummary';
import {
  createCheckoutSession,
  updateCheckoutSession,
  getActiveCheckoutSession,
  deleteCheckoutSession,
  CheckoutSession,
  CheckoutStep,
  UpdateCheckoutSessionInput,
} from '../services/checkout';
import { v4 as uuidv4 } from 'uuid';

interface OrderDecalProps {
  setId?: string;
}

function OrderDecal({ setId: setIdProp }: OrderDecalProps = {}) {
  const { isAuth } = useAuth();
  const router = useRouter();
  // Support both Next.js props and React Router params
  const setId = setIdProp || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('setId') : null) || '';
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [designSet, setDesignSet] = useState<DesignSet | null>(null);
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSession | null>(null);
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('information');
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
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [idempotencyKey] = useState(() => uuidv4());

  useEffect(() => {
    if (!isAuth) {
      router.push('/signin');
      return;
    }

    if (!setId) {
      router.push('/gallery');
      return;
    }

    loadDesignSet();
  }, [isAuth, navigate, setId]);

  useEffect(() => {
    if (designSet && setId) {
      loadOrCreateCheckoutSession();
    }
  }, [designSet, setId]);

  const loadDesignSet = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getMyDesigns({ limit: 100 });

      const set = result.sets.find((s) => s.setId === setId);

      if (!set) {
        setError('Design set not found');
        return;
      }

      setDesignSet(set);

      const alphaDesign = set.designs.find((d) => d.variant_type === 'alpha');
      const betaDesign = set.designs.find((d) => d.variant_type === 'beta');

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

  const loadOrCreateCheckoutSession = async () => {
    if (!setId) return;

    try {
      // Try to load existing session
      const existingSession = await getActiveCheckoutSession(setId);
      if (existingSession) {
        setCheckoutSession(existingSession);
        setCurrentStep(existingSession.step);
        setVariantType(existingSession.variant_type);
        setQuantity(existingSession.quantity);

        // Restore form data if available
        if (existingSession.shipping_name) {
          setFormData({
            shippingName: existingSession.shipping_name || '',
            shippingEmail: existingSession.shipping_email || '',
            shippingAddressLine1: existingSession.shipping_address_line1 || '',
            shippingAddressLine2: existingSession.shipping_address_line2 || '',
            shippingCity: existingSession.shipping_city || '',
            shippingState: existingSession.shipping_state || '',
            shippingPostalCode: existingSession.shipping_postal_code || '',
            shippingCountry: existingSession.shipping_country || 'US',
            shippingPhone: existingSession.shipping_phone || '',
            notes: existingSession.notes || '',
          });
        }
        return;
      }

      // Create new session
      const newSession = await createCheckoutSession({
        designSetId: setId,
        variantType,
        quantity,
      });
      setCheckoutSession(newSession);
    } catch (err: any) {
      console.error('Failed to load/create checkout session:', err);
      // Continue without session (fallback mode)
    }
  };

  const updateSession = async (updates: UpdateCheckoutSessionInput) => {
    if (!checkoutSession) return;

    try {
      const updated = await updateCheckoutSession(checkoutSession.id, {
        step: currentStep,
        variantType,
        quantity,
        shippingName: formData.shippingName,
        shippingEmail: formData.shippingEmail,
        shippingAddressLine1: formData.shippingAddressLine1,
        shippingAddressLine2: formData.shippingAddressLine2,
        shippingCity: formData.shippingCity,
        shippingState: formData.shippingState,
        shippingPostalCode: formData.shippingPostalCode,
        shippingCountry: formData.shippingCountry,
        shippingPhone: formData.shippingPhone,
        notes: formData.notes,
        ...updates,
      });
      setCheckoutSession(updated);
    } catch (err) {
      console.error('Failed to update checkout session:', err);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.shippingName.trim()) {
      errors.shippingName = 'Full name is required';
    }

    if (!formData.shippingEmail.trim()) {
      errors.shippingEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.shippingEmail)) {
      errors.shippingEmail = 'Please enter a valid email address';
    }

    if (!formData.shippingAddressLine1.trim()) {
      errors.shippingAddressLine1 = 'Address is required';
    }

    if (!formData.shippingCity.trim()) {
      errors.shippingCity = 'City is required';
    }

    if (!formData.shippingState.trim()) {
      errors.shippingState = 'State is required';
    }

    if (!formData.shippingPostalCode.trim()) {
      errors.shippingPostalCode = 'Postal code is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = async () => {
    if (currentStep === 'information') {
      if (!validateForm()) {
        return;
      }
      await updateSession({ step: 'review' });
      setCurrentStep('review');
    }
  };

  const handlePreviousStep = () => {
    if (currentStep === 'review') {
      setCurrentStep('information');
      updateSession({ step: 'information' });
    }
  };

  const handleSubmitOrder = async () => {
    if (!designSet || !setId || !validateForm()) return;

    setError(null);
    setSubmitting(true);

    try {
      const input: CreatePrintOrderInput = {
        designSetId: setId,
        variantType,
        quantity,
        ...formData,
        checkoutSessionId: checkoutSession?.id,
      };

      // Include idempotency key in headers
      const order = await createPrintOrder(input, {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      });

      // Delete checkout session
      if (checkoutSession) {
        try {
          await deleteCheckoutSession(checkoutSession.id);
        } catch (err) {
          console.error('Failed to delete checkout session:', err);
        }
      }

      // Navigate to confirmation page
      router.push(`/orders/${order.id}/confirmation`);
    } catch (err: any) {
      setError(err.message || 'Failed to create order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuth) {
    return null;
  }

  const alphaDesign = designSet?.designs.find((d) => d.variant_type === 'alpha');
  const betaDesign = designSet?.designs.find((d) => d.variant_type === 'beta');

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
          ) : error && !designSet ? (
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
          ) : designSet ? (
            <div className="max-w-2xl mx-auto">
              {/* Checkout Progress */}
              <CheckoutProgress currentStep={currentStep} />

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              {/* Step 1: Information */}
              {currentStep === 'information' && (
                <div className="space-y-6">
                  {/* Design Preview */}
                  <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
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

                  {/* Variant Selection */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                      Select Variant
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {alphaDesign && (
                        <button
                          type="button"
                          onClick={() => {
                            setVariantType('alpha');
                            updateSession({ variantType: 'alpha' });
                          }}
                          className={`p-4 rounded-xl border transition-all ${
                            variantType === 'alpha'
                              ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                              : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          <div className="text-sm font-medium mb-1">Alpha</div>
                          <img
                            src={alphaDesign.image_data_url}
                            alt="Alpha"
                            className="w-full h-24 object-cover rounded-lg mt-2"
                          />
                        </button>
                      )}
                      {betaDesign && (
                        <button
                          type="button"
                          onClick={() => {
                            setVariantType('beta');
                            updateSession({ variantType: 'beta' });
                          }}
                          className={`p-4 rounded-xl border transition-all ${
                            variantType === 'beta'
                              ? 'bg-fuchsia-500/20 border-fuchsia-500/50 text-fuchsia-300'
                              : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          <div className="text-sm font-medium mb-1">Beta</div>
                          <img
                            src={betaDesign.image_data_url}
                            alt="Beta"
                            className="w-full h-24 object-cover rounded-lg mt-2"
                          />
                        </button>
                      )}
                      {alphaDesign && betaDesign && (
                        <button
                          type="button"
                          onClick={() => {
                            setVariantType('both');
                            updateSession({ variantType: 'both' });
                          }}
                          className={`p-4 rounded-xl border transition-all ${
                            variantType === 'both'
                              ? 'bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/20 border-indigo-500/50 text-white'
                              : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          <div className="text-sm font-medium mb-1">Both</div>
                          <div className="grid grid-cols-2 gap-1 mt-2">
                            <img
                              src={alphaDesign.image_data_url}
                              alt="Alpha"
                              className="w-full h-12 object-cover rounded"
                            />
                            <img
                              src={betaDesign.image_data_url}
                              alt="Beta"
                              className="w-full h-12 object-cover rounded"
                            />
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
                      onChange={(e) => {
                        const newQuantity = Math.max(1, Math.min(10, parseInt(e.target.value) || 1));
                        setQuantity(newQuantity);
                        updateSession({ quantity: newQuantity });
                      }}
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
                        onChange={(e) => {
                          setFormData({ ...formData, shippingName: e.target.value });
                          setFormErrors({ ...formErrors, shippingName: '' });
                        }}
                        className={`w-full px-4 py-2.5 bg-slate-800/50 border rounded-xl text-white focus:outline-none ${
                          formErrors.shippingName
                            ? 'border-red-500/50'
                            : 'border-white/10 focus:border-indigo-500/50'
                        }`}
                        required
                      />
                      {formErrors.shippingName && (
                        <p className="mt-1 text-xs text-red-400">{formErrors.shippingName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={formData.shippingEmail}
                        onChange={(e) => {
                          setFormData({ ...formData, shippingEmail: e.target.value });
                          setFormErrors({ ...formErrors, shippingEmail: '' });
                        }}
                        className={`w-full px-4 py-2.5 bg-slate-800/50 border rounded-xl text-white focus:outline-none ${
                          formErrors.shippingEmail
                            ? 'border-red-500/50'
                            : 'border-white/10 focus:border-indigo-500/50'
                        }`}
                        required
                      />
                      {formErrors.shippingEmail && (
                        <p className="mt-1 text-xs text-red-400">{formErrors.shippingEmail}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Address Line 1 *
                      </label>
                      <input
                        type="text"
                        value={formData.shippingAddressLine1}
                        onChange={(e) => {
                          setFormData({ ...formData, shippingAddressLine1: e.target.value });
                          setFormErrors({ ...formErrors, shippingAddressLine1: '' });
                        }}
                        className={`w-full px-4 py-2.5 bg-slate-800/50 border rounded-xl text-white focus:outline-none ${
                          formErrors.shippingAddressLine1
                            ? 'border-red-500/50'
                            : 'border-white/10 focus:border-indigo-500/50'
                        }`}
                        required
                      />
                      {formErrors.shippingAddressLine1 && (
                        <p className="mt-1 text-xs text-red-400">{formErrors.shippingAddressLine1}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        value={formData.shippingAddressLine2}
                        onChange={(e) =>
                          setFormData({ ...formData, shippingAddressLine2: e.target.value })
                        }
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
                          onChange={(e) => {
                            setFormData({ ...formData, shippingCity: e.target.value });
                            setFormErrors({ ...formErrors, shippingCity: '' });
                          }}
                          className={`w-full px-4 py-2.5 bg-slate-800/50 border rounded-xl text-white focus:outline-none ${
                            formErrors.shippingCity
                              ? 'border-red-500/50'
                              : 'border-white/10 focus:border-indigo-500/50'
                          }`}
                          required
                        />
                        {formErrors.shippingCity && (
                          <p className="mt-1 text-xs text-red-400">{formErrors.shippingCity}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          State *
                        </label>
                        <input
                          type="text"
                          value={formData.shippingState}
                          onChange={(e) => {
                            setFormData({ ...formData, shippingState: e.target.value });
                            setFormErrors({ ...formErrors, shippingState: '' });
                          }}
                          className={`w-full px-4 py-2.5 bg-slate-800/50 border rounded-xl text-white focus:outline-none ${
                            formErrors.shippingState
                              ? 'border-red-500/50'
                              : 'border-white/10 focus:border-indigo-500/50'
                          }`}
                          required
                        />
                        {formErrors.shippingState && (
                          <p className="mt-1 text-xs text-red-400">{formErrors.shippingState}</p>
                        )}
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
                          onChange={(e) => {
                            setFormData({ ...formData, shippingPostalCode: e.target.value });
                            setFormErrors({ ...formErrors, shippingPostalCode: '' });
                          }}
                          className={`w-full px-4 py-2.5 bg-slate-800/50 border rounded-xl text-white focus:outline-none ${
                            formErrors.shippingPostalCode
                              ? 'border-red-500/50'
                              : 'border-white/10 focus:border-indigo-500/50'
                          }`}
                          required
                        />
                        {formErrors.shippingPostalCode && (
                          <p className="mt-1 text-xs text-red-400">{formErrors.shippingPostalCode}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Country
                        </label>
                        <input
                          type="text"
                          value={formData.shippingCountry}
                          onChange={(e) =>
                            setFormData({ ...formData, shippingCountry: e.target.value })
                          }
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
                        onChange={(e) =>
                          setFormData({ ...formData, shippingPhone: e.target.value })
                        }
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
                      type="button"
                      onClick={handleNextStep}
                      className="flex-1 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 rounded-xl text-white font-medium transition-colors"
                    >
                      Continue to Review
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Review */}
              {currentStep === 'review' && (
                <div className="space-y-6">
                  <OrderSummary
                    designSet={designSet}
                    variantType={variantType}
                    quantity={quantity}
                    shippingName={formData.shippingName}
                    shippingEmail={formData.shippingEmail}
                    shippingAddressLine1={formData.shippingAddressLine1}
                    shippingAddressLine2={formData.shippingAddressLine2}
                    shippingCity={formData.shippingCity}
                    shippingState={formData.shippingState}
                    shippingPostalCode={formData.shippingPostalCode}
                    shippingCountry={formData.shippingCountry}
                    shippingPhone={formData.shippingPhone}
                    notes={formData.notes}
                  />

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handlePreviousStep}
                      className="flex-1 px-4 py-2.5 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-xl text-slate-300 font-medium transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitOrder}
                      disabled={submitting}
                      className="flex-1 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        'Place Order'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default OrderDecal;
