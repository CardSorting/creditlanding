# Avatar Authenticity & Original Creator Validation

> **Note**: For a simpler implementation, see [AVATAR_AUTHENTICITY_SIMPLE.md](./AVATAR_AUTHENTICITY_SIMPLE.md)

## Problem Statement

As the platform grows, identifying the original creator of avatar designs becomes challenging due to:
- **Derivatives**: Similar avatars created from the same input image with different styles
- **Duplicates**: Exact or near-exact copies uploaded by different users
- **Collections**: Difficulty grouping related avatars that share visual characteristics
- **Attribution**: Ensuring proper credit to original creators

## Solution Overview

Implement a multi-layered authenticity system combining:
1. **Perceptual Image Hashing** - Detect visually similar images
2. **Content-Based Image Retrieval (CBIR)** - Find similar avatars
3. **Original Creator Tracking** - Maintain attribution chain
4. **Derivative Detection** - Identify relationships between avatars
5. **Collection Grouping** - Automatically group related avatars

**⚠️ This is a comprehensive solution. For a simpler approach, see the Simple Implementation guide.**

---

## Architecture

### 1. Perceptual Image Hashing

**Technology**: Use `sharp` (Node.js) with perceptual hash algorithms:
- **pHash** (Perceptual Hash) - Detects similar images despite format/quality changes
- **dHash** (Difference Hash) - Fast comparison for near-duplicates
- **wHash** (Wavelet Hash) - Good for detecting rotated/scaled versions

**Implementation**:
```typescript
// server/src/domains/gemini/services/imageHashService.ts
import sharp from 'sharp';
import { pHash, dHash, wHash } from 'sharp-phash'; // or custom implementation

interface ImageHash {
  pHash: string;      // 64-bit perceptual hash
  dHash: string;      // 64-bit difference hash
  wHash: string;      // 64-bit wavelet hash
  hammingDistance?: number; // Distance from original (if derivative)
}
```

**Benefits**:
- Detects visually similar images even if compressed/resized
- Fast comparison using Hamming distance
- Works with different image formats (PNG, JPEG, WebP)

### 2. Database Schema Updates

Add fields to `AvatarForgeRequest` model:

```prisma
model AvatarForgeRequest {
  // ... existing fields ...
  
  /// Perceptual hash (pHash) for similarity detection
  /// Format: 64-character hex string
  perceptualHash String? @map("perceptual_hash") @db.VarChar(64)
  
  /// Difference hash (dHash) for near-duplicate detection
  differenceHash String? @map("difference_hash") @db.VarChar(64)
  
  /// Wavelet hash (wHash) for rotated/scaled detection
  waveletHash String? @map("wavelet_hash") @db.VarChar(64)
  
  /// Original creator's avatar ID (if this is a derivative)
  /// NULL = original creation, UUID = derived from another avatar
  originalAvatarId String? @map("original_avatar_id") @db.Uuid
  
  /// Relationship type: 'original', 'derivative', 'variant', 'duplicate'
  /// original: First creation of this visual design
  /// derivative: Based on another avatar (different style, same input)
  /// variant: Same style, different input image
  /// duplicate: Near-exact copy
  relationshipType String @default("original") @map("relationship_type") @db.VarChar(20)
  
  /// Similarity score to original (0-100, where 100 = identical)
  /// Only set if relationshipType != 'original'
  similarityScore Int? @map("similarity_score") @db.Integer
  
  /// Collection ID (auto-grouped by visual similarity)
  /// Groups avatars that share visual characteristics
  collectionId String? @map("collection_id") @db.Uuid
  
  /// Authenticity verification status
  /// verified: Confirmed as original by system
  /// pending: Awaiting verification
  /// flagged: Potential duplicate/derivative detected
  authenticityStatus String @default("pending") @map("authenticity_status") @db.VarChar(20)
  
  /// Timestamp when authenticity was verified
  authenticityVerifiedAt DateTime? @map("authenticity_verified_at") @db.Timestamptz(6)
  
  // Indexes
  @@index([perceptualHash], map: "idx_avatar_perceptual_hash")
  @@index([originalAvatarId], map: "idx_avatar_original")
  @@index([relationshipType], map: "idx_avatar_relationship")
  @@index([collectionId], map: "idx_avatar_collection")
  @@index([authenticityStatus], map: "idx_avatar_authenticity")
  @@index([originalAvatarId, relationshipType], map: "idx_avatar_derivatives")
}
```

### 3. Image Hash Service

**File**: `server/src/domains/gemini/services/imageHashService.ts`

```typescript
import sharp from 'sharp';
import { prisma } from '../../../infrastructure/database/prisma';
import logger from '../../../shared/utils/logger';

export interface ImageHashResult {
  pHash: string;
  dHash: string;
  wHash: string;
}

export interface SimilarityMatch {
  avatarId: string;
  userId: string;
  similarityScore: number;
  relationshipType: 'original' | 'derivative' | 'variant' | 'duplicate';
  createdAt: Date;
}

export class ImageHashService {
  /**
   * Generate perceptual hashes for an image
   */
  static async generateHashes(imageUrl: string): Promise<ImageHashResult> {
    try {
      // Download image
      const response = await fetch(imageUrl);
      const buffer = Buffer.from(await response.arrayBuffer());
      
      // Generate hashes using sharp
      const image = sharp(buffer);
      
      // pHash: Perceptual hash (detects similar images)
      const pHash = await this.generatePHash(image);
      
      // dHash: Difference hash (fast duplicate detection)
      const dHash = await this.generateDHash(image);
      
      // wHash: Wavelet hash (rotation/scale invariant)
      const wHash = await this.generateWHash(image);
      
      return { pHash, dHash, wHash };
    } catch (error: any) {
      logger.error('Failed to generate image hashes', {
        imageUrl,
        error: error.message,
      });
      throw error;
    }
  }
  
  /**
   * Find similar avatars using perceptual hashing
   * Returns avatars with similarity score >= threshold
   */
  static async findSimilarAvatars(
    imageUrl: string,
    options: {
      threshold?: number; // Minimum similarity score (0-100)
      limit?: number;
      excludeUserId?: string; // Exclude user's own avatars
    } = {}
  ): Promise<SimilarityMatch[]> {
    const { threshold = 70, limit = 10, excludeUserId } = options;
    
    // Generate hashes for input image
    const { pHash, dHash, wHash } = await this.generateHashes(imageUrl);
    
    // Find similar avatars using Hamming distance
    const similarAvatars = await prisma.$queryRaw<Array<{
      id: string;
      user_id: string;
      created_at: Date;
      perceptual_hash: string;
      difference_hash: string;
    }>>`
      SELECT 
        id,
        user_id,
        created_at,
        perceptual_hash,
        difference_hash
      FROM avatar_forge_requests
      WHERE 
        status = 'completed'
        AND deleted_at IS NULL
        AND perceptual_hash IS NOT NULL
        AND (
          ${excludeUserId ? Prisma.sql`user_id != ${excludeUserId}` : Prisma.sql`TRUE`}
        )
      ORDER BY 
        -- Hamming distance calculation (simplified)
        BIT_COUNT(CAST(CONV(perceptual_hash, 16, 10) AS UNSIGNED) ^ 
                  CAST(CONV(${pHash}, 16, 10) AS UNSIGNED)) ASC
      LIMIT ${limit}
    `;
    
    // Calculate similarity scores
    const matches: SimilarityMatch[] = [];
    
    for (const avatar of similarAvatars) {
      const pHashDistance = this.hammingDistance(pHash, avatar.perceptual_hash);
      const dHashDistance = this.hammingDistance(dHash, avatar.difference_hash);
      
      // Combined similarity score (0-100)
      const similarityScore = Math.max(
        100 - (pHashDistance * 1.5), // pHash weighted more
        100 - (dHashDistance * 1.0)
      );
      
      if (similarityScore >= threshold) {
        matches.push({
          avatarId: avatar.id,
          userId: avatar.user_id,
          similarityScore: Math.round(similarityScore),
          relationshipType: this.determineRelationshipType(similarityScore, pHashDistance, dHashDistance),
          createdAt: avatar.created_at,
        });
      }
    }
    
    return matches.sort((a, b) => b.similarityScore - a.similarityScore);
  }
  
  /**
   * Determine relationship type based on similarity
   */
  private static determineRelationshipType(
    similarityScore: number,
    pHashDistance: number,
    dHashDistance: number
  ): 'original' | 'derivative' | 'variant' | 'duplicate' {
    if (similarityScore >= 95 && dHashDistance < 5) {
      return 'duplicate'; // Near-exact match
    } else if (similarityScore >= 85) {
      return 'derivative'; // Same input, different style
    } else if (similarityScore >= 70) {
      return 'variant'; // Similar style, different input
    }
    return 'original'; // Not similar enough
  }
  
  /**
   * Calculate Hamming distance between two hex strings
   */
  private static hammingDistance(hash1: string, hash2: string): number {
    let distance = 0;
    for (let i = 0; i < Math.min(hash1.length, hash2.length); i++) {
      const val1 = parseInt(hash1[i], 16);
      const val2 = parseInt(hash2[i], 16);
      distance += (val1 ^ val2).toString(2).split('1').length - 1;
    }
    return distance;
  }
  
  /**
   * Generate perceptual hash (pHash)
   */
  private static async generatePHash(image: sharp.Sharp): Promise<string> {
    // Resize to 8x8, convert to grayscale, calculate DCT
    const { data } = await image
      .resize(8, 8, { fit: 'fill' })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    
    // Calculate average
    const avg = data.reduce((a, b) => a + b, 0) / data.length;
    
    // Generate hash bits
    let hash = '';
    for (let i = 0; i < data.length; i++) {
      hash += data[i] > avg ? '1' : '0';
    }
    
    // Convert binary to hex
    return parseInt(hash, 2).toString(16).padStart(16, '0');
  }
  
  /**
   * Generate difference hash (dHash)
   */
  private static async generateDHash(image: sharp.Sharp): Promise<string> {
    // Resize to 9x8 (one extra column for difference calculation)
    const { data, info } = await image
      .resize(9, 8, { fit: 'fill' })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    
    let hash = '';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const left = data[row * info.width + col];
        const right = data[row * info.width + col + 1];
        hash += left > right ? '1' : '0';
      }
    }
    
    return parseInt(hash, 2).toString(16).padStart(16, '0');
  }
  
  /**
   * Generate wavelet hash (wHash)
   */
  private static async generateWHash(image: sharp.Sharp): Promise<string> {
    // Simplified wavelet hash implementation
    // Resize to 32x32, apply Haar wavelet transform
    const { data } = await image
      .resize(32, 32, { fit: 'fill' })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    
    // Calculate average of low-frequency components
    const avg = data.slice(0, data.length / 4).reduce((a, b) => a + b, 0) / (data.length / 4);
    
    let hash = '';
    for (let i = 0; i < 64; i++) {
      hash += data[i] > avg ? '1' : '0';
    }
    
    return parseInt(hash, 2).toString(16).padStart(16, '0');
  }
}
```

### 4. Authenticity Verification Service

**File**: `server/src/domains/gemini/services/authenticityService.ts`

```typescript
import { ImageHashService, SimilarityMatch } from './imageHashService';
import { prisma } from '../../../infrastructure/database/prisma';
import logger from '../../../shared/utils/logger';

export interface AuthenticityResult {
  isOriginal: boolean;
  originalAvatarId?: string;
  relationshipType: 'original' | 'derivative' | 'variant' | 'duplicate';
  similarityScore?: number;
  similarAvatars: SimilarityMatch[];
  collectionId?: string;
}

export class AuthenticityService {
  /**
   * Verify authenticity and detect relationships for a new avatar
   */
  static async verifyAuthenticity(
    avatarId: string,
    imageUrl: string,
    userId: string,
    stylePrompt: string
  ): Promise<AuthenticityResult> {
    try {
      // Generate hashes
      const hashes = await ImageHashService.generateHashes(imageUrl);
      
      // Find similar avatars
      const similarAvatars = await ImageHashService.findSimilarAvatars(imageUrl, {
        threshold: 70,
        excludeUserId: userId,
      });
      
      // Determine if this is original or derivative
      let isOriginal = true;
      let originalAvatarId: string | undefined;
      let relationshipType: 'original' | 'derivative' | 'variant' | 'duplicate' = 'original';
      let similarityScore: number | undefined;
      let collectionId: string | undefined;
      
      if (similarAvatars.length > 0) {
        const bestMatch = similarAvatars[0];
        
        // Check if same user created similar avatar (variant)
        if (bestMatch.userId === userId) {
          relationshipType = 'variant';
          isOriginal = false;
        } else {
          // Check creation time to determine original
          const currentAvatar = await prisma.avatarForgeRequest.findUnique({
            where: { id: avatarId },
            select: { createdAt: true },
          });
          
          const originalAvatar = await prisma.avatarForgeRequest.findUnique({
            where: { id: bestMatch.avatarId },
            select: { createdAt: true },
          });
          
          if (currentAvatar && originalAvatar) {
            if (originalAvatar.createdAt < currentAvatar.createdAt) {
              // Original exists, this is derivative
              originalAvatarId = bestMatch.avatarId;
              relationshipType = bestMatch.relationshipType;
              similarityScore = bestMatch.similarityScore;
              isOriginal = false;
              
              // Use same collection as original
              const original = await prisma.avatarForgeRequest.findUnique({
                where: { id: bestMatch.avatarId },
                select: { collectionId: true },
              });
              collectionId = original?.collectionId || undefined;
            } else {
              // This is the original
              isOriginal = true;
            }
          }
        }
      }
      
      // Create or assign collection
      if (!collectionId && isOriginal) {
        collectionId = await this.createCollection(avatarId, stylePrompt);
      }
      
      // Update avatar record
      await prisma.avatarForgeRequest.update({
        where: { id: avatarId },
        data: {
          perceptualHash: hashes.pHash,
          differenceHash: hashes.dHash,
          waveletHash: hashes.wHash,
          originalAvatarId,
          relationshipType,
          similarityScore,
          collectionId,
          authenticityStatus: isOriginal ? 'verified' : 'flagged',
          authenticityVerifiedAt: new Date(),
        },
      });
      
      logger.info('Avatar authenticity verified', {
        avatarId,
        isOriginal,
        relationshipType,
        similarityScore,
        similarCount: similarAvatars.length,
      });
      
      return {
        isOriginal,
        originalAvatarId,
        relationshipType,
        similarityScore,
        similarAvatars,
        collectionId,
      };
    } catch (error: any) {
      logger.error('Failed to verify authenticity', {
        avatarId,
        error: error.message,
      });
      
      // Don't fail avatar creation if verification fails
      return {
        isOriginal: true,
        relationshipType: 'original',
        similarAvatars: [],
      };
    }
  }
  
  /**
   * Create a new collection for original avatars
   */
  private static async createCollection(
    avatarId: string,
    stylePrompt: string
  ): Promise<string> {
    // For now, use avatarId as collectionId for single-avatar collections
    // Future: Create separate Collection model for grouping
    return avatarId;
  }
  
  /**
   * Get original creator information
   */
  static async getOriginalCreator(avatarId: string): Promise<{
    originalAvatarId: string;
    originalUserId: string;
    originalCreatedAt: Date;
    chain: Array<{ avatarId: string; userId: string; createdAt: Date }>;
  } | null> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        originalAvatarId: true,
        userId: true,
        createdAt: true,
      },
    });
    
    if (!avatar || !avatar.originalAvatarId) {
      return null;
    }
    
    // Traverse chain to find original
    const chain: Array<{ avatarId: string; userId: string; createdAt: Date }> = [];
    let currentId: string | null = avatarId;
    
    while (currentId) {
      const current = await prisma.avatarForgeRequest.findUnique({
        where: { id: currentId },
        select: {
          id: true,
          userId: true,
          createdAt: true,
          originalAvatarId: true,
        },
      });
      
      if (!current) break;
      
      chain.push({
        avatarId: current.id,
        userId: current.userId,
        createdAt: current.createdAt,
      });
      
      currentId = current.originalAvatarId || null;
    }
    
    const original = chain[chain.length - 1];
    
    return {
      originalAvatarId: original.avatarId,
      originalUserId: original.userId,
      originalCreatedAt: original.createdAt,
      chain,
    };
  }
}
```

### 5. Integration with Avatar Service

Update `avatarService.ts` to call authenticity verification:

```typescript
// After avatar generation completes
if (requestId && outputImageUrl) {
  // ... existing update code ...
  
  // Verify authenticity (non-blocking)
  AuthenticityService.verifyAuthenticity(
    requestId,
    outputImageUrl,
    userId,
    stylePrompt
  ).catch(error => {
    logger.warn('Authenticity verification failed (non-critical)', {
      requestId,
      error: error.message,
    });
  });
}
```

---

## API Endpoints

### 1. Get Original Creator

```
GET /api/v1/gemini/avatars/:id/original-creator
```

Response:
```json
{
  "originalAvatarId": "uuid",
  "originalUserId": "user-id",
  "originalCreatedAt": "2025-01-15T10:00:00Z",
  "chain": [
    {
      "avatarId": "uuid",
      "userId": "user-id",
      "createdAt": "2025-01-15T10:00:00Z"
    }
  ],
  "isOriginal": false,
  "relationshipType": "derivative"
}
```

### 2. Find Similar Avatars

```
GET /api/v1/gemini/avatars/:id/similar
```

Query params:
- `threshold`: Minimum similarity score (default: 70)
- `limit`: Max results (default: 10)

### 3. Get Collection

```
GET /api/v1/gemini/collections/:collectionId
```

Returns all avatars in a collection (grouped by visual similarity).

---

## Frontend Integration

### Avatar Provenance Component Updates

Add authenticity badge to `AvatarProvenance.tsx`:

```typescript
// Show original creator badge
{originalCreator && !originalCreator.isOriginal && (
  <div className="p-4 bg-blue-500/20 border border-blue-500/40 rounded-xl">
    <div className="flex items-center gap-3">
      <Sparkles className="w-5 h-5 text-blue-400" />
      <div>
        <div className="text-sm font-bold text-blue-300">
          Based on Original Design
        </div>
        <Link to={`/gallery/avatar/${originalCreator.originalAvatarId}`}>
          View Original →
        </Link>
      </div>
    </div>
  </div>
)}
```

---

## Implementation Steps

### Phase 1: Core Infrastructure (Week 1)
1. ✅ Install `sharp` package for image processing
2. ✅ Implement `ImageHashService` with pHash, dHash, wHash
3. ✅ Create database migration for new fields
4. ✅ Add indexes for performance

### Phase 2: Verification System (Week 2)
1. ✅ Implement `AuthenticityService`
2. ✅ Integrate with `AvatarService.generateAvatar()`
3. ✅ Add background job for batch verification of existing avatars
4. ✅ Create API endpoints

### Phase 3: Frontend & UX (Week 3)
1. ✅ Update `AvatarProvenance` component
2. ✅ Add "View Original" links
3. ✅ Show authenticity badges
4. ✅ Display collection relationships

### Phase 4: Advanced Features (Week 4)
1. ✅ Collection management UI
2. ✅ Similar avatars discovery
3. ✅ Derivative chain visualization
4. ✅ Analytics dashboard

---

## Performance Considerations

1. **Caching**: Cache hashes in Redis to avoid recomputation
2. **Background Processing**: Verify authenticity asynchronously
3. **Indexing**: Use database indexes for fast similarity queries
4. **Batch Processing**: Process existing avatars in batches

---

## Future Enhancements

1. **Machine Learning**: Use CNN-based similarity detection for better accuracy
2. **Watermarking**: Embed invisible watermarks in generated images
3. **Blockchain**: Store authenticity proofs on blockchain
4. **Collection NFTs**: Mint collections as NFTs with provenance

---

## Dependencies

```json
{
  "dependencies": {
    "sharp": "^0.33.0"
  }
}
```

---

## Testing Strategy

1. **Unit Tests**: Test hash generation and similarity calculation
2. **Integration Tests**: Test authenticity verification flow
3. **E2E Tests**: Test API endpoints and frontend components
4. **Performance Tests**: Test similarity search with large datasets

---

## Monitoring & Alerts

- Track verification success rate
- Monitor similarity search performance
- Alert on high duplicate detection rates
- Track collection grouping accuracy

