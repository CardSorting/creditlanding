# Avatar Creator Attribution

## Problem
Track and display the original creator of avatar designs, especially when:
- Same user creates multiple avatars from same input image
- Need to show attribution chain over time
- Identify "original" design when variants exist

## Simple Solution

### 1. Database Schema

Add one field to track original creator:

```prisma
model AvatarForgeRequest {
  // ... existing fields ...
  
  /// Original creator's user ID (for attribution)
  /// NULL = this user is the original creator
  /// Set to another userId if this avatar is based on their original design
  originalCreatorId String? @map("original_creator_id") @db.VarChar(255)
  
  /// Original avatar ID this is based on (if applicable)
  originalAvatarId String? @map("original_avatar_id") @db.Uuid
  
  @@index([originalCreatorId], map: "idx_avatar_original_creator")
  @@index([originalAvatarId], map: "idx_avatar_original")
}
```

### 2. Attribution Service

**File**: `server/src/domains/gemini/services/attributionService.ts`

```typescript
import { prisma } from '../../../infrastructure/database/prisma';
import logger from '../../../shared/utils/logger';

export class AttributionService {
  /**
   * Set original creator attribution
   * Called when user explicitly credits another creator
   */
  static async setOriginalCreator(
    avatarId: string,
    originalCreatorId: string,
    originalAvatarId?: string
  ): Promise<void> {
    await prisma.avatarForgeRequest.update({
      where: { id: avatarId },
      data: {
        originalCreatorId,
        originalAvatarId,
      },
    });
    
    logger.info('Original creator attribution set', {
      avatarId,
      originalCreatorId,
      originalAvatarId,
    });
  }
  
  /**
   * Get original creator information
   */
  static async getOriginalCreator(avatarId: string): Promise<{
    isOriginal: boolean;
    originalCreatorId?: string;
    originalAvatarId?: string;
    originalCreatedAt?: Date;
  } | null> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        id: true,
        userId: true,
        createdAt: true,
        originalCreatorId: true,
        originalAvatarId: true,
      },
    });
    
    if (!avatar) return null;
    
    // If no original creator set, this user is the original creator
    if (!avatar.originalCreatorId) {
      return {
        isOriginal: true,
      };
    }
    
    // Get original avatar details if available
    let originalCreatedAt: Date | undefined;
    if (avatar.originalAvatarId) {
      const originalAvatar = await prisma.avatarForgeRequest.findUnique({
        where: { id: avatar.originalAvatarId },
        select: { createdAt: true },
      });
      originalCreatedAt = originalAvatar?.createdAt;
    }
    
    return {
      isOriginal: false,
      originalCreatorId: avatar.originalCreatorId,
      originalAvatarId: avatar.originalAvatarId,
      originalCreatedAt,
    };
  }
  
  /**
   * Get all avatars by original creator
   */
  static async getAvatarsByCreator(originalCreatorId: string): Promise<{
    avatarId: string;
    userId: string;
    createdAt: Date;
  }[]> {
    const avatars = await prisma.avatarForgeRequest.findMany({
      where: {
        originalCreatorId,
        status: 'completed',
        deletedAt: null,
      },
      select: {
        id: true,
        userId: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    return avatars;
  }
  
  /**
   * Get user's original creations (not based on others)
   */
  static async getUserOriginals(userId: string): Promise<{
    avatarId: string;
    createdAt: Date;
    stylePrompt: string;
  }[]> {
    const originals = await prisma.avatarForgeRequest.findMany({
      where: {
        userId,
        originalCreatorId: null, // User is original creator
        status: 'completed',
        deletedAt: null,
      },
      select: {
        id: true,
        createdAt: true,
        stylePrompt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    return originals;
  }
}
```

### 3. API Endpoints

**Add to avatar routes**:

```typescript
/**
 * GET /api/v1/gemini/avatars/:id/original-creator
 * Get original creator attribution
 */
router.get('/avatars/:id/original-creator', asyncHandler(async (req, res) => {
  const result = await AttributionService.getOriginalCreator(req.params.id);
  
  if (!result) {
    return ApiResponseHelper.error(res, 'Avatar not found', 404);
  }
  
  ApiResponseHelper.success(res, result, 'Original creator retrieved');
}));

/**
 * POST /api/v1/gemini/avatars/:id/attribute-creator
 * Set original creator attribution (user action)
 */
router.post('/avatars/:id/attribute-creator', requireAuth, asyncHandler(async (req, res) => {
  const { originalCreatorId, originalAvatarId } = req.body;
  
  if (!originalCreatorId) {
    return ApiResponseHelper.error(res, 'originalCreatorId is required', 400);
  }
  
  // Verify user owns this avatar
  const avatar = await prisma.avatarForgeRequest.findUnique({
    where: { id: req.params.id },
    select: { userId: true },
  });
  
  if (!avatar || avatar.userId !== req.user.userId) {
    return ApiResponseHelper.error(res, 'Unauthorized', 403);
  }
  
  await AttributionService.setOriginalCreator(
    req.params.id,
    originalCreatorId,
    originalAvatarId
  );
  
  ApiResponseHelper.success(res, {}, 'Creator attribution set');
}));

/**
 * GET /api/v1/gemini/users/:userId/originals
 * Get user's original creations
 */
router.get('/users/:userId/originals', asyncHandler(async (req, res) => {
  const originals = await AttributionService.getUserOriginals(req.params.userId);
  ApiResponseHelper.success(res, { originals }, 'Original creations retrieved');
}));
```

### 4. Frontend Display

**Update `AvatarProvenance.tsx`**:

```typescript
const [originalCreator, setOriginalCreator] = useState<{
  isOriginal: boolean;
  originalCreatorId?: string;
  originalAvatarId?: string;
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

// In render, add after main info section:
{originalCreator && !originalCreator.isOriginal && (
  <div className="p-4 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-blue-500/20 rounded-lg">
        <Sparkles className="w-4 h-4 text-blue-400" />
      </div>
      <div className="flex-1">
        <div className="text-xs font-semibold text-blue-300 uppercase tracking-wide mb-1">
          Original Creator
        </div>
        <div className="text-sm text-white">
          Design by <span className="font-semibold">{originalCreator.originalCreatorId}</span>
        </div>
        {originalCreator.originalAvatarId && (
          <Link 
            to={`/gallery/avatar/${originalCreator.originalAvatarId}`}
            className="text-xs text-blue-400 hover:text-blue-300 hover:underline mt-1 inline-block"
          >
            View Original Design →
          </Link>
        )}
      </div>
    </div>
  </div>
)}
```

### 5. Optional: Auto-Detection Based on Input Image

If you want to automatically detect when same input image is used:

```typescript
/**
 * Check if input image was used before by another user
 * This helps identify potential attribution needs
 */
static async checkInputImageAttribution(
  inputImageUrl: string,
  currentUserId: string
): Promise<{
  originalCreatorId?: string;
  originalAvatarId?: string;
} | null> {
  // Find earliest avatar with same input image
  const original = await prisma.avatarForgeRequest.findFirst({
    where: {
      inputImageUrl,
      userId: { not: currentUserId },
      status: 'completed',
      deletedAt: null,
    },
    orderBy: {
      createdAt: 'asc', // Get earliest
    },
    select: {
      id: true,
      userId: true,
    },
  });
  
  if (original) {
    return {
      originalCreatorId: original.userId,
      originalAvatarId: original.id,
    };
  }
  
  return null;
}
```

Then in `avatarService.ts`:

```typescript
// After avatar creation, optionally suggest attribution
if (requestId && inputImageUrl) {
  AttributionService.checkInputImageAttribution(inputImageUrl, userId)
    .then(suggestion => {
      if (suggestion) {
        // Log suggestion (could notify user via UI)
        logger.info('Attribution suggestion', {
          avatarId: requestId,
          suggestion,
        });
      }
    })
    .catch(() => {
      // Ignore errors
    });
}
```

## Database Migration

```sql
-- Add original creator fields
ALTER TABLE avatar_forge_requests
ADD COLUMN original_creator_id VARCHAR(255),
ADD COLUMN original_avatar_id UUID REFERENCES avatar_forge_requests(id);

-- Add indexes
CREATE INDEX idx_avatar_original_creator ON avatar_forge_requests(original_creator_id);
CREATE INDEX idx_avatar_original ON avatar_forge_requests(original_avatar_id);
```

## Usage Flow

### Manual Attribution (Recommended)
1. User creates avatar
2. User realizes it's based on another creator's design
3. User clicks "Attribute Creator" button
4. User enters original creator ID
5. System links avatar to original creator

### Optional Auto-Suggestion
1. User creates avatar with input image
2. System checks if same input image was used before
3. System suggests attribution (doesn't auto-set)
4. User can accept or ignore suggestion

## Benefits

✅ **Simple**: Just two fields, minimal code  
✅ **User-Controlled**: Attribution is explicit user action  
✅ **Flexible**: Works for any attribution scenario  
✅ **No False Positives**: Only set when user explicitly attributes  

## Implementation Checklist

- [ ] Add database fields (`originalCreatorId`, `originalAvatarId`)
- [ ] Create `AttributionService`
- [ ] Add API endpoints
- [ ] Update frontend component
- [ ] Add "Attribute Creator" UI (optional)
- [ ] Test attribution flow

