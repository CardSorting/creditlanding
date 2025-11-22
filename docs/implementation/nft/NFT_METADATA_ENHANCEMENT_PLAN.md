# NFT Metadata Enhancement Implementation Plan

## Overview

This document outlines the step-by-step implementation plan for enhancing the NFT metadata system based on industry research and best practices.

## Phase 1: IPFS Integration (Priority: HIGH)

### Step 1.1: Set Up IPFS Service

**File:** `server/src/infrastructure/storage/ipfsService.ts`

```typescript
import { PinataSDK } from '@pinata/sdk';
import logger from '../../shared/utils/logger';
import config from '../../config';

export interface IPFSUploadResult {
  cid: string;
  ipfsUrl: string;
  pinataUrl: string;
}

export class IPFSService {
  private static pinata: PinataSDK | null = null;

  static async initialize() {
    if (!config.ipfs?.pinataApiKey) {
      logger.warn('IPFS not configured, skipping initialization');
      return;
    }

    this.pinata = new PinataSDK({
      pinataApiKey: config.ipfs.pinataApiKey,
      pinataSecretApiKey: config.ipfs.pinataSecretApiKey,
    });

    logger.info('IPFS service initialized');
  }

  static async uploadMetadata(metadata: object): Promise<IPFSUploadResult> {
    if (!this.pinata) {
      throw new Error('IPFS service not initialized');
    }

    const options = {
      pinataMetadata: {
        name: 'NFT Metadata',
      },
      pinataOptions: {
        cidVersion: 1,
      },
    };

    const result = await this.pinata.pinJSONToIPFS(metadata, options);
    
    return {
      cid: result.IpfsHash,
      ipfsUrl: `ipfs://${result.IpfsHash}`,
      pinataUrl: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`,
    };
  }

  static async uploadImage(imageBuffer: Buffer, filename: string): Promise<IPFSUploadResult> {
    if (!this.pinata) {
      throw new Error('IPFS service not initialized');
    }

    const readableStream = new Readable();
    readableStream.push(imageBuffer);
    readableStream.push(null);

    const options = {
      pinataMetadata: {
        name: filename,
      },
      pinataOptions: {
        cidVersion: 1,
      },
    };

    const result = await this.pinata.pinFileToIPFS(readableStream, options);
    
    return {
      cid: result.IpfsHash,
      ipfsUrl: `ipfs://${result.IpfsHash}`,
      pinataUrl: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`,
    };
  }

  static async pin(cid: string): Promise<void> {
    if (!this.pinata) {
      throw new Error('IPFS service not initialized');
    }

    await this.pinata.pinByHash(cid);
  }

  static async isPinned(cid: string): Promise<boolean> {
    if (!this.pinata) {
      return false;
    }

    try {
      const result = await this.pinata.pinList({ hashContains: cid });
      return result.count > 0;
    } catch {
      return false;
    }
  }
}
```

### Step 1.2: Update Database Schema

**Migration:** Add IPFS CID columns

```sql
-- For avatars
ALTER TABLE avatar_forge_requests 
ADD COLUMN metadata_ipfs_cid VARCHAR(255),
ADD COLUMN image_ipfs_cid VARCHAR(255);

-- For drops
ALTER TABLE drop_ownership
ADD COLUMN metadata_ipfs_cid VARCHAR(255);

-- Indexes
CREATE INDEX idx_avatar_metadata_cid ON avatar_forge_requests(metadata_ipfs_cid);
CREATE INDEX idx_drop_metadata_cid ON drop_ownership(metadata_ipfs_cid);
```

### Step 1.3: Update Metadata Services

**Files:**
- `server/src/domains/gemini/services/nftMetadataService.ts`
- `server/src/domains/drops/services/dropNFTMetadataService.ts`

**Changes:**
- Upload metadata to IPFS after generation
- Store IPFS CID in database
- Use IPFS CID in tokenURI when available

## Phase 2: Caching Layer (Priority: HIGH)

### Step 2.1: Set Up Redis

**File:** `server/src/infrastructure/cache/redisService.ts`

```typescript
import Redis from 'ioredis';
import logger from '../../shared/utils/logger';
import config from '../../config';

export class RedisService {
  private static client: Redis | null = null;

  static async initialize() {
    if (!config.redis?.url) {
      logger.warn('Redis not configured, caching disabled');
      return;
    }

    this.client = new Redis(config.redis.url, {
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    this.client.on('error', (err) => {
      logger.error('Redis error:', err);
    });

    logger.info('Redis service initialized');
  }

  static async get<T>(key: string): Promise<T | null> {
    if (!this.client) return null;

    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Redis get error:', error);
      return null;
    }
  }

  static async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    if (!this.client) return;

    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }
    } catch (error) {
      logger.error('Redis set error:', error);
    }
  }

  static async del(key: string): Promise<void> {
    if (!this.client) return;

    try {
      await this.client.del(key);
    } catch (error) {
      logger.error('Redis delete error:', error);
    }
  }
}
```

### Step 2.2: Update Metadata Services with Caching

**Changes:**
- Check cache before generating metadata
- Store generated metadata in cache
- Invalidate cache on updates

## Phase 3: Rate Limiting (Priority: HIGH)

### Step 3.1: Add Rate Limiting Middleware

**File:** `server/src/shared/middleware/rateLimiter.ts`

```typescript
import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

export const metadataRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: (req: Request) => {
    // Authenticated users get higher limits
    return req.user ? 100 : 20;
  },
  message: 'Too many metadata requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
});
```

### Step 3.2: Apply to Routes

**Files:**
- `server/src/domains/gemini/routes/index.ts`
- `server/src/domains/drops/routes/index.ts`

**Changes:**
- Add rate limiter to metadata endpoints

## Phase 4: Metadata Validation (Priority: MEDIUM)

### Step 4.1: Create Validation Schema

**File:** `server/src/shared/validators/erc721Schema.ts`

```typescript
import Ajv from 'ajv';

const ajv = new Ajv();

export const erc721MetadataSchema = {
  type: 'object',
  required: ['name', 'description', 'image'],
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 100 },
    description: { type: 'string', minLength: 1, maxLength: 5000 },
    image: { type: 'string', format: 'uri' },
    external_url: { type: 'string', format: 'uri' },
    animation_url: { type: 'string', format: 'uri' },
    background_color: { type: 'string', pattern: '^[0-9A-Fa-f]{6}$' },
    attributes: {
      type: 'array',
      items: {
        type: 'object',
        required: ['trait_type', 'value'],
        properties: {
          trait_type: { type: 'string' },
          value: { type: ['string', 'number'] },
          display_type: { 
            type: 'string',
            enum: ['string', 'number', 'boost_number', 'boost_percentage', 'date']
          },
          max_value: { type: 'number' },
        },
      },
    },
  },
};

export const validateERC721Metadata = ajv.compile(erc721MetadataSchema);
```

### Step 4.2: Add Validation to Services

**Changes:**
- Validate metadata before returning
- Return validation errors appropriately

## Phase 5: Image Optimization (Priority: MEDIUM)

### Step 5.1: Create Image Optimization Service

**File:** `server/src/infrastructure/storage/imageOptimizationService.ts`

```typescript
import sharp from 'sharp';
import logger from '../../shared/utils/logger';

export interface OptimizedImage {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
  size: number;
}

export class ImageOptimizationService {
  static async optimizeImage(
    inputBuffer: Buffer,
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
      format?: 'webp' | 'jpeg' | 'png';
    } = {}
  ): Promise<OptimizedImage> {
    const {
      maxWidth = 2000,
      maxHeight = 2000,
      quality = 85,
      format = 'webp',
    } = options;

    const image = sharp(inputBuffer);
    const metadata = await image.metadata();

    const optimized = await image
      .resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFormat(format, { quality })
      .toBuffer();

    return {
      buffer: optimized,
      width: metadata.width || maxWidth,
      height: metadata.height || maxHeight,
      format,
      size: optimized.length,
    };
  }

  static async generateThumbnail(
    inputBuffer: Buffer,
    size: number = 300
  ): Promise<Buffer> {
    return sharp(inputBuffer)
      .resize(size, size, {
        fit: 'cover',
      })
      .toFormat('webp', { quality: 80 })
      .toBuffer();
  }
}
```

## Implementation Checklist

### Phase 1: IPFS Integration
- [ ] Install Pinata SDK (`@pinata/sdk`)
- [ ] Create IPFS service
- [ ] Add IPFS configuration to config
- [ ] Update database schema
- [ ] Update metadata services to upload to IPFS
- [ ] Update tokenURI generation to use IPFS CIDs
- [ ] Test IPFS upload and retrieval

### Phase 2: Caching Layer
- [ ] Install Redis (`ioredis`)
- [ ] Create Redis service
- [ ] Add Redis configuration
- [ ] Update metadata services with caching
- [ ] Implement cache invalidation
- [ ] Test caching behavior

### Phase 3: Rate Limiting
- [ ] Create rate limiting middleware
- [ ] Apply to metadata endpoints
- [ ] Test rate limiting behavior
- [ ] Monitor rate limit metrics

### Phase 4: Metadata Validation
- [ ] Install Ajv (`ajv`)
- [ ] Create ERC-721 schema
- [ ] Add validation to services
- [ ] Test validation logic
- [ ] Handle validation errors

### Phase 5: Image Optimization
- [ ] Install Sharp (`sharp`)
- [ ] Create image optimization service
- [ ] Integrate with upload flow
- [ ] Generate multiple resolutions
- [ ] Test image optimization

## Dependencies to Install

```json
{
  "dependencies": {
    "@pinata/sdk": "^3.0.0",
    "ioredis": "^5.3.2",
    "ajv": "^8.12.0",
    "sharp": "^0.32.6"
  }
}
```

## Configuration Updates

```typescript
// config/index.ts additions
export default {
  // ... existing config
  ipfs: {
    pinataApiKey: process.env.PINATA_API_KEY,
    pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY,
    enabled: process.env.IPFS_ENABLED === 'true',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    enabled: process.env.REDIS_ENABLED === 'true',
  },
};
```

## Testing Strategy

1. **Unit Tests**: Test each service independently
2. **Integration Tests**: Test IPFS upload and caching
3. **E2E Tests**: Test full metadata flow
4. **Load Tests**: Test rate limiting and caching under load

## Monitoring

- Track IPFS upload success rates
- Monitor cache hit rates
- Track rate limit hits
- Monitor metadata generation times
- Alert on failures

## Rollout Plan

1. **Week 1**: Phase 1 (IPFS Integration)
2. **Week 2**: Phase 2 (Caching Layer)
3. **Week 3**: Phase 3 (Rate Limiting)
4. **Week 4**: Phase 4 & 5 (Validation & Optimization)

## Risk Mitigation

1. **IPFS Failures**: Fallback to HTTP URLs
2. **Redis Failures**: Graceful degradation, skip caching
3. **Rate Limit Issues**: Monitor and adjust limits
4. **Validation Errors**: Log and return appropriate errors

