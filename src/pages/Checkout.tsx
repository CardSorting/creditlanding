/**
 * Multi-Item Checkout Page
 * 
 * Checkout flow for cart items with batch processing.
 * Handles both digital items (cards, avatars, drops) and design sets (print orders).
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShoppingBag, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCartContext } from '../contexts/CartContext';
import { useWallet } from '../contexts/WalletContext';
import { CartItem } from '../components/cart/CartItem';
import { checkoutCartAction } from '../services/cart';
import type { CartItem as CartItemType, CartCheckoutRequest } from '../services/cart';

export default function Checkout() {
  const router = useRouter();
  const { user, isAuth } = useAuth();
  const { balance: walletBalance, refreshWallet } = useWallet();
  const {
    items,
    totalCredits,
    summary,
    clearCart,
    isCheckingOut,
  } = useCartContext();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [processedOrders, setProcessedOrders] = useState<string[]>([]);
  
  // Shipping info for design sets
  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    email: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US',
    phone: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isAuth) {
      router.push('/signin');
      return;
    }

    if (items.length === 0) {
      router.push('/cart');
      return;
    }
  }, [isAuth, items.length, navigate]);

  const validateShippingInfo = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (summary.hasDesignSets) {
      if (!shippingInfo.name.trim()) errors.name = 'Name is required';
      if (!shippingInfo.email.trim()) errors.email = 'Email is required';
      if (!shippingInfo.addressLine1.trim()) errors.addressLine1 = 'Address is required';
      if (!shippingInfo.city.trim()) errors.city = 'City is required';
      if (!shippingInfo.state.trim()) errors.state = 'State is required';
      if (!shippingInfo.postalCode.trim()) errors.postalCode = 'Postal code is required';
      if (!shippingInfo.country.trim()) errors.country = 'Country is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCheckout = async () => {
    if (!validateShippingInfo()) {
      return;
    }

    if (walletBalance < totalCredits) {
      setError('Insufficient credits. Please add more credits to your wallet.');
      return;
    }

    if (!user?.id) {
      setError('User ID is required for checkout.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setProcessedOrders([]);

    try {
      // Build checkout request
      const checkoutRequest: CartCheckoutRequest = {
        items,
        shippingInfo: summary.hasDesignSets ? {
          name: shippingInfo.name,
          email: shippingInfo.email,
          addressLine1: shippingInfo.addressLine1,
          addressLine2: shippingInfo.addressLine2,
          city: shippingInfo.city,
          state: shippingInfo.state,
          postalCode: shippingInfo.postalCode,
          country: shippingInfo.country,
          phone: shippingInfo.phone,
          notes: shippingInfo.notes,
        } : undefined,
      };

      // Execute centralized checkout using saga pattern
      const result = await checkoutCartAction(
        checkoutRequest,
        walletBalance,
        user.id,
        {
          throwOnError: false,
          updateStore: true,
        }
      );

      if (result.success && result.data) {
        // Extract processed orders for display
        const orderMessages = result.data.orders.map(order => {
          const item = items.find(i => 
            order.items.some(oi => oi.id === i.id)
          );
          if (item) {
            const title = item.type === 'design_set' 
              ? item.metadata.name 
              : item.metadata.title;
            return `${item.type === 'card_listing' ? 'Card' : item.type === 'avatar_listing' ? 'Avatar' : item.type === 'drop_listing' ? 'Drop' : 'Design Set'}: ${title}`;
          }
          return `Order: ${order.orderId}`;
        });
        
        setProcessedOrders(orderMessages);

        // Refresh wallet to get updated balance
        await refreshWallet();

        setSuccess(true);
        
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push('/orders');
        }, 2000);
      } else {
        // Handle error from checkout
        const errorMessage = result.error?.message || 'Checkout failed. Please try again.';
        setError(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.message || err?.error?.message || 'Checkout failed. Please try again.';
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuth) {
    return null;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.push('/cart')}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-indigo-400" />
            <h1 className="text-3xl font-bold text-white">Checkout</h1>
          </div>
        </div>

        {success ? (
          /* Success State */
          <div className="max-w-2xl mx-auto text-center py-20">
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">Order Placed Successfully!</h2>
            <p className="text-slate-400 mb-6">
              Your items have been processed. You will be redirected to your orders page.
            </p>
            <div className="space-y-2">
              {processedOrders.map((order, index) => (
                <div key={index} className="text-sm text-slate-300">{order}</div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Items Review */}
              <div className="bg-slate-900/50 border border-white/10 rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Review Items</h2>
                <div className="space-y-4">
                  {items.map((item) => (
                    <CartItem key={item.id} item={item} compact />
                  ))}
                </div>
              </div>

              {/* Shipping Information (for design sets) */}
              {summary.hasDesignSets && (
                <div className="bg-slate-900/50 border border-white/10 rounded-xl p-6">
                  <h2 className="text-xl font-semibold text-white mb-4">Shipping Information</h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={shippingInfo.name}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, name: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="John Doe"
                        />
                        {formErrors.name && (
                          <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Email *
                        </label>
                        <input
                          type="email"
                          value={shippingInfo.email}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="john@example.com"
                        />
                        {formErrors.email && (
                          <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Address Line 1 *
                      </label>
                      <input
                        type="text"
                        value={shippingInfo.addressLine1}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, addressLine1: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="123 Main St"
                      />
                      {formErrors.addressLine1 && (
                        <p className="text-red-400 text-xs mt-1">{formErrors.addressLine1}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        value={shippingInfo.addressLine2}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, addressLine2: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Apt 4B"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          value={shippingInfo.city}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="New York"
                        />
                        {formErrors.city && (
                          <p className="text-red-400 text-xs mt-1">{formErrors.city}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          State *
                        </label>
                        <input
                          type="text"
                          value={shippingInfo.state}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="NY"
                        />
                        {formErrors.state && (
                          <p className="text-red-400 text-xs mt-1">{formErrors.state}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Postal Code *
                        </label>
                        <input
                          type="text"
                          value={shippingInfo.postalCode}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, postalCode: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="10001"
                        />
                        {formErrors.postalCode && (
                          <p className="text-red-400 text-xs mt-1">{formErrors.postalCode}</p>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Country *
                        </label>
                        <input
                          type="text"
                          value={shippingInfo.country}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, country: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="US"
                        />
                        {formErrors.country && (
                          <p className="text-red-400 text-xs mt-1">{formErrors.country}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={shippingInfo.phone}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Notes
                      </label>
                      <textarea
                        value={shippingInfo.notes}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, notes: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                        placeholder="Special instructions..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-red-400 font-semibold mb-1">Checkout Error</h3>
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-slate-900/50 border border-white/10 rounded-xl p-6 sticky top-8">
                <h2 className="text-xl font-semibold text-white mb-6">Order Summary</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Items</span>
                    <span className="text-white">{summary.totalQuantity}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Subtotal</span>
                    <span className="text-white font-semibold">{totalCredits} credits</span>
                  </div>
                  {walletBalance < totalCredits && (
                    <div className="pt-2 border-t border-white/10">
                      <p className="text-xs text-red-400">
                        Insufficient balance. You need {totalCredits - walletBalance} more credits.
                      </p>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={submitting || isCheckingOut || walletBalance < totalCredits}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white font-bold rounded-xl hover:from-indigo-600 hover:to-fuchsia-600 transition-all shadow-lg shadow-indigo-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting || isCheckingOut ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Purchase</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

