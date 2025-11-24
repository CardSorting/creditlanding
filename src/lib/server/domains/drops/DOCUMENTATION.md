# Drop System Documentation

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Core Concepts](#core-concepts)
4. [API Reference](#api-reference)
5. [Services](#services)
6. [Database Schema](#database-schema)
7. [Usage Examples](#usage-examples)
8. [Development Guide](#development-guide)

---

## Overview

The Drop System is an NFT-style ownership tracking system for limited-edition digital drops. It provides:

- **Scarce Sales Drops**: Limited stock with scheduled releases
- **Ownership Tracking**: Unique tokens for each purchase (like NFT token IDs)
- **Transfer History**: Complete provenance chain
- **Activity Feed**: Track all token activities (mint, transfer, sale)
- **Analytics**: Rarity scores, collection stats, and rankings

### Key Features

✅ **Independent System**: Completely separated from marketplace features  
✅ **Centralized Architecture**: Single source of truth for types, constants, and utilities  
✅ **Type-Safe**: Full TypeScript support with centralized types  
✅ **Maintainable**: Consistent patterns and reusable utilities  
✅ **Scalable**: Efficient query patterns and pagination support  

### What It Does NOT Do

❌ **Secondary Sales**: Use the main marketplace (`/api/v1/marketplace/*`) for sales  
❌ **Credit Management**: Wallet/credit operations handled by marketplace  
❌ **Purchase Processing**: Drop purchases go through marketplace purchase flow  

---

## Architecture

### Directory Structure

```
server/src/domains/drops/
├── types/
│   └── index.ts              # All TypeScript types and interfaces
├── validators/
│   └── dropValidators.ts     # Validation logic
├── utils/
│   ├── database.ts           # Database pool, transactions, JSON parsing
│   ├── queryBuilder.ts       # Dynamic WHERE clause builder
│   ├── paginatedQuery.ts     # Paginated query helper
│   ├── queryTemplates.ts     # Reusable SQL query templates
│   ├── resultMappers.ts      # Result mapping utilities
│   ├── transactionHelpers.ts # Transaction operation helpers
│   ├── businessRules.ts      # Business rule validation
│   └── serviceHelpers.ts    # Common service utilities
├── constants.ts              # System-wide constants (status, limits, errors)
├── controllers/
│   └── dropController.ts     # API request handlers
├── routes/
│   └── index.ts              # Route definitions with Swagger docs
└── services/
    ├── dropService.ts        # Core drop logic & status management
    ├── dropQueryService.ts  # Drop querying (independent from marketplace)
    ├── dropOwnershipService.ts # Ownership token management
    ├── dropTransferService.ts  # Transfer history & provenance
    ├── dropActivityService.ts # Activity feed tracking
    ├── dropAnalyticsService.ts # Rarity & analytics
    ├── dropUserLookupService.ts # User search utilities
    └── dropScheduler.ts     # Automatic status updates
```

### Design Principles

1. **Single Source of Truth**: All constants, types, and patterns centralized
2. **Separation of Concerns**: Each service handles one domain
3. **Consistency**: Uniform patterns across all services
4. **Type Safety**: TypeScript ensures correctness
5. **Maintainability**: Easy to update and extend

### Avatar & Trait Generation Integration

The drop system integrates with the avatar generation system to create unique, trait-based avatar collections. This integration follows a centralized architecture pattern with clear separation of concerns.

#### Integration Flow

1. **Avatar Generation** (Avatar Forge System)
   - User generates styled avatar using Gemini API
   - Avatar stored in `AvatarForgeRequest` table with `outputImageUrl`
   - User selects this avatar as the base for drop creation

2. **Drop Creation**
   - User configures drop settings including base avatar selection
   - Base image URL (`outputImageUrl`) stored in `drop_trait_config.baseImageUrl`
   - Drop listing created with generation status `pending`

3. **Trait Generation**
   - System generates unique trait combinations following rarity distribution
   - Trait combinations validated for uniqueness and variety
   - Combinations stored for avatar generation

4. **Avatar Generation** (Replicate API)
   - System generates avatars sequentially using Replicate's `google/nano-banana-pro` model
   - Traits applied one-by-one using prompt-only approach (no masking)
   - Each trait application uses previous result as new base image
   - Generated avatars stored in `drop_generated_avatars` table

5. **Token Assignment**
   - Pre-generated avatars assigned to ownership tokens on purchase
   - Each token receives unique avatar with traits and rarity score
   - Ownership tracking includes complete metadata

#### Key Services

**Drop Trait Generation Service** (`dropTraitGenerationService.ts`)
- Generates unique trait combinations with rarity distribution
- Manages trait combination validation and collision prevention
- Coordinates avatar generation process with checkpoint/resume capability

**Drop Avatar Generation Service** (`dropAvatarGenerationService.ts`)
- Generates avatars by applying traits sequentially
- Uses centralized `TraitApplicationHandler` for trait application
- Supports incremental storage and progress tracking

**Avatar Generation Services** (`services/avatarGeneration/`)
- Centralized components for avatar generation operations
- `TraitApplicationHandler`: Unified trait application with circuit breaker and retry logic
- `ProgressTracker`: Progress tracking and status updates
- `DatabaseOperations`: Centralized database operations for avatar storage

For detailed information on avatar generation architecture, see:
- `server/src/domains/drops/services/avatarGeneration/README.md`
- `docs/research/technical/AUTOMATED_DROP_TRAIT_GENERATION.md`

---

## Core Concepts

### Drop Lifecycle

```
UPCOMING → LIVE → ENDED
```

- **UPCOMING**: Scheduled but not yet available for purchase
- **LIVE**: Currently available for purchase
- **ENDED**: Sold out or past end time

### Ownership Tokens

Each drop purchase creates a unique **ownership token** (like NFT token IDs):

- Unique token number per drop listing
- Tracks owner, purchase details, and acquisition time
- Links to original listing and design set
- Maintains complete transfer history

### Transfer History (Provenance)

Every ownership change is recorded:

- **Purchase**: Initial mint when drop is purchased
- **Transfer**: Ownership transferred between users
- **Sale**: Ownership transferred through marketplace sale

### Activity Feed

Tracks all token activities:

- `mint`: Token created (purchase)
- `transfer`: Ownership transferred
- `sale`: Token sold through marketplace
- `list`: Token listed for sale (deprecated)
- `cancel`: Listing cancelled (deprecated)

---

## API Reference

### Base URL

All endpoints are under `/api/v1/drops`

### Drop Discovery

#### Get Upcoming Drops
```http
GET /api/v1/drops/upcoming?limit=20&offset=0
```

Returns scheduled drops that haven't started yet.

**Query Parameters:**
- `limit` (number, default: 20): Maximum number of drops
- `offset` (number, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Collection Name",
      "dropInfo": {
        "dropStatus": "upcoming",
        "dropStartTime": "2024-01-01T00:00:00Z",
        "stockLimit": 100,
        "stockAvailable": 100
      }
    }
  ]
}
```

#### Get Live Drops
```http
GET /api/v1/drops/live?limit=20&offset=0
```

Returns drops currently available for purchase.

#### Get Seller Drops
```http
GET /api/v1/drops/seller/:sellerId?status=all
```

Returns unique drops for a seller, filtered by status.

**Path Parameters:**
- `sellerId` (string, required): Seller user ID

**Query Parameters:**
- `status` (string, optional): Filter by status (`all`, `live`, `upcoming`, `ended`)

### Ownership & Collection

#### Get User Collection
```http
GET /api/v1/drops/collection?limit=50&offset=0&collectionName=...&rarity=...
```

Returns all owned tokens for the authenticated user.

**Authentication:** Required

**Query Parameters:**
- `limit` (number, default: 50)
- `offset` (number, default: 0)
- `collectionName` (string, optional): Filter by collection
- `rarity` (string, optional): Filter by rarity (`common`, `uncommon`, `rare`, `epic`, `legendary`)
- `listingId` (string, optional): Filter by specific listing

**Response:**
```json
{
  "success": true,
  "data": {
    "tokens": [
      {
        "id": "token-uuid",
        "tokenNumber": 1,
        "ownerId": "user-id",
        "acquiredAt": "2024-01-01T00:00:00Z",
        "listing": {
          "title": "Collection Name",
          "dropRarity": "rare",
          "dropTraits": [...]
        }
      }
    ],
    "total": 10
  }
}
```

#### Get Collection Statistics
```http
GET /api/v1/drops/collection/stats
```

Returns statistics about user's collection.

**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "data": {
    "totalTokens": 10,
    "totalCollections": 3,
    "rarityBreakdown": {
      "common": 5,
      "rare": 3,
      "epic": 2
    }
  }
}
```

#### Get Ownership Token Details
```http
GET /api/v1/drops/collection/:tokenId
```

Returns detailed information about a specific ownership token.

**Path Parameters:**
- `tokenId` (string, required): Ownership token ID

#### Get Drop Tokens
```http
GET /api/v1/drops/:listingId/tokens?limit=100&offset=0
```

Returns all ownership tokens minted for a specific drop.

**Path Parameters:**
- `listingId` (string, required): Drop listing ID

### Transfer History & Provenance

#### Get Token Transfer History
```http
GET /api/v1/drops/collection/:tokenId/transfers
```

Returns complete transfer history (provenance) for a token.

**Path Parameters:**
- `tokenId` (string, required): Ownership token ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "transfer-uuid",
      "fromOwnerId": "user-1",
      "toOwnerId": "user-2",
      "transferType": "purchase",
      "transferredAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### Get User Transfer History
```http
GET /api/v1/drops/collection/transfers?limit=50&offset=0&direction=all
```

Returns all transfers sent/received by the authenticated user.

**Authentication:** Required

**Query Parameters:**
- `limit` (number, default: 50)
- `offset` (number, default: 0)
- `direction` (string, optional): `sent`, `received`, or `all`

### Activity Feed

#### Get Token Activity
```http
GET /api/v1/drops/collection/:tokenId/activity?limit=50&offset=0
```

Returns activity feed for a specific token.

**Path Parameters:**
- `tokenId` (string, required): Ownership token ID

**Response:**
```json
{
  "success": true,
  "data": {
    "activities": [
      {
        "id": "activity-uuid",
        "activityType": "mint",
        "actorId": "user-id",
        "createdAt": "2024-01-01T00:00:00Z",
        "metadata": {}
      }
    ],
    "total": 5
  }
}
```

#### Get Recent Activity
```http
GET /api/v1/drops/activity?limit=50&offset=0&activityType=mint
```

Returns recent activity across all tokens (global feed) or user-specific activity if authenticated.

**Query Parameters:**
- `limit` (number, default: 50)
- `offset` (number, default: 0)
- `activityType` (string, optional): Filter by type (`mint`, `transfer`, `sale`, etc.)

### Analytics & Rarity

#### Get Collection Analytics
```http
GET /api/v1/drops/:listingId/analytics
```

Returns comprehensive analytics for a drop collection.

**Path Parameters:**
- `listingId` (string, required): Drop listing ID

**Response:**
```json
{
  "success": true,
  "data": {
    "totalTokens": 100,
    "totalOwners": 50,
    "rarityDistribution": {
      "common": 50,
      "rare": 30,
      "epic": 20
    },
    "traitDistribution": {
      "Background": {
        "Blue": 25,
        "Red": 25
      }
    }
  }
}
```

#### Get Token Rarity Score
```http
GET /api/v1/drops/collection/:tokenId/rarity
```

Calculates rarity score for a token based on trait frequency.

**Path Parameters:**
- `tokenId` (string, required): Ownership token ID

**Response:**
```json
{
  "success": true,
  "data": {
    "tokenId": "token-uuid",
    "tokenNumber": 1,
    "rarityScore": 85.5,
    "traitRarity": {
      "Background": 0.1,
      "Eyes": 0.05
    },
    "overallRank": 5
  }
}
```

#### Get Rarity Rankings
```http
GET /api/v1/drops/:listingId/rarity-rankings?limit=50&offset=0
```

Returns rarity rankings for all tokens in a collection.

**Path Parameters:**
- `listingId` (string, required): Drop listing ID

### User Lookup

#### Search Users
```http
GET /api/v1/drops/users/search?q=username&limit=10
```

Search users by username/handle (for transfer recipient lookup).

**Query Parameters:**
- `q` (string, required, min: 2): Search query
- `limit` (number, default: 10): Maximum results

#### Lookup User by ID
```http
GET /api/v1/drops/users/:userId
```

Validate that a user exists (for transfer recipient validation).

**Path Parameters:**
- `userId` (string, required): User ID

### Administration

#### Update Drop Statuses
```http
POST /api/v1/drops/update-statuses
```

Manually trigger drop status updates (also runs automatically via scheduler).

**Note:** Admin only recommended

---

## Services

### DropService

Core drop logic and status management.

**Key Methods:**
- `validateDropConfig()` - Validate drop configuration
- `calculateDropStatus()` - Calculate current drop status
- `getDropInfo()` - Get drop information with status
- `updateDropStatus()` - Update status for a single drop
- `updateAllDropStatuses()` - Update all drop statuses

### DropQueryService

Independent drop querying (no marketplace dependency).

**Key Methods:**
- `getDrops()` - Query drops with filters
- `getUpcomingDrops()` - Get upcoming drops
- `getLiveDrops()` - Get live drops
- `getSellerDrops()` - Get seller drops

### DropOwnershipService

Ownership token management.

**Key Methods:**
- `createOwnershipToken()` - Create token when drop is purchased
- `getUserCollection()` - Get user's owned tokens
- `getOwnershipToken()` - Get token by ID
- `getDropTokens()` - Get all tokens for a drop
- `checkOwnership()` - Check if user owns a token
- `getCollectionStats()` - Get collection statistics

### DropTransferService

Transfer history and provenance tracking.

**Key Methods:**
- `getTransferHistory()` - Get transfer history for a token
- `getUserTransferHistory()` - Get user's transfer history

### DropActivityService

Activity feed tracking.

**Key Methods:**
- `logActivity()` - Log an activity event
- `getTokenActivity()` - Get activity for a token
- `getUserActivity()` - Get user's activity
- `getRecentActivity()` - Get recent global activity

### DropAnalyticsService

Rarity calculations and analytics.

**Key Methods:**
- `getCollectionAnalytics()` - Get collection analytics
- `calculateRarityScore()` - Calculate token rarity
- `getRarityRankings()` - Get rarity rankings for collection

### DropUserLookupService

User search utilities.

**Key Methods:**
- `searchUsers()` - Search users by username/handle
- `lookupUserById()` - Lookup user by ID

### DropScheduler

Automatic drop status updates.

**Key Methods:**
- `start()` - Start the scheduler
- `stop()` - Stop the scheduler

Runs automatically every minute to update drop statuses.

### DropTraitGenerationService

Trait combination generation and avatar production management.

**Key Methods:**
- `generateDropTraits()` - Generate all trait combinations for a drop
- `generateTraitCombinations()` - Generate unique trait combinations
- `generateUniqueCombination()` - Generate single unique combination
- `getBaseImageFromListing()` - Retrieve base image from listing config

**Features:**
- Checkpoint/resume capability for long-running generation jobs
- Incremental storage of generated avatars
- Batch storage for optimal database performance
- Collision prevention for trait combinations
- Progress tracking with granular stage updates

### DropAvatarGenerationService

Avatar generation using Replicate API with sequential trait application.

**Key Methods:**
- `generateAvatars()` - Generate avatars for all trait combinations
- `generateAvatar()` - Generate single avatar with traits (private)
- `applyTraitWithNanoBanana()` - Apply trait using Replicate API (private)

**Features:**
- Sequential avatar processing (one at a time)
- Sequential trait application (traits applied one-by-one)
- Prompt-only approach (no masking required)
- Incremental storage support via callbacks
- Error handling with partial success support
- Progress tracking integration

---

## Database Schema

### Core Tables

#### `drop_ownership`
Stores ownership tokens (NFT-style tokens).

```sql
CREATE TABLE drop_ownership (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listings(id),
  design_set_id UUID NOT NULL,
  owner_id VARCHAR(255) NOT NULL,
  purchase_id UUID NOT NULL,
  token_number INTEGER NOT NULL,
  acquired_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  purchase_price INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(listing_id, token_number)
);
```

#### `drop_ownership_transfers`
Tracks transfer history (provenance).

```sql
CREATE TABLE drop_ownership_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ownership_id UUID NOT NULL REFERENCES drop_ownership(id),
  from_owner_id VARCHAR(255) NOT NULL,
  to_owner_id VARCHAR(255) NOT NULL,
  transfer_type VARCHAR(20) NOT NULL, -- 'purchase', 'transfer', 'gift', 'sale'
  transfer_price INTEGER,
  transferred_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  note TEXT,
  transaction_id UUID
);
```

#### `drop_ownership_activities`
Activity feed for tokens.

```sql
CREATE TABLE drop_ownership_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ownership_id UUID NOT NULL REFERENCES drop_ownership(id),
  activity_type VARCHAR(20) NOT NULL, -- 'mint', 'transfer', 'list', 'sale', 'cancel', 'offer'
  actor_id VARCHAR(255) NOT NULL,
  related_user_id VARCHAR(255),
  price INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  metadata JSONB
);
```

### Related Tables

The drop system uses `marketplace_listings` table for drop listings (with `is_drop = true`):

- Drop listings stored in `marketplace_listings`
- Drop-specific fields: `drop_start_time`, `drop_end_time`, `drop_status`, `drop_teaser`, `drop_collection_name`, `drop_rarity`, `drop_traits`

---

## Usage Examples

### Creating a Drop

Drops are created through the marketplace listing system with `isDrop: true`:

```typescript
// Marketplace handles drop creation
// Drop system tracks ownership when purchased
```

### Purchasing a Drop

When a drop is purchased through the marketplace:

```typescript
import { DropOwnershipService } from './services/dropOwnershipService';

// Called automatically during purchase flow
const token = await DropOwnershipService.createOwnershipToken(
  client,
  purchaseId,
  listingId,
  designSetId,
  buyerId,
  purchasePrice
);
```

### Querying User Collection

```typescript
import { DropOwnershipService } from './services/dropOwnershipService';

const result = await DropOwnershipService.getUserCollection(userId, {
  limit: 50,
  offset: 0,
  collectionName: 'My Collection',
  rarity: 'rare'
});

console.log(`User owns ${result.total} tokens`);
```

### Getting Transfer History

```typescript
import { DropTransferService } from './services/dropTransferService';

const history = await DropTransferService.getTransferHistory(tokenId);
// Returns complete provenance chain
```

### Calculating Rarity

```typescript
import { DropAnalyticsService } from './services/dropAnalyticsService';

const rarity = await DropAnalyticsService.calculateRarityScore(tokenId);
console.log(`Rarity score: ${rarity.rarityScore}, Rank: ${rarity.overallRank}`);
```

---

## Development Guide

### Adding a New Service

1. Create service file in `services/`
2. Import centralized utilities:
   ```typescript
   import { getDatabasePool } from '../utils/database';
   import { QueryBuilder } from '../utils/queryBuilder';
   import { withServiceErrorHandling } from '../utils/serviceHelpers';
   import { ERROR_MESSAGES } from '../constants';
   ```
3. Use centralized patterns:
   ```typescript
   static async methodName(): Promise<Result> {
     return withServiceErrorHandling(async () => {
       const pool = getDatabasePool();
       // ... implementation
     }, { operation: 'method name' });
   }
   ```

### Adding a New API Endpoint

1. Add controller method in `controllers/dropController.ts`
2. Add route in `routes/index.ts` with Swagger documentation
3. Use centralized error handling and response helpers

### Adding a New Constant

Add to `constants.ts` following existing patterns:

```typescript
export const NEW_CONSTANT = {
  VALUE_1: 'value1',
  VALUE_2: 'value2',
} as const;
```

### Adding a New Type

Add to `types/index.ts`:

```typescript
export interface NewType {
  field1: string;
  field2: number;
}
```

### Best Practices

1. **Always use centralized utilities**: Don't create new database patterns
2. **Use QueryBuilder**: For dynamic WHERE clauses
3. **Use error handling wrapper**: `withServiceErrorHandling()` for all service methods
4. **Use constants**: Never hardcode status values or limits
5. **Use types**: Import from centralized types module
6. **Document**: Add Swagger docs for all endpoints

---

## Constants Reference

### Drop Status
- `DROP_STATUS.UPCOMING` - Scheduled but not live
- `DROP_STATUS.LIVE` - Currently available
- `DROP_STATUS.ENDED` - Sold out or ended

### Transfer Types
- `TRANSFER_TYPE.PURCHASE` - Initial purchase
- `TRANSFER_TYPE.TRANSFER` - Manual transfer
- `TRANSFER_TYPE.GIFT` - Gift transfer
- `TRANSFER_TYPE.SALE` - Marketplace sale

### Activity Types
- `ACTIVITY_TYPE.MINT` - Token created
- `ACTIVITY_TYPE.TRANSFER` - Ownership transferred
- `ACTIVITY_TYPE.SALE` - Token sold
- `ACTIVITY_TYPE.LIST` - Listed for sale (deprecated)
- `ACTIVITY_TYPE.CANCEL` - Listing cancelled (deprecated)
- `ACTIVITY_TYPE.OFFER` - Offer made

### Pagination Limits
- `PAGINATION.DEFAULT_LIMIT` - 20
- `PAGINATION.ACTIVITY_LIMIT` - 50
- `PAGINATION.TRANSFER_LIMIT` - 50
- `PAGINATION.MAX_LIMIT` - 100

### Stock Limits
- `DROP_STOCK.MIN_LIMIT` - 1
- `DROP_STOCK.MAX_LIMIT` - 10000

### Scheduling
- `DROP_SCHEDULING.MIN_ADVANCE_MS` - 1 hour
- `DROP_SCHEDULING.MAX_ADVANCE_MS` - 90 days

---

## Error Handling

All errors use centralized error messages from `constants.ts`:

```typescript
import { ERROR_MESSAGES } from '../constants';
import { NotFoundError } from '../../../shared/errors';

throw new NotFoundError(ERROR_MESSAGES.OWNERSHIP_TOKEN_NOT_FOUND);
```

Common errors:
- `OWNERSHIP_TOKEN_NOT_FOUND` - Token doesn't exist
- `NOT_TOKEN_OWNER` - User doesn't own the token
- `INVALID_PRICE` - Price validation failed
- `USER_NOT_FOUND` - User doesn't exist

---

## Testing

### Unit Testing

Services can be tested by mocking centralized utilities:

```typescript
jest.mock('../utils/database');
jest.mock('../utils/serviceHelpers');
```

### Integration Testing

Test against actual database with test fixtures:

```typescript
// Create test drop
// Create test ownership token
// Test queries and operations
```

---

## Performance Considerations

1. **Pagination**: Always use pagination for list endpoints
2. **Indexes**: Database indexes on frequently queried columns
3. **Query Optimization**: Use QueryBuilder for efficient queries
4. **Caching**: Consider caching for analytics and rarity calculations

---

## Migration Notes

### From Marketplace Integration

The drop system is now completely independent:
- No marketplace service dependencies
- Own query service (`DropQueryService`)
- Focused on ownership tracking only

### Breaking Changes

- Secondary marketplace endpoints removed
- `processCreditTransfer()` now throws error (use marketplace)
- Secondary listing types removed

---

## Support & Maintenance

### Logging

All services use centralized logger:

```typescript
import logger from '../../../shared/utils/logger';
logger.info('Operation completed', { context });
```

### Monitoring

Monitor:
- Drop status update frequency
- Ownership token creation rate
- Transfer activity
- Query performance

---

## Future Enhancements

Potential improvements:
- Caching layer for analytics
- Real-time activity feed updates
- Advanced rarity algorithms
- Collection comparison tools
- Export/import functionality

---

## Related Documentation

- [README.md](./README.md) - Architecture overview
- [SINGLE_SOURCE_OF_TRUTH.md](./SINGLE_SOURCE_OF_TRUTH.md) - Centralization details
- [MARKETPLACE_REMOVAL.md](./MARKETPLACE_REMOVAL.md) - Marketplace separation notes
- [utils/README.md](./utils/README.md) - Utility documentation

