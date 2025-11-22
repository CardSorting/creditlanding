# Phase 3: Blockchain Minting Implementation

## Overview

**Status**: 📋 Planned  
**Duration**: 3-4 weeks  
**Priority**: Medium

## Objectives

1. Deploy ERC-721 smart contract
2. Implement blockchain service
3. Create minting service
4. Build wallet integration
5. Create minting UI
6. Implement transaction tracking

## Task Breakdown

### Week 1: Smart Contract & Infrastructure

#### Task 3.1: Smart Contract Development
**Priority**: High  
**Estimated Time**: 8 hours  
**Assignee**: Smart Contract Developer

**Subtasks**:
- [ ] Review OpenZeppelin ERC-721 contracts
- [ ] Design contract architecture
- [ ] Write contract code
- [ ] Add minting function
- [ ] Add batch minting
- [ ] Add access control
- [ ] Write unit tests
- [ ] Security review
- [ ] Deploy to testnet

**Acceptance Criteria**:
- ✅ Contract compiles without errors
- ✅ All tests pass
- ✅ Security review passed
- ✅ Deployed to testnet
- ✅ Minting works on testnet

**Files to Create**:
- `contracts/NFTCollection.sol`
- `contracts/test/NFTCollection.test.js`
- `scripts/deploy.js`

---

#### Task 3.2: Set Up Blockchain Infrastructure
**Priority**: High  
**Estimated Time**: 4 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Create Alchemy/Infura account
- [ ] Get RPC URLs for networks
- [ ] Set up provider connections
- [ ] Configure network settings
- [ ] Test connections
- [ ] Set up monitoring

**Acceptance Criteria**:
- ✅ Connections to all networks work
- ✅ Can read from blockchain
- ✅ Can write to blockchain
- ✅ Monitoring in place

**Files to Create**:
- `server/src/infrastructure/blockchain/config.ts`

**Files to Modify**:
- `server/src/config/index.ts`

---

#### Task 3.3: Database Migration for Minting
**Priority**: High  
**Estimated Time**: 2 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Create migration file
- [ ] Add minting status fields
- [ ] Add blockchain fields
- [ ] Add IPFS fields
- [ ] Create indexes
- [ ] Test migration
- [ ] Update Prisma schema

**Acceptance Criteria**:
- ✅ Migration runs successfully
- ✅ All fields added
- ✅ Indexes created
- ✅ No data loss

**Files to Create**:
- `prisma/migrations/YYYYMMDD_add_minting_fields/migration.sql`

**Files to Modify**:
- `prisma/schema.prisma`

---

### Week 2: Backend Services

#### Task 3.4: Implement Blockchain Service
**Priority**: High  
**Estimated Time**: 8 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Install `ethers.js`
- [ ] Create `BlockchainService` class
- [ ] Implement provider management
- [ ] Implement `mintNFT()` method
- [ ] Implement `estimateGas()` method
- [ ] Implement `getTransactionStatus()` method
- [ ] Implement `verifyOwnership()` method
- [ ] Add error handling
- [ ] Add logging
- [ ] Write tests

**Acceptance Criteria**:
- ✅ Can connect to blockchain
- ✅ Can estimate gas
- ✅ Can mint NFTs
- ✅ Can verify transactions
- ✅ Error handling works
- ✅ All tests pass

**Files to Create**:
- `server/src/infrastructure/blockchain/blockchainService.ts`

---

#### Task 3.5: Implement Minting Service
**Priority**: High  
**Estimated Time**: 8 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Create `MintingService` class
- [ ] Implement `mintAvatar()` method
- [ ] Implement `mintDrop()` method
- [ ] Implement `getMintingStatus()` method
- [ ] Implement `estimateGas()` method
- [ ] Integrate with IPFS service
- [ ] Update database after minting
- [ ] Handle errors
- [ ] Write tests

**Acceptance Criteria**:
- ✅ Can mint avatars
- ✅ Can mint drops
- ✅ Status tracking works
- ✅ Gas estimation accurate
- ✅ Database updated correctly
- ✅ All tests pass

**Files to Create**:
- `server/src/domains/nft/services/mintingService.ts`

---

#### Task 3.6: Create Minting API Endpoints
**Priority**: High  
**Estimated Time**: 4 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Create `MintingController`
- [ ] Implement `POST /mint/avatar/:id`
- [ ] Implement `POST /mint/drop/:id`
- [ ] Implement `GET /minting-status/:id`
- [ ] Implement `GET /gas-estimate/:id`
- [ ] Add authentication
- [ ] Add validation
- [ ] Add error handling
- [ ] Write tests
- [ ] Update Swagger docs

**Acceptance Criteria**:
- ✅ All endpoints work
- ✅ Authentication required
- ✅ Validation works
- ✅ Error handling proper
- ✅ Tests pass
- ✅ Documentation updated

**Files to Create**:
- `server/src/domains/nft/controllers/mintingController.ts`
- `server/src/domains/nft/routes/index.ts`

---

### Week 3: Frontend Integration

#### Task 3.7: Set Up Wallet Connection
**Priority**: High  
**Estimated Time**: 6 hours  
**Assignee**: Frontend Developer

**Subtasks**:
- [ ] Install `wagmi` and `viem`
- [ ] Install `@web3modal/wagmi`
- [ ] Configure wallet providers
- [ ] Create wallet context
- [ ] Implement connection flow
- [ ] Handle disconnection
- [ ] Add network switching
- [ ] Test with MetaMask
- [ ] Test with WalletConnect

**Acceptance Criteria**:
- ✅ Can connect MetaMask
- ✅ Can connect WalletConnect
- ✅ Network switching works
- ✅ Connection state managed
- ✅ Works on mobile

**Files to Create**:
- `src/contexts/WalletContext.tsx`
- `src/components/wallet/WalletButton.tsx`
- `src/components/wallet/WalletModal.tsx`

---

#### Task 3.8: Create Minting UI Components
**Priority**: High  
**Estimated Time**: 8 hours  
**Assignee**: Frontend Developer

**Subtasks**:
- [ ] Create `MintButton` component
- [ ] Create `MintingModal` component
- [ ] Create `GasEstimate` component
- [ ] Create `TransactionStatus` component
- [ ] Add loading states
- [ ] Add error states
- [ ] Add success states
- [ ] Integrate with API
- [ ] Test flow

**Acceptance Criteria**:
- ✅ Minting button visible
- ✅ Modal shows gas estimate
- [ ] Transaction status tracked
- [ ] Success/error states work
- [ ] UI is responsive
- [ ] Works on mobile

**Files to Create**:
- `src/components/nft/MintButton.tsx`
- `src/components/nft/MintingModal.tsx`
- `src/components/nft/GasEstimate.tsx`
- `src/components/nft/TransactionStatus.tsx`

---

#### Task 3.9: Update NFT Detail Pages
**Priority**: Medium  
**Estimated Time**: 4 hours  
**Assignee**: Frontend Developer

**Subtasks**:
- [ ] Add minting status badge
- [ ] Add "Mint to Blockchain" button
- [ ] Show blockchain info if minted
- [ ] Add block explorer link
- [ ] Update AvatarDetail page
- [ ] Update TokenDetail page
- [ ] Add minting history
- [ ] Test all flows

**Acceptance Criteria**:
- ✅ Status badge shows correctly
- ✅ Mint button works
- ✅ Blockchain info displayed
- ✅ Links work
- ✅ All pages updated

**Files to Modify**:
- `src/pages/AvatarDetail.tsx`
- `src/pages/TokenDetail.tsx`

---

### Week 4: Testing & Polish

#### Task 3.10: End-to-End Testing
**Priority**: High  
**Estimated Time**: 6 hours  
**Assignee**: QA/Developer

**Subtasks**:
- [ ] Test complete minting flow
- [ ] Test error scenarios
- [ ] Test gas estimation
- [ ] Test transaction tracking
- [ ] Test on multiple networks
- [ ] Test with different wallets
- [ ] Performance testing
- [ ] Security testing

**Acceptance Criteria**:
- ✅ All flows work
- ✅ Errors handled
- ✅ Performance acceptable
- ✅ Security verified

---

#### Task 3.11: Documentation & Deployment
**Priority**: Medium  
**Estimated Time**: 4 hours  
**Assignee**: Developer

**Subtasks**:
- [ ] Update API documentation
- [ ] Create user guide
- [ ] Create deployment guide
- [ ] Document smart contract
- [ ] Update README
- [ ] Create troubleshooting guide

**Acceptance Criteria**:
- ✅ All docs updated
- ✅ User guide complete
- ✅ Deployment guide ready

---

## Testing Checklist

### Unit Tests
- [ ] Blockchain service tests
- [ ] Minting service tests
- [ ] Controller tests
- [ ] Component tests

### Integration Tests
- [ ] Minting flow tests
- [ ] Wallet connection tests
- [ ] Transaction tracking tests
- [ ] Error handling tests

### E2E Tests
- [ ] Complete minting flow
- [ ] Gas estimation flow
- [ ] Transaction status flow
- [ ] Error scenarios

## Dependencies

### External Services
- Alchemy/Infura account
- Smart contract deployed
- Testnet tokens

### NPM Packages
- `ethers@^6.0.0`
- `wagmi`
- `viem`
- `@web3modal/wagmi`

## Configuration

### Environment Variables
```env
ETHEREUM_RPC_URL=...
POLYGON_RPC_URL=...
ETHEREUM_PRIVATE_KEY=...
POLYGON_PRIVATE_KEY=...
ETHEREUM_CONTRACT_ADDRESS=...
POLYGON_CONTRACT_ADDRESS=...
```

## Success Criteria

- ✅ Minting success rate >98%
- ✅ Transaction confirmation <2 minutes
- ✅ Gas estimation accuracy ±10%
- ✅ Wallet connection success >95%
- ✅ All tests pass
- ✅ Documentation complete

## Risks & Mitigation

### Risk: Smart Contract Bugs
**Mitigation**: Security audit, extensive testing, gradual rollout

### Risk: High Gas Fees
**Mitigation**: Support multiple networks, gas optimization, gasless option

### Risk: Wallet Connection Issues
**Mitigation**: Support multiple wallets, fallback options, clear error messages

## Next Phase

After Phase 3 completion, proceed to Phase 4: Advanced Features

---

**Last Updated**: 2024-01-XX  
**Status**: 📋 Planned

