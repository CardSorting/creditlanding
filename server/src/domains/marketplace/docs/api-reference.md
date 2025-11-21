# API Reference

Complete API endpoint documentation for the marketplace domain.

## Base URL

All endpoints are prefixed with `/api/v1/marketplace`

## Authentication

Most endpoints require authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <token>
```

## Listings

### GET `/listings`

Get marketplace listings with optional filters.

**Query Parameters**:
- `status` (string, optional) - Filter by status: `active`, `sold_out`, `inactive`
- `sellerId` (string, optional) - Filter by seller ID (UUID)
- `search` (string, optional) - Full-text search term
- `tags` (string, optional) - Comma-separated tag IDs or names
- `minPrice` (number, optional) - Minimum price in credits
- `maxPrice` (number, optional) - Maximum price in credits
- `sortBy` (string, optional) - Sort field: `relevance`, `price`, `sales`, `created`, `updated`
- `sortOrder` (string, optional) - Sort direction: `asc`, `desc`
- `limit` (number, optional) - Results per page (default: 20, max: 500)
- `offset` (number, optional) - Pagination offset (default: 0)

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Marketplace listings retrieved",
  "data": {
    "listings": [
      {
        "id": "uuid",
        "design_set_id": "uuid",
        "seller_id": "user-id",
        "title": "My Design Set",
        "price_credits": 100,
        "status": "active",
        "designs": [...],
        "tags": [...],
        "purchased": false
      }
    ],
    "pagination": {
      "total": 100,
      "limit": 20,
      "offset": 0,
      "hasMore": true
    },
    "performance": {
      "queryTimeMs": 45,
      "cacheHit": false
    }
  }
}
```

### POST `/listings`

Create a new marketplace listing.

**Authentication**: Required

**Request Body**:
```json
{
  "designSetId": "uuid",
  "title": "My Design Set",
  "description": "A great design set",
  "priceCredits": 100,
  "sellerHandle": "designer123",
  "stockLimit": 50,
  "tags": ["tag-id-1", "tag-id-2"]
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Listing created",
  "data": {
    "id": "uuid",
    "title": "My Design Set",
    "designs": [...],
    "tags": [...]
  }
}
```

**Errors**:
- `400` - Validation error or business rule violation
- `401` - Unauthorized
- `404` - Design set not found or not owned

### POST `/listings/:listingId/purchase`

Purchase a marketplace listing.

**Authentication**: Required

**Path Parameters**:
- `listingId` (string, required) - Listing ID (UUID)

**Request Body**:
```json
{
  "idempotencyKey": "uuid" // Optional, prevents duplicate purchases
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Purchase completed",
  "data": {
    "buyerWallet": {
      "user_id": "buyer-id",
      "balance": 50
    },
    "sellerWallet": {
      "user_id": "seller-id",
      "balance": 150
    },
    "purchase": {
      "id": "uuid",
      "listing_id": "uuid",
      "credits_spent": 100,
      "created_at": "2024-12-01T00:00:00Z"
    }
  }
}
```

**Errors**:
- `400` - Invalid purchase (out of stock, insufficient credits, already purchased, etc.)
- `401` - Unauthorized
- `404` - Listing not found

## Seller Operations

### GET `/seller/wallet`

Get seller wallet information.

**Authentication**: Required

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Wallet retrieved",
  "data": {
    "user_id": "user-id",
    "balance": 1000,
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

### GET `/seller/listings`

Get seller's own listings.

**Authentication**: Required

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Seller listings retrieved",
  "data": {
    "listings": [...],
    "pagination": {
      "total": 10,
      "limit": 20,
      "offset": 0,
      "hasMore": false
    }
  }
}
```

### POST `/seller/credits/claim`

Claim daily free credits.

**Authentication**: Required

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Daily credits claimed",
  "data": {
    "user_id": "user-id",
    "balance": 1050,
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

**Errors**:
- `400` - Cooldown active or weekly cap reached
- `401` - Unauthorized

## Tags

### GET `/tags`

Get marketplace tags.

**Query Parameters**:
- `category` (string, optional) - Filter by category
- `search` (string, optional) - Search tags by name
- `limit` (number, optional) - Results per page (default: 50, max: 100)
- `sortBy` (string, optional) - Sort field: `name`, `usage_count`, `created_at`
- `sortOrder` (string, optional) - Sort direction: `asc`, `desc`

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "premium",
      "displayName": "Premium",
      "category": "quality",
      "usageCount": 150
    }
  ]
}
```

### POST `/tags`

Create a new tag.

**Authentication**: Required

**Request Body**:
```json
{
  "name": "premium",
  "displayName": "Premium",
  "category": "quality"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Tag created",
  "data": {
    "id": "uuid",
    "name": "premium",
    "displayName": "Premium"
  }
}
```

### GET `/tags/popular`

Get popular tags.

**Query Parameters**:
- `limit` (number, optional) - Results per page (default: 20, max: 100)

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "premium",
      "displayName": "Premium",
      "usageCount": 150
    }
  ]
}
```

### GET `/tags/:identifier`

Get a tag by ID or name.

**Path Parameters**:
- `identifier` (string, required) - Tag ID (UUID) or normalized name

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "premium",
    "displayName": "Premium",
    "category": "quality",
    "usageCount": 150
  }
}
```

### PATCH `/tags/:tagId`

Update a tag.

**Authentication**: Required

**Path Parameters**:
- `tagId` (string, required) - Tag ID (UUID)

**Request Body**:
```json
{
  "displayName": "Premium Design",
  "category": "quality"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Tag updated",
  "data": {
    "id": "uuid",
    "displayName": "Premium Design",
    "category": "quality"
  }
}
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message",
  "error": {
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

### Common Error Codes

- `LISTING_NOT_FOUND` - Listing does not exist
- `LISTING_NOT_ACTIVE` - Listing is not active
- `OUT_OF_STOCK` - Listing is out of stock
- `INSUFFICIENT_CREDITS` - Insufficient credits for purchase
- `ALREADY_PURCHASED` - User already purchased this listing
- `CANNOT_PURCHASE_OWN_LISTING` - Cannot purchase own listing
- `DAILY_CLAIM_COOLDOWN` - Daily claim cooldown active
- `WEEKLY_CLAIM_CAP_REACHED` - Weekly claim cap reached

---

**See Also**: [Data Models](./data-models.md) | [Error Handling](./guides/error-handling.md)

