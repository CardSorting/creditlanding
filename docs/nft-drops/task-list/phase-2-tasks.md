# Phase 2: IPFS Integration & Metadata Enhancement

## Overview

**Status**: 🚧 In Progress  
**Duration**: 2-3 weeks  
**Priority**: High

## Objectives

1. Implement IPFS storage for metadata and images
2. Add Redis caching layer
3. Implement metadata validation
4. Add rate limiting
5. Optimize performance

## Task Breakdown

### Week 1: IPFS Integration

#### Task 2.1: Set Up IPFS Service
**Priority**: High  
**Estimated Time**: 4 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Create Pinata account
- [ ] Get API keys
- [ ] Install `@pinata/sdk`
- [ ] Create `IPFSService` class
- [ ] Implement `uploadMetadata()` method
- [ ] Implement `uploadImage()` method
- [ ] Implement `pin()` method
- [ ] Implement `isPinned()` method
- [ ] Add error handling
- [ ] Add logging

**Acceptance Criteria**:
- ✅ IPFS service can upload metadata
- ✅ IPFS service can upload images
- ✅ Returns IPFS CIDs
- ✅ Handles errors gracefully

**Files to Create**:
- `server/src/infrastructure/storage/ipfsService.ts`

**Files to Modify**:
- `server/src/config/index.ts` (add IPFS config)

---

#### Task 2.2: Update Database Schema
**Priority**: High  
**Estimated Time**: 2 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Create migration file
- [ ] Add `metadata_ipfs_cid` column
- [ ] Add `image_ipfs_cid` column
- [ ] Add indexes for IPFS CIDs
- [ ] Test migration
- [ ] Update Prisma schema

**Acceptance Criteria**:
- ✅ Migration runs successfully
- ✅ Columns added to both tables
- ✅ Indexes created
- ✅ No data loss

**Files to Create**:
- `prisma/migrations/YYYYMMDD_add_ipfs_fields/migration.sql`

**Files to Modify**:
- `prisma/schema.prisma`

---

#### Task 2.3: Integrate IPFS with Metadata Services
**Priority**: High  
**Estimated Time**: 6 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Update `NFTMetadataService` to upload to IPFS
- [ ] Update `DropNFTMetadataService` to upload to IPFS
- [ ] Store IPFS CIDs in database
- [ ] Use IPFS URLs in tokenURI
- [ ] Handle IPFS failures gracefully
- [ ] Add retry logic
- [ ] Update tests

**Acceptance Criteria**:
- ✅ Metadata uploaded to IPFS on generation
- ✅ Images uploaded to IPFS
- ✅ IPFS CIDs stored in database
- ✅ Fallback to HTTP if IPFS fails
- ✅ All tests pass

**Files to Modify**:
- `server/src/domains/gemini/services/nftMetadataService.ts`
- `server/src/domains/drops/services/dropNFTMetadataService.ts`

---

### Week 2: Caching & Performance

#### Task 2.4: Set Up Redis Cache
**Priority**: High  
**Estimated Time**: 4 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Set up Redis instance
- [ ] Install `ioredis`
- [ ] Create `RedisService` class
- [ ] Implement `get()` method
- [ ] Implement `set()` method
- [ ] Implement `del()` method
- [ ] Add connection pooling
- [ ] Add error handling
- [ ] Add graceful degradation

**Acceptance Criteria**:
- ✅ Redis service initialized
- ✅ Can get/set/delete values
- ✅ Handles Redis failures gracefully
- ✅ Falls back to direct generation if Redis fails

**Files to Create**:
- `server/src/infrastructure/cache/redisService.ts`

**Files to Modify**:
- `server/src/config/index.ts` (add Redis config)

---

#### Task 2.5: Implement Metadata Caching
**Priority**: High  
**Estimated Time**: 6 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Add cache check before generation
- [ ] Cache generated metadata
- [ ] Set appropriate TTLs
- [ ] Implement cache invalidation
- [ ] Cache marketplace formats separately
- [ ] Add cache metrics
- [ ] Update tests

**Acceptance Criteria**:
- ✅ Metadata cached after generation
- ✅ Cache hit rate >80%
- ✅ Cache invalidation works
- ✅ Performance improved

**Files to Modify**:
- `server/src/domains/gemini/services/nftMetadataService.ts`
- `server/src/domains/drops/services/dropNFTMetadataService.ts`

---

#### Task 2.6: Add Rate Limiting
**Priority**: Medium  
**Estimated Time**: 3 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Install `express-rate-limit`
- [ ] Create rate limiting middleware
- [ ] Different limits for authenticated/unauthenticated
- [ ] Apply to metadata endpoints
- [ ] Add rate limit headers
- [ ] Test rate limiting
- [ ] Monitor rate limit hits

**Acceptance Criteria**:
- ✅ Rate limiting works
- ✅ Different limits for auth levels
- ✅ Headers returned correctly
- ✅ Prevents abuse

**Files to Create**:
- `server/src/shared/middleware/rateLimiter.ts`

**Files to Modify**:
- `server/src/domains/gemini/routes/index.ts`
- `server/src/domains/drops/routes/index.ts`

---

### Week 3: Validation & Optimization

#### Task 2.7: Implement Metadata Validation
**Priority**: Medium  
**Estimated Time**: 4 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Install `ajv`
- [ ] Create ERC-721 JSON schema
- [ ] Implement validation function
- [ ] Validate before returning metadata
- [ ] Return validation errors
- [ ] Add validation tests
- [ ] Update error handling

**Acceptance Criteria**:
- ✅ Metadata validated against schema
- ✅ Validation errors returned
- ✅ Invalid metadata caught
- ✅ Tests pass

**Files to Create**:
- `server/src/shared/validators/erc721Schema.ts`

**Files to Modify**:
- `server/src/domains/gemini/services/nftMetadataService.ts`
- `server/src/domains/drops/services/dropNFTMetadataService.ts`

---

#### Task 2.8: Image Optimization
**Priority**: Low  
**Estimated Time**: 4 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Install `sharp`
- [ ] Create image optimization service
- [ ] Implement compression
- [ ] Generate multiple resolutions
- [ ] Optimize before IPFS upload
- [ ] Store optimized images
- [ ] Update metadata with optimized URLs

**Acceptance Criteria**:
- ✅ Images compressed
- ✅ Multiple resolutions generated
- ✅ File sizes reduced >50%
- ✅ Quality maintained

**Files to Create**:
- `server/src/infrastructure/storage/imageOptimizationService.ts`

---

#### Task 2.9: Performance Testing & Optimization
**Priority**: Medium  
**Estimated Time**: 4 hours  
**Assignee**: Backend Developer

**Subtasks**:
- [ ] Load testing
- [ ] Performance profiling
- [ ] Identify bottlenecks
- [ ] Optimize queries
- [ ] Optimize caching strategy
- [ ] Document performance metrics
- [ ] Set up monitoring

**Acceptance Criteria**:
- ✅ Response times <200ms
- ✅ Cache hit rate >80%
- ✅ No performance regressions
- ✅ Monitoring in place

---

## Testing Checklist

### Unit Tests
- [ ] IPFS service tests
- [ ] Redis service tests
- [ ] Metadata validation tests
- [ ] Rate limiting tests

### Integration Tests
- [ ] IPFS upload integration
- [ ] Cache integration
- [ ] Metadata generation with caching
- [ ] Rate limiting integration

### E2E Tests
- [ ] Complete metadata flow
- [ ] IPFS upload flow
- [ ] Cache hit/miss scenarios
- [ ] Rate limit scenarios

## Documentation

- [ ] Update API documentation
- [ ] Document IPFS setup
- [ ] Document caching strategy
- [ ] Update deployment guide
- [ ] Create troubleshooting guide

## Dependencies

### External Services
- Pinata API account
- Redis instance
- IPFS gateway

### NPM Packages
- `@pinata/sdk`
- `ioredis`
- `ajv`
- `sharp`
- `express-rate-limit`

## Configuration

### Environment Variables
```env
PINATA_API_KEY=...
PINATA_SECRET_API_KEY=...
IPFS_ENABLED=true
REDIS_URL=redis://localhost:6379
REDIS_ENABLED=true
```

## Success Criteria

- ✅ IPFS upload success rate >95%
- ✅ Cache hit rate >80%
- ✅ Metadata generation <100ms (cached)
- ✅ API response time <200ms
- ✅ Rate limiting prevents abuse
- ✅ All tests pass

## Risks & Mitigation

### Risk: IPFS Service Downtime
**Mitigation**: Fallback to HTTP URLs, use multiple pinning services

### Risk: Redis Failure
**Mitigation**: Graceful degradation, skip caching if Redis unavailable

### Risk: High IPFS Costs
**Mitigation**: Monitor usage, set limits, optimize file sizes

## Next Phase

After Phase 2 completion, proceed to Phase 3: Blockchain Minting

---

**Last Updated**: 2024-01-XX  
**Status**: 🚧 In Progress

