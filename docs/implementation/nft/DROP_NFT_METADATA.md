# Drop NFT Metadata Implementation

## Overview

Complete NFT metadata integration for the drops system, following industry standards (ERC-721, EIP-1155, EIP-2981) with multi-marketplace compatibility.

## Implementation Details

### Backend Services

#### 1. Drop NFT Metadata Service (`server/src/domains/drops/services/dropNFTMetadataService.ts`)

**Core Functionality:**
- ERC-721 metadata generation for drop tokens
- Multi-marketplace format conversion
- Contract metadata generation (EIP-1155)
- Token URI and Contract URI generation
- Royalty information (EIP-2981)
- Ownership verification

**Key Features:**
- Server-side metadata generation
- Rarity-based background colors
- Trait integration from drop listings
- Marketplace-specific formatting
- Support for HTTP, IPFS, and Arweave URI formats

#### 2. Drop NFT Metadata Controller (`server/src/domains/drops/controllers/dropNFTMetadataController.ts`)

**Endpoints Implemented:**
- `GET /api/v1/drops/metadata/:tokenId` - ERC-721 metadata (tokenURI)
- `GET /api/v1/drops/contract-metadata/:listingId` - Contract metadata (contractURI)
- `GET /api/v1/drops/token-uri/:tokenId` - Token URI generation
- `GET /api/v1/drops/contract-uri/:listingId` - Contract URI generation
- `GET /api/v1/drops/royalty/:tokenId` - Royalty info (EIP-2981)
- `POST /api/v1/drops/metadata/:tokenId/convert` - Format conversion
- `GET /api/v1/drops/metadata/:tokenId/verify` - Ownership verification

### Frontend Integration

#### 1. Drop NFT Metadata Service (`src/services/drops.ts`)

**API Client Functions:**
- `getDropTokenMetadata()` - Fetch ERC-721 metadata
- `getDropContractMetadata()` - Fetch contract metadata
- `getDropTokenURI()` - Get token URI
- `getDropContractURI()` - Get contract URI
- `getDropRoyaltyInfo()` - Get royalty information
- `convertDropMetadataFormat()` - Convert to marketplace format
- `verifyDropOwnership()` - Verify ownership

## Industry Standards Compliance

### ERC-721 (NFT Standard)
✅ Standard metadata structure  
✅ Token URI support  
✅ Attribute system (traits, rarity, token number)  
✅ External URL support  
✅ Image URL support  
✅ Background color based on rarity  

### EIP-1155 (Multi Token Standard)
✅ Contract metadata (contractURI)  
✅ Collection-level metadata  
✅ Seller fee basis points  
✅ Fee recipient support  

### EIP-2981 (Royalty Standard)
✅ Royalty recipient  
✅ Basis points format (500 = 5%)  
✅ Standardized royalty structure  

## Marketplace Compatibility

### Supported Marketplaces

1. **OpenSea**
   - Properties object
   - Standard attributes
   - External URL

2. **Rarible**
   - Royalties array
   - EIP-2981 compatible

3. **Foundation.xyz**
   - Edition fields
   - Version tracking

4. **SuperRare**
   - Creator attribution
   - Edition information

5. **KnownOrigin**
   - Artist attribution
   - Edition tracking

6. **Zora**
   - Version support
   - MIME type specification

## API Usage Examples

### Get Metadata for OpenSea
```bash
GET /api/v1/drops/metadata/{tokenId}?marketplace=opensea
```

### Get Metadata for Rarible
```bash
GET /api/v1/drops/metadata/{tokenId}?marketplace=rarible
```

### Get Contract Metadata
```bash
GET /api/v1/drops/contract-metadata/{listingId}
```

### Convert Metadata Format
```bash
POST /api/v1/drops/metadata/{tokenId}/convert
Content-Type: application/json
Authorization: Bearer {token}

{
  "marketplace": "foundation"
}
```

### Get Royalty Information
```bash
GET /api/v1/drops/royalty/{tokenId}
```

### Verify Ownership
```bash
GET /api/v1/drops/metadata/{tokenId}/verify
Authorization: Bearer {token}
```

## Frontend Usage

```typescript
import {
  getDropTokenMetadata,
  getDropRoyaltyInfo,
  convertDropMetadataFormat,
} from '@/services/drops';

// Get OpenSea metadata
const metadata = await getDropTokenMetadata(tokenId, 'opensea');

// Get Rarible metadata
const raribleMetadata = await getDropTokenMetadata(tokenId, 'rarible');

// Convert format
const foundationMetadata = await convertDropMetadataFormat(tokenId, 'foundation');

// Get royalty info
const royalty = await getDropRoyaltyInfo(tokenId);
```

## Metadata Structure

### ERC-721 Metadata Example

```json
{
  "name": "Cyberpunk Collection #1",
  "description": "Token #1 from the Cyberpunk Collection. Rare rarity.",
  "image": "https://...",
  "external_url": "https://.../drops/collection/{tokenId}",
  "background_color": "3B82F6",
  "attributes": [
    {
      "trait_type": "Token Number",
      "value": 1,
      "display_type": "number"
    },
    {
      "trait_type": "Rarity",
      "value": "Rare",
      "display_type": "string"
    },
    {
      "trait_type": "Collection",
      "value": "Cyberpunk Collection",
      "display_type": "string"
    },
    {
      "trait_type": "Acquired Date",
      "value": 1234567890,
      "display_type": "date"
    }
  ],
  "properties": {
    "token_id": "...",
    "token_number": 1,
    "listing_id": "...",
    "collection_name": "Cyberpunk Collection",
    "rarity": "rare"
  }
}
```

## Rarity Colors

- **Common**: Gray (#E5E7EB)
- **Uncommon**: Green (#10B981)
- **Rare**: Blue (#3B82F6)
- **Epic**: Purple (#8B5CF6)
- **Legendary**: Amber (#F59E0B)

## Benefits

1. **Server-Side Generation:** Consistent metadata across all clients
2. **Multi-Marketplace:** Support for 6+ major NFT marketplaces
3. **Industry Standards:** Full compliance with ERC-721, EIP-1155, EIP-2981
4. **Format Flexibility:** Convert between marketplace formats
5. **Royalty Support:** EIP-2981 compliant royalty system
6. **Ownership Verification:** Secure ownership checks
7. **URI Support:** HTTP, IPFS, and Arweave formats
8. **Rarity Integration:** Automatic rarity-based styling

## Integration with Existing Drop System

The NFT metadata service integrates seamlessly with the existing drop system:

- Uses `DropOwnershipService` to fetch token data
- Leverages existing drop traits and rarity system
- Compatible with existing transfer history
- Works with existing activity feed
- Integrates with collection stats

## Security

- Authentication required for sensitive endpoints
- Ownership verification before format conversion
- Input validation for marketplace formats
- Error handling and logging

## Performance

- Efficient database queries
- Caching-ready structure
- Optimized metadata generation
- Minimal overhead

## Future Enhancements

1. **IPFS Integration:** Store metadata on IPFS
2. **Arweave Support:** Permanent storage option
3. **Batch Operations:** Bulk metadata generation
4. **Caching Layer:** Redis caching for metadata
5. **Versioning:** Support multiple metadata versions
6. **Analytics:** Track metadata access patterns

## Testing

All endpoints are documented with Swagger/OpenAPI and can be tested using:
- Postman
- curl commands
- Frontend integration tests
- Backend unit tests

## Documentation

- API documentation: Swagger/OpenAPI
- Implementation guide: This document
- Standards compliance: ERC-721, EIP-1155, EIP-2981

