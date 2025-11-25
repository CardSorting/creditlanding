/**
 * Cart Icon Component
 * 
 * Shopping cart icon with badge showing item count.
 * Click opens cart sidebar.
 */

'use client';

import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCartContext } from '../../contexts/CartContext';

interface CartIconProps {
  onClick?: () => void;
  className?: string;
  showBadge?: boolean;
}

export function CartIcon({ onClick, className = '', showBadge = true }: CartIconProps) {
  const { itemCount, isEmpty } = useCartContext();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  // Animate badge when count changes
  const handleAnimation = () => {
    if (itemCount > 0) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  // Trigger animation when itemCount changes
  useEffect(() => {
    handleAnimation();
  }, [itemCount]);

  return (
    <button
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center ${className}`}
      aria-label={`Shopping cart with ${itemCount} items`}
    >
      <ShoppingCart className="w-6 h-6 text-white" />
      {showBadge && !isEmpty && itemCount > 0 && (
        <span
          className={`
            absolute -top-2 -right-2
            flex items-center justify-center
            min-w-[1.25rem] h-5
            px-1.5
            bg-gradient-to-r from-indigo-500 to-fuchsia-500
            text-white text-xs font-bold
            rounded-full
            ${isAnimating ? 'animate-bounce scale-110' : ''}
            transition-all duration-200
          `}
        >
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </button>
  );
}

