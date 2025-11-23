# Style Factory System

> **Centralized, maintainable trait generation system** following industry best practices

## Architecture Overview

The style factory system uses a **centralized configuration approach** with a **single source of truth** for improved maintainability and extensibility.

### Key Principles

1. **Single Source of Truth**: All style metadata in `config/StyleConfig.ts`
2. **Separation of Concerns**: Configuration, validation, and implementation are separated
3. **Type Safety**: Full TypeScript support with validation
4. **Extensibility**: Easy to add new styles without modifying core code
5. **Testability**: Each component can be tested independently

## Directory Structure

```
styleFactory/
├── config/
│   └── StyleConfig.ts          # Single source of truth for style metadata
├── registry/
│   └── TraitRegistry.ts        # Centralized trait registry
├── validation/
│   └── TraitValidator.ts       # Trait and configuration validation
├── builders/
│   ├── TraitBuilder.ts         # Builder pattern for traits
│   └── StyleFactoryBuilder.ts  # Builder pattern for factories
├── utils/
│   └── TraitHelpers.ts         # Centralized utility functions
├── styles/
│   ├── CyberpunkStyleFactory.ts
│   ├── WatercolorStyleFactory.ts
│   ├── PixelArtStyleFactory.ts
│   ├── AnimeStyleFactory.ts
│   ├── OilPaintingStyleFactory.ts
│   ├── ThreeDRenderStyleFactory.ts
│   ├── PencilSketchStyleFactory.ts
│   └── PopArtStyleFactory.ts
├── BaseStyleFactory.ts         # Base class with shared logic
├── StyleFactory.ts             # Main factory (uses centralized config)
├── types.ts                    # Type definitions
└── index.ts                    # Centralized exports
```

## Core Components

### 1. StyleConfig (Single Source of Truth)

**Location:** `config/StyleConfig.ts`

Centralized configuration for all styles:

```typescript
import { getStyleMetadata, STYLE_CONFIG } from './config/StyleConfig';

// Get style metadata
const metadata = getStyleMetadata('cyberpunk');
// Returns: { id, name, displayName, description, promptModifier, ... }

// Get all available styles
const styles = getAvailableStyleIds();
// Returns: ['cyberpunk', 'watercolor', 'pixel-art', ...]
```

**Benefits:**
- Single place to update style metadata
- No duplication across factories
- Easy to add new styles
- Type-safe access

### 2. Trait Registry

**Location:** `registry/TraitRegistry.ts`

Centralized storage for trait definitions:

```typescript
import { traitRegistry } from './registry/TraitRegistry';

// Get traits for a style and category
const traits = traitRegistry.getTraits('cyberpunk', 'eyes');

// Get traits by rarity
const rareTraits = traitRegistry.getTraitsByRarity('cyberpunk', 'eyes', 'rare');
```

### 3. Validation

**Location:** `validation/TraitValidator.ts`

Validates traits and configurations:

```typescript
import { validateTrait, validateTraitSet } from './validation/TraitValidator';

const result = validateTrait(trait, 'eyes');
if (!result.isValid) {
  console.error(result.errors);
}
```

### 4. Builders

**Location:** `builders/`

Builder patterns for type-safe creation:

```typescript
import { createTrait } from './builders/TraitBuilder';

const trait = createTrait()
  .id('laser-eyes')
  .name('Laser Eyes')
  .rarity('rare')
  .prompt('Transform eyes to emit laser beams...')
  .styleSpecificInstructions('Add energy effects...')
  .build('eyes');
```

### 5. Utilities

**Location:** `utils/TraitHelpers.ts`

Centralized utility functions:

```typescript
import {
  calculateDistributionCounts,
  getCombinationKey,
  weightedRandomSelect,
  shuffleArray,
} from './utils/TraitHelpers';

// Calculate distribution
const counts = calculateDistributionCounts(1000, distribution);

// Get combination key
const key = getCombinationKey(combination);

// Weighted selection
const trait = weightedRandomSelect(traits);
```

## Usage

### Basic Usage

```typescript
import { StyleFactory } from './StyleFactory';

// Initialize (happens automatically)
StyleFactory.initialize();

// Get factory
const factory = StyleFactory.create('cyberpunk');

// Get traits
const eyesTraits = factory.getEyesTraits();

// Generate prompt
const prompt = factory.generateTraitPrompt('eyes', 'laser-eyes');
```

### Using Centralized Config

```typescript
import { getStyleMetadata, DEFAULT_RARITY_DISTRIBUTION } from './config/StyleConfig';

// Get style metadata
const metadata = getStyleMetadata('cyberpunk');
console.log(metadata.description); // "Sharp, angular, neon, digital..."

// Use default rarity distribution
const distribution = DEFAULT_RARITY_DISTRIBUTION;
```

### Adding a New Style

1. **Add to StyleConfig.ts:**
```typescript
export const STYLE_CONFIG: Record<string, StyleMetadata> = {
  // ... existing styles
  'new-style': {
    id: 'new-style',
    name: 'New Style',
    displayName: 'New Style',
    description: 'Description...',
    promptModifier: 'new style modifier...',
    // ...
  },
};
```

2. **Create Factory:**
```typescript
export class NewStyleFactory extends BaseStyleFactory {
  styleId = 'new-style';
  // styleName and promptModifier come from config automatically
  
  getBackgroundTraits(): Trait[] {
    // ... implement traits
  }
  // ... implement other categories
}
```

3. **Register in StyleFactory.ts:**
```typescript
this.register('new-style', new NewStyleFactory());
```

## Benefits of Centralized Approach

### 1. Single Source of Truth
- Style metadata in one place (`StyleConfig.ts`)
- No duplication or inconsistencies
- Easy to update globally

### 2. Maintainability
- Changes to style metadata don't require factory updates
- Clear separation of concerns
- Easy to understand and modify

### 3. Type Safety
- Full TypeScript support
- Validation at compile time
- Runtime validation for data integrity

### 4. Extensibility
- Add new styles without modifying core code
- Builder patterns for flexible creation
- Registry system for dynamic loading

### 5. Testability
- Each component can be tested independently
- Mock-friendly architecture
- Validation ensures correctness

## Best Practices

### 1. Always Use Centralized Config

❌ **Don't:**
```typescript
class MyFactory extends BaseStyleFactory {
  styleName = 'My Style'; // Duplicated
  promptModifier = 'my modifier'; // Duplicated
}
```

✅ **Do:**
```typescript
class MyFactory extends BaseStyleFactory {
  styleId = 'my-style';
  // styleName and promptModifier come from config automatically
}
```

### 2. Use Utility Functions

❌ **Don't:**
```typescript
// Reimplementing logic
const distribution = {
  common: Math.floor(stockLimit * 0.55),
  // ...
};
```

✅ **Do:**
```typescript
import { calculateDistributionCounts } from './utils/TraitHelpers';
const distribution = calculateDistributionCounts(stockLimit, percentages);
```

### 3. Validate Before Use

❌ **Don't:**
```typescript
const trait = traits[0]; // No validation
```

✅ **Do:**
```typescript
import { validateTrait } from './validation/TraitValidator';
const result = validateTrait(trait, 'eyes');
if (!result.isValid) {
  throw new Error(result.errors.join(', '));
}
```

## Migration Guide

If you have existing code using the old approach:

1. **Update imports:**
```typescript
// Old
import { StyleFactory } from './StyleFactory';

// New (same, but now uses centralized config)
import { StyleFactory, getStyleMetadata } from './StyleFactory';
```

2. **Use centralized utilities:**
```typescript
// Old
const distribution = this.calculateDistribution(...);

// New
import { calculateDistributionCounts } from './utils/TraitHelpers';
const distribution = calculateDistributionCounts(...);
```

3. **Access style metadata:**
```typescript
// Old
const styleName = factory.styleName;

// New (both work, but config is single source of truth)
const metadata = getStyleMetadata('cyberpunk');
const styleName = metadata.displayName;
```

---

**Last Updated:** January 2025

