# Style Factory Architecture

> **Industry-standard, centralized architecture** for maintainable trait generation system

## Architecture Principles

### 1. Single Source of Truth (SSOT)

**Centralized Configuration:**
- All style metadata in `config/StyleConfig.ts`
- No duplication across factories
- Single place to update style information

**Benefits:**
- Consistency across the system
- Easy to maintain and update
- Reduced risk of inconsistencies

### 2. Separation of Concerns

**Layered Architecture:**
```
┌─────────────────────────────────────┐
│     Configuration Layer              │
│  (StyleConfig.ts - SSOT)            │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│     Registry Layer                   │
│  (TraitRegistry.ts)                 │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│     Factory Layer                    │
│  (StyleFactory.ts)                   │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│     Implementation Layer             │
│  (StyleFactory implementations)      │
└─────────────────────────────────────┘
```

### 3. Dependency Inversion

**High-level modules don't depend on low-level modules:**
- Services depend on `StyleFactory` interface, not implementations
- Configuration drives behavior, not hardcoded values
- Easy to swap implementations

### 4. Open/Closed Principle

**Open for extension, closed for modification:**
- Add new styles without modifying core code
- Extend functionality through configuration
- No need to change existing factories

## Component Responsibilities

### Configuration Layer (`config/`)

**Responsibility:** Single source of truth for all style metadata

```typescript
// StyleConfig.ts
export const STYLE_CONFIG: Record<string, StyleMetadata> = {
  cyberpunk: { /* metadata */ },
  // ...
};
```

**Key Functions:**
- `getStyleMetadata(styleId)` - Get style metadata
- `getAvailableStyleIds()` - Get all style IDs
- `DEFAULT_RARITY_DISTRIBUTION` - Default rarity settings

### Registry Layer (`registry/`)

**Responsibility:** Centralized trait storage and retrieval

```typescript
// TraitRegistry.ts
traitRegistry.register(styleId, traitSet);
const traits = traitRegistry.getTraits(styleId, 'eyes');
```

**Key Functions:**
- Store trait definitions
- Retrieve traits by category/rarity
- Validate trait existence

### Validation Layer (`validation/`)

**Responsibility:** Validate traits and configurations

```typescript
// TraitValidator.ts
const result = validateTrait(trait, 'eyes');
const setResult = validateTraitSet(traitSet);
```

**Key Functions:**
- Validate trait definitions
- Validate rarity distributions
- Provide error messages

### Builder Layer (`builders/`)

**Responsibility:** Type-safe construction of traits and factories

```typescript
// TraitBuilder.ts
const trait = createTrait()
  .id('laser-eyes')
  .rarity('rare')
  .prompt('...')
  .build('eyes');
```

**Key Functions:**
- Fluent API for trait creation
- Validation during build
- Type safety

### Utility Layer (`utils/`)

**Responsibility:** Shared utility functions

```typescript
// TraitHelpers.ts
const counts = calculateDistributionCounts(1000, distribution);
const key = getCombinationKey(combination);
const trait = weightedRandomSelect(traits);
```

**Key Functions:**
- Distribution calculations
- Combination key generation
- Weighted selection algorithms

## Data Flow

### Trait Generation Flow

```
1. Request → DropTraitGenerationService
   ↓
2. StyleFactory.create(styleId)
   ↓
3. BaseStyleFactory.getTraitsByCategory()
   ↓
4. Factory Implementation (e.g., CyberpunkStyleFactory)
   ↓
5. Trait Registry (optional, if traits are registered)
   ↓
6. Return Traits
   ↓
7. Generate Combinations
   ↓
8. Apply Traits via Nano Banana Pro
```

### Configuration Access Flow

```
1. Factory needs styleName
   ↓
2. BaseStyleFactory.metadata getter
   ↓
3. getStyleMetadata(styleId)
   ↓
4. STYLE_CONFIG[styleId]
   ↓
5. Return metadata
```

## Best Practices

### ✅ DO

1. **Use centralized config:**
```typescript
// ✅ Good
const metadata = getStyleMetadata('cyberpunk');
const styleName = metadata.displayName;
```

2. **Use utility functions:**
```typescript
// ✅ Good
import { calculateDistributionCounts } from './utils/TraitHelpers';
const counts = calculateDistributionCounts(stockLimit, distribution);
```

3. **Validate before use:**
```typescript
// ✅ Good
const result = validateTrait(trait, 'eyes');
if (!result.isValid) {
  throw new Error(result.errors.join(', '));
}
```

### ❌ DON'T

1. **Don't duplicate configuration:**
```typescript
// ❌ Bad
class MyFactory extends BaseStyleFactory {
  styleName = 'My Style'; // Duplicated from config
  promptModifier = '...'; // Duplicated from config
}
```

2. **Don't reimplement utilities:**
```typescript
// ❌ Bad
const distribution = {
  common: Math.floor(stockLimit * 0.55), // Reimplemented
  // ...
};
```

3. **Don't skip validation:**
```typescript
// ❌ Bad
const trait = traits[0]; // No validation
```

## Adding a New Style

### Step 1: Add to Configuration

```typescript
// config/StyleConfig.ts
export const STYLE_CONFIG: Record<string, StyleMetadata> = {
  // ... existing styles
  'new-style': {
    id: 'new-style',
    name: 'New Style',
    displayName: 'New Style',
    description: 'Description...',
    promptModifier: 'new style modifier...',
    characteristics: ['...'],
    colorPalette: ['...'],
    renderingTechnique: '...',
  },
};
```

### Step 2: Create Factory

```typescript
// styles/NewStyleFactory.ts
export class NewStyleFactory extends BaseStyleFactory {
  styleId = 'new-style';
  // styleName and promptModifier come from config automatically
  
  getBackgroundTraits(): Trait[] {
    // Implement traits
  }
  // ... implement other categories
}
```

### Step 3: Register Factory

```typescript
// StyleFactory.ts
this.register('new-style', new NewStyleFactory());
```

## Testing Strategy

### Unit Tests

```typescript
// Test configuration
describe('StyleConfig', () => {
  it('should return metadata for valid style', () => {
    const metadata = getStyleMetadata('cyberpunk');
    expect(metadata.id).toBe('cyberpunk');
  });
});

// Test factory
describe('CyberpunkStyleFactory', () => {
  it('should get traits from config', () => {
    const factory = new CyberpunkStyleFactory();
    expect(factory.styleName).toBe('Cyberpunk'); // From config
  });
});
```

### Integration Tests

```typescript
// Test full flow
describe('Trait Generation', () => {
  it('should generate traits using centralized config', async () => {
    const factory = StyleFactory.create('cyberpunk');
    const traits = factory.getEyesTraits();
    expect(traits.length).toBeGreaterThan(0);
  });
});
```

## Performance Considerations

### Caching

- Style metadata is cached in memory
- Factory instances are reused
- Trait registry uses Map for O(1) lookups

### Lazy Initialization

- Factories initialized on first use
- Configuration loaded once
- No upfront cost

## Maintenance

### Updating Style Metadata

1. Update `config/StyleConfig.ts`
2. All factories automatically use new metadata
3. No need to update individual factories

### Adding New Trait Categories

1. Update `TRAIT_CATEGORIES` in `StyleConfig.ts`
2. Update `BaseStyleFactory.getTraitsByCategory()`
3. Implement in all factories

### Changing Rarity Distribution

1. Update `RARITY_TIERS` in `StyleConfig.ts`
2. Update `DEFAULT_RARITY_DISTRIBUTION`
3. All services automatically use new distribution

---

**Last Updated:** January 2025

