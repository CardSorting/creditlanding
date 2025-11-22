# Avatar Authenticity - Quick Start Guide

## Overview

This guide provides a quick reference for implementing avatar authenticity and original creator validation.

## Problem

- **Derivatives**: Same input image, different styles → hard to identify original
- **Duplicates**: Near-exact copies → attribution issues
- **Collections**: Related avatars scattered → difficult to group
- **Attribution**: Original creator gets lost over time

## Solution Components

### 1. Perceptual Image Hashing

**What it does**: Creates "fingerprints" of images that detect visual similarity even if:
- Image is compressed/resized
- Format changes (PNG → JPEG)
- Minor edits applied

**Three hash types**:
- **pHash**: Best for general similarity (8x8 grayscale)
- **dHash**: Fast duplicate detection (9x8 difference)
- **wHash**: Rotation/scale invariant (32x32 wavelet)

### 2. Database Fields

Add to `AvatarForgeRequest`:
```prisma
perceptualHash String?        // Image fingerprint
originalAvatarId String?       // Link to original (if derivative)
relationshipType String        // 'original' | 'derivative' | 'variant' | 'duplicate'
similarityScore Int?           // 0-100 similarity to original
collectionId String?           // Groups similar avatars
authenticityStatus String      // 'verified' | 'pending' | 'flagged'
```

### 3. Verification Flow

```
1. Avatar generated → Image uploaded
2. Generate hashes (pHash, dHash, wHash)
3. Search for similar avatars (Hamming distance)
4. Determine relationship:
   - Same user + similar = variant
   - Different user + high similarity = derivative/duplicate
   - Check creation time → earlier = original
5. Link to original (if derivative)
6. Assign to collection
```

## Implementation Steps

### Step 1: Install Dependencies

```bash
npm install sharp
npm install --save-dev @types/sharp
```

### Step 2: Database Migration

Create migration file:
```sql
ALTER TABLE avatar_forge_requests
ADD COLUMN perceptual_hash VARCHAR(64),
ADD COLUMN difference_hash VARCHAR(64),
ADD COLUMN wavelet_hash VARCHAR(64),
ADD COLUMN original_avatar_id UUID REFERENCES avatar_forge_requests(id),
ADD COLUMN relationship_type VARCHAR(20) DEFAULT 'original',
ADD COLUMN similarity_score INTEGER,
ADD COLUMN collection_id UUID,
ADD COLUMN authenticity_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN authenticity_verified_at TIMESTAMPTZ;

CREATE INDEX idx_avatar_perceptual_hash ON avatar_forge_requests(perceptual_hash);
CREATE INDEX idx_avatar_original ON avatar_forge_requests(original_avatar_id);
CREATE INDEX idx_avatar_collection ON avatar_forge_requests(collection_id);
```

### Step 3: Create ImageHashService

**File**: `server/src/domains/gemini/services/imageHashService.ts`

Key functions:
- `generateHashes(imageUrl)` - Generate all three hash types
- `findSimilarAvatars(imageUrl, options)` - Find similar avatars
- `hammingDistance(hash1, hash2)` - Calculate similarity

### Step 4: Create AuthenticityService

**File**: `server/src/domains/gemini/services/authenticityService.ts`

Key functions:
- `verifyAuthenticity(avatarId, imageUrl, userId, stylePrompt)` - Main verification
- `getOriginalCreator(avatarId)` - Get original creator chain

### Step 5: Integrate with AvatarService

In `avatarService.ts`, after avatar generation:

```typescript
// After avatar is saved
if (requestId && outputImageUrl) {
  // Verify authenticity (non-blocking)
  AuthenticityService.verifyAuthenticity(
    requestId,
    outputImageUrl,
    userId,
    stylePrompt
  ).catch(error => {
    logger.warn('Authenticity verification failed', { error });
  });
}
```

### Step 6: Add API Endpoints

**File**: `server/src/domains/gemini/routes/avatarRoutes.ts`

```typescript
// Get original creator
router.get('/avatars/:id/original-creator', async (req, res) => {
  const result = await AuthenticityService.getOriginalCreator(req.params.id);
  res.json(result);
});

// Find similar avatars
router.get('/avatars/:id/similar', async (req, res) => {
  const avatar = await prisma.avatarForgeRequest.findUnique({
    where: { id: req.params.id },
    select: { outputImageUrl: true },
  });
  
  if (!avatar?.outputImageUrl) {
    return res.status(404).json({ error: 'Avatar not found' });
  }
  
  const similar = await ImageHashService.findSimilarAvatars(
    avatar.outputImageUrl,
    {
      threshold: parseInt(req.query.threshold as string) || 70,
      limit: parseInt(req.query.limit as string) || 10,
    }
  );
  
  res.json({ similar });
});
```

### Step 7: Update Frontend

**File**: `src/components/gallery/AvatarProvenance.tsx`

Add original creator display:

```typescript
const [originalCreator, setOriginalCreator] = useState(null);

useEffect(() => {
  if (avatar.id) {
    fetch(`/api/v1/gemini/avatars/${avatar.id}/original-creator`)
      .then(res => res.json())
      .then(data => setOriginalCreator(data));
  }
}, [avatar.id]);

// In render:
{originalCreator && !originalCreator.isOriginal && (
  <div className="authenticity-badge">
    <span>Based on original by {originalCreator.originalUserId}</span>
    <Link to={`/gallery/avatar/${originalCreator.originalAvatarId}`}>
      View Original
    </Link>
  </div>
)}
```

## Hash Generation Algorithm (Simplified)

### pHash (Perceptual Hash)
```
1. Resize image to 8x8 pixels
2. Convert to grayscale
3. Calculate average pixel value
4. For each pixel: if > average → 1, else → 0
5. Convert binary to hex string
```

### dHash (Difference Hash)
```
1. Resize image to 9x8 pixels (one extra column)
2. Convert to grayscale
3. For each row:
   - Compare each pixel with pixel to the right
   - If left > right → 1, else → 0
4. Convert binary to hex string
```

### Similarity Calculation
```
Hamming Distance = number of different bits
Similarity Score = 100 - (Hamming Distance * scaling_factor)
```

## Performance Tips

1. **Async Processing**: Don't block avatar creation on verification
2. **Caching**: Cache hashes in Redis to avoid recomputation
3. **Indexing**: Database indexes on hash fields for fast lookups
4. **Batch Processing**: Process existing avatars in background jobs
5. **Threshold Tuning**: Adjust similarity threshold based on use case

## Testing

### Test Cases

1. **Original Avatar**: Should be marked as 'original'
2. **Duplicate Upload**: Should detect and flag as 'duplicate'
3. **Derivative**: Same input, different style → 'derivative'
4. **Variant**: Same user, similar style → 'variant'
5. **Collection**: Similar avatars grouped together

### Test Data

```typescript
// Test with known similar images
const testImages = [
  'https://example.com/avatar1.png',
  'https://example.com/avatar2.png', // Similar to avatar1
];

const hashes1 = await ImageHashService.generateHashes(testImages[0]);
const hashes2 = await ImageHashService.generateHashes(testImages[1]);
const distance = ImageHashService.hammingDistance(hashes1.pHash, hashes2.pHash);
console.log('Similarity:', 100 - distance);
```

## Monitoring

Track these metrics:
- Verification success rate
- Average similarity scores
- Duplicate detection rate
- Collection grouping accuracy
- API response times

## Troubleshooting

### Issue: Hashes not generating
- Check `sharp` installation
- Verify image URL is accessible
- Check image format support

### Issue: Too many false positives
- Adjust similarity threshold (increase)
- Tune hash algorithm weights
- Add style prompt comparison

### Issue: Performance slow
- Add caching layer
- Optimize database queries
- Use background jobs

## Next Steps

1. Review full implementation plan: `AVATAR_AUTHENTICITY_IMPLEMENTATION.md`
2. Set up development environment
3. Create database migration
4. Implement core services
5. Add API endpoints
6. Update frontend
7. Test and iterate

## Resources

- [Sharp Documentation](https://sharp.pixelplumbing.com/)
- [Perceptual Hashing Explained](https://www.hackerfactor.com/blog/index.php?/archives/432-Looks-Like-It.html)
- [Hamming Distance](https://en.wikipedia.org/wiki/Hamming_distance)

