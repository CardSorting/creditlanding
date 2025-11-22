# Database Schema Documentation

## Overview

This document describes the database schema for the NFT-style drops system and hybrid blockchain minting functionality.

## Core Tables

### Marketplace Listings (Drops)

```prisma
model MarketplaceListing {
  id                    String   @id @default(uuid())
  sellerId              String
  title                 String
  description           String?
  
  // Drop-specific fields
  isDrop                Boolean  @default(false)
  dropStartTime         DateTime?
  dropEndTime           DateTime?
  dropStatus            String?  // UPCOMING, LIVE, ENDED
  dropCollectionName    String?
  dropRarity            String?  // common, uncommon, rare, epic, legendary
  dropTraits            Json?    // Array of {trait_type, value}
  stockLimit            Int?
  stockAvailable        Int?
  
  // Standard fields
  priceCredits          Int
  status                ListingStatus
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  
  // Relations
  ownershipTokens       DropOwnership[]
  purchases             DesignSetPurchase[]
}
```

### Drop Ownership (NFT-Style Tokens)

```prisma
model DropOwnership {
  id                    String   @id @default(uuid())
  listingId             String
  designSetId           String
  ownerId               String
  purchaseId            String
  tokenNumber           Int      // Mint number (1, 2, 3...)
  
  // Purchase info
  purchasePrice         Int
  acquiredAt            DateTime @default(now())
  
  // Blockchain minting fields
  mintingStatus         String   @default("unminted") // unminted, pending, minted, failed
  blockchainNetwork     String?  // ethereum, polygon, arbitrum, base
  contractAddress       String?  // Smart contract address
  blockchainTokenId     String?  // On-chain token ID
  mintingTransactionHash String? // Transaction hash
  mintingBlockNumber    Int?     // Block number
  mintedAt              DateTime? // When minted
  minterAddress         String?  // Wallet that minted
  
  // IPFS fields
  metadataIpfsCid       String?  // IPFS CID for metadata
  imageIpfsCid          String?  // IPFS CID for image
  
  // Timestamps
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  
  // Relations
  listing               MarketplaceListing
  purchase              DesignSetPurchase
  transfers             DropTransfer[]
  activities            DropActivity[]
  
  // Constraints
  @@unique([purchaseId])
  @@unique([listingId, tokenNumber])
  
  // Indexes
  @@index([ownerId, acquiredAt(sort: Desc)])
  @@index([listingId, tokenNumber(sort: Asc)])
  @@index([mintingStatus])
  @@index([blockchainNetwork, blockchainTokenId])
  @@index([minterAddress])
}
```

### Avatar Forge Requests

```prisma
model AvatarForgeRequest {
  id                    String   @id @default(uuid())
  userId                String
  stylePrompt           String
  inputImageUrl         String
  outputImageUrl        String?
  
  // Status
  status                String   @default("pending") // pending, processing, completed, failed
  errorMessage          String?
  processingTimeMs      Int?
  
  // Blockchain minting fields
  mintingStatus         String   @default("unminted")
  blockchainNetwork     String?
  contractAddress       String?
  blockchainTokenId     String?
  mintingTransactionHash String?
  mintingBlockNumber    Int?
  mintedAt              DateTime?
  minterAddress         String?
  
  // IPFS fields
  metadataIpfsCid       String?
  imageIpfsCid          String?
  
  // Timestamps
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  deletedAt             DateTime?
  
  // Indexes
  @@index([userId, createdAt(sort: Desc)])
  @@index([status])
  @@index([mintingStatus])
  @@index([blockchainNetwork, blockchainTokenId])
}
```

### Drop Transfers

```prisma
model DropTransfer {
  id                    String   @id @default(uuid())
  ownershipId           String
  fromOwnerId           String
  toOwnerId             String
  transferType          TransferType // gift, sale, trade
  transferPrice         Int?
  transferredAt         DateTime @default(now())
  note                  String?
  transactionId         String?  // Blockchain transaction (if on-chain)
  
  // Relations
  ownership             DropOwnership
  
  // Indexes
  @@index([ownershipId, transferredAt(sort: Desc)])
  @@index([fromOwnerId])
  @@index([toOwnerId])
}
```

### Drop Activities

```prisma
model DropActivity {
  id                    String   @id @default(uuid())
  ownershipId           String
  activityType          ActivityType // mint, transfer, list, sale, cancel
  actorId               String
  relatedUserId         String?
  price                 Int?
  createdAt             DateTime @default(now())
  metadata              Json?
  
  // Relations
  ownership             DropOwnership
  
  // Indexes
  @@index([ownershipId, createdAt(sort: Desc)])
  @@index([activityType])
  @@index([actorId])
}
```

## Enums

### Minting Status

```prisma
enum MintingStatus {
  unminted  // Not minted to blockchain
  pending   // Minting transaction submitted
  minted    // Successfully minted
  failed    // Minting failed
}
```

### Blockchain Network

```prisma
enum BlockchainNetwork {
  ethereum  // Ethereum mainnet
  polygon   // Polygon mainnet
  arbitrum  // Arbitrum One
  base      // Base L2
  mumbai    // Polygon testnet
  sepolia   // Ethereum testnet
}
```

### Transfer Type

```prisma
enum TransferType {
  gift      // Free transfer
  sale      // Paid transfer
  trade     // Exchange
}
```

### Activity Type

```prisma
enum ActivityType {
  mint      // Token minted
  transfer  // Token transferred
  list      // Listed for sale
  sale      // Sold
  cancel    // Listing cancelled
  offer     // Offer made
}
```

## Indexes Strategy

### Performance Indexes

1. **User Collection**: `[ownerId, acquiredAt DESC]`
   - Fast user collection queries
   - Sorted by acquisition date

2. **Drop Tokens**: `[listingId, tokenNumber ASC]`
   - Fast token lookup within drop
   - Sorted by token number

3. **Minting Status**: `[mintingStatus]`
   - Filter minted/unminted NFTs
   - Analytics queries

4. **Blockchain Lookup**: `[blockchainNetwork, blockchainTokenId]`
   - Fast blockchain verification
   - Cross-reference with on-chain data

### Composite Indexes

1. **User Minting**: `[ownerId, mintingStatus]`
   - User's minted vs unminted NFTs

2. **Drop Minting**: `[listingId, mintingStatus]`
   - Drop collection minting stats

## Migration Strategy

### Phase 1: Add Minting Fields

```sql
-- Add minting fields to existing tables
ALTER TABLE avatar_forge_requests
ADD COLUMN minting_status VARCHAR(20) DEFAULT 'unminted',
ADD COLUMN blockchain_network VARCHAR(20),
ADD COLUMN contract_address VARCHAR(42),
ADD COLUMN blockchain_token_id VARCHAR(78),
ADD COLUMN minting_transaction_hash VARCHAR(66),
ADD COLUMN minting_block_number INTEGER,
ADD COLUMN minted_at TIMESTAMPTZ(6),
ADD COLUMN minter_address VARCHAR(42),
ADD COLUMN metadata_ipfs_cid VARCHAR(255),
ADD COLUMN image_ipfs_cid VARCHAR(255);

-- Same for drop_ownership table
ALTER TABLE drop_ownership
ADD COLUMN minting_status VARCHAR(20) DEFAULT 'unminted',
-- ... (same fields)
```

### Phase 2: Create Indexes

```sql
CREATE INDEX idx_avatar_minting_status ON avatar_forge_requests(minting_status);
CREATE INDEX idx_avatar_blockchain ON avatar_forge_requests(blockchain_network, blockchain_token_id);
CREATE INDEX idx_avatar_minter ON avatar_forge_requests(minter_address);

CREATE INDEX idx_drop_minting_status ON drop_ownership(minting_status);
CREATE INDEX idx_drop_blockchain ON drop_ownership(blockchain_network, blockchain_token_id);
CREATE INDEX idx_drop_minter ON drop_ownership(minter_address);
```

## Data Relationships

```
MarketplaceListing (Drop)
    │
    ├─── DropOwnership (Tokens)
    │       │
    │       ├─── DropTransfer (History)
    │       │
    │       └─── DropActivity (Feed)
    │
    └─── DesignSetPurchase (Sales)

AvatarForgeRequest
    └─── (Can be minted independently)
```

## Query Patterns

### Common Queries

1. **Get User Collection**
```sql
SELECT * FROM drop_ownership
WHERE owner_id = $1
ORDER BY acquired_at DESC
LIMIT $2 OFFSET $3;
```

2. **Get Minted NFTs**
```sql
SELECT * FROM drop_ownership
WHERE minting_status = 'minted'
AND blockchain_network = $1;
```

3. **Get Drop Tokens**
```sql
SELECT * FROM drop_ownership
WHERE listing_id = $1
ORDER BY token_number ASC;
```

4. **Get Transfer History**
```sql
SELECT * FROM drop_transfers
WHERE ownership_id = $1
ORDER BY transferred_at DESC;
```

## Data Integrity

### Constraints

1. **Unique Token Numbers**: Within a listing, token numbers must be unique
2. **One Purchase = One Token**: Each purchase creates exactly one token
3. **Ownership Chain**: Transfers must maintain ownership chain
4. **Minting Status**: Can only mint unminted tokens

### Validation Rules

1. Token numbers start at 1 and increment
2. Transfer price must be positive if transfer type is 'sale'
3. Blockchain token ID must be unique per network
4. Minting transaction hash must be valid hex string

## Backup & Recovery

### Backup Strategy

1. **Daily Full Backups**: Complete database backup
2. **Transaction Logs**: Continuous transaction logging
3. **IPFS Pinning**: Metadata backed up to IPFS
4. **Blockchain**: Immutable on-chain records

### Recovery Procedures

1. Restore from latest backup
2. Replay transaction logs
3. Verify blockchain state
4. Re-sync IPFS content

