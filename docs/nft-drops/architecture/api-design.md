# API Design Documentation

## Overview

This document describes the API design for the NFT-style drops system and blockchain minting functionality.

## API Structure

### Base Paths

```
/api/v1/drops/              # Drop discovery and management
/api/v1/drops/collection/   # User collection endpoints
/api/v1/drops/metadata/     # Drop NFT metadata (ERC-721)
/api/v1/gemini/metadata/    # Avatar NFT metadata (ERC-721)
/api/v1/nft/mint/           # Blockchain minting
/api/v1/nft/                # NFT utilities
```

## Endpoint Categories

### 1. Drop Discovery

**Purpose**: Browse and discover drops

**Endpoints**:
- `GET /drops/upcoming` - Upcoming drops
- `GET /drops/live` - Live drops
- `GET /drops/seller/:sellerId` - Seller's drops

**Characteristics**:
- Public endpoints
- Paginated responses
- Filterable and sortable

### 2. Collection Management

**Purpose**: Manage user's NFT collection

**Endpoints**:
- `GET /drops/collection` - User's collection
- `GET /drops/collection/stats` - Collection statistics
- `GET /drops/collection/:tokenId` - Token details
- `GET /drops/:listingId/tokens` - Drop tokens

**Characteristics**:
- Authenticated endpoints
- User-specific data
- Rich filtering options

### 3. NFT Metadata

**Purpose**: ERC-721 compatible metadata

**Endpoints**:
- `GET /drops/metadata/:tokenId` - Drop token metadata
- `GET /gemini/metadata/:avatarId` - Avatar metadata
- `GET /drops/contract-metadata/:listingId` - Contract metadata
- `GET /drops/token-uri/:tokenId` - Token URI
- `GET /drops/contract-uri/:listingId` - Contract URI

**Characteristics**:
- Public endpoints
- Marketplace format support
- ERC-721 compliant

### 4. Blockchain Minting

**Purpose**: Mint NFTs to blockchain

**Endpoints**:
- `POST /nft/mint/avatar/:avatarId` - Mint avatar
- `POST /nft/mint/drop/:tokenId` - Mint drop token
- `GET /nft/minting-status/:id` - Minting status
- `GET /nft/gas-estimate/:id` - Gas estimation
- `GET /nft/blockchain-info/:id` - Blockchain info

**Characteristics**:
- Authenticated endpoints
- Transaction handling
- Status tracking

### 5. Transfers & Provenance

**Purpose**: Track ownership and transfers

**Endpoints**:
- `GET /drops/collection/:tokenId/transfers` - Transfer history
- `GET /drops/collection/transfers` - User transfers
- `POST /drops/collection/:tokenId/transfer` - Transfer token

**Characteristics**:
- Authenticated endpoints
- Immutable history
- Complete provenance

### 6. Activity Feed

**Purpose**: Track NFT activities

**Endpoints**:
- `GET /drops/collection/:tokenId/activity` - Token activity
- `GET /drops/activity` - Recent activity

**Characteristics**:
- Public/authenticated
- Real-time updates
- Filterable

## Request/Response Patterns

### Standard Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Paginated Response

```json
{
  "success": true,
  "data": {
    "items": [ ... ],
    "total": 1000,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {},
    "requestId": "uuid"
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## Authentication

### Bearer Token

```
Authorization: Bearer <jwt_token>
```

### Public Endpoints

No authentication required:
- Drop discovery
- Metadata viewing
- Public collection viewing

### Authenticated Endpoints

Authentication required:
- User collection
- Minting
- Transfers
- Activity (user-specific)

## Rate Limiting

### Limits

- **Public**: 100 requests/minute
- **Authenticated**: 200 requests/minute
- **Minting**: 10 requests/minute

### Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

### Response (429)

```json
{
  "success": false,
  "error": {
    "message": "Rate limit exceeded",
    "code": "RATE_LIMIT_EXCEEDED",
    "retryAfter": 60
  }
}
```

## Pagination

### Query Parameters

```
?limit=50&offset=0
```

### Defaults

- `limit`: 50
- `offset`: 0
- `maxLimit`: 100

### Response

```json
{
  "data": {
    "items": [ ... ],
    "total": 1000,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  }
}
```

## Filtering & Sorting

### Filtering

```
?status=live&rarity=rare&collectionName=Cyberpunk
```

### Sorting

```
?sortBy=createdAt&sortOrder=desc
```

### Available Sort Fields

- `createdAt` - Creation date
- `acquiredAt` - Acquisition date
- `tokenNumber` - Token number
- `price` - Price
- `rarity` - Rarity score

## Versioning

### Current Version

- `v1` - Current stable version

### Version Header

```
API-Version: v1
```

### Deprecation

Deprecated endpoints include:
```
Deprecated: true
Deprecation-Date: 2024-06-01
Sunset-Date: 2024-12-01
```

## CORS

### Allowed Origins

- Production: `https://yourplatform.com`
- Development: `http://localhost:5173`

### Headers

```
Access-Control-Allow-Origin: https://yourplatform.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Authorization, Content-Type
```

## Webhooks (Future)

### Events

- `nft.minted` - NFT minted to blockchain
- `nft.transferred` - NFT transferred
- `drop.live` - Drop went live
- `drop.ended` - Drop ended

### Payload

```json
{
  "event": "nft.minted",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00Z",
  "signature": "hmac_signature"
}
```

## Error Codes

### Standard Codes

- `UNAUTHORIZED` (401) - Authentication required
- `FORBIDDEN` (403) - Insufficient permissions
- `NOT_FOUND` (404) - Resource not found
- `BAD_REQUEST` (400) - Invalid request
- `RATE_LIMIT_EXCEEDED` (429) - Too many requests
- `INTERNAL_ERROR` (500) - Server error

### Domain-Specific Codes

- `MINTING_FAILED` - Minting transaction failed
- `INSUFFICIENT_FUNDS` - Not enough funds for gas
- `INVALID_WALLET` - Invalid wallet address
- `ALREADY_MINTED` - NFT already minted
- `MINTING_PENDING` - Minting in progress

## Response Times

### Targets

- **Metadata**: < 100ms (cached)
- **Collection**: < 200ms
- **Minting**: < 500ms (transaction submission)
- **Status Check**: < 100ms

### Monitoring

All endpoints monitored for:
- Response time
- Error rate
- Throughput
- Cache hit rate

## Security

### Input Validation

- All inputs validated
- SQL injection prevention
- XSS prevention
- CSRF protection

### Output Sanitization

- HTML escaped
- JSON sanitized
- URL validation

### Rate Limiting

- Per-IP limits
- Per-user limits
- Per-endpoint limits

## Documentation

### Swagger/OpenAPI

Available at: `/api-docs`

### Examples

All endpoints include examples in documentation.

### SDKs

- JavaScript/TypeScript SDK (planned)
- Python SDK (planned)

