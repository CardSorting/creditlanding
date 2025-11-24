/**
 * Cart Item Component
 * 
 * Individual cart item display with quantity, remove, item type badge.
 * Handles different item types (card, avatar, drop, design set).
 */

import React from 'react';
import { X, Plus, Minus, Image as ImageIcon } from 'lucide-react';
import { useCartContext } from '../../contexts/CartContext';
import type { CartItem as CartItemType } from '../../services/cart';

interface CartItemProps {
  item: CartItemType;
  onRemove?: () => void;
  onQuantityChange?: (quantity: number) => void;
  showImage?: boolean;
  compact?: boolean;
}

export function CartItem({ 
  item, 
  onRemove, 
  onQuantityChange,
  showImage = true,
  compact = false,
}: CartItemProps) {
  const { removeFromCart, updateItem, isRemoving, isUpdating } = useCartContext();

  const handleRemove = async () => {
    if (onRemove) {
      onRemove();
    } else {
      await removeFromCart(item.id);
    }
  };

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1) {
      await handleRemove();
      return;
    }
    
    if (onQuantityChange) {
      onQuantityChange(newQuantity);
    } else {
      await updateItem({ itemId: item.id, quantity: newQuantity });
    }
  };

  const getItemTitle = () => {
    if (item.type === 'card_listing' || item.type === 'avatar_listing' || item.type === 'drop_listing') {
      return item.metadata.title;
    }
    return item.metadata.name;
  };

  const getItemPrice = () => {
    if (item.type === 'design_set') {
      return null; // Design sets don't have price in credits
    }
    return item.metadata.priceCredits;
  };

  const getItemImage = () => {
    return item.metadata.imageUrl;
  };

  const getItemTypeLabel = () => {
    switch (item.type) {
      case 'card_listing':
        return 'Card';
      case 'avatar_listing':
        return 'Avatar';
      case 'drop_listing':
        return 'Drop';
      case 'design_set':
        return 'Design Set';
      default:
        return 'Item';
    }
  };

  const getItemTypeColor = () => {
    switch (item.type) {
      case 'card_listing':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
      case 'avatar_listing':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'drop_listing':
        return 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30';
      case 'design_set':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      default:
        return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const price = getItemPrice();
  const imageUrl = getItemImage();

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 bg-slate-900/30 rounded-lg border border-white/10">
        {showImage && (
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-800 flex items-center justify-center shrink-0">
            {imageUrl ? (
              <img src={imageUrl} alt={getItemTitle()} className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="w-6 h-6 text-slate-400" />
            )}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getItemTypeColor()}`}>
              {getItemTypeLabel()}
            </span>
          </div>
          <h4 className="text-sm font-medium text-white truncate">{getItemTitle()}</h4>
          {price !== null && (
            <p className="text-xs text-slate-400">{price} credits × {item.quantity}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 border border-white/10 rounded">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={isUpdating}
              className="p-1 hover:bg-white/10 disabled:opacity-50"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-2 text-sm">{item.quantity}</span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={isUpdating}
              className="p-1 hover:bg-white/10 disabled:opacity-50"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <button
            onClick={handleRemove}
            disabled={isRemoving}
            className="p-1 hover:bg-red-500/20 text-red-400 rounded disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-4 p-4 bg-slate-900/30 rounded-xl border border-white/10">
      {showImage && (
        <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-800 flex items-center justify-center shrink-0">
          {imageUrl ? (
            <img src={imageUrl} alt={getItemTitle()} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-8 h-8 text-slate-400" />
          )}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className={`px-2 py-1 rounded text-xs font-medium border ${getItemTypeColor()}`}>
            {getItemTypeLabel()}
          </span>
        </div>
        <h4 className="text-base font-semibold text-white mb-1">{getItemTitle()}</h4>
        {price !== null && (
          <p className="text-sm text-slate-400 mb-3">{price} credits each</p>
        )}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border border-white/10 rounded-lg">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={isUpdating}
              className="p-1.5 hover:bg-white/10 disabled:opacity-50 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-medium min-w-[2rem] text-center">{item.quantity}</span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={isUpdating}
              className="p-1.5 hover:bg-white/10 disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {price !== null && (
            <span className="text-sm font-semibold text-white">
              Total: {price * item.quantity} credits
            </span>
          )}
        </div>
      </div>
      <button
        onClick={handleRemove}
        disabled={isRemoving}
        className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg disabled:opacity-50 transition-colors"
        aria-label="Remove item"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

