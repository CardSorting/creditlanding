/**
 * Order Confirmation Page
 * Shows order confirmation after successful checkout (inspired by Shopify)
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Package, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { getOrderById, PrintOrder } from '../services/orders';

interface OrderConfirmationProps {
  orderId?: string;
}

function OrderConfirmation({ orderId: orderIdProp }: OrderConfirmationProps = {}) {
  const { isAuth } = useAuth();
  const router = useRouter();
  // Support both Next.js props and React Router params
  const orderId = orderIdProp || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('orderId') : null) || '';
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<PrintOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuth) {
      navigate('/signin');
      return;
    }

    if (!orderId) {
      router.push('/gallery');
      return;
    }

    loadOrder();
  }, [isAuth, navigate, orderId]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError(null);
      const orderData = await getOrderById(orderId!);
      setOrder(orderData);
    } catch (err: any) {
      setError(err.message || 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuth) {
    return null;
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
        {/* Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
          <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-green-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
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
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-2xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
          {loading ? (
            <div className="space-y-4">
              <div className="h-64 bg-slate-900/30 rounded-xl animate-pulse" />
            </div>
          ) : error ? (
            <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
              <p className="text-red-300">{error}</p>
            </div>
          ) : order ? (
            <div className="text-center space-y-8">
              {/* Success Icon */}
              <div className="flex justify-center">
                <div className="p-6 bg-green-500/20 rounded-full border border-green-500/30">
                  <CheckCircle2 className="w-16 h-16 text-green-400" />
                </div>
              </div>

              {/* Success Message */}
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-white">Order Confirmed!</h1>
                <p className="text-slate-400">
                  Thank you for your order. We've received your order and will process it shortly.
                </p>
              </div>

              {/* Order Details */}
              <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-left space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                  <Package className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-lg font-semibold text-white">Order Details</h2>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Order Number</div>
                    <div className="text-sm font-mono text-indigo-400">
                      {order.order_number || `#${order.id.slice(0, 8)}`}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Status</div>
                    <div className="text-sm text-slate-300 capitalize">{order.status}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Quantity</div>
                    <div className="text-sm text-slate-300">
                      {order.quantity} × {order.variant_type}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Order Date</div>
                    <div className="text-sm text-slate-300">
                      {new Date(order.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {order.design_set_name && (
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Design Set</div>
                    <div className="text-sm text-slate-300">{order.design_set_name}</div>
                  </div>
                )}

                <div className="pt-4 border-t border-white/10">
                  <div className="text-xs text-slate-400 mb-2">Shipping Address</div>
                  <div className="text-sm text-slate-300 space-y-1">
                    <div>{order.shipping_name}</div>
                    <div>{order.shipping_address_line1}</div>
                    {order.shipping_address_line2 && <div>{order.shipping_address_line2}</div>}
                    <div>
                      {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
                    </div>
                    <div>{order.shipping_country}</div>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">What's Next?</h3>
                <ul className="space-y-3 text-sm text-slate-400 text-left">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                    <span>You'll receive an email confirmation shortly</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                    <span>We'll notify you when your order ships</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                    <span>You can track your order status in your gallery</span>
                  </li>
                </ul>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={() => navigate('/gallery')}
                  className="flex-1 px-4 py-2.5 bg-slate-800/50 hover:bg-slate-800 border border-white/10 rounded-xl text-slate-300 font-medium transition-colors"
                >
                  View Gallery
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="flex-1 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 rounded-xl text-white font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  Go Home
                </button>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default OrderConfirmation;

