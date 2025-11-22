# Quick Start Guide

## Overview

This guide will help you quickly understand and start using the NFT-style drops system and blockchain minting functionality.

## Key Concepts

### What are Drops?

Drops are limited-edition digital collectibles with NFT-style ownership tracking:
- **Scheduled Releases**: Drops have start and end times
- **Limited Stock**: Each drop has a maximum number of tokens
- **Ownership Tokens**: Each purchase creates a unique token (like NFT token IDs)
- **Transfer History**: Complete provenance chain
- **Rarity System**: Trait-based rarity scoring

### What is Hybrid NFT Minting?

A three-tier system:
1. **Database (Tier 1)**: NFTs exist in database first - always available, no cost
2. **IPFS (Tier 2)**: Optional decentralized storage - permanent, decentralized
3. **Blockchain (Tier 3)**: Optional blockchain minting - full blockchain benefits

## Getting Started

### For Users

#### Viewing Drops

1. Navigate to `/drops` or `/drops/live`
2. Browse available drops
3. Click on a drop to see details
4. Purchase if available

#### Viewing Your Collection

1. Navigate to `/drops/collection`
2. See all your owned tokens
3. Filter by collection, rarity, or listing
4. Click on a token to see details

#### Minting to Blockchain

1. Open an NFT detail page (avatar or drop token)
2. Click "Mint to Blockchain" button
3. Connect your wallet (MetaMask)
4. Review gas estimate
5. Confirm transaction
6. Wait for confirmation
7. View on block explorer

### For Developers

#### Setting Up Development Environment

1. **Install Dependencies**
```bash
npm install
```

2. **Set Up Environment Variables**
```env
# Database
DATABASE_URL=...

# IPFS (optional)
PINATA_API_KEY=...
PINATA_SECRET_API_KEY=...
IPFS_ENABLED=true

# Redis (optional)
REDIS_URL=redis://localhost:6379
REDIS_ENABLED=true

# Blockchain (optional)
ETHEREUM_RPC_URL=...
POLYGON_RPC_URL=...
ETHEREUM_PRIVATE_KEY=...
POLYGON_PRIVATE_KEY=...
```

3. **Run Database Migrations**
```bash
npx prisma migrate dev
```

4. **Start Development Server**
```bash
npm run dev
```

#### API Usage Examples

**Get Drop Metadata (ERC-721)**
```bash
GET /api/v1/drops/metadata/{tokenId}?marketplace=opensea
```

**Get Avatar Metadata (ERC-721)**
```bash
GET /api/v1/gemini/metadata/{avatarId}?marketplace=opensea
```

**Mint Avatar to Blockchain**
```bash
POST /api/v1/nft/mint/avatar/{avatarId}
{
  "network": "polygon",
  "userWalletAddress": "0x...",
  "contractAddress": "0x...",
  "gasless": false
}
```

**Get Minting Status**
```bash
GET /api/v1/nft/minting-status/{id}
```

## Common Tasks

### Creating a Drop

1. Create a marketplace listing with `isDrop: true`
2. Set `dropStartTime` and `dropEndTime`
3. Set `stockLimit` for scarcity
4. Add `dropTraits` for rarity
5. Set `dropCollectionName` and `dropRarity`

### Minting an NFT

1. Ensure NFT is completed (avatar) or owned (drop)
2. Upload metadata to IPFS (if not already)
3. Connect user's wallet
4. Estimate gas fees
5. Submit minting transaction
6. Track transaction status
7. Update database on confirmation

### Transferring a Token

1. Navigate to token detail page
2. Click "Transfer" button
3. Enter recipient address
4. Add optional note
5. Confirm transfer
6. Transfer recorded in database

## Troubleshooting

### Common Issues

**Issue**: "Wallet not connected"
- **Solution**: Install MetaMask extension and connect

**Issue**: "Insufficient funds"
- **Solution**: Ensure wallet has enough ETH/MATIC for gas

**Issue**: "Transaction failed"
- **Solution**: Check gas price, network, and contract address

**Issue**: "IPFS upload failed"
- **Solution**: Check Pinata credentials, fallback to HTTP

### Getting Help

1. Check [Troubleshooting Guide](./troubleshooting.md)
2. Review [API Reference](./api-reference.md)
3. Check error logs
4. Contact support

## Next Steps

- Read [Architecture Overview](../architecture/overview.md)
- Review [API Reference](./api-reference.md)
- Check [Implementation Plan](../task-list/master-plan.md)
- Explore [Best Practices](../reference/best-practices.md)

