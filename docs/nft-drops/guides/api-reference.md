# API Reference

## Base URL

```
Production: https://api.yourplatform.com/api/v1
Development: http://localhost:3000/api/v1
```

## Authentication

Most endpoints require authentication via Bearer token:

```
Authorization: Bearer <token>
```

## Drop Endpoints

### Get Upcoming Drops

```http
GET /drops/upcoming?limit=20&offset=0
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Drop Title",
      "dropStartTime": "2024-01-01T00:00:00Z",
      "dropStatus": "UPCOMING",
      ...
    }
  ]
}
```

### Get Live Drops

```http
GET /drops/live?limit=20&offset=0
```

### Get User Collection

```http
GET /drops/collection?limit=50&offset=0&collectionName=...&rarity=...
```

**Query Parameters**:
- `limit` (optional): Number of results (default: 50)
- `offset` (optional): Pagination offset (default: 0)
- `collectionName` (optional): Filter by collection
- `rarity` (optional): Filter by rarity (common, uncommon, rare, epic, legendary)
- `listingId` (optional): Filter by listing

**Response**:
```json
{
  "success": true,
  "data": {
    "tokens": [
      {
        "id": "uuid",
        "tokenNumber": 1,
        "mintingStatus": "unminted",
        "listing": { ... }
      }
    ],
    "total": 100
  }
}
```

### Get Token Details

```http
GET /drops/collection/{tokenId}
```

## NFT Metadata Endpoints

### Get Drop Token Metadata (ERC-721)

```http
GET /drops/metadata/{tokenId}?marketplace=opensea
```

**Query Parameters**:
- `marketplace` (optional): Format for marketplace (opensea, rarible, foundation, superrare, knownorigin, zora)

**Response**: ERC-721 metadata JSON

### Get Avatar Metadata (ERC-721)

```http
GET /gemini/metadata/{avatarId}?marketplace=opensea
```

### Get Contract Metadata

```http
GET /drops/contract-metadata/{listingId}
```

### Get Token URI

```http
GET /drops/token-uri/{tokenId}?format=http
```

**Query Parameters**:
- `format`: URI format (http, ipfs, arweave)

## Blockchain Minting Endpoints

### Mint Avatar to Blockchain

```http
POST /nft/mint/avatar/{avatarId}
Authorization: Bearer <token>
Content-Type: application/json

{
  "network": "polygon",
  "userWalletAddress": "0x...",
  "contractAddress": "0x...",
  "gasless": false
}
```

**Request Body**:
- `network` (required): Blockchain network (ethereum, polygon, arbitrum, base)
- `userWalletAddress` (required): User's wallet address
- `contractAddress` (required): Smart contract address
- `gasless` (optional): Platform pays gas (default: false)

**Response**:
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x...",
    "tokenId": "123",
    "status": "pending"
  }
}
```

### Mint Drop Token to Blockchain

```http
POST /nft/mint/drop/{tokenId}
```

### Get Minting Status

```http
GET /nft/minting-status/{id}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "mintingStatus": "minted",
    "blockchainNetwork": "polygon",
    "contractAddress": "0x...",
    "blockchainTokenId": "123",
    "mintingTransactionHash": "0x...",
    "mintingBlockNumber": 12345678,
    "mintedAt": "2024-01-01T00:00:00Z",
    "minterAddress": "0x..."
  }
}
```

### Estimate Gas for Minting

```http
GET /nft/gas-estimate/{id}?network=polygon&contractAddress=0x...&userWalletAddress=0x...
```

**Response**:
```json
{
  "success": true,
  "data": {
    "gasLimit": "150000",
    "gasPrice": "30000000000",
    "estimatedCost": "0.0045"
  }
}
```

## Transfer Endpoints

### Get Transfer History

```http
GET /drops/collection/{tokenId}/transfers
```

### Get User Transfers

```http
GET /drops/collection/transfers?limit=50&offset=0&direction=all
```

## Activity Endpoints

### Get Token Activity

```http
GET /drops/collection/{tokenId}/activity?limit=50&offset=0
```

### Get Recent Activity

```http
GET /drops/activity?limit=50&offset=0&activityType=mint
```

## Error Responses

### Standard Error Format

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

### Common Error Codes

- `UNAUTHORIZED`: Authentication required
- `NOT_FOUND`: Resource not found
- `BAD_REQUEST`: Invalid request
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `MINTING_FAILED`: Minting transaction failed
- `INSUFFICIENT_FUNDS`: Not enough funds for gas

## Rate Limits

- **Public Endpoints**: 100 requests/minute
- **Authenticated Endpoints**: 200 requests/minute
- **Minting Endpoints**: 10 requests/minute

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Pagination

All list endpoints support pagination:

```
?limit=50&offset=0
```

Response includes total count:
```json
{
  "data": [...],
  "total": 1000,
  "limit": 50,
  "offset": 0
}
```

## Marketplace Formats

Supported marketplace formats:
- `opensea` - OpenSea format
- `rarible` - Rarible format
- `foundation` - Foundation.xyz format
- `superrare` - SuperRare format
- `knownorigin` - KnownOrigin format
- `zora` - Zora format

## Blockchain Networks

Supported networks:
- `ethereum` - Ethereum mainnet
- `polygon` - Polygon mainnet
- `arbitrum` - Arbitrum One
- `base` - Base L2
- `mumbai` - Polygon testnet (testing)
- `sepolia` - Ethereum testnet (testing)

## Examples

### Complete Minting Flow

```javascript
// 1. Get minting status
const status = await fetch('/api/v1/nft/minting-status/avatar-id');

// 2. Estimate gas
const estimate = await fetch(
  '/api/v1/nft/gas-estimate/avatar-id?network=polygon&contractAddress=0x...&userWalletAddress=0x...'
);

// 3. Mint to blockchain
const result = await fetch('/api/v1/nft/mint/avatar/avatar-id', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer <token>',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    network: 'polygon',
    userWalletAddress: '0x...',
    contractAddress: '0x...',
    gasless: false
  })
});

// 4. Poll for confirmation
const checkStatus = async () => {
  const status = await fetch('/api/v1/nft/minting-status/avatar-id');
  if (status.data.mintingStatus === 'minted') {
    console.log('Minted!', status.data.blockchainTokenId);
  }
};
```

## SDK Usage

### JavaScript/TypeScript

```typescript
import { NFTService } from '@yourplatform/sdk';

const nft = new NFTService({ apiKey: '...' });

// Get metadata
const metadata = await nft.getTokenMetadata('token-id', 'opensea');

// Mint to blockchain
const result = await nft.mintAvatar('avatar-id', {
  network: 'polygon',
  userWalletAddress: '0x...',
  contractAddress: '0x...'
});
```

## Support

For API support:
- Check [Troubleshooting Guide](./troubleshooting.md)
- Review error messages
- Check rate limits
- Contact API support

