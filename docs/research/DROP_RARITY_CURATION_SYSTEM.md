# Drop Rarity & Curation System

## Overview

This document details the unique approach to automated drop curation using a mathematical rarity system that ensures balanced, fair, and engaging NFT-style collections.

## Rarity System Architecture

### Rarity Tiers

```typescript
type RarityTier = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

interface RarityDistribution {
  common: number;      // 50-60% of collection
  uncommon: number;   // 20-30% of collection
  rare: number;       // 5-15% of collection
  epic: number;       // 1-5% of collection
  legendary: number;  // <1% of collection
}
```

### Default Distribution

For a collection of 1000 tokens:

```typescript
const defaultDistribution: RarityDistribution = {
  common: 550,        // 55%
  uncommon: 250,      // 25%
  rare: 150,          // 15%
  epic: 40,           // 4%
  legendary: 10,      // 1%
};
```

### Dynamic Distribution Calculation

```typescript
function calculateDistribution(
  stockLimit: number,
  customDistribution?: Partial<RarityDistribution>
): RarityDistribution {
  const distribution = customDistribution || defaultPercentages;
  
  return {
    common: Math.floor(stockLimit * (distribution.common || 0.55)),
    uncommon: Math.floor(stockLimit * (distribution.uncommon || 0.25)),
    rare: Math.floor(stockLimit * (distribution.rare || 0.15)),
    epic: Math.floor(stockLimit * (distribution.epic || 0.04)),
    legendary: Math.floor(stockLimit * (distribution.legendary || 0.01)),
  };
}
```

## Trait Rarity Assignment

### Category-Based Rarity

Each trait category has its own rarity distribution:

```typescript
interface CategoryRarityDistribution {
  background: RarityDistribution;
  eyes: RarityDistribution;
  expression: RarityDistribution;
  clothing: RarityDistribution;
  accessories: RarityDistribution;
  specialEffects: RarityDistribution;
}
```

### Trait Selection Algorithm

```typescript
class TraitSelector {
  /**
   * Select trait from category based on target rarity
   */
  static selectTrait(
    category: TraitCategory,
    targetRarity: RarityTier,
    factory: StyleTraitFactory
  ): Trait {
    const traits = factory.getTraitsByCategory(category);
    
    // Filter traits by rarity tier
    const tierTraits = traits.filter(t => t.rarity === targetRarity);
    
    // If no traits in tier, use fallback strategy
    if (tierTraits.length === 0) {
      return this.selectFallbackTrait(traits, targetRarity);
    }
    
    // Weighted random selection within tier
    return this.weightedRandomSelect(tierTraits);
  }
  
  /**
   * Fallback to lower rarity if tier is empty
   */
  private static selectFallbackTrait(
    traits: Trait[],
    targetRarity: RarityTier
  ): Trait {
    const fallbackOrder: RarityTier[] = [
      'uncommon', 'common', 'rare', 'epic', 'legendary'
    ];
    
    const targetIndex = fallbackOrder.indexOf(targetRarity);
    
    for (let i = targetIndex - 1; i >= 0; i--) {
      const fallbackRarity = fallbackOrder[i];
      const fallbackTraits = traits.filter(t => t.rarity === fallbackRarity);
      
      if (fallbackTraits.length > 0) {
        return this.weightedRandomSelect(fallbackTraits);
      }
    }
    
    // Ultimate fallback: random from all traits
    return traits[Math.floor(Math.random() * traits.length)];
  }
  
  /**
   * Weighted random selection
   */
  private static weightedRandomSelect(traits: Trait[]): Trait {
    // Higher weight for traits with lower frequency
    const weights = traits.map(t => 1 / (t.frequency || 1));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    
    let random = Math.random() * totalWeight;
    
    for (let i = 0; i < traits.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return traits[i];
      }
    }
    
    return traits[traits.length - 1];
  }
}
```

## Rarity Score Calculation

### Trait Frequency Analysis

```typescript
class RarityCalculator {
  /**
   * Calculate rarity score using trait frequency
   * Formula: Score = Σ(1 / trait_frequency)
   */
  static calculateScore(
    traits: DropTrait[],
    frequencies: TraitFrequencies,
    totalTokens: number
  ): number {
    let score = 0;
    
    for (const trait of traits) {
      const frequency = frequencies[trait.trait_type]?.[trait.value] || 1;
      const rarity = frequency / totalTokens;
      
      // Inverse frequency = rarity score
      score += 1 / rarity;
    }
    
    return score;
  }
  
  /**
   * Calculate trait frequencies across collection
   */
  static calculateFrequencies(
    tokens: GeneratedTrait[]
  ): TraitFrequencies {
    const frequencies: TraitFrequencies = {};
    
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
   * Calculate rarity rank (1 = rarest)
   */
  static calculateRank(
    score: number,
    allScores: number[]
  ): number {
    const sorted = [...allScores].sort((a, b) => b - a);
    return sorted.indexOf(score) + 1;
  }
}
```

## Automated Curation

### Curation Criteria

```typescript
interface CurationCriteria {
  uniqueness: {
    required: boolean;
    maxDuplicates: number;
  };
  rarityDistribution: {
    tolerance: number;  // Percentage tolerance for distribution
    minVariety: number;  // Minimum unique traits per category
  };
  quality: {
    minRarityScore: number;
    maxRarityScore: number;
    balanceCheck: boolean;
  };
}

interface CurationResult {
  isValid: boolean;
  score: number;  // 0-100
  distribution: ValidationResult;
  uniqueness: ValidationResult;
  rarity: ValidationResult;
  quality: ValidationResult;
  recommendations: string[];
}
```

### Curation Process

```typescript
class DropCurationService {
  /**
   * Curate a drop collection
   */
  static async curateDrop(
    listingId: string,
    criteria?: CurationCriteria
  ): Promise<CurationResult> {
    const defaultCriteria: CurationCriteria = {
      uniqueness: {
        required: true,
        maxDuplicates: 0,
      },
      rarityDistribution: {
        tolerance: 5,  // 5% tolerance
        minVariety: 3,
      },
      quality: {
        minRarityScore: 0,
        maxRarityScore: Infinity,
        balanceCheck: true,
      },
    };
    
    const config = { ...defaultCriteria, ...criteria };
    
    // 1. Validate trait distribution
    const distribution = await this.validateDistribution(listingId, config);
    
    // 2. Check uniqueness
    const uniqueness = await this.validateUniqueness(listingId, config);
    
    // 3. Validate rarity distribution
    const rarity = await this.validateRarityDistribution(listingId, config);
    
    // 4. Quality checks
    const quality = await this.validateQuality(listingId, config);
    
    // Calculate overall score
    const score = this.calculateScore(distribution, uniqueness, rarity, quality);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(
      distribution,
      uniqueness,
      rarity,
      quality
    );
    
    return {
      isValid: distribution.isValid && uniqueness.isValid && 
               rarity.isValid && quality.isValid,
      score,
      distribution,
      uniqueness,
      rarity,
      quality,
      recommendations,
    };
  }
  
  /**
   * Validate trait distribution
   */
  private static async validateDistribution(
    listingId: string,
    config: CurationCriteria
  ): Promise<ValidationResult> {
    const tokens = await this.getGeneratedTokens(listingId);
    const target = await this.getTargetDistribution(listingId);
    
    const actual = this.calculateActualDistribution(tokens);
    
    // Check each rarity tier
    const issues: string[] = [];
    for (const [tier, targetCount] of Object.entries(target)) {
      const actualCount = actual[tier as RarityTier];
      const difference = Math.abs(actualCount - targetCount);
      const tolerance = targetCount * (config.rarityDistribution.tolerance / 100);
      
      if (difference > tolerance) {
        issues.push(
          `${tier}: Expected ${targetCount}, got ${actualCount} (difference: ${difference})`
        );
      }
    }
    
    return {
      isValid: issues.length === 0,
      issues,
      score: issues.length === 0 ? 100 : Math.max(0, 100 - issues.length * 10),
    };
  }
  
  /**
   * Validate uniqueness
   */
  private static async validateUniqueness(
    listingId: string,
    config: CurationCriteria
  ): Promise<ValidationResult> {
    const tokens = await this.getGeneratedTokens(listingId);
    const combinations = new Map<string, number>();
    
    for (const token of tokens) {
      const key = this.getCombinationKey(token.traits);
      combinations.set(key, (combinations.get(key) || 0) + 1);
    }
    
    const duplicates = Array.from(combinations.values())
      .filter(count => count > 1)
      .reduce((sum, count) => sum + count - 1, 0);
    
    const isValid = duplicates <= config.uniqueness.maxDuplicates;
    
    return {
      isValid,
      issues: isValid ? [] : [`Found ${duplicates} duplicate combinations`],
      score: isValid ? 100 : Math.max(0, 100 - duplicates * 5),
    };
  }
}
```

## Drop Approval Workflow

### Approval States

```typescript
type CurationStatus = 'pending' | 'approved' | 'rejected' | 'requires_review';

interface DropApproval {
  listingId: string;
  status: CurationStatus;
  score: number;
  curatorId?: string;
  reviewedAt?: Date;
  notes?: string;
}
```

### Approval Process

```typescript
class DropApprovalService {
  /**
   * Approve drop for going live
   */
  static async approveDrop(
    listingId: string,
    curatorId: string,
    notes?: string
  ): Promise<void> {
    const curation = await DropCurationService.curateDrop(listingId);
    
    if (!curation.isValid) {
      throw new Error('Drop does not meet curation criteria');
    }
    
    await this.updateApprovalStatus(listingId, {
      status: 'approved',
      curatorId,
      reviewedAt: new Date(),
      notes,
      score: curation.score,
    });
    
    // Drop can now go live
    await DropService.updateStatus(listingId, 'live');
  }
  
  /**
   * Reject drop
   */
  static async rejectDrop(
    listingId: string,
    curatorId: string,
    reason: string
  ): Promise<void> {
    await this.updateApprovalStatus(listingId, {
      status: 'rejected',
      curatorId,
      reviewedAt: new Date(),
      notes: reason,
    });
  }
}
```

## Quality Assurance

### Quality Metrics

```typescript
interface QualityMetrics {
  traitVariety: number;        // Unique traits per category
  rarityBalance: number;       // How balanced rarity distribution is
  visualUniqueness: number;    // Visual distinctiveness score
  combinationQuality: number;  // Quality of trait combinations
}
```

### Quality Checks

```typescript
class QualityAssurance {
  /**
   * Run quality checks on generated collection
   */
  static async checkQuality(
    listingId: string
  ): Promise<QualityMetrics> {
    const tokens = await this.getGeneratedTokens(listingId);
    
    return {
      traitVariety: this.calculateTraitVariety(tokens),
      rarityBalance: this.calculateRarityBalance(tokens),
      visualUniqueness: await this.calculateVisualUniqueness(tokens),
      combinationQuality: this.calculateCombinationQuality(tokens),
    };
  }
  
  /**
   * Calculate trait variety score
   */
  private static calculateTraitVariety(
    tokens: GeneratedTrait[]
  ): number {
    const categories = ['background', 'eyes', 'expression', 'clothing', 'accessories', 'specialEffects'];
    let totalVariety = 0;
    
    for (const category of categories) {
      const uniqueTraits = new Set(
        tokens.map(t => 
          t.traits.find(tr => tr.trait_type === category)?.value
        ).filter(Boolean)
      );
      totalVariety += uniqueTraits.size;
    }
    
    return totalVariety / categories.length;
  }
}
```

## Benefits of Automated Curation

1. **Fair Distribution**: Mathematical guarantee of rarity distribution
2. **Uniqueness**: Automated validation ensures no duplicates
3. **Quality Assurance**: Pre-generation allows quality checks
4. **Transparency**: Users can see rarity before purchase
5. **Scalability**: Can generate and curate thousands of tokens
6. **Consistency**: Same quality standards across all drops

## Integration with Drop System

### Database Schema

```sql
-- Add curation fields to marketplace_listings
ALTER TABLE marketplace_listings ADD COLUMN IF NOT EXISTS
  drop_curation_status VARCHAR(20) DEFAULT 'pending',
  drop_curation_score INTEGER,
  drop_curation_report JSONB,
  drop_curation_approved_at TIMESTAMPTZ,
  drop_curation_approved_by UUID;
```

### API Endpoints

```typescript
// POST /api/v1/drops/:listingId/curate
// Run curation on a drop

// GET /api/v1/drops/:listingId/curation-report
// Get curation report

// POST /api/v1/drops/:listingId/approve
// Approve drop for going live

// POST /api/v1/drops/:listingId/reject
// Reject drop with reason
```

---

*Last Updated: January 2025*

