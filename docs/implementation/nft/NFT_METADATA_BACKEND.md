# NFT Metadata Backend Implementation

## Overview

This document describes the backend implementation for NFT-style metadata generation, following industry standards (ERC-721, EIP-1155, EIP-2981) with multi-marketplace compatibility.

## Architecture

### Services

#### `NFTMetadataService` (`server/src/domains/gemini/services/nftMetadataService.ts`)

Core service for NFT metadata generation and formatting.

**Key Methods:**
- `generateERC721Metadata()` - Generate ERC-721 compliant metadata
- `generateContractMetadata()` - Generate contract-level metadata (EIP-1155)
- `formatForMarketplace()` - Convert metadata to marketplace-specific formats
- `generateTokenURI()` - Generate token URI (ERC-721 standard)
- `generateContractURI()` - Generate contract URI (EIP-1155 standard)
- `getRoyaltyInfo()` - Get royalty information (EIP-2981)
- `verifyOwnership()` - Verify avatar ownership

**Supported Marketplaces:**
- OpenSea
- Rarible
- Foundation.xyz
- SuperRare
- KnownOrigin
- Zora

### Controllers

#### `NFTMetadataController` (`server/src/domains/gemini/controllers/nftMetadataController.ts`)

HTTP request handlers for NFT metadata endpoints.

**Endpoints:**
- `GET /api/v1/gemini/metadata/:avatarId` - Get ERC-721 metadata
- `GET /api/v1/gemini/contract-metadata` - Get contract metadata
- `GET /api/v1/gemini/token-uri/:avatarId` - Get token URI
- `GET /api/v1/gemini/contract-uri` - Get contract URI
- `GET /api/v1/gemini/royalty/:avatarId` - Get royalty info (EIP-2981)
- `POST /api/v1/gemini/metadata/:avatarId/convert` - Convert metadata format
- `GET /api/v1/gemini/metadata/:avatarId/verify` - Verify ownership

## API Endpoints

### 1. Get Token Metadata (ERC-721)

**Endpoint:** `GET /api/v1/gemini/metadata/:avatarId`

**Query Parameters:**
- `marketplace` (optional): `opensea` | `rarible` | `foundation` | `superrare` | `knownorigin` | `zora` (default: `opensea`)

**Response:** ERC-721 metadata JSON

**Example:**
```bash
GET /api/v1/gemini/metadata/123e4567-e89b-12d3-a456-426614174000?marketplace=opensea
```

**Response:**
```json
{
  "name": "Cyberpunk Avatar #123e4567",
  "description": "A unique AI-generated avatar...",
  "image": "https://...",
  "external_url": "https://.../gallery/avatar/123e4567...",
  "attributes": [...],
  "properties": {...}
}
```

### 2. Get Contract Metadata (EIP-1155)

**Endpoint:** `GET /api/v1/gemini/contract-metadata`

**Response:** Contract metadata JSON

**Example:**
```bash
GET /api/v1/gemini/contract-metadata
```

**Response:**
```json
{
  "name": "Avatar Forge Collection",
  "description": "A collection of unique AI-generated avatars...",
  "image": "https://...",
  "external_link": "https://.../gallery?tab=avatars",
  "seller_fee_basis_points": 500,
  "fee_recipient": "0x..."
}
```

### 3. Get Token URI (ERC-721)

**Endpoint:** `GET /api/v1/gemini/token-uri/:avatarId`

**Query Parameters:**
- `format` (optional): `http` | `ipfs` | `arweave` (default: `http`)

**Response:**
```json
{
  "tokenURI": "https://.../api/v1/gemini/metadata/123e4567...",
  "format": "http",
  "avatarId": "123e4567..."
}
```

### 4. Get Contract URI (EIP-1155)

**Endpoint:** `GET /api/v1/gemini/contract-uri`

**Query Parameters:**
- `format` (optional): `http` | `ipfs` | `arweave` (default: `http`)

**Response:**
```json
{
  "contractURI": "https://.../api/v1/gemini/contract-metadata",
  "format": "http"
}
```

### 5. Get Royalty Information (EIP-2981)

**Endpoint:** `GET /api/v1/gemini/royalty/:avatarId`

**Response:**
```json
{
  "recipient": "user123",
  "percentage": 500,
  "basisPoints": 500
}
```

### 6. Convert Metadata Format

**Endpoint:** `POST /api/v1/gemini/metadata/:avatarId/convert`

**Request Body:**
```json
{
  "marketplace": "rarible"
}
```

**Response:**
```json
{
  "metadata": {...},
  "marketplace": "rarible",
  "avatarId": "123e4567..."
}
```

### 7. Verify Ownership

**Endpoint:** `GET /api/v1/gemini/metadata/:avatarId/verify`

**Authentication:** Required (Bearer token)

**Response:**
```json
{
  "avatarId": "123e4567...",
  "userId": "user123",
  "isOwner": true,
  "verified": true
}
```

## Industry Standards Compliance

### ERC-721 (NFT Standard)

- ✅ Standard metadata structure
- ✅ Token URI support
- ✅ Attribute system
- ✅ External URL support
- ✅ Image URL support

### EIP-1155 (Multi Token Standard)

- ✅ Contract metadata (contractURI)
- ✅ Collection-level metadata
- ✅ Seller fee basis points
- ✅ Fee recipient support

### EIP-2981 (Royalty Standard)

- ✅ Royalty recipient
- ✅ Basis points format (500 = 5%)
- ✅ Standardized royalty structure

### Marketplace Compatibility

**OpenSea:**
- Properties object
- Standard attributes
- External URL

**Rarible:**
- Royalties array
- EIP-2981 compatible

**Foundation.xyz:**
- Edition fields
- Version tracking

**SuperRare:**
- Creator attribution
- Edition information

**KnownOrigin:**
- Artist attribution
- Edition tracking

**Zora:**
- Version support
- MIME type specification

## Frontend Integration

### Service Usage

```typescript
import {
  getTokenMetadata,
  getContractMetadata,
  getTokenURI,
  getRoyaltyInfo,
  convertMetadataFormat,
  verifyOwnership,
} from '@/services/avatarforge/nftMetadataService';

// Get metadata for OpenSea
const metadata = await getTokenMetadata(avatarId, 'opensea');

// Get royalty information
const royalty = await getRoyaltyInfo(avatarId);

// Convert to Rarible format
const raribleMetadata = await convertMetadataFormat(avatarId, 'rarible');
```

## Security Considerations

1. **Ownership Verification:** All ownership-sensitive endpoints require authentication
2. **Input Validation:** Marketplace format validation
3. **Error Handling:** Proper error responses for invalid requests
4. **Rate Limiting:** Applied to prevent abuse

## Future Enhancements

1. **IPFS Integration:** Store metadata on IPFS
2. **Arweave Support:** Permanent storage option
3. **Batch Operations:** Bulk metadata generation
4. **Caching:** Cache metadata responses
5. **Versioning:** Support multiple metadata versions

## Testing

### Manual Testing

```bash
# Get metadata for OpenSea
curl http://localhost:3000/api/v1/gemini/metadata/{avatarId}?marketplace=opensea

# Get contract metadata
curl http://localhost:3000/api/v1/gemini/contract-metadata

# Get royalty info
curl http://localhost:3000/api/v1/gemini/royalty/{avatarId}

# Convert format (requires auth)
curl -X POST http://localhost:3000/api/v1/gemini/metadata/{avatarId}/convert \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"marketplace": "rarible"}'
```

## References

- [ERC-721 Standard](https://eips.ethereum.org/EIPS/eip-721)
- [EIP-1155 Standard](https://eips.ethereum.org/EIPS/eip-1155)
- [EIP-2981 Standard](https://eips.ethereum.org/EIPS/eip-2981)
- [OpenSea Metadata Standards](https://docs.opensea.io/docs/metadata-standards)
- [Rarible Metadata Format](https://docs.rarible.org/)

