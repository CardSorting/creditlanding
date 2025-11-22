# Drop System: NFT Mint Concept Implementation

## Overview

The Drops feature mirrors the NFT minting process, where each drop represents a unique, limited-edition release. Similar to how NFTs have unique token IDs and each mint is a distinct release, our drops ensure uniqueness per design set.

## Core Concept: Uniqueness

### NFT Mint Parallel
- **NFTs**: Each NFT has a unique token ID, and each collection mint is a unique release
- **Drops**: Each drop is unique per `design_set_id` - only one active drop can exist per design set per seller

### Uniqueness Guarantee

1. **Database Constraint**: 
   - Partial unique index: `ux_active_listing_once` ensures only one active listing per `design_set_id` + `seller_id`
   - This prevents duplicate active drops for the same design set

2. **Backend Filtering**:
   - `/api/v1/marketplace/drops/seller/:sellerId` endpoint ensures uniqueness
   - When multiple drops exist for the same design set, priority is:
     - **Live** drops (highest priority)
     - **Upcoming** drops (medium priority)
     - **Ended** drops (lowest priority)
   - Within the same status, most recent drop is selected

3. **Frontend Deduplication**:
   - `fetchSellerDrops()` uses the dedicated backend endpoint
   - Additional client-side filtering ensures no duplicates are displayed

## Seller Drops Page

### Purpose
The seller drops page (`/drops/seller/:sellerId`) showcases a seller's unique drops collection, similar to an NFT artist's mint page.

### Features

1. **Unique Drop Display**:
   - Shows only one drop per design set
   - Automatically filters to show the most relevant drop (live > upcoming > ended)
   - Prevents duplicate drops from cluttering the view

2. **Status-Based Organization**:
   - **Live Drops**: Currently active and purchasable
   - **Upcoming Drops**: Scheduled but not yet live
   - **Ended Drops**: Past drops that have completed

3. **Promotional Tools**:
   - Shareable URL: `/drops/seller/:sellerId`
   - Social sharing buttons
   - Copy link functionality
   - Direct link to seller's drop collection

## API Endpoints

### GET `/api/v1/marketplace/drops/seller/:sellerId`

Returns unique drops for a seller, ensuring only one drop per design set.

**Query Parameters**:
- `status` (optional): Filter by `live`, `upcoming`, `ended`, or `all` (default)

**Response**:
- Array of unique `MarketplaceListing` objects
- Each drop is enriched with `dropInfo` containing status, timing, and purchase eligibility

**Uniqueness Logic**:
1. Fetches all drops for seller
2. Filters by status if provided
3. Groups by `design_set_id`
4. Selects best drop per group (live > upcoming > ended, then most recent)
5. Returns deduplicated array

## Implementation Details

### Backend (`listingController.ts`)

```typescript
static getSellerDrops = asyncHandler(async (req: Request, res: Response) => {
  // 1. Fetch all drops for seller
  // 2. Enrich with dropInfo
  // 3. Filter by status if provided
  // 4. Ensure uniqueness per design_set_id
  // 5. Sort and return
});
```

### Frontend (`fetchSellerDrops`)

```typescript
export const fetchSellerDrops = async (sellerId: string, params?: {
  status?: 'upcoming' | 'live' | 'ended' | 'all';
}): Promise<MarketplaceListing[]> => {
  // Uses dedicated backend endpoint
  // Backend handles all uniqueness logic
  return apiGet(`/api/v1/marketplace/drops/seller/${sellerId}`);
};
```

## Benefits of NFT Mint Approach

1. **Scarcity**: Each drop is unique, creating exclusivity
2. **Clarity**: No duplicate drops confuse buyers
3. **Promotion**: Sellers can share a clean, curated drops page
4. **Trust**: Buyers see only the most relevant drop per design set
5. **Organization**: Clear status-based categorization

## User Experience

### For Sellers:
- Create drops knowing only one will be shown per design set
- Share a clean drops page URL
- Promote their unique releases effectively

### For Buyers:
- See only unique drops (no duplicates)
- Understand which drop is currently active
- Know when upcoming drops will go live
- View seller's complete drop history

## Drop Creation Wizard (NFT Mint-Style)

### Overview
A comprehensive step-by-step wizard for creating drops that mirrors NFT minting platforms like OpenSea, Foundation, and Rarible.

### Features Implemented

1. **Step-by-Step Onboarding**:
   - **Step 1: Basic Info** - Design set selection, title, price, stock limit (total supply)
   - **Step 2: Schedule** - Drop start/end times with validation
   - **Step 3: Metadata** - NFT-style metadata (collection, rarity, traits)
   - **Step 4: Preview** - Complete drop preview before publishing

2. **NFT-Style Metadata**:
   - **Collection Name**: Group drops into collections
   - **Rarity Tiers**: Common, Uncommon, Rare, Epic, Legendary
   - **Traits**: Custom trait system (trait_type: value pairs)
   - **Tags**: Comma-separated tags for discoverability

3. **Drop Preview**:
   - Visual preview card showing how buyers will see the drop
   - Mint statistics (total supply, price, available)
   - Schedule information
   - Metadata display (rarity, traits, tags)

4. **Validation & UX**:
   - Real-time validation at each step
   - Progress indicator showing completion status
   - Clear error messages
   - Helpful tooltips and guidance

### Usage

Sellers can toggle between "Regular Listing" and "Create Drop (NFT-Style)" modes in the marketplace. The wizard guides them through:

1. Selecting design set and setting basic info
2. Scheduling the drop (minimum 1 hour advance)
3. Adding metadata for discoverability
4. Previewing before publishing

### Integration

The wizard integrates with the existing `useCreateListing` hook and converts drop form data to the standard listing format. Metadata is currently stored in description/tags fields (can be extended to dedicated database fields).

## Future Enhancements

1. **Drop History**: Track all drops for a design set (even ended ones)
2. **Drop Analytics Dashboard**: Show mint statistics (total mints, remaining, sales velocity, etc.)
3. **Drop Verification**: Add verification badges for authentic drops
4. **Drop Collections**: Enhanced collection grouping and management
5. **Metadata Storage**: Dedicated database fields for collection, rarity, and traits
6. **Trait Filtering**: Allow buyers to filter drops by traits
7. **Rarity Sorting**: Sort drops by rarity tier

## Related Documentation

- [Drop Scheduling](./DROP_SCHEDULING.md) - Backend drop scheduling implementation
- [Marketplace Schema](../server/SCHEMA_QUICK_REFERENCE.md) - Database schema details

