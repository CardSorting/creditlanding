# Avatar Authenticity - Simple Implementation

> **Note**: For creator attribution only (no duplicate detection), see [AVATAR_CREATOR_ATTRIBUTION.md](./AVATAR_CREATOR_ATTRIBUTION.md)

## Problem
- Identify original creator of avatar designs
- Detect duplicates/derivatives
- Prevent attribution issues over time

## Simple Solution

### 1. Image Hash Storage

Add one field to database:
```prisma
model AvatarForgeRequest {
  // ... existing fields ...
  
  /// SHA-256 hash of output image (for duplicate detection)
  imageHash String? @map("image_hash") @db.VarChar(64)
  
  /// Original avatar ID if this is a duplicate/derivative
  originalAvatarId String? @map("original_avatar_id") @db.Uuid
  
  @@index([imageHash], map: "idx_avatar_image_hash")
  @@index([originalAvatarId], map: "idx_avatar_original")
}
```

### 2. Simple Hash Service

**File**: `server/src/domains/gemini/services/imageHashService.ts`

```typescript
import crypto from 'crypto';
import { prisma } from '../../../infrastructure/database/prisma';
import logger from '../../../shared/utils/logger';

export class ImageHashService {
  /**
   * Generate SHA-256 hash of image
   */
  static async generateImageHash(imageUrl: string): Promise<string> {
    try {
      const response = await fetch(imageUrl);
      const buffer = Buffer.from(await response.arrayBuffer());
      return crypto.createHash('sha256').update(buffer).digest('hex');
    } catch (error: any) {
      logger.error('Failed to generate image hash', { imageUrl, error: error.message });
      throw error;
    }
  }
  
  /**
   * Find existing avatar with same image hash (exact duplicate)
   */
  static async findDuplicate(imageHash: string, excludeUserId?: string): Promise<{
    avatarId: string;
    userId: string;
    createdAt: Date;
  } | null> {
    const duplicate = await prisma.avatarForgeRequest.findFirst({
      where: {
        imageHash,
        status: 'completed',
        deletedAt: null,
        ...(excludeUserId ? { userId: { not: excludeUserId } } : {}),
      },
      orderBy: {
        createdAt: 'asc', // Get earliest (original)
      },
      select: {
        id: true,
        userId: true,
        createdAt: true,
      },
    });
    
    return duplicate;
  }
  
  /**
   * Check if avatar is original or duplicate
   */
  static async checkOriginality(
    avatarId: string,
    imageUrl: string,
    userId: string
  ): Promise<{
    isOriginal: boolean;
    originalAvatarId?: string;
    originalUserId?: string;
  }> {
    try {
      // Generate hash
      const imageHash = await this.generateImageHash(imageUrl);
      
      // Find duplicate (exact match)
      const duplicate = await this.findDuplicate(imageHash, userId);
      
      if (duplicate) {
        // This is a duplicate - link to original
        await prisma.avatarForgeRequest.update({
          where: { id: avatarId },
          data: {
            imageHash,
            originalAvatarId: duplicate.avatarId,
          },
        });
        
        return {
          isOriginal: false,
          originalAvatarId: duplicate.avatarId,
          originalUserId: duplicate.userId,
        };
      }
      
      // This is original
      await prisma.avatarForgeRequest.update({
        where: { id: avatarId },
        data: { imageHash },
      });
      
      return { isOriginal: true };
    } catch (error: any) {
      logger.error('Failed to check originality', { avatarId, error: error.message });
      // Don't fail avatar creation
      return { isOriginal: true };
    }
  }
  
  /**
   * Get original creator chain
   */
  static async getOriginalCreator(avatarId: string): Promise<{
    originalAvatarId: string;
    originalUserId: string;
    originalCreatedAt: Date;
    isOriginal: boolean;
  } | null> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        id: true,
        userId: true,
        createdAt: true,
        originalAvatarId: true,
      },
    });
    
    if (!avatar) return null;
    
    // If no original, this is the original
    if (!avatar.originalAvatarId) {
      return {
        originalAvatarId: avatar.id,
        originalUserId: avatar.userId,
        originalCreatedAt: avatar.createdAt,
        isOriginal: true,
      };
    }
    
    // Traverse to find original
    let currentId = avatar.originalAvatarId;
    let original = await prisma.avatarForgeRequest.findUnique({
      where: { id: currentId },
      select: {
        id: true,
        userId: true,
        createdAt: true,
        originalAvatarId: true,
      },
    });
    
    // Follow chain to root
    while (original?.originalAvatarId) {
      currentId = original.originalAvatarId;
      original = await prisma.avatarForgeRequest.findUnique({
        where: { id: currentId },
        select: {
          id: true,
          userId: true,
          createdAt: true,
          originalAvatarId: true,
        },
      });
    }
    
    if (!original) return null;
    
    return {
      originalAvatarId: original.id,
      originalUserId: original.userId,
      originalCreatedAt: original.createdAt,
      isOriginal: false,
    };
  }
}
```

### 3. Integration

**Update `avatarService.ts`**:

```typescript
// After avatar generation completes
if (requestId && outputImageUrl) {
  await prisma.avatarForgeRequest.update({
    where: { id: requestId },
    data: {
      outputImageUrl,
      outputImageFileId,
      status: 'completed',
      processingTimeMs: duration,
    },
  });
  
  // Check originality (non-blocking)
  ImageHashService.checkOriginality(requestId, outputImageUrl, userId)
    .catch(error => {
      logger.warn('Originality check failed', { requestId, error: error.message });
    });
}
```

### 4. API Endpoint

**Add to avatar routes**:

```typescript
/**
 * GET /api/v1/gemini/avatars/:id/original-creator
 * Get original creator information
 */
router.get('/avatars/:id/original-creator', asyncHandler(async (req, res) => {
  const result = await ImageHashService.getOriginalCreator(req.params.id);
  
  if (!result) {
    return ApiResponseHelper.error(res, 'Avatar not found', 404);
  }
  
  ApiResponseHelper.success(res, result, 'Original creator retrieved');
}));
```

### 5. Frontend Display

**Update `AvatarProvenance.tsx`**:

```typescript
const [originalCreator, setOriginalCreator] = useState<{
  originalAvatarId: string;
  originalUserId: string;
  isOriginal: boolean;
} | null>(null);

useEffect(() => {
  if (avatar.id && avatar.status === 'completed') {
    fetch(`/api/v1/gemini/avatars/${avatar.id}/original-creator`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setOriginalCreator(data.data);
        }
      })
      .catch(() => {
        // Silently fail
      });
  }
}, [avatar.id, avatar.status]);

// In render, add after status section:
{originalCreator && !originalCreator.isOriginal && (
  <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
    <div className="flex items-center gap-2 text-sm text-blue-300">
      <Info className="w-4 h-4" />
      <span>Based on original design by</span>
      <Link 
        to={`/gallery/avatar/${originalCreator.originalAvatarId}`}
        className="font-semibold hover:underline"
      >
        View Original
      </Link>
    </div>
  </div>
)}
```

## Database Migration

```sql
-- Add image hash and original reference
ALTER TABLE avatar_forge_requests
ADD COLUMN image_hash VARCHAR(64),
ADD COLUMN original_avatar_id UUID REFERENCES avatar_forge_requests(id);

-- Add indexes
CREATE INDEX idx_avatar_image_hash ON avatar_forge_requests(image_hash);
CREATE INDEX idx_avatar_original ON avatar_forge_requests(original_avatar_id);

-- Backfill existing avatars (optional, run as background job)
-- UPDATE avatar_forge_requests 
-- SET image_hash = (generate hash from output_image_url)
-- WHERE status = 'completed' AND image_hash IS NULL;
```

## What This Solves

✅ **Exact Duplicates**: Detects identical images (same hash)  
✅ **Original Tracking**: Links duplicates to original creator  
✅ **Attribution**: Shows who created the original  
✅ **Simple**: One hash, two fields, minimal complexity  

## Limitations

- Only detects **exact** duplicates (same image file)
- Won't detect visually similar but different images
- Requires image download for hashing

## Future Enhancement (If Needed)

If you need to detect visually similar (not exact) duplicates, add perceptual hashing later. For now, this solves the immediate problem with minimal complexity.

## Implementation Checklist

- [ ] Add database fields (`imageHash`, `originalAvatarId`)
- [ ] Create `ImageHashService`
- [ ] Integrate with `avatarService.generateAvatar()`
- [ ] Add API endpoint
- [ ] Update frontend component
- [ ] Test with duplicate uploads

