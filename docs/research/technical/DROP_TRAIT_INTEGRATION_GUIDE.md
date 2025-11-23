# Drop System Trait Integration Guide

## 📋 Document Metadata

| Property | Value |
|----------|-------|
| **Type** | Technical Guide / Integration |
| **Audience** | Backend Developers, Full-Stack Developers |
| **Reading Time** | ~30 minutes |
| **Last Updated** | January 2025 |
| **Status** | Complete |
| **Related Docs** | [Automated Drop Trait Generation](./AUTOMATED_DROP_TRAIT_GENERATION.md), [Drop Creation User Flow](../user-journey/DROP_CREATION_USER_FLOW.md) |

---

## Overview

This guide explains how to integrate the automated trait generation system with the existing drop system, enabling automated curation and unique avatar generation for each drop token.

---

## 📑 Table of Contents

- [Integration Points](#integration-points)
  - [1. Complete User Flow](#1-complete-user-flow)
  - [2. Integration with Avatar System](#2-integration-with-avatar-system)
  - [2. Database Schema Updates](#2-database-schema-updates)
  - [3. Service Integration](#3-service-integration)
    - [DropTraitGenerationService](#droptraitgenerationservice)
    - [DropAvatarGenerationService](#dropavatargenerationservice)
  - [4. Purchase Flow Integration](#4-purchase-flow-integration)
  - [5. API Endpoints](#5-api-endpoints)
- [Frontend Integration](#frontend-integration)
  - [Drop Creation Form](#drop-creation-form)
  - [Generation Status Page](#generation-status-page)
- [Testing](#testing)
  - [Unit Tests](#unit-tests)
- [Migration Strategy](#migration-strategy)
- [See Also](#see-also)

---

## Integration Points

### 1. Complete User Flow

**Enhanced Flow:**
```
1. Avatar Generation (Avatar System)
   ↓
2. User Reviews Styled Avatar
   ↓
3. Drop Creation Upsell Presented
   ↓
4. Drop Creation Page (Credit Cost Display)
   ↓
5. User Purchases Drop Creation
   ↓
6. System Curates & Automates Trait Production
   ↓
7. System Schedules Drop
   ↓
8. Drop Goes Live
   ↓
9. Purchase → Assign Pre-Generated Token
```

### 2. Integration with Avatar System

**Avatar Generation → Drop Creation Flow:**
- Avatar system generates styled avatar
- System tracks user satisfaction
- System presents drop creation option
- User proceeds to drop creation with pre-filled style

### 2. Database Schema Updates

Add to `marketplace_listings`:

```sql
-- Trait generation metadata
drop_trait_config JSONB,              -- Configuration for trait generation
drop_generated_traits JSONB,           -- Pre-generated trait combinations
drop_generation_status VARCHAR(20),    -- Status: pending, generating, completed, failed
drop_generation_progress INTEGER,     -- 0-100
drop_curation_status VARCHAR(20),      -- Status: pending, approved, rejected
drop_curation_report JSONB            -- Curation validation results
```

Create new table:

```sql
CREATE TABLE drop_generated_avatars (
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
```

### 3. Service Integration

#### DropTraitGenerationService

```typescript
// server/src/domains/drops/services/dropTraitGenerationService.ts

import { StyleFactory } from '../../../shared/utils/styleFactory';
import { DropAvatarGenerationService } from './dropAvatarGenerationService';
import { getDatabasePool } from '../utils/database';

export class DropTraitGenerationService {
  /**
   * Generate all trait combinations for a drop
   */
  static async generateDropTraits(
    listingId: string,
    config: TraitGenerationConfig
  ): Promise<void> {
    const pool = getDatabasePool();
    
    try {
      // Update status to generating
      await pool.query(
        'UPDATE marketplace_listings SET drop_generation_status = $1, drop_generation_progress = $2 WHERE id = $3',
        ['generating', 0, listingId]
      );
      
      // Load style factory
      const factory = StyleFactory.create(config.styleId);
      
      // Generate trait combinations
      const combinations = await this.generateTraitCombinations(config);
      
      // Update progress
      await pool.query(
        'UPDATE marketplace_listings SET drop_generation_progress = $1 WHERE id = $2',
        [25, listingId]
      );
      
      // Generate avatars
      const avatars = await DropAvatarGenerationService.generateAvatars(
        listingId,
        combinations,
        config
      );
      
      // Update progress
      await pool.query(
        'UPDATE marketplace_listings SET drop_generation_progress = $1 WHERE id = $2',
        [75, listingId]
      );
      
      // Calculate rarity scores
      const scored = await this.calculateRarityScores(avatars);
      
      // Store in database
      await this.storeGeneratedTraits(listingId, scored);
      
      // Update status to completed
      await pool.query(
        'UPDATE marketplace_listings SET drop_generation_status = $1, drop_generation_progress = $2 WHERE id = $3',
        ['completed', 100, listingId]
      );
      
    } catch (error) {
      // Update status to failed
      await pool.query(
        'UPDATE marketplace_listings SET drop_generation_status = $1 WHERE id = $2',
        ['failed', listingId]
      );
      throw error;
    }
  }
}
```

#### DropAvatarGenerationService

```typescript
// server/src/domains/drops/services/dropAvatarGenerationService.ts

import Replicate from 'replicate';
import { StyleFactory } from '../../../shared/utils/styleFactory';

export class DropAvatarGenerationService {
  private static replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
  });
  
  /**
   * Generate avatars for all trait combinations
   */
  static async generateAvatars(
    listingId: string,
    combinations: TraitCombination[],
    config: TraitGenerationConfig
  ): Promise<GeneratedAvatar[]> {
    // Get base avatar from design set
    const baseAvatar = await this.getBaseAvatar(listingId);
    
    const avatars: GeneratedAvatar[] = [];
    
    // Generate avatars in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < combinations.length; i += batchSize) {
      const batch = combinations.slice(i, i + batchSize);
      
      const batchAvatars = await Promise.all(
        batch.map(async (combination, index) => {
          const tokenNumber = i + index + 1;
          return await this.generateAvatar(
            baseAvatar,
            combination,
            config.styleId,
            tokenNumber
          );
        })
      );
      
      avatars.push(...batchAvatars);
      
      // Update progress
      await this.updateProgress(listingId, (i + batchSize) / combinations.length * 100);
    }
    
    return avatars;
  }
  
  /**
   * Generate single avatar with traits
   */
  private static async generateAvatar(
    baseAvatarUrl: string,
    combination: TraitCombination,
    styleId: string,
    tokenNumber: number
  ): Promise<GeneratedAvatar> {
    const factory = StyleFactory.create(styleId);
    let currentImageUrl = baseAvatarUrl;
    
    // Apply traits in order
    const order = ['background', 'eyes', 'expression', 'clothing', 'accessories', 'specialEffects'];
    
    for (const category of order) {
      const trait = combination[category];
      if (!trait) continue;
      
      const prompt = factory.generateTraitPrompt(category, trait.id);
      const mask = await this.generateMask(category);
      
      currentImageUrl = await this.applyTrait(currentImageUrl, prompt, mask);
    }
    
    return {
      tokenNumber,
      traits: this.combinationToTraits(combination),
      avatarImageUrl: currentImageUrl,
    };
  }
  
  /**
   * Apply trait using Nano Banana Pro
   */
  private static async applyTrait(
    imageUrl: string,
    prompt: string,
    maskUrl: string
  ): Promise<string> {
    const output = await this.replicate.run("google/nano-banana-pro", {
      input: {
        prompt,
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

### 4. Purchase Flow Integration

```typescript
// server/src/domains/drops/services/dropOwnershipService.ts

export class DropOwnershipService {
  /**
   * Create ownership token from pre-generated avatar
   */
  static async createOwnershipTokenFromGenerated(
    listingId: string,
    userId: string,
    purchaseId: string
  ): Promise<DropOwnershipToken> {
    const pool = getDatabasePool();
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get next available generated avatar
      const avatarResult = await client.query<{
        id: string;
        token_number: number;
        traits: any;
        rarity: string;
        rarity_score: number;
        avatar_image_url: string;
      }>(
        `
          SELECT * FROM drop_generated_avatars
          WHERE listing_id = $1 AND assigned_to_token_id IS NULL
          ORDER BY token_number ASC
          LIMIT 1
          FOR UPDATE
        `,
        [listingId]
      );
      
      if (avatarResult.rows.length === 0) {
        throw new Error('No available avatars in drop');
      }
      
      const avatar = avatarResult.rows[0];
      
      // Create ownership token
      const tokenResult = await client.query<DropOwnershipToken>(
        `
          INSERT INTO drop_ownership (
            listing_id, design_set_id, owner_id, purchase_id,
            token_number, purchase_price
          )
          SELECT 
            $1, ml.design_set_id, $2, $3,
            $4, ml.price_credits
          FROM marketplace_listings ml
          WHERE ml.id = $1
          RETURNING *
        `,
        [listingId, userId, purchaseId, avatar.token_number]
      );
      
      const token = tokenResult.rows[0];
      
      // Mark avatar as assigned
      await client.query(
        'UPDATE drop_generated_avatars SET assigned_to_token_id = $1 WHERE id = $2',
        [token.id, avatar.id]
      );
      
      await client.query('COMMIT');
      
      return token;
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
```

### 5. API Endpoints

```typescript
// server/src/domains/drops/controllers/dropController.ts

/**
 * POST /api/v1/drops/:listingId/generate-traits
 * Generate traits for a drop collection
 */
router.post('/:listingId/generate-traits', async (req, res) => {
  const { listingId } = req.params;
  const config = req.body;
  
  // Queue trait generation (async)
  await queueTraitGeneration(listingId, config);
  
  res.json({ 
    message: 'Trait generation queued',
    listingId,
    status: 'pending'
  });
});

/**
 * GET /api/v1/drops/:listingId/generation-status
 * Get trait generation status
 */
router.get('/:listingId/generation-status', async (req, res) => {
  const { listingId } = req.params;
  
  const result = await pool.query(
    'SELECT drop_generation_status, drop_generation_progress FROM marketplace_listings WHERE id = $1',
    [listingId]
  );
  
  res.json(result.rows[0]);
});

/**
 * POST /api/v1/drops/:listingId/curate
 * Curate a drop collection
 */
router.post('/:listingId/curate', async (req, res) => {
  const { listingId } = req.params;
  
  const curation = await DropCurationService.curateDrop(listingId);
  
  res.json(curation);
});
```

## Frontend Integration

### Drop Creation Form

```typescript
// src/components/drops/DropCreationWizard.tsx

interface DropFormData {
  // ... existing fields
  
  // NEW: Trait generation
  traitGeneration: {
    enabled: boolean;
    styleId: string;
    autoGenerate: boolean;
    curationRequired: boolean;
    rarityDistribution?: RarityDistribution;
  };
}

// In form submission
const handleSubmit = async (data: DropFormData) => {
  const drop = await createDrop({
    ...data,
    traitGenerationConfig: data.traitGeneration.enabled ? {
      styleId: data.traitGeneration.styleId,
      autoGenerate: data.traitGeneration.autoGenerate,
      curationRequired: data.traitGeneration.curationRequired,
      rarityDistribution: data.traitGeneration.rarityDistribution,
    } : undefined,
  });
  
  // If auto-generate, show progress
  if (data.traitGeneration.autoGenerate) {
    navigate(`/drops/${drop.id}/generation`);
  }
};
```

### Generation Status Page

```typescript
// src/pages/DropGenerationStatus.tsx

export default function DropGenerationStatus({ listingId }: { listingId: string }) {
  const [status, setStatus] = useState<GenerationStatus | null>(null);
  
  useEffect(() => {
    const interval = setInterval(async () => {
      const s = await fetchGenerationStatus(listingId);
      setStatus(s);
      
      if (s.status === 'completed' || s.status === 'failed') {
        clearInterval(interval);
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, [listingId]);
  
  return (
    <div>
      <h1>Trait Generation Status</h1>
      <ProgressBar value={status?.progress || 0} />
      <StatusBadge status={status?.status} />
    </div>
  );
}
```

## Testing

### Unit Tests

```typescript
// server/src/domains/drops/services/__tests__/dropTraitGenerationService.test.ts

describe('DropTraitGenerationService', () => {
  it('should generate unique trait combinations', async () => {
    const config = {
      styleId: 'cyberpunk',
      stockLimit: 100,
      rarityDistribution: {
        common: 50,
        uncommon: 30,
        rare: 15,
        epic: 4,
        legendary: 1,
      },
    };
    
    const combinations = await DropTraitGenerationService.generateTraitCombinations(config);
    
    // Check uniqueness
    const keys = combinations.map(c => getCombinationKey(c));
    expect(new Set(keys).size).toBe(combinations.length);
  });
  
  it('should follow rarity distribution', async () => {
    // Test rarity distribution matches target
  });
});
```

## Migration Strategy

1. **Phase 1**: Add database schema (non-breaking)
2. **Phase 2**: Implement services (behind feature flag)
3. **Phase 3**: Add API endpoints
4. **Phase 4**: Update frontend
5. **Phase 5**: Enable for new drops
6. **Phase 6**: Migrate existing drops (optional)

---

## See Also

### Related Technical Documentation
- [Automated Drop Trait Generation](./AUTOMATED_DROP_TRAIT_GENERATION.md) - Trait generation system
- [Drop Rarity & Curation System](./DROP_RARITY_CURATION_SYSTEM.md) - Rarity calculations
- [Nano Banana Pro Trait System](./NANO_BANANA_PRO_TRAIT_SYSTEM.md) - API integration
- [Avatar System Integration](./AVATAR_SYSTEM_INTEGRATION.md) - Style integration

### Related User Journey Documentation
- [Drop Creation User Flow](../user-journey/DROP_CREATION_USER_FLOW.md) - Complete UX flow
- [User Journey Summary](../user-journey/USER_JOURNEY_SUMMARY.md) - System overview

### Style Documentation
- [Style Factory Implementation](../styles/STYLE_FACTORY_IMPLEMENTATION.md) - Trait system code
- [Style Factory Pattern](../styles/STYLE_FACTORY_PATTERN.md) - Architecture

### Navigation Tools
- [Navigation Guide](../NAVIGATION.md) - Find documents by task
- [Task Checklists](../TASK_CHECKLISTS.md) - Implementation checklists
- [Document Summaries](../DOCUMENT_SUMMARIES.md) - Quick abstracts

---

## 🔗 Quick Navigation

| Need | Document |
|------|----------|
| **Previous** | [Drop Creation User Flow](../user-journey/DROP_CREATION_USER_FLOW.md) - UX flow |
| **Next** | [Automated Drop Trait Generation](./AUTOMATED_DROP_TRAIT_GENERATION.md) - Trait generation |
| **Up** | [Technical Documentation](./README.md) |
| **Index** | [Complete Index](../INDEX.md) |

---

*Last Updated: January 2025*

