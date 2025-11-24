# Cart System Documentation

## Overview

The Cart System is a production-ready, enterprise-grade shopping cart implementation for managing multiple item types (card listings, avatar listings, drop listings, and design sets) with support for both digital and physical products.

## Key Features

- **Multi-Item Type Support**: Handles cards, avatars, drops, and design sets
- **Dual Storage Strategy**: Backend sync with localStorage fallback
- **Saga Pattern Orchestration**: Reliable checkout with compensation on failure
- **Type-Safe API**: Full TypeScript support with comprehensive type definitions
- **State Management**: Centralized store with reactive updates
- **Error Handling**: Comprehensive error handling with retry logic
- **Optimistic Updates**: Immediate UI feedback with backend sync
- **Offline Support**: Works offline with localStorage persistence

## Architecture Highlights

- **Centralized Store**: Single source of truth for cart state
- **Service Layer**: Unified API with graceful fallback strategies
- **Action Factory**: DRY pattern for consistent action creation
- **Saga Orchestrator**: State machine-based checkout process
- **Error Factory**: Standardized error handling
- **Selector Pattern**: Efficient computed state access

## Quick Start

```typescript
import { useCart } from '../hooks/useCart';

function MyComponent() {
  const { items, addToCart, totalCredits, isLoading } = useCart();

  const handleAddToCart = async () => {
    await addToCart({
      type: 'card_listing',
      listingId: '123',
      quantity: 1,
      metadata: {
        title: 'Card Title',
        priceCredits: 100,
      },
    });
  };

  return (
    <div>
      <p>Items: {items.length}</p>
      <p>Total: {totalCredits} credits</p>
      <button onClick={handleAddToCart} disabled={isLoading}>
        Add to Cart
      </button>
    </div>
  );
}
```

## Documentation Structure

- **[Architecture Guide](./ARCHITECTURE.md)** - System architecture and design patterns
- **[API Reference](./API_REFERENCE.md)** - Complete API documentation
- **[Type Definitions](./TYPES.md)** - TypeScript type reference
- **[Usage Guide](./USAGE_GUIDE.md)** - Practical usage examples
- **[Checkout Process](./CHECKOUT.md)** - Checkout orchestration details
- **[Best Practices](./BEST_PRACTICES.md)** - Development guidelines
- **[Troubleshooting](./TROUBLESHOOTING.md)** - Common issues and solutions

## Core Concepts

### Cart Items

The cart supports four item types:
- **Card Listings**: Digital card marketplace items
- **Avatar Listings**: Digital avatar marketplace items
- **Drop Listings**: Secondary marketplace items
- **Design Sets**: Physical print orders requiring shipping

### State Management

The cart uses a centralized store pattern:
- **Store**: Single source of truth (`cartStore`)
- **Actions**: Immutable state updates
- **Selectors**: Computed state access
- **Subscribers**: Reactive state updates

### Service Layer

Unified service layer with:
- **Backend Sync**: API integration with retry logic
- **LocalStorage Fallback**: Offline support
- **Conflict Resolution**: Automatic sync strategies
- **Error Recovery**: Graceful degradation

### Checkout Process

Saga-based checkout orchestration:
- **Validation**: Pre-checkout validation
- **Processing**: Item type handlers
- **Compensation**: Rollback on failure
- **State Machine**: Clear state transitions

## Installation

The cart system is already integrated into the application. Import from:

```typescript
import { useCart, addToCartAction, ... } from '../services/cart';
```

## Requirements

- React 18+
- TypeScript 4.5+
- UUID library (for item IDs)

## Support

For issues or questions, refer to:
- [Troubleshooting Guide](./TROUBLESHOOTING.md)
- [Best Practices](./BEST_PRACTICES.md)
- [API Reference](./API_REFERENCE.md)

