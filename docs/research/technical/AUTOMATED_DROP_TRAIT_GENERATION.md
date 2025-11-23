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

```
1. Avatar Generation (Avatar System)
   ↓
2. User Reviews Styled Avatar Output
   ↓
3. User Sees Drop Creation Upsell Option
   ↓
4. Drop Creation Upsell Page (Credit Cost Display)
   ↓
5. User Purchases Drop Creation
   ↓
6. System Curates & Automates Trait Production
   ↓
7. System Schedules the Drop
   ↓
8. Drop Goes Live
   ↓
9. Purchase → Assign Pre-Generated Token
```

### Detailed Workflow Steps

#### Step 1: Avatar Generation
- User uploads image to avatar system
- System applies selected art style (cyberpunk, watercolor, etc.)
- User receives styled avatar output

#### Step 2: User Review
- User reviews the styled avatar
- User decides they like the style
- System detects user satisfaction

#### Step 3: Drop Creation Upsell
- System presents option to "Create a Drop Collection"
- Shows preview of what drop collection would look like
- Highlights benefits (unique traits, rarity system, etc.)

#### Step 4: Drop Creation Upsell Page
- Displays credit cost breakdown:
  - Base drop creation cost
  - Per-token generation cost (based on stock limit)
  - Total estimated cost
- Shows example trait combinations
- Displays rarity distribution preview
- User can configure:
  - Stock limit (1-10,000)
  - Drop start time
  - Collection name
  - Optional: Custom rarity distribution

#### Step 5: User Purchases Drop Creation
- User confirms purchase
- Credits are deducted
- Drop creation is queued

#### Step 6: System Curates & Automates Production
- System generates trait combinations
- System generates avatars using Nano Banana Pro
- System calculates rarity scores
- System validates uniqueness
- System performs quality checks

#### Step 7: System Schedules Drop
- Drop is scheduled for start time
- Status set to "upcoming"
- Drop appears in upcoming drops

#### Step 8: Drop Goes Live
- Scheduled time arrives
- Status automatically changes to "live"
- Drop becomes purchasable

#### Step 9: Purchase & Token Assignment
- User purchases from drop
- System assigns pre-generated token
- User receives unique avatar with traits
```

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

### Nano Banana Pro Integration

```typescript
// server/src/domains/drops/services/dropAvatarGenerationService.ts

export class DropAvatarGenerationService {
  /**
   * Generate avatar for a trait combination
   */
  static async generateAvatar(
    baseAvatarUrl: string,        // Styled avatar from avatar system
    traits: DropTrait[],
    styleId: string,
    tokenNumber: number
  ): Promise<string> {
    const factory = StyleFactory.create(styleId);
    let currentImageUrl = baseAvatarUrl;
    
    // Apply traits in order (background first, effects last)
    const traitOrder = ['background', 'eyes', 'expression', 'clothing', 'accessories', 'specialEffects'];
    
    for (const category of traitOrder) {
      const trait = traits.find(t => t.trait_type === category);
      if (!trait) continue;
      
      // Get trait prompt from factory
      const prompt = factory.generateTraitPrompt(category, trait.value);
      
      // Generate mask for trait area
      const mask = await this.generateMask(category, currentImageUrl);
      
      // Apply trait using Nano Banana Pro
      currentImageUrl = await this.applyTraitWithNanoBanana(
        currentImageUrl,
        prompt,
        mask
      );
    }
    
    // Store generated avatar
    const avatarUrl = await this.storeAvatar(currentImageUrl, tokenNumber);
    
    return avatarUrl;
  }
  
  /**
   * Apply trait using Nano Banana Pro
   */
  private static async applyTraitWithNanoBanana(
    imageUrl: string,
    prompt: string,
    maskUrl: string
  ): Promise<string> {
    const replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    });
    
    const output = await replicate.run("google/nano-banana-pro", {
      input: {
        prompt: prompt,
        image: imageUrl,
        mask: maskUrl,
        aspect_ratio: "1:1",
        num_outputs: 1,
        guidance_scale: 7.5,
        num_inference_steps: 50,
      }
    });
    
    return output[0];
  }
}
```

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

