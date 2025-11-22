# NFT & Drops Architecture Overview

## System Architecture

### Three-Tier Hybrid System

```
┌─────────────────────────────────────────┐
│   Tier 1: Database (Always Available)   │
│   - NFT metadata stored locally         │
│   - Full functionality without blockchain│
│   - Fast, free, accessible              │
│   - Status: ✅ Implemented              │
└─────────────────────────────────────────┘
                    │
                    │ Optional
                    ▼
┌─────────────────────────────────────────┐
│   Tier 2: IPFS (Decentralized Storage)  │
│   - Metadata pinned to IPFS              │
│   - Images stored on IPFS               │
│   - Permanent, decentralized            │
│   - Status: 🚧 In Progress              │
└─────────────────────────────────────────┘
                    │
                    │ Optional
                    ▼
┌─────────────────────────────────────────┐
│   Tier 3: Blockchain (On-Demand)        │
│   - ERC-721 smart contract              │
│   - Mint when user wants                │
│   - Full blockchain benefits            │
│   - Status: 📋 Planned                  │
└─────────────────────────────────────────┘
```

## Core Components

### 1. Drops System

**Purpose**: Limited edition digital collectibles with NFT-style ownership tracking.

**Key Features**:
- Scheduled drops with start/end times
- Stock limits for scarcity
- Ownership tokens (like NFT token IDs)
- Transfer history and provenance
- Rarity scoring and analytics
- Activity feed tracking

**Database Models**:
- `MarketplaceListing` - Drop listings
- `DropOwnership` - Ownership tokens
- `DropTransfer` - Transfer history
- `DropActivity` - Activity feed

### 2. NFT Metadata System

**Purpose**: Generate ERC-721 compatible metadata for avatars and drops.

**Key Features**:
- ERC-721 standard compliance
- Multi-marketplace format support
- Trait and attribute system
- Royalty information (EIP-2981)
- Contract metadata (EIP-1155)

**Services**:
- `NFTMetadataService` - Avatar metadata
- `DropNFTMetadataService` - Drop metadata
- `IPFSService` - IPFS storage (planned)
- `BlockchainService` - Blockchain interaction (planned)

### 3. Ownership & Provenance

**Purpose**: Track ownership and complete provenance chain.

**Key Features**:
- Unique token IDs
- Ownership history
- Transfer tracking
- Activity logging
- Rarity calculation

## Data Flow

### Drop Creation Flow

```
1. Seller creates drop listing
   ↓
2. Drop scheduled (UPCOMING status)
   ↓
3. Drop goes LIVE at start time
   ↓
4. User purchases drop
   ↓
5. Ownership token created (mint #1, #2, etc.)
   ↓
6. Activity logged (mint event)
   ↓
7. User can transfer token
   ↓
8. Transfer history updated
   ↓
9. Optional: Mint to blockchain
```

### NFT Metadata Flow

```
1. Avatar/Drop created
   ↓
2. Metadata generated (ERC-721 format)
   ↓
3. Optional: Upload to IPFS
   ↓
4. IPFS CID stored in database
   ↓
5. Optional: Mint to blockchain
   ↓
6. Blockchain token ID stored
   ↓
7. Metadata served via tokenURI
```

## API Architecture

### Endpoints Structure

```
/api/v1/drops/              # Drop discovery and management
/api/v1/drops/collection/   # User collection
/api/v1/drops/metadata/     # NFT metadata (ERC-721)
/api/v1/gemini/metadata/    # Avatar metadata (ERC-721)
/api/v1/nft/mint/           # Blockchain minting (planned)
```

### Authentication

- Public endpoints: Drop discovery, metadata viewing
- Authenticated endpoints: Collection, minting, transfers
- Admin endpoints: Status updates, analytics

## Database Architecture

### Key Tables

**Drops**:
- `marketplace_listings` - Drop listings
- `drop_ownership` - Ownership tokens
- `drop_transfers` - Transfer history
- `drop_activities` - Activity feed

**Avatars**:
- `avatar_forge_requests` - Avatar generation requests

**NFT Metadata**:
- Stored in same tables with minting fields
- IPFS CIDs for decentralized storage
- Blockchain transaction hashes

## Security Architecture

### Authentication & Authorization
- JWT-based authentication
- User ownership verification
- Admin role checks

### Data Integrity
- Immutable transfer history
- Transaction validation
- Ownership verification

### Blockchain Security
- Wallet signature verification
- Transaction validation
- Gas price limits
- Rate limiting

## Scalability Considerations

### Database
- Indexed queries for performance
- Pagination for large collections
- Connection pooling

### Caching
- Redis for metadata caching (planned)
- CDN for static assets
- Query result caching

### Blockchain
- Batch minting support
- Gas optimization
- Multi-chain support

## Integration Points

### External Services
- **IPFS**: Pinata or web3.storage
- **Blockchain**: Alchemy, Infura, or QuickNode
- **Storage**: Backblaze (images)
- **CDN**: Backblaze CDN

### Frontend Integration
- React components for drops
- Wallet connection (MetaMask)
- Transaction status tracking
- Real-time updates

## Monitoring & Analytics

### Metrics Tracked
- Drop performance (sales, views)
- Minting success rates
- Gas costs
- User engagement
- Rarity distribution

### Logging
- All minting transactions
- Transfer events
- Error tracking
- Performance metrics

## Future Enhancements

### Planned Features
- Multi-chain support (Ethereum, Polygon, Arbitrum, Base)
- Gasless minting option
- Batch operations
- Advanced analytics
- Marketplace integration
- Cross-chain bridges

### Research Areas
- Layer 2 solutions
- Zero-knowledge proofs
- Decentralized storage alternatives
- Gas optimization techniques

