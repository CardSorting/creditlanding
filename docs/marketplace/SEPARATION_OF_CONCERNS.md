# Marketplace UI - Separation of Concerns Refactoring

## Overview

The Marketplace UI has been refactored to follow separation of concerns principles, breaking down the monolithic component into smaller, focused components and custom hooks.

## Architecture

### Custom Hooks (`src/hooks/`)

#### `useMarketplaceData.ts`
**Responsibility**: Data fetching and state management for marketplace data
- Fetches listings, wallet summary, design sets, and popular tags
- Handles loading states and errors
- Provides refresh functions for listings and wallet
- Manages credit claiming logic

**Exports**:
- `useMarketplaceData(filters)` - Main hook for marketplace data
- `MarketplaceFilters` - Type definition for filter state

#### `useMarketplaceFilters.ts`
**Responsibility**: Filter state management
- Manages search, tags, price range, and sorting filters
- Provides filter toggle and clear functionality
- Tracks active filter state

**Exports**:
- `useMarketplaceFilters()` - Hook for filter management

#### `useCreateListing.ts`
**Responsibility**: Listing creation form state and logic
- Manages form state (design set, title, description, price, tags, etc.)
- Handles tag input and management
- Provides form submission logic
- Manages form reset functionality

**Exports**:
- `useCreateListing(designSets, onSuccess)` - Hook for listing creation
- `CreateListingForm` - Type definition for form state

#### `usePurchaseListing.ts`
**Responsibility**: Purchase transaction management
- Tracks purchase target (loading state)
- Handles purchase API calls
- Provides purchase success callback

**Exports**:
- `usePurchaseListing(onSuccess)` - Hook for purchase management

### Components (`src/components/marketplace/`)

#### `MarketplaceHeader.tsx`
**Responsibility**: Hero section and wallet display
- Displays marketplace hero content
- Shows credit balance and wallet summary
- Handles credit claiming UI

**Props**:
- `wallet: WalletSummary | null`
- `onClaimCredits: () => Promise<void>`

#### `CreateListingForm.tsx`
**Responsibility**: Listing creation form UI
- Renders form for creating new listings
- Handles design set selection and preview
- Manages tag input and display
- Shows empty state when no design sets available

**Props**:
- Form state and handlers from `useCreateListing` hook
- Design sets and popular tags
- Form submission handler

#### `MarketplaceFilters.tsx`
**Responsibility**: Search and filter UI
- Search input
- Popular tags display
- Advanced filters panel (price range, sorting)
- Active filter tags display

**Props**:
- Filter state and handlers from `useMarketplaceFilters` hook
- Popular tags data

#### `MarketplaceListings.tsx`
**Responsibility**: Listings display and controls
- View mode toggle (grid/list)
- Filter toggle button
- Refresh button
- Listings grid/list display
- Empty state display

**Props**:
- Listings data
- Loading state
- View mode state
- Purchase handlers
- Filter state

#### `MarketplaceSidebar.tsx`
**Responsibility**: Sidebar content
- Recent transactions display
- Active inventory (user's listings)

**Props**:
- `wallet: WalletSummary | null`

#### `StatusMessage.tsx`
**Responsibility**: Status message display
- Success/error message display
- Dismiss functionality

**Props**:
- `type: 'success' | 'error'`
- `text: string`
- `onDismiss: () => void`

### Main Component (`src/pages/Marketplace.tsx`)

**Responsibility**: Composition and coordination
- Composes all hooks and components
- Handles cross-cutting concerns (status messages, navigation)
- Coordinates between different parts of the UI
- Minimal business logic (delegated to hooks)

## Benefits

### 1. **Separation of Concerns**
- **Data Layer**: Hooks handle all data fetching and state management
- **Business Logic**: Hooks encapsulate business rules (filtering, validation)
- **Presentation**: Components focus solely on rendering UI
- **Coordination**: Main component orchestrates interactions

### 2. **Reusability**
- Hooks can be reused in other components
- Components are self-contained and reusable
- Filter logic can be shared across different views

### 3. **Testability**
- Each hook can be tested independently
- Components can be tested with mock props
- Business logic is isolated from UI rendering

### 4. **Maintainability**
- Single Responsibility Principle: Each file has one clear purpose
- Easy to locate and fix bugs
- Changes to one area don't affect others

### 5. **Readability**
- Smaller, focused files are easier to understand
- Clear naming conventions
- Well-defined interfaces between layers

## File Structure

```
src/
├── hooks/
│   ├── useMarketplaceData.ts      # Data fetching & state
│   ├── useMarketplaceFilters.ts   # Filter state management
│   ├── useCreateListing.ts        # Listing creation logic
│   └── usePurchaseListing.ts      # Purchase logic
├── components/
│   └── marketplace/
│       ├── MarketplaceHeader.tsx      # Hero section
│       ├── CreateListingForm.tsx      # Listing form
│       ├── MarketplaceFilters.tsx     # Search & filters
│       ├── MarketplaceListings.tsx    # Listings display
│       ├── MarketplaceSidebar.tsx     # Sidebar content
│       └── StatusMessage.tsx          # Status messages
└── pages/
    └── Marketplace.tsx              # Main composition component
```

## Data Flow

1. **User Interaction** → Component event handler
2. **Event Handler** → Hook function call
3. **Hook** → API service call
4. **API Response** → Hook state update
5. **State Update** → Component re-render
6. **Component** → UI update

## Example: Creating a Listing

1. User fills form in `CreateListingForm` component
2. Component calls `createListing.updateForm()` from hook
3. User submits form
4. Component calls `createListing.handleSubmit()`
5. Hook calls API service `createMarketplaceListing()`
6. On success, hook calls `onSuccess` callback
7. Main component updates listings via `marketplaceData.refreshListings()`
8. UI updates with new listing

## Future Improvements

1. **Error Boundaries**: Add error boundaries around components
2. **Loading States**: Extract loading skeletons into reusable components
3. **Form Validation**: Extract validation logic into separate utilities
4. **Type Safety**: Add stricter TypeScript types for API responses
5. **Caching**: Add React Query or similar for better data caching
6. **Optimistic Updates**: Add optimistic UI updates for better UX

