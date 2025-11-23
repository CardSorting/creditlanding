# Avatar-to-Drop Pipeline: Complete Technical Flow

## Overview

This document provides a comprehensive technical overview of the complete pipeline from avatar generation through drop creation and trait-based avatar production. This flow integrates two separate AI systems (Gemini API for avatar styling and Replicate API for trait application) to create unique, collectible avatar drops.

## System Architecture

### Two-Stage Pipeline

```
Stage 1: Avatar Generation (Gemini API)
  User Upload → Style Application → Styled Avatar
  
Stage 2: Drop Creation (Replicate API)
  Styled Avatar → Trait Generation → Trait Application → Drop Collection
```

## Stage 1: Avatar Generation (Avatar Forge System)

### Purpose
Generate a styled avatar from a user-uploaded image using the Gemini API for style transformation.

### Technology Stack
- **API**: Google Gemini API (via `AvatarService`)
- **Queue System**: BullMQ for asynchronous processing
- **Storage**: `AvatarForgeRequest` table in PostgreSQL
- **Frontend**: React components in `src/pages/AvatarForge.tsx`

### Technical Flow

#### 1. User Uploads Image
**Frontend**: `src/pages/AvatarForge.tsx`
```typescript
// User uploads image (base64 encoded)
const handleImageUpload = (base64: string) => {
  setUploadedImage(base64);
  transitionToStep(AppStep.STYLES);
};
```

#### 2. User Selects Art Style
**Frontend**: Style selection interface
- User selects from available art styles (cyberpunk, watercolor, etc.)
- Style ID and prompt stored in component state

#### 3. Avatar Generation Request
**Frontend**: `src/pages/AvatarForge.tsx`
```typescript
// Queue avatar generation job
const jobId = await queueAvatarGeneration({
  imageBase64: uploadedImage,
  stylePrompt: selectedStyle.prompt,
  userId: user.id
});
```

**Backend**: `server/src/domains/gemini/controllers/avatarController.ts`
```typescript
// POST /api/v1/gemini/generate-avatar
static generateAvatar = asyncHandler(async (req, res) => {
  const { imageBase64, stylePrompt } = req.body;
  const userId = req.user.userId;
  
  // Queue generation job
  const job = await QueueManager.addJob('avatar-generation', {
    imageBase64,
    stylePrompt,
    userId
  });
  
  // Return job ID for status polling
  return ApiResponseHelper.success(res, { jobId: job.id });
});
```

#### 4. Avatar Generation Processing
**Job Processor**: `server/src/shared/utils/queue/jobs/AvatarGenerationJob.ts`
```typescript
// Processes avatar generation job
export class AvatarGenerationJobProcessor extends BaseJobProcessor {
  protected async executeJob(context: JobExecutionContext) {
    const { imageBase64, stylePrompt, userId } = context.job.data;
    
    // Generate avatar using Gemini API
    const imageUrl = await AvatarService.generateAvatar(
      imageBase64,
      stylePrompt,
      userId
    );
    
    // Store result
    context.result = { imageUrl, avatarId };
  }
}
```

**Service**: `server/src/domains/gemini/services/avatarService.ts`
```typescript
// Uses Gemini API for image editing
static async generateAvatar(
  imageBase64: string,
  stylePrompt: string,
  userId: string
): Promise<string> {
  // Call Gemini API for style transformation
  const result = await geminiClient.generateContent({
    contents: [{ role: 'user', parts: [imagePart, textPart] }]
  });
  
  // Extract image URL from response
  const imageUrl = extractImageUrl(result);
  
  // Store in database
  await prisma.avatarForgeRequest.create({
    data: {
      userId,
      stylePrompt,
      outputImageUrl: imageUrl,
      status: 'completed'
    }
  });
  
  return imageUrl;
}
```

#### 5. Result Retrieval
**Frontend**: Polls job status until completion
```typescript
const pollAvatarJobStatus = (jobId, onComplete) => {
  const poll = async () => {
    const status = await getAvatarJobStatus(jobId);
    if (status.status === 'completed') {
      onComplete(status.result.imageUrl);
    } else {
      setTimeout(poll, 2000);
    }
  };
  poll();
};
```

**Output**: Styled avatar URL stored in `AvatarForgeRequest.outputImageUrl`

### Key Components

- **AvatarForgeRequest Table**: Stores generated avatar metadata
  - `id`: Unique avatar ID
  - `userId`: Owner user ID
  - `stylePrompt`: Art style applied
  - `outputImageUrl`: Generated avatar image URL
  - `status`: Generation status (`pending`, `processing`, `completed`, `failed`)

- **AvatarService**: Core avatar generation logic
  - Integrates with Gemini API
  - Handles image processing and storage
  - Manages database operations

- **Queue System**: Asynchronous job processing
  - BullMQ for job management
  - Job lifecycle tracking
  - Retry and error handling

## Stage 2: Drop Creation & Avatar Production

### Purpose
Generate a collection of unique, trait-based avatar variants from a user-selected base avatar using Replicate API for trait application.

### Technology Stack
- **API**: Replicate API (`google/nano-banana-pro` model)
- **Processing**: Sequential avatar generation with checkpoint/resume
- **Storage**: `drop_generated_avatars` table in PostgreSQL
- **Configuration**: `drop_trait_config` JSONB field in `marketplace_listings`

### Technical Flow

#### 1. User Selects Avatar for Drop
**Frontend**: Drop creation interface
- User selects their generated avatar from `AvatarForgeRequest` table
- Avatar's `outputImageUrl` captured as base image

#### 2. Drop Creation Request
**Frontend**: Drop configuration
```typescript
// User configures drop settings
const dropConfig = {
  baseImageUrl: selectedAvatar.outputImageUrl,  // From AvatarForgeRequest
  styleId: 'cyberpunk',                          // Art style for trait application
  stockLimit: 100,                               // Number of tokens
  rarityDistribution: {                          // Optional custom distribution
    common: 0.5,
    uncommon: 0.3,
    rare: 0.15,
    epic: 0.04,
    legendary: 0.01
  },
  // ... other drop settings
};
```

**Backend**: `server/src/domains/drops/controllers/dropController.ts`
```typescript
// POST /api/v1/drops/:listingId/generate-traits
static generateTraits = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  const { 
    styleId, 
    stockLimit, 
    rarityDistribution, 
    traitCategories, 
    ensureUniqueness, 
    baseImageUrl  // User-selected avatar's outputImageUrl
  } = req.body;
  
  // Validate baseImageUrl is provided
  if (!baseImageUrl) {
    throw new BadRequestError(
      'baseImageUrl is required - this should be the user-selected avatar\'s outputImageUrl'
    );
  }
  
  // Store configuration including baseImageUrl
  const config: TraitGenerationConfig = {
    styleId,
    stockLimit: parseInt(stockLimit, 10),
    rarityDistribution,
    traitCategories,
    ensureUniqueness: ensureUniqueness !== false,
    baseImageUrl,  // Stored in drop_trait_config.baseImageUrl
  };
  
  // Store in database
  await pool.query(
    `UPDATE marketplace_listings 
     SET drop_trait_config = $1,
         drop_generation_status = 'pending',
         drop_generation_progress = 0
     WHERE id = $2`,
    [config, listingId]
  );
  
  // Trigger trait generation (async)
  await DropTraitGenerationService.generateDropTraits(listingId, config);
  
  return ApiResponseHelper.success(res, { status: 'generating' });
});
```

#### 3. Trait Combination Generation
**Service**: `server/src/domains/drops/services/dropTraitGenerationService.ts`
```typescript
// Generate unique trait combinations
static async generateDropTraits(
  listingId: string,
  config: TraitGenerationConfig
): Promise<void> {
  // 1. Acquire job lock (prevent concurrent processing)
  const lockAcquired = await AvatarGenerationDatabaseOperations.acquireJobLock(
    listingId, 
    client
  );
  
  // 2. Check for existing progress (resume capability)
  const existingCount = await AvatarGenerationDatabaseOperations
    .getGeneratedAvatarCount(listingId, client);
  
  // 3. Load style-specific trait factory
  const factory = StyleFactory.create(config.styleId);
  
  // 4. Get existing combinations (prevent duplicates)
  const existingCombinationKeys = await AvatarGenerationDatabaseOperations
    .getExistingCombinationKeys(listingId, client);
  
  // 5. Generate unique trait combinations
  const combinations = await this.generateTraitCombinations(
    config, 
    factory, 
    existingCombinationKeys
  );
  
  // 6. Retrieve base image from config
  const baseImageUrl = await this.getBaseImageFromListing(listingId, client);
  
  // 7. Generate avatars with traits
  await DropAvatarGenerationService.generateAvatars(
    listingId,
    combinations,
    config,
    baseImageUrl,  // User-selected avatar's outputImageUrl
    existingCount + 1,  // Start token number offset
    onAvatarGenerated,  // Incremental storage callback
    onError  // Error handling callback
  );
}
```

**Trait Combination Generation Logic**:
```typescript
// Generate combinations following rarity distribution
private static async generateTraitCombinations(
  config: TraitGenerationConfig,
  factory: StyleFactory,
  existingKeys: Set<string>
): Promise<TraitCombination[]> {
  const combinations: TraitCombination[] = [];
  const usedKeys = new Set(existingKeys);
  
  // Calculate distribution counts
  const distribution = calculateDistributionCounts(
    config.stockLimit,
    config.rarityDistribution || DEFAULT_RARITY_DISTRIBUTION
  );
  
  // Generate for each rarity tier
  for (const [rarity, count] of Object.entries(distribution)) {
    for (let i = 0; i < count; i++) {
      const combination = await this.generateUniqueCombination(
        config,
        rarity as RarityTier,
        usedKeys,
        factory
      );
      combinations.push(combination);
      usedKeys.add(getCombinationKey(combination));
    }
  }
  
  return combinations;
}
```

#### 4. Avatar Generation (Sequential Processing)
**Service**: `server/src/domains/drops/services/dropAvatarGenerationService.ts`
```typescript
// Generate avatars sequentially
static async generateAvatars(
  listingId: string,
  combinations: TraitCombination[],
  config: TraitGenerationConfig,
  baseImageUrl: string,  // User-selected avatar's outputImageUrl
  startTokenNumber: number = 1,
  onAvatarGenerated?: (avatar: GeneratedAvatar) => Promise<void>,
  onError?: (error: Error, tokenNumber: number) => boolean
): Promise<GeneratedAvatar[]> {
  const avatars: GeneratedAvatar[] = [];
  
  // Process avatars sequentially (one at a time)
  for (let i = 0; i < combinations.length; i++) {
    const combination = combinations[i];
    const tokenNumber = startTokenNumber + i;
    
    try {
      // Generate avatar with traits
      const avatar = await this.generateAvatar(
        baseImageUrl,      // User-selected base image
        combination,       // Trait combination
        config.styleId,    // Art style
        tokenNumber,       // Token number
        listingId
      );
      
      avatars.push(avatar);
      
      // Store incrementally if callback provided
      if (onAvatarGenerated) {
        await onAvatarGenerated(avatar);
      }
      
      // Update progress
      await ProgressTracker.updateProgress({
        listingId,
        status: 'generating',
        progress: calculateProgress(i + 1, combinations.length)
      });
      
    } catch (error) {
      // Handle error
      if (onError && error instanceof Error) {
        const shouldContinue = onError(error, tokenNumber);
        if (!shouldContinue) throw error;
      } else {
        throw error;
      }
    }
  }
  
  return avatars;
}
```

#### 5. Trait Application (Sequential)
**Service**: `server/src/domains/drops/services/dropAvatarGenerationService.ts`
```typescript
// Generate single avatar with traits
private static async generateAvatar(
  baseAvatarUrl: string,      // User-selected base image
  combination: TraitCombination,
  styleId: string,
  tokenNumber: number,
  listingId?: string
): Promise<GeneratedAvatar> {
  const factory = StyleFactory.create(styleId);
  let currentImageUrl = baseAvatarUrl;  // Start with user-selected avatar
  
  // Apply traits in predefined order
  const traitOrder = TRAIT_APPLICATION_ORDER as Array<keyof TraitCombination>;
  const traits: Array<{ trait_type: string; value: string }> = [];
  
  // Process traits sequentially (one by one)
  for (const category of traitOrder) {
    const trait = combination[category];
    if (!trait) continue;
    
    // Get trait prompt from style factory
    const prompt = factory.generateTraitPrompt(category, trait.id);
    
    // Apply trait using prompt-only approach (NO masking)
    currentImageUrl = await this.applyTraitWithNanoBanana(
      currentImageUrl,  // Use previous result as new base
      prompt,
      tokenNumber,
      category,
      listingId
    );
    
    // Track applied trait
    traits.push({
      trait_type: category,
      value: trait.name,
    });
  }
  
  // Determine rarity from combination
  const rarity = RarityService.determineRarity({ combination });
  
  return {
    tokenNumber,
    traits,
    rarity,
    avatarImageUrl: currentImageUrl,  // Final fully-traited avatar
  };
}
```

#### 6. Replicate API Integration
**Service**: `server/src/domains/drops/services/avatarGeneration/traitApplicationHandler.ts`
```typescript
// Apply trait using Replicate API (prompt-only approach)
export class TraitApplicationHandler {
  static async applyTrait(input: TraitApplicationInput): Promise<TraitApplicationResult> {
    const replicate = this.getReplicate();
    
    // Nano Banana Pro API input - prompt-only (NO masking)
    const apiInput = {
      prompt: input.prompt,                    // Text description of modification
      image_input: [input.imageUrl],          // Single base image URL
      aspect_ratio: 'match_input_image',       // Preserve input dimensions
      resolution: '2K',                        // High quality output
      output_format: 'jpg',                    // Optimized file size
      safety_filter_level: 'block_only_high',  // Most permissive
    };
    
    // Execute with circuit breaker, retry logic, and timeout
    const result = await AvatarGenerationOperationExecutor.executeOperation(
      async () => {
        const output = await replicate.run('google/nano-banana-pro', { 
          input: apiInput 
        });
        return this.parseApiOutput(output);
      },
      input,
      {
        operationName: OPERATION_NAMES.TRAIT_APPLICATION,
        listingId: input.listingId,
        tokenNumber: input.tokenNumber,
        category: input.category
      }
    );
    
    return {
      imageUrl: result.result,
      duration: result.duration,
      success: true
    };
  }
}
```

#### 7. Avatar Storage
**Database Operations**: `server/src/domains/drops/services/avatarGeneration/databaseOperations.ts`
```typescript
// Store generated avatars in batches
export class AvatarGenerationDatabaseOperations {
  static async storeAvatarsBatch(
    listingId: string,
    avatars: GeneratedAvatar[],
    client: PoolClient
  ): Promise<void> {
    for (const avatar of avatars) {
      await client.query(
        `INSERT INTO drop_generated_avatars 
         (listing_id, token_number, traits, rarity, avatar_image_url)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (listing_id, token_number) DO UPDATE
         SET traits = $3, rarity = $4, avatar_image_url = $5`,
        [
          listingId,
          avatar.tokenNumber,
          JSON.stringify(avatar.traits),
          avatar.rarity,
          avatar.avatarImageUrl
        ]
      );
    }
  }
}
```

#### 8. Token Assignment on Purchase
**Service**: `server/src/domains/drops/services/dropOwnershipService.ts`
```typescript
// Assign pre-generated avatar to ownership token
static async createOwnershipToken(
  client: PoolClient,
  purchaseId: string,
  listingId: string,
  designSetId: string,
  buyerId: string,
  purchasePrice: number
): Promise<DropOwnershipToken> {
  // Get next available avatar
  const avatarResult = await client.query<{
    id: string;
    token_number: number;
    traits: any;
    rarity: string;
    avatar_image_url: string;
  }>(
    `SELECT * FROM drop_generated_avatars
     WHERE listing_id = $1 
       AND assigned_to_token_id IS NULL
     ORDER BY token_number ASC
     LIMIT 1
     FOR UPDATE SKIP LOCKED`,
    [listingId]
  );
  
  if (avatarResult.rows.length === 0) {
    throw new Error('No available avatars in drop');
  }
  
  const avatar = avatarResult.rows[0];
  
  // Create ownership token
  const tokenResult = await client.query(
    `INSERT INTO drop_ownership 
     (listing_id, design_set_id, owner_id, purchase_id, token_number, 
      purchase_price, acquired_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     RETURNING *`,
    [listingId, designSetId, buyerId, purchaseId, avatar.token_number, purchasePrice]
  );
  
  // Mark avatar as assigned
  await client.query(
    `UPDATE drop_generated_avatars
     SET assigned_to_token_id = $1
     WHERE id = $2`,
    [tokenResult.rows[0].id, avatar.id]
  );
  
  return {
    ...tokenResult.rows[0],
    traits: avatar.traits,
    rarity: avatar.rarity,
    avatarImageUrl: avatar.avatar_image_url
  };
}
```

## Key Differences: Gemini vs Replicate

### Gemini API (Avatar Forge System)
- **Purpose**: Initial avatar styling from user upload
- **Method**: Single API call with style prompt
- **Input**: User-uploaded image + style prompt
- **Output**: Styled avatar image URL
- **Processing**: Asynchronous via queue system
- **Rate Limiting**: User-facing, requires rate limiting

### Replicate API (Drop Avatar Generation)
- **Purpose**: Sequential trait application to base avatar
- **Method**: Multiple sequential API calls (one per trait)
- **Input**: User-selected base avatar + trait prompts
- **Output**: Fully-traited avatar image URL
- **Processing**: Sequential batch processing with checkpoint/resume
- **Rate Limiting**: Internal batch generation, no rate limiting

## Technical Architecture Highlights

### 1. Centralized Architecture
- **Single Source of Truth**: All avatar generation logic centralized in `avatarGeneration/` directory
- **Reusable Components**: Shared services, constants, and utilities
- **Consistent Patterns**: Uniform error handling, logging, and metrics

### 2. Resilience Patterns
- **Circuit Breaker**: Prevents cascading failures in API calls
- **Retry Logic**: Exponential backoff for transient failures
- **Timeout Handling**: Prevents hanging operations
- **Checkpoint/Resume**: Long-running jobs can be resumed from last checkpoint

### 3. Performance Optimizations
- **Incremental Storage**: Avatars stored in batches for database performance
- **Sequential Processing**: Ensures quality and prevents race conditions
- **Progress Tracking**: Real-time progress updates with granular stage tracking
- **Batch Operations**: Database operations optimized for batch processing

### 4. Data Flow
```
User Upload → Gemini API → Styled Avatar (outputImageUrl)
                                           ↓
User Selection → Drop Creation → baseImageUrl stored in drop_trait_config
                                           ↓
Trait Generation → Trait Combinations
                                           ↓
Sequential Trait Application → Replicate API → Traited Avatar
                                           ↓
Storage → drop_generated_avatars table
                                           ↓
Purchase → Token Assignment → drop_ownership table
```

## Database Schema

### AvatarForgeRequest Table
```sql
CREATE TABLE avatar_forge_request (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  style_prompt TEXT NOT NULL,
  output_image_url TEXT NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### drop_generated_avatars Table
```sql
CREATE TABLE drop_generated_avatars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listings(id),
  token_number INTEGER NOT NULL,
  traits JSONB NOT NULL,
  rarity VARCHAR(20) NOT NULL,
  rarity_score DECIMAL(10, 4),
  avatar_image_url TEXT NOT NULL,
  assigned_to_token_id UUID REFERENCES drop_ownership(id),
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(listing_id, token_number)
);
```

### marketplace_listings Table (Drop Configuration)
```sql
-- drop_trait_config JSONB field structure:
{
  "styleId": "cyberpunk",
  "stockLimit": 100,
  "rarityDistribution": {
    "common": 0.5,
    "uncommon": 0.3,
    "rare": 0.15,
    "epic": 0.04,
    "legendary": 0.01
  },
  "baseImageUrl": "https://...",  // User-selected avatar's outputImageUrl
  "traitCategories": [...],
  "ensureUniqueness": true
}
```

## Error Handling & Recovery

### Error Scenarios

1. **Avatar Generation Failure**
   - Retry with exponential backoff
   - Circuit breaker prevents cascading failures
   - Log errors for monitoring

2. **Trait Application Failure**
   - Individual trait failure: Skip trait or fail entire avatar
   - API timeout: Retry with longer timeout
   - Invalid output: Fallback to previous result

3. **Generation Interruption**
   - Checkpoint/resume capability
   - Existing avatars preserved
   - Generation resumes from last checkpoint

4. **Storage Failure**
   - Batch operations retry individually
   - Partial success tracking
   - Recovery from last successful batch

## Monitoring & Metrics

### Key Metrics
- **Generation Time**: Time per avatar and per trait
- **Success Rate**: Percentage of successful generations
- **Error Rate**: Frequency and types of errors
- **Progress Tracking**: Real-time generation progress
- **API Usage**: Gemini and Replicate API usage statistics

### Logging
- Structured logging with context
- Error tracking with stack traces
- Performance metrics for optimization
- Progress updates for user feedback

## Future Enhancements

1. **Parallel Processing**: Consider parallel avatar generation for larger drops
2. **Caching**: Cache trait prompts and style configurations
3. **Quality Validation**: Automated quality checks before storage
4. **Preview Generation**: Generate preview avatars before full generation
5. **Dynamic Rarity**: Adjust rarity based on generation results

---

*Last Updated: January 2025*
*For implementation details, see:*
- `server/src/domains/drops/services/avatarGeneration/README.md`
- `docs/research/technical/AUTOMATED_DROP_TRAIT_GENERATION.md`

