/**
 * Add to Cart Button Component
 * 
 * Reusable button component for adding items to cart.
 * Handles different item types (card, avatar, drop, design set).
 */

'use client';

import { useState } from 'react';
import { ShoppingCart, Check, Loader2 } from 'lucide-react';
import { useCartContext } from '../../contexts/CartContext';
import type { AddToCartRequest } from '../../services/cart';

interface AddToCartButtonProps {
  request: AddToCartRequest;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  disabled?: boolean;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function AddToCartButton({
  request,
  className = '',
  variant = 'default',
  size = 'md',
  showIcon = true,
  disabled = false,
  onSuccess,
  onError,
}: AddToCartButtonProps) {
  const { addToCart, isAdding } = useCartContext();
  const [success, setSuccess] = useState(false);

  const handleClick = async () => {
    if (disabled || isAdding) return;

    try {
      const result = await addToCart(request, { updateStore: true });
      
      if (result.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
        onSuccess?.();
      } else {
        throw result.error || new Error('Failed to add to cart');
      }
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      onError?.(err);
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const variantClasses = {
    default: 'bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white hover:from-indigo-600 hover:to-fuchsia-600',
    outline: 'border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-500 hover:text-white',
    ghost: 'text-indigo-500 hover:bg-indigo-500/10',
  };

  const baseClasses = `
    inline-flex items-center justify-center gap-2
    rounded-xl font-bold
    transition-all duration-200
    disabled:cursor-not-allowed disabled:opacity-60
    ${sizeClasses[size]}
    ${variantClasses[variant]}
    ${className}
  `;

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isAdding || success}
      className={baseClasses}
    >
      {isAdding ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Adding...</span>
        </>
      ) : success ? (
        <>
          <Check className="w-4 h-4" />
          <span>Added!</span>
        </>
      ) : (
        <>
          {showIcon && <ShoppingCart className="w-4 h-4" />}
          <span>Add to Cart</span>
        </>
      )}
    </button>
  );
}

