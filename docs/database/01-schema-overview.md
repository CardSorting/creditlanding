# Schema Overview

## Complete Database Schema Reference

This document provides a comprehensive overview of the database schema, organized by domain.

**Last Updated:** 2025-01-15

---

## 📊 Schema Statistics

- **Total Models:** 11
- **Total Indexes:** 50+
- **Total Functions:** 18+
- **Total Views:** 10+
- **Total Constraints:** 20+

---

## 🏗️ Domain Organization

### Credits Domain

#### `CreditWallet`
User's credit wallet for marketplace transactions.

**Fields:**
- `userId` (PK) - User identifier
- `balance` - Current credit balance (default: 250)
- `createdAt` - Wallet creation timestamp
- `updatedAt` - Last update timestamp

**Relations:**
- `transactions` → `CreditTransaction[]`

**Key Features:**
- One wallet per user
- Non-negative balance constraint
- Automatic wallet creation

#### `CreditTransaction`
Immutable ledger of all credit movements.

**Fields:**
- `id` (PK) - Transaction identifier
- `userId` - User identifier
- `amount` - Credit amount (positive = credit, negative = debit)
- `type` - Transaction type (VARCHAR, enum migration ready)
- `relatedListingId` - Related marketplace listing
- `counterpartyId` - Other party in transaction
- `description` - Human-readable description
- `createdAt` - Transaction timestamp

**Relations:**
- `wallet` → `CreditWallet`

**Key Features:**
- Immutable records
- Supports double-entry bookkeeping
- Comprehensive indexing for analytics

---

### Marketplace Domain

#### `MarketplaceListing`
Marketplace listings for design sets.

**Fields:**

**Core Fields:**
- `id` (PK) - Listing identifier
- `designSetId` - Design set reference
- `sellerId` - Seller identifier
- `sellerHandle` - Seller display name (denormalized)
- `title` - Listing title
- `description` - Listing description
- `priceCredits` - Price in credits
- `status` - Listing status (VARCHAR, enum migration ready)
- `totalSales` - Total sales count
- `createdAt` - Creation timestamp
- `updatedAt` - Update timestamp
- `deletedAt` - Soft delete timestamp

**Stock Fields:**
- `stockLimit` - Stock limit (NULL = unlimited)
- `stockAvailable` - Available stock

**Drop Fields:**
- `isDrop` - Whether this is a drop
- `dropStartTime` - Drop start time
- `dropEndTime` - Drop end time
- `dropStatus` - Drop status (calculated)
- `dropTeaser` - Drop teaser text
- `dropCollectionName` - Collection name
- `dropRarity` - Rarity tier
- `dropTraits` - NFT-style traits (JSONB)

**Relations:**
- `purchases` → `DesignSetPurchase[]`
- `tags` → `ListingTag[]`
- `dropOwnerships` → `DropOwnership[]`

**Key Features:**
- Supports both regular listings and drops
- Soft delete support
- Comprehensive indexing
- Partial unique constraint (one active listing per design set per seller)

#### `DesignSetPurchase`
Purchase records for design set transactions.

**Fields:**
- `id` (PK) - Purchase identifier
- `listingId` - Marketplace listing reference
- `designSetId` - Design set reference
- `buyerId` - Buyer identifier
- `sellerId` - Seller identifier (denormalized)
- `creditsSpent` - Credits spent
- `idempotencyKey` - Idempotency key
- `createdAt` - Purchase timestamp

**Relations:**
- `listing` → `MarketplaceListing`
- `dropOwnership` → `DropOwnership?`

**Key Features:**
- Immutable purchase records
- Idempotency support
- Unique constraint (one purchase per listing per buyer)

#### `Tag`
Marketplace listing tags for categorization.

**Fields:**
- `id` (PK) - Tag identifier
- `name` - Tag name (unique, normalized)
- `displayName` - Display name
- `category` - Tag category
- `usageCount` - Usage count (denormalized)
- `createdAt` - Creation timestamp

**Relations:**
- `listings` → `ListingTag[]`

**Key Features:**
- Unique tag names
- Usage count tracking
- Category organization

#### `ListingTag`
Junction table for listings and tags.

**Fields:**
- `id` (PK) - Junction identifier
- `listingId` - Listing reference
- `tagId` - Tag reference
- `createdAt` - Association timestamp

**Relations:**
- `listing` → `MarketplaceListing`
- `tag` → `Tag`

**Key Features:**
- Many-to-many relationship
- Unique constraint (no duplicate tag assignments)

---

### User Domain

#### `UserDesign`
User-created card designs.

**Fields:**
- `id` (PK) - Design identifier
- `userId` - Owner identifier
- `name` - Design name
- `imageDataUrl` - Image data URL
- `variantType` - Design variant type
- `designSetId` - Design set identifier
- `baseTemplateUrl` - Base template URL
- `overlayImageUrl` - Overlay image URL
- `prompt` - AI generation prompt
- `imageFileId` - Image file reference
- `createdAt` - Creation timestamp
- `updatedAt` - Update timestamp
- `deletedAt` - Soft delete timestamp

**Key Features:**
- Supports design variants (A/B testing)
- Design set grouping
- Soft delete support
- Comprehensive indexing

---

### Drops Domain (NFT-Style Ownership System)

#### `DropOwnership`
NFT-style drop ownership tracking.

**Fields:**
- `id` (PK) - Ownership token ID
- `listingId` - Drop listing reference
- `designSetId` - Design set reference
- `ownerId` - Current owner identifier
- `purchaseId` - Purchase record reference
- `tokenNumber` - Token number within collection
- `acquiredAt` - Acquisition timestamp
- `purchasePrice` - Purchase price at acquisition
- `createdAt` - Creation timestamp
- `updatedAt` - Update timestamp

**Relations:**
- `listing` → `MarketplaceListing`
- `purchase` → `DesignSetPurchase`
- `transfers` → `DropOwnershipTransfer[]`
- `secondaryListings` → `DropOwnershipListing[]`
- `activities` → `DropOwnershipActivity[]`

**Key Features:**
- Unique token numbers per listing
- One ownership token per purchase
- Complete provenance tracking

#### `DropOwnershipTransfer`
Ownership transfer history (provenance tracking).

**Fields:**
- `id` (PK) - Transfer identifier
- `ownershipId` - Ownership token reference
- `fromOwnerId` - Previous owner
- `toOwnerId` - New owner
- `transferType` - Transfer type
- `transferPrice` - Transfer price (if applicable)
- `transferredAt` - Transfer timestamp
- `note` - Optional note
- `transactionId` - Transaction reference

**Relations:**
- `ownership` → `DropOwnership`

**Key Features:**
- Complete transfer history
- Immutable records
- Supports multiple transfer types

#### `DropOwnershipListing`
Secondary market listings for owned tokens.

**Fields:**
- `id` (PK) - Listing identifier
- `ownershipId` - Ownership token reference
- `sellerId` - Seller identifier
- `priceCredits` - Listing price
- `status` - Listing status
- `createdAt` - Creation timestamp
- `updatedAt` - Update timestamp
- `endedAt` - End timestamp
- `buyerId` - Buyer identifier (if sold)
- `purchaseTransactionId` - Purchase transaction reference

**Relations:**
- `ownership` → `DropOwnership`

**Key Features:**
- One active listing per token
- Tracks sale history

#### `DropOwnershipActivity`
Activity log for ownership tokens.

**Fields:**
- `id` (PK) - Activity identifier
- `ownershipId` - Ownership token reference
- `activityType` - Activity type
- `actorId` - User who performed activity
- `relatedUserId` - Related user
- `price` - Activity price (if applicable)
- `createdAt` - Activity timestamp
- `metadata` - Additional metadata (JSONB)

**Relations:**
- `ownership` → `DropOwnership`

**Key Features:**
- Complete activity feed
- Supports multiple activity types
- JSONB metadata for flexibility

---

## 🔗 Relationships

### Primary Relationships

```
CreditWallet (1) ──→ (N) CreditTransaction
MarketplaceListing (1) ──→ (N) DesignSetPurchase
MarketplaceListing (1) ──→ (N) ListingTag ──→ (N) Tag
MarketplaceListing (1) ──→ (N) DropOwnership
DesignSetPurchase (1) ──→ (1) DropOwnership
DropOwnership (1) ──→ (N) DropOwnershipTransfer
DropOwnership (1) ──→ (N) DropOwnershipListing
DropOwnership (1) ──→ (N) DropOwnershipActivity
```

---

## 📈 Schema Evolution

### Version History

- **v2.0** (2025-01-15): Comprehensive improvements
  - Added 20+ indexes
  - Added 18+ database functions
  - Added helper views and materialized views
  - Added monitoring views
  - Prepared enum migration

- **v1.0**: Initial schema
  - Core tables
  - Basic indexes
  - Basic constraints

---

## 🎯 Key Design Decisions

### 1. Domain Separation
- Clear separation between Credits, Marketplace, Drops, and User domains
- Shared tables where appropriate (MarketplaceListing for drops)
- Independent domain evolution

### 2. Soft Deletes
- `deletedAt` timestamp for soft deletes
- Allows data recovery
- Maintains referential integrity

### 3. Denormalization
- `sellerHandle` in MarketplaceListing
- `totalSales` in MarketplaceListing
- `usageCount` in Tag
- Improves query performance

### 4. NFT-Style Ownership
- Unique token numbers
- Complete provenance tracking
- Activity feed
- Transfer history

### 5. Idempotency
- `idempotencyKey` in purchases
- Prevents duplicate charges
- Supports retry logic

---

## 📝 Next Steps

- Review [Domain Architecture](./02-domain-architecture.md) for architecture details
- Check [Database Functions](./03-database-functions.md) for available functions
- See [Query Patterns](./10-query-patterns.md) for usage examples

