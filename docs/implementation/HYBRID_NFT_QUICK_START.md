# Hybrid NFT System - Quick Start Guide

## Concept Summary

**"NFTs without blockchain, but mint when you want"**

- ✅ NFTs exist in database first (always available)
- ✅ Optional IPFS storage (decentralized metadata)
- ✅ Optional blockchain minting (on-demand)
- ✅ Users choose when to mint
- ✅ Platform can cover gas fees (optional)

## Architecture Overview

```
Database NFT (Tier 1)
    ↓ Optional
IPFS Storage (Tier 2)
    ↓ Optional  
Blockchain (Tier 3)
```

## Implementation Phases

### Phase 1: Database Foundation ✅ (Already Done)
- NFT metadata in database
- ERC-721 compatible metadata generation
- Multi-marketplace format support

### Phase 2: IPFS Integration (Recommended Next)
- Upload metadata to IPFS
- Store IPFS CIDs
- Use IPFS URLs in blockchain metadata

### Phase 3: Blockchain Minting (When Ready)
- Deploy ERC-721 contract
- Connect to blockchain
- Enable minting UI

## Database Schema

### New Fields Needed

**AvatarForgeRequest:**
```typescript
mintingStatus: 'unminted' | 'pending' | 'minted' | 'failed'
blockchainNetwork?: string
contractAddress?: string
blockchainTokenId?: string
mintingTransactionHash?: string
mintingBlockNumber?: number
mintedAt?: Date
minterAddress?: string
metadataIpfsCid?: string
imageIpfsCid?: string
```

**DropOwnership:** (Same fields)

## Quick Implementation Checklist

### Backend
- [ ] Add minting fields to database schema
- [ ] Create database migration
- [ ] Implement IPFS service (if not done)
- [ ] Create blockchain service
- [ ] Create minting service
- [ ] Add minting API endpoints
- [ ] Deploy smart contract

### Frontend
- [ ] Add wallet connection (MetaMask)
- [ ] Create "Mint to Blockchain" button
- [ ] Show minting status badge
- [ ] Display blockchain info (if minted)
- [ ] Gas estimation display
- [ ] Transaction status tracking

## Key Services

### 1. MintingService
- `mintAvatar()` - Mint avatar to blockchain
- `mintDrop()` - Mint drop token to blockchain
- `getMintingStatus()` - Get current status
- `estimateGas()` - Estimate gas costs

### 2. BlockchainService
- `mintNFT()` - Mint to blockchain
- `estimateGasForMint()` - Gas estimation
- `getTransactionStatus()` - Check transaction
- `verifyOwnership()` - Verify on-chain ownership

### 3. IPFSService (if implementing)
- `uploadMetadata()` - Upload to IPFS
- `uploadImage()` - Upload image to IPFS
- `pin()` - Pin content

## API Endpoints

```
POST /api/v1/nft/mint/avatar/:avatarId
POST /api/v1/nft/mint/drop/:tokenId
GET  /api/v1/nft/minting-status/:id
GET  /api/v1/nft/gas-estimate/:id
GET  /api/v1/nft/blockchain-info/:id
```

## User Flow

### Unminted NFT
1. User creates/owns NFT in database
2. NFT fully functional in app
3. "Mint to Blockchain" button visible
4. User clicks button
5. Wallet connection prompt
6. Gas estimation shown
7. User confirms
8. Transaction submitted
9. Status updates to "pending"
10. Confirmation received
11. Status updates to "minted"

### Minted NFT
- All unminted features
- Plus blockchain verification
- Shows transaction hash
- Links to block explorer
- Can trade on external marketplaces

## Smart Contract Options

### Option 1: Single Contract (Recommended)
- One ERC-721 contract for all NFTs
- Lower gas costs
- Simpler management

### Option 2: Collection Contracts
- Separate contract per collection
- Better organization
- Higher gas costs

**Recommendation**: Start with Option 1

## Network Recommendations

### For Testing
- **Polygon Mumbai** (testnet)
- Low/no cost
- Fast transactions
- Easy to get test tokens

### For Production
- **Polygon Mainnet** (recommended)
- Low gas fees (~$0.01)
- Fast transactions
- Good ecosystem

- **Ethereum Mainnet** (if needed)
- Highest liquidity
- Highest gas fees (~$10-50)
- Most established

## Gas Fee Strategies

### Strategy 1: User Pays (Default)
- User pays all gas fees
- Most decentralized
- Standard approach

### Strategy 2: Platform Pays
- Platform covers gas
- Better UX
- Requires gas wallet
- Can be premium feature

### Strategy 3: Hybrid
- Platform pays first mint
- User pays subsequent
- Good balance

## Environment Variables

```env
# Blockchain
ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
POLYGON_RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY
ETHEREUM_PRIVATE_KEY=0x...
POLYGON_PRIVATE_KEY=0x...
ETHEREUM_CONTRACT_ADDRESS=0x...
POLYGON_CONTRACT_ADDRESS=0x...

# IPFS (if using)
PINATA_API_KEY=...
PINATA_SECRET_API_KEY=...
IPFS_ENABLED=true

# Gasless Minting
GASLESS_MINTING_ENABLED=true
MAX_GAS_PRICE=100
```

## Frontend Wallet Integration

### Using Wagmi + Viem (Recommended)

```typescript
import { createConfig, WagmiProvider } from 'wagmi'
import { mainnet, polygon } from 'wagmi/chains'
import { MetaMaskConnector } from 'wagmi/connectors/metaMask'

const config = createConfig({
  chains: [polygon, mainnet],
  connectors: [
    new MetaMaskConnector(),
  ],
})

// In your component
const { address, isConnected } = useAccount()
const { connect } = useConnect()
const { data: gasEstimate } = useEstimateGas(...)
```

## Testing Checklist

- [ ] Create NFT in database
- [ ] Verify unminted status
- [ ] Connect wallet
- [ ] Estimate gas
- [ ] Mint to testnet
- [ ] Verify minting status
- [ ] Check transaction on block explorer
- [ ] Verify ownership on-chain
- [ ] Test error handling

## Common Issues & Solutions

### Issue: "Provider not found"
**Solution**: Check RPC URL configuration

### Issue: "Insufficient funds"
**Solution**: Ensure wallet has enough ETH/MATIC

### Issue: "Transaction failed"
**Solution**: Check gas price, contract address, network

### Issue: "IPFS upload failed"
**Solution**: Check Pinata credentials, fallback to HTTP

## Next Steps

1. **Review** architecture documents
2. **Decide** on IPFS integration (recommended)
3. **Choose** blockchain network (Polygon recommended)
4. **Deploy** smart contract to testnet
5. **Implement** backend services
6. **Build** frontend UI
7. **Test** end-to-end flow
8. **Deploy** to mainnet

## Resources

- [Architecture Guide](./HYBRID_NFT_ARCHITECTURE.md)
- [Implementation Guide](./BLOCKCHAIN_MINTING_IMPLEMENTATION.md)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/4.x/erc721)
- [Ethers.js Docs](https://docs.ethers.org/)
- [Wagmi Docs](https://wagmi.sh/)

## Support

For questions:
1. Check architecture document
2. Review implementation guide
3. Test on testnet first
4. Start with Polygon (lower fees)

