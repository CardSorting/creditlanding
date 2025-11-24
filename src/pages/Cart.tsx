/**
 * Cart Page
 * 
 * Full cart page view with all items, summary, checkout.
 */

'use client';

import { useRouter } from 'next/navigation';
import { ShoppingBag, ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { useCartContext } from '../contexts/CartContext';
import { CartItem } from '../components/cart/CartItem';
import { useAuth } from '../contexts/AuthContext';

export default function Cart() {
  const router = useRouter();
  const { isAuth } = useAuth();
  const {
    items,
    isEmpty,
    totalCredits,
    summary,
    clearCart,
    isCheckingOut,
  } = useCartContext();

  const handleCheckout = () => {
    if (!isAuth) {
      router.push('/sign-in');
      return;
    }
    router.push('/checkout');
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      await clearCart();
    }
  };

  if (!isAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Please log in to view your cart</h1>
          <button
            onClick={() => router.push('/sign-in')}
            className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors"
          >
            Log In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-8 h-8 text-indigo-400" />
              <h1 className="text-3xl font-bold text-white">Shopping Cart</h1>
              {!isEmpty && (
                <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-sm font-medium rounded">
                  {summary.totalItems} {summary.totalItems === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
          </div>
          {!isEmpty && (
            <button
              onClick={handleClearCart}
              className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Cart</span>
            </button>
          )}
        </div>

        {isEmpty ? (
          /* Empty Cart State */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <ShoppingBag className="w-24 h-24 text-slate-600 mb-6" />
            <h2 className="text-2xl font-bold text-white mb-3">Your cart is empty</h2>
            <p className="text-slate-400 mb-8 max-w-md">
              Looks like you haven't added any items to your cart yet. Start shopping to fill it up!
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => router.push('/marketplace')}
                className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors"
              >
                Browse Marketplace
              </button>
              <button
                onClick={() => router.push('/gallery')}
                className="px-6 py-3 border border-white/20 hover:bg-white/10 text-white rounded-lg transition-colors"
              >
                View Gallery
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-semibold text-white mb-4">Items</h2>
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>

            {/* Order Summary */}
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
                  {summary.hasDesignSets && (
                    <div className="pt-4 border-t border-white/10">
                      <p className="text-xs text-slate-400">
                        Design sets require shipping information and will be processed separately.
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleCheckout}
                    disabled={isCheckingOut}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white font-bold rounded-xl hover:from-indigo-600 hover:to-fuchsia-600 transition-all shadow-lg shadow-indigo-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isCheckingOut ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>Proceed to Checkout</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => router.push('/marketplace')}
                    className="w-full px-6 py-3 border border-white/20 hover:bg-white/10 text-white rounded-xl transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

