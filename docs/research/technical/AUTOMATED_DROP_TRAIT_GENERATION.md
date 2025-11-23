# Automated Drop Trait Generation & Curation System

## Overview

This document describes a unique approach to automatically generating traits with rarity distribution for drop collections, integrating with the avatar system and Nano Banana Pro to create curated, unique NFT-style drops.

## Core Concept

Each drop collection generates a set of unique avatar variants with automatically assigned traits following a rarity distribution curve. When a user purchases from a drop, they receive a unique token with a pre-generated trait combination, ensuring:

1. **Uniqueness**: Each token has a unique trait combination
2. **Rarity Distribution**: Traits follow a mathematical rarity curve
3. **Automated Curation**: Drops are pre-generated and curated before going live
4. **Visual Consistency**: All avatars maintain the selected art style

## System Architecture

### Complete Workflow

The drop generation process follows these steps:

```
1. Avatar Generation (Avatar Forge System - Gemini API)
   ↓
2. User Reviews Styled Avatar Output
   ↓
3. User Selects Avatar for Drop Creation
   ↓
4. Drop Creation Configuration (Frontend)
   ↓
5. Drop Creation API Call with baseImageUrl
   ↓
6. Trait Generation (System Generates Combinations)
   ↓
7. Avatar Generation (Replicate API - Sequential Processing)
   ↓
8. Storage & Assignment Preparation
   ↓
9. Drop Scheduling & Status Management
   ↓
10. Drop Goes Live
   ↓
11. Purchase → Assign Pre-Generated Token
```

### Detailed Workflow Steps

#### Step 1: Avatar Generation (Avatar Forge System)
- **System**: Avatar Forge using Gemini API
- **Process**: 
  - User uploads base image
  - User selects art style (cyberpunk, watercolor, etc.)
  - System applies style transformation using Gemini API
  - Result stored in `AvatarForgeRequest.outputImageUrl`
- **Output**: Styled avatar image with selected art style

#### Step 2: User Review
- User reviews the styled avatar output
- User can generate multiple style variations
- User selects preferred styled avatar for drop creation

#### Step 3: Drop Creation Initiation
- User navigates to drop creation interface
- User selects their generated avatar as the base image
- Base image URL (`outputImageUrl`) is captured for drop configuration

#### Step 4: Drop Creation Configuration
- User configures drop settings:
  - **Base Image**: Selected avatar's `outputImageUrl` (stored as `baseImageUrl`)
  - **Stock Limit**: Number of tokens in drop (1-10,000)
  - **Drop Start Time**: Scheduled release time
  - **Collection Name**: Name for the drop collection
  - **Price**: Price per token in credits
  - **Style ID**: Art style to use for trait application
  - **Rarity Distribution**: Optional custom rarity distribution
- System displays estimated costs and generation time
- User reviews configuration and confirms

#### Step 5: Drop Creation API Call
- Frontend sends drop creation request to backend
- Request includes:
  - Drop configuration (title, description, price, stock limit, etc.)
  - `baseImageUrl`: User-selected avatar's `outputImageUrl`
  - `styleId`: Art style ID for trait application
  - `drop_trait_config`: Complete trait generation configuration
- Backend creates drop listing in `marketplace_listings` table
- `baseImageUrl` stored in `drop_trait_config.baseImageUrl`
- Drop status set to `pending` (awaiting trait generation)

#### Step 6: Trait Combination Generation
- System generates unique trait combinations following rarity distribution
- Process:
  - Load style-specific trait factory (`StyleFactory.create(styleId)`)
  - Calculate distribution counts based on rarity tiers
  - Generate unique combinations ensuring no duplicates
  - Validate trait variety and uniqueness
- **Result**: Array of `TraitCombination` objects with rarity assignments

#### Step 7: Avatar Generation (Replicate API)
- System processes avatars sequentially (one at a time)
- For each trait combination:
  1. Start with user-selected base image (`baseImageUrl`)
  2. Apply traits sequentially in predefined order:
     - Background → Eyes → Expression → Clothing → Accessories → Special Effects
  3. Each trait application:
     - Generates prompt from style factory
     - Calls Replicate API (`google/nano-banana-pro`) with prompt-only approach
     - Uses previous result as new base image
  4. Final result is fully-traited avatar
- **Storage**: Avatars stored incrementally in batches for performance
- **Progress**: Real-time progress tracking with checkpoint/resume capability
- **Result**: Pre-generated avatars stored in `drop_generated_avatars` table

#### Step 8: Storage & Assignment Preparation
- Generated avatars stored in database:
  - `drop_generated_avatars` table
  - Each avatar linked to listing ID, token number, traits, and rarity
  - Avatar image URL stored for token assignment
- System validates:
  - All avatars generated successfully
  - Uniqueness of all combinations
  - Rarity distribution matches target
- Generation status updated to `completed`

#### Step 9: Drop Scheduling & Status Management
- Drop scheduled for configured start time
- Status transitions:
  - `pending` → `generating` (during trait/avatar generation)
  - `generating` → `completed` (when all avatars generated)
  - `completed` → `upcoming` (scheduled but not yet live)
  - `upcoming` → `live` (automatically at start time)
  - `live` → `ended` (when sold out or past end time)

#### Step 10: Drop Goes Live
- Scheduled time arrives
- Status automatically changes to `live` (via `DropScheduler`)
- Drop becomes available for purchase
- Users can browse and purchase from the drop

#### Step 11: Purchase & Token Assignment
- User purchases token from live drop
- System assigns pre-generated avatar:
  - Selects next available avatar from `drop_generated_avatars`
  - Creates ownership token in `drop_ownership` table
  - Links avatar to ownership token
  - Marks avatar as assigned
- User receives unique avatar with traits and rarity score
- Ownership token includes complete metadata (traits, rarity, provenance)

## Trait Generation System

### Rarity Distribution

The system uses a mathematical rarity distribution to ensure balanced collections:

```typescript
interface RarityDistribution {
  common: number;      // 50-60% of collection
  uncommon: number;   // 20-30% of collection
  rare: number;       // 5-15% of collection
  epic: number;       // 1-5% of collection
  legendary: number;  // <1% of collection
}
```

### Trait Categories

Each trait category has its own rarity distribution:

1. **Background Traits** - Foundation visual element
2. **Eyes Traits** - High visual impact
3. **Expression Traits** - Personality indicator
4. **Clothing Traits** - Style indicator
5. **Accessories Traits** - Detail indicator
6. **Special Effects Traits** - Ultra-rare visual effects

### Generation Algorithm

```typescript
interface TraitGenerationConfig {
  styleId: string;                    // Art style (cyberpunk, watercolor, etc.)
  stockLimit: number;                 // Total tokens in drop
  rarityDistribution: RarityDistribution;
  traitCategories: TraitCategory[];
  ensureUniqueness: boolean;          // No duplicate combinations
  minTraitVariety: number;            // Minimum unique traits per category
}

interface GeneratedTrait {
  tokenNumber: number;
  traits: DropTrait[];
  rarity: RarityTier;
  rarityScore: number;
  avatarImageUrl: string;             // Pre-generated avatar
}
```

## Integration with Drop System

### Database Schema Extension

```sql
-- Add trait generation metadata to marketplace_listings
ALTER TABLE marketplace_listings ADD COLUMN IF NOT EXISTS 
  drop_trait_config JSONB,              -- Trait generation configuration
  drop_generated_traits JSONB,         -- Pre-generated trait combinations
  drop_generation_status VARCHAR(20),  -- 'pending' | 'generating' | 'completed' | 'failed'
  drop_generation_progress INTEGER;    -- 0-100

-- Create table for pre-generated avatars
CREATE TABLE IF NOT EXISTS drop_generated_avatars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listings(id),
  token_number INTEGER NOT NULL,
  traits JSONB NOT NULL,
  rarity VARCHAR(20) NOT NULL,
  rarity_score DECIMAL(10, 4),
  avatar_image_url TEXT NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assigned_to_token_id UUID REFERENCES drop_ownership(id),
  UNIQUE(listing_id, token_number)
);

CREATE INDEX idx_drop_avatars_listing ON drop_generated_avatars(listing_id);
CREATE INDEX idx_drop_avatars_token ON drop_generated_avatars(assigned_to_token_id);
```

### Service Integration

```typescript
// server/src/domains/drops/services/dropTraitGenerationService.ts

export class DropTraitGenerationService {
  /**
   * Generate all trait combinations for a drop
   */
  static async generateDropTraits(
    listingId: string,
    config: TraitGenerationConfig
  ): Promise<GeneratedTrait[]> {
    // 1. Load style-specific trait factory
    const factory = StyleFactory.create(config.styleId);
    
    // 2. Generate trait combinations following rarity distribution
    const combinations = this.generateTraitCombinations(config);
    
    // 3. Calculate rarity scores
    const scored = this.calculateRarityScores(combinations);
    
    // 4. Generate avatars using Nano Banana Pro
    const avatars = await this.generateAvatars(scored, config);
    
    // 5. Store in database
    await this.storeGeneratedTraits(listingId, avatars);
    
    return avatars;
  }
  
  /**
   * Generate trait combinations with rarity distribution
   */
  private static generateTraitCombinations(
    config: TraitGenerationConfig
  ): TraitCombination[] {
    const combinations: TraitCombination[] = [];
    const used = new Set<string>();
    
    // Calculate distribution
    const distribution = this.calculateDistribution(config.stockLimit, config.rarityDistribution);
    
    // Generate for each rarity tier
    for (const [rarity, count] of Object.entries(distribution)) {
      for (let i = 0; i < count; i++) {
        const combination = this.generateUniqueCombination(
          config,
          rarity as RarityTier,
          used
        );
        combinations.push(combination);
      }
    }
    
    return combinations;
  }
  
  /**
   * Generate unique trait combination for a rarity tier
   */
  private static generateUniqueCombination(
    config: TraitGenerationConfig,
    rarity: RarityTier,
    used: Set<string>
  ): TraitCombination {
    const factory = StyleFactory.create(config.styleId);
    let combination: TraitCombination;
    let key: string;
    
    // Ensure uniqueness
    do {
      combination = {
        background: this.selectTrait(factory.getBackgroundTraits(), rarity),
        eyes: this.selectTrait(factory.getEyesTraits(), rarity),
        expression: this.selectTrait(factory.getExpressionTraits(), rarity),
        clothing: this.selectTrait(factory.getClothingTraits(), rarity),
        accessories: this.selectTrait(factory.getAccessoriesTraits(), rarity),
        specialEffects: this.selectTrait(factory.getSpecialEffectsTraits(), rarity),
      };
      
      key = this.getCombinationKey(combination);
    } while (used.has(key) && config.ensureUniqueness);
    
    used.add(key);
    return combination;
  }
  
  /**
   * Select trait from category based on rarity
   */
  private static selectTrait(
    traits: Trait[],
    targetRarity: RarityTier
  ): Trait {
    // Filter traits by rarity tier
    const tierTraits = traits.filter(t => t.rarity === targetRarity);
    
    // If no traits in tier, fall back to lower rarity
    if (tierTraits.length === 0) {
      const fallbackRarity = this.getFallbackRarity(targetRarity);
      return this.selectTrait(traits, fallbackRarity);
    }
    
    // Weighted random selection within tier
    return this.weightedRandomSelect(tierTraits);
  }
}
```

## Avatar Generation Integration

### Replicate Nano Banana Pro Integration

The avatar generation system uses Replicate's `google/nano-banana-pro` model to apply traits to the base avatar image. **Important: The actual implementation uses a prompt-only approach (no masking)**, which matches the Gemini service approach for avatar generation. This is different from masked image editing approaches.

#### Key Implementation Details

1. **Prompt-Only Application**: No masking is used. Traits are applied via text prompts describing the desired modification.

2. **Sequential Processing**: Traits are applied one-by-one in a predefined order, with each application's output becoming the input for the next trait.

3. **Base Image Source**: The base image comes from the user-selected avatar's `outputImageUrl`, stored in `drop_trait_config.baseImageUrl` when the drop is created.

4. **Centralized Handler**: Trait application uses the centralized `TraitApplicationHandler` which provides circuit breaker, retry logic, timeout handling, and comprehensive logging.

#### Implementation Overview

```typescript
// server/src/domains/drops/services/dropAvatarGenerationService.ts

export class DropAvatarGenerationService {
  /**
   * Generate avatar with traits applied sequentially
   * 
   * Process:
   * 1. Start with user-selected base avatar image
   * 2. Apply traits one-by-one in predefined order
   * 3. Each trait application uses the previous result as new base
   * 4. Final result is the fully-traited avatar
   */
  private static async generateAvatar(
    baseAvatarUrl: string,        // User-selected avatar's outputImageUrl
    combination: TraitCombination, // Trait combination to apply
    styleId: string,
    tokenNumber: number,
    listingId?: string
  ): Promise<GeneratedAvatar> {
    const factory = StyleFactory.create(styleId);
    let currentImageUrl = baseAvatarUrl;
    
    // Apply traits in predefined order (using centralized constants)
    const traitOrder = TRAIT_APPLICATION_ORDER as Array<keyof TraitCombination>;
    
    const traits: Array<{ trait_type: string; value: string }> = [];
    
    // Process traits sequentially (one by one)
    for (const category of traitOrder) {
      const trait = combination[category];
      if (!trait) continue;
      
      // Get trait prompt from style factory
      const prompt = factory.generateTraitPrompt(category, trait.id);
      
      // Apply trait using prompt-only approach (NO masking)
      // Uses Replicate API with google/nano-banana-pro model
      currentImageUrl = await this.applyTraitWithNanoBanana(
        currentImageUrl,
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
    
    // Determine rarity from trait combination
    const rarity = RarityService.determineRarity({ combination });
    
    return {
      tokenNumber,
      traits,
      rarity,
      avatarImageUrl: currentImageUrl,
    };
  }
  
  /**
   * Apply trait using Nano Banana Pro (prompt-only, no masking)
   * 
   * This uses the centralized TraitApplicationHandler which provides:
   * - Circuit breaker pattern for resilience
   * - Retry logic with exponential backoff
   * - Timeout handling
   * - Metrics and logging
   */
  private static async applyTraitWithNanoBanana(
    imageUrl: string,
    prompt: string,
    tokenNumber?: number,
    category?: string,
    listingId?: string
  ): Promise<string> {
    // Uses centralized trait application handler
    const { TraitApplicationHandler } = await import('./avatarGeneration/traitApplicationHandler');
    
    const result = await TraitApplicationHandler.applyTrait({
      imageUrl,
      prompt,
      tokenNumber,
      category,
      listingId,
    });
    
    return result.imageUrl;
  }
}
```

#### Trait Application Handler

```typescript
// server/src/domains/drops/services/avatarGeneration/traitApplicationHandler.ts

export class TraitApplicationHandler {
  /**
   * Apply trait using Replicate API (prompt-only approach)
   * 
   * Key implementation details:
   * - No masking required
   * - Prompt describes desired modification
   * - Model interprets and applies modification naturally
   * - Simpler pipeline, faster execution
   */
  private static async executeTraitApplication(
    input: TraitApplicationInput
  ): Promise<string> {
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
    
    // Apply timeout using centralized helper
    const apiCall = () => replicate.run('google/nano-banana-pro', { input: apiInput });
    const output = await AvatarGenerationOperationExecutor.withTimeout(
      apiCall,
      timeoutConfig.traitApplicationTimeout,
      OPERATION_NAMES.TRAIT_APPLICATION
    );
    
    // Parse output (returns URI string)
    return this.parseApiOutput(output);
  }
}
```

**Important Differences from Masked Approach:**

1. **No Mask Generation**: The system does not generate masks for trait regions. Instead, it relies on the model's ability to interpret prompts and apply modifications naturally.

2. **Simpler Pipeline**: Without masking, the pipeline is simpler and faster, with fewer steps and dependencies.

3. **Natural Application**: The prompt-only approach allows the model to apply modifications more naturally, potentially producing more cohesive results.

4. **Matches Gemini Service**: This approach matches the avatar generation service (Gemini API) pattern, ensuring consistency across the platform.

## Drop Curation System

### Automated Curation

```typescript
// server/src/domains/drops/services/dropCurationService.ts

export class DropCurationService {
  /**
   * Curate a drop collection before it goes live
   */
  static async curateDrop(listingId: string): Promise<CurationResult> {
    // 1. Validate trait distribution
    const distribution = await this.validateTraitDistribution(listingId);
    
    // 2. Check uniqueness
    const uniqueness = await this.validateUniqueness(listingId);
    
    // 3. Calculate rarity scores
    const rarityScores = await this.calculateAllRarityScores(listingId);
    
    // 4. Validate rarity distribution
    const rarityDistribution = await this.validateRarityDistribution(listingId);
    
    // 5. Quality checks
    const quality = await this.validateQuality(listingId);
    
    return {
      isValid: distribution.isValid && uniqueness.isValid && rarityDistribution.isValid && quality.isValid,
      distribution,
      uniqueness,
      rarityDistribution,
      quality,
      recommendations: this.generateRecommendations(distribution, uniqueness, rarityDistribution, quality),
    };
  }
  
  /**
   * Validate trait distribution matches target
   */
  private static async validateTraitDistribution(
    listingId: string
  ): Promise<ValidationResult> {
    // Check that each trait category has sufficient variety
    // Check that rarity distribution matches target
    // Check that no single trait dominates
  }
  
  /**
   * Validate all combinations are unique
   */
  private static async validateUniqueness(
    listingId: string
  ): Promise<ValidationResult> {
    // Check for duplicate trait combinations
    // Ensure each token has unique visual identity
  }
}
```

## Drop Creation Workflow

### Complete Drop Creation Flow

#### Phase 1: Avatar Generation & Review
```typescript
// User generates avatar
const avatar = await avatarService.generateAvatar({
  imageUrl: userUploadedImage,
  styleId: 'cyberpunk',
});

// User reviews avatar
// System tracks user satisfaction
```

#### Phase 2: Drop Creation Upsell
```typescript
// System presents drop creation option
interface DropCreationUpsell {
  baseAvatarUrl: string;
  styleId: string;
  estimatedCost: {
    baseCost: number;           // Base drop creation cost
    perTokenCost: number;        // Cost per token generation
    totalCost: number;           // Total estimated cost
  };
  preview: {
    exampleTraits: DropTrait[];
    rarityDistribution: RarityDistribution;
    estimatedGenerationTime: number;
  };
}

// Calculate cost based on stock limit
function calculateDropCost(stockLimit: number): DropCost {
  const baseCost = 100;  // Base drop creation cost
  const perTokenCost = 5; // Cost per token generation
  
  return {
    baseCost,
    perTokenCost,
    totalCost: baseCost + (perTokenCost * stockLimit),
    estimatedGenerationTime: stockLimit * 0.5, // 0.5 seconds per token
  };
}
```

#### Phase 3: User Purchases Drop Creation
```typescript
// Enhanced createDrop function with payment

export const createDrop = async (payload: {
  // From avatar generation
  baseAvatarUrl: string;
  styleId: string;
  
  // Drop configuration
  title: string;
  description?: string;
  priceCredits: number;        // Price per token in drop
  stockLimit: number;
  tags?: string[];
  dropStartTime: string;
  dropEndTime?: string | null;
  dropTeaser?: string;
  collectionName?: string;
  
  // Trait generation config
  traitGenerationConfig: {
    styleId: string;
    rarityDistribution?: RarityDistribution;
    autoGenerate: boolean;
    curationRequired: boolean;
  };
  
  // Payment
  paymentMethod: 'credits' | 'card';
}): Promise<DropListing> => {
  // 1. Calculate total cost
  const cost = calculateDropCost(payload.stockLimit);
  
  // 2. Process payment
  await processDropCreationPayment({
    userId: currentUser.id,
    amount: cost.totalCost,
    method: payload.paymentMethod,
  });
  
  // 3. Create drop listing
  const listing = await createListing({
    ...payload,
    isDrop: true,
    drop_generation_status: 'pending',
    drop_creation_cost: cost.totalCost,
  });
  
  // 4. Queue trait generation (async)
  await queueTraitGeneration(listing.id, {
    ...payload.traitGenerationConfig,
    baseAvatarUrl: payload.baseAvatarUrl,
  });
  
  return listing;
};
```

#### Phase 4: Automated Production
```typescript
// System automatically generates traits and avatars
// (See Trait Generation System section)
```

#### Phase 5: Drop Scheduling
```typescript
// System schedules drop
await DropScheduler.scheduleDrop(listingId, {
  startTime: dropStartTime,
  endTime: dropEndTime,
  status: 'upcoming',
});
```

## Rarity Calculation

### Trait Frequency Analysis

```typescript
// server/src/domains/drops/services/dropRarityService.ts

export class DropRarityService {
  /**
   * Calculate rarity score for a token
   * Uses trait frequency analysis (like Rarity.tools)
   */
  static async calculateRarityScore(
    tokenId: string,
    listingId: string
  ): Promise<RarityScore> {
    // Get all tokens in collection
    const allTokens = await this.getAllTokens(listingId);
    
    // Get token traits
    const tokenTraits = await this.getTokenTraits(tokenId);
    
    // Calculate trait frequencies
    const frequencies = this.calculateTraitFrequencies(allTokens);
    
    // Calculate rarity score
    const score = this.calculateScore(tokenTraits, frequencies);
    
    // Calculate rank
    const rank = this.calculateRank(score, allTokens);
    
    return {
      tokenId,
      tokenNumber: token.tokenNumber,
      rarityRank: rank,
      totalTokens: allTokens.length,
      traitRarities: this.getTraitRarities(tokenTraits, frequencies),
      overallScore: score,
    };
  }
  
  /**
   * Calculate trait frequencies across collection
   */
  private static calculateTraitFrequencies(
    tokens: GeneratedTrait[]
  ): Record<string, Record<string, number>> {
    const frequencies: Record<string, Record<string, number>> = {};
    
    for (const token of tokens) {
      for (const trait of token.traits) {
        if (!frequencies[trait.trait_type]) {
          frequencies[trait.trait_type] = {};
        }
        if (!frequencies[trait.trait_type][trait.value]) {
          frequencies[trait.trait_type][trait.value] = 0;
        }
        frequencies[trait.trait_type][trait.value]++;
      }
    }
    
    return frequencies;
  }
  
  /**
   * Calculate rarity score using trait frequency
   */
  private static calculateScore(
    traits: DropTrait[],
    frequencies: Record<string, Record<string, number>>,
    totalTokens: number
  ): number {
    let score = 0;
    
    for (const trait of traits) {
      const frequency = frequencies[trait.trait_type]?.[trait.value] || 0;
      const rarity = frequency / totalTokens;
      score += 1 / rarity; // Inverse frequency = rarity score
    }
    
    return score;
  }
}
```

## Purchase Flow Integration

### Token Assignment (After Drop Goes Live)

```typescript
// Enhanced purchase flow - happens after drop is live

export const purchaseDrop = async (
  listingId: string,
  userId: string
): Promise<DropOwnershipToken> => {
  // 1. Validate drop is live and has stock
  const listing = await validateDropPurchase(listingId);
  
  if (listing.drop_status !== 'live') {
    throw new Error('Drop is not live');
  }
  
  if (listing.stock_available <= 0) {
    throw new Error('Drop is sold out');
  }
  
  // 2. Get next available pre-generated avatar
  // These were generated during Step 6 (System Curates & Automates Production)
  const generatedAvatar = await getNextAvailableAvatar(listingId);
  
  if (!generatedAvatar) {
    throw new Error('No available avatars in drop');
  }
  
  // 3. Process payment for token purchase
  await processTokenPurchase({
    listingId,
    userId,
    price: listing.price_credits,
  });
  
  // 4. Create ownership token
  const token = await DropOwnershipService.createOwnershipToken({
    listingId,
    ownerId: userId,
    tokenNumber: generatedAvatar.token_number,
    traits: generatedAvatar.traits,
    rarity: generatedAvatar.rarity,
    avatarImageUrl: generatedAvatar.avatar_image_url,
  });
  
  // 5. Mark avatar as assigned
  await markAvatarAsAssigned(generatedAvatar.id, token.id);
  
  // 6. Update stock
  await updateDropStock(listingId, -1);
  
  // 7. Log activity
  await logTokenPurchase(token.id, userId, listing.price_credits);
  
  return token;
};
```

### Pre-Generated Avatar Assignment

```typescript
// Get next available pre-generated avatar
async function getNextAvailableAvatar(
  listingId: string
): Promise<GeneratedAvatar | null> {
  const pool = getDatabasePool();
  
  const result = await pool.query<GeneratedAvatar>(
    `
      SELECT * FROM drop_generated_avatars
      WHERE listing_id = $1 
        AND assigned_to_token_id IS NULL
      ORDER BY token_number ASC
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    `,
    [listingId]
  );
  
  return result.rows[0] || null;
}
```

## API Endpoints

### New Endpoints

```typescript
// POST /api/v1/drops/:listingId/generate-traits
// Generate traits for a drop collection

// GET /api/v1/drops/:listingId/generation-status
// Get trait generation status

// POST /api/v1/drops/:listingId/curate
// Curate a drop collection

// GET /api/v1/drops/:listingId/curation-report
// Get curation report

// GET /api/v1/drops/:listingId/preview-traits
// Preview trait distribution before generation
```

## Benefits

1. **Automated Curation**: Drops are pre-curated before going live
2. **Guaranteed Uniqueness**: Each token has unique trait combination
3. **Balanced Rarity**: Mathematical distribution ensures fair rarity
4. **Quality Assurance**: Pre-generation allows quality checks
5. **Scalability**: Can generate thousands of unique combinations
6. **Transparency**: Users can see rarity before purchase

---

*Last Updated: January 2025*

