# Avatar Generation - Centralized Architecture

This directory contains the **centralized, single source of truth** components for avatar generation operations.

## Architecture Principles

- **Single Source of Truth**: Each concern has exactly one authoritative implementation
- **DRY (Don't Repeat Yourself)**: No code duplication
- **Clear Separation of Concerns**: Each module has a single, well-defined responsibility
- **Maintainability**: Changes are localized to their respective modules

## Module Structure

### Core Components

#### 1. `operationPipeline.ts` - Operation Pipeline Pattern
**Single Source of Truth for:** Operation execution flow

Unified pipeline pattern for executing operations through stages with consistent error handling, metrics, and logging.

```typescript
import { OperationPipeline } from './avatarGeneration';

const stages = [
  OperationPipeline.createProtectedStage('fetch-base', fetchBaseAvatar),
  OperationPipeline.createProtectedStage('apply-traits', applyTraits),
  OperationPipeline.createSimpleStage('save-result', saveResult),
];

const result = await OperationPipeline.executePipeline(stages, input, context);
```

**Benefits:**
- Consistent operation execution pattern
- Built-in error handling and recovery
- Automatic metrics tracking
- Clear, composable flow

#### 2. `traitApplicationHandler.ts` - Trait Application
**Single Source of Truth for:** Trait application operations

Unified handler for all trait application operations, integrating with retry logic, circuit breaker, and metrics.

```typescript
import { TraitApplicationHandler } from './avatarGeneration';

const result = await TraitApplicationHandler.applyTrait({
  imageUrl,
  prompt,
  maskUrl,
  tokenNumber,
  category,
  listingId,
});
```

**Benefits:**
- Single method for all trait applications
- Automatic retry, circuit breaker, and timeout handling
- Centralized API output parsing
- Consistent error handling

#### 3. `databaseOperations.ts` - Database Operations
**Single Source of Truth for:** All database interactions

All database operations for avatar generation in one centralized location.

```typescript
import { AvatarGenerationDatabaseOperations } from './avatarGeneration';

// Store single avatar
await AvatarGenerationDatabaseOperations.storeAvatar(listingId, avatar, client);

// Store batch of avatars
await AvatarGenerationDatabaseOperations.storeAvatarsBatch(listingId, avatars, client);

// Get count
const count = await AvatarGenerationDatabaseOperations.getGeneratedAvatarCount(listingId, client);

// Acquire job lock
const locked = await AvatarGenerationDatabaseOperations.acquireJobLock(listingId, client);
```

**Benefits:**
- All database queries in one place
- Consistent query patterns
- Easy to optimize and maintain
- Single point for schema changes

#### 4. `progressTracker.ts` - Progress Tracking
**Single Source of Truth for:** Progress tracking and status updates

Unified progress tracking with standardized stages and calculations.

```typescript
import { ProgressTracker } from './avatarGeneration';

// Update progress
await ProgressTracker.updateProgress({
  listingId,
  status: 'generating',
  progress: 50,
  client,
});

// Calculate stage progress
const progress = ProgressTracker.calculateStageProgress({
  name: 'avatar-generation',
  startPercent: ProgressTracker.STAGES.AVATAR_GENERATION.start,
  endPercent: ProgressTracker.STAGES.AVATAR_GENERATION.end,
  current: 50,
  total: 100,
});
```

**Benefits:**
- Consistent progress calculation
- Standardized progress stages
- Single source for progress logic
- Easy to extend with new stages

## Integration with Existing Services

All existing services now use these centralized components:

### Before (Scattered Logic)
```typescript
// In dropTraitGenerationService.ts
private static async storeAvatar(...) { /* implementation */ }
private static async updateProgress(...) { /* implementation */ }
private static async acquireLock(...) { /* implementation */ }

// In dropAvatarGenerationService.ts
private static async applyTrait(...) { /* implementation */ }
```

### After (Centralized)
```typescript
// In dropTraitGenerationService.ts
import { AvatarGenerationDatabaseOperations, ProgressTracker } from './avatarGeneration';

await AvatarGenerationDatabaseOperations.storeAvatar(...);
await ProgressTracker.updateProgress(...);
await AvatarGenerationDatabaseOperations.acquireJobLock(...);

// In dropAvatarGenerationService.ts
import { TraitApplicationHandler } from './avatarGeneration';

await TraitApplicationHandler.applyTrait(...);
```

## Benefits of Centralization

1. **Maintainability**: Changes to database queries, progress tracking, or trait application logic only need to be made in one place
2. **Consistency**: All operations follow the same patterns and conventions
3. **Testability**: Each component can be tested in isolation
4. **Reusability**: Components can be easily reused across different services
5. **Clarity**: Clear separation of concerns makes the codebase easier to understand
6. **Performance**: Centralized operations can be optimized once and benefit everywhere

## Migration Path

All deprecated methods have been marked with `@deprecated` annotations and point to the new centralized implementations. The old methods are kept for backwards compatibility but should not be used in new code.

## Example: Adding a New Database Operation

Instead of adding a new method to `dropTraitGenerationService.ts`:

```typescript
// ❌ Don't do this
private static async myNewOperation(...) {
  // implementation
}
```

Add it to the centralized operations:

```typescript
// ✅ Do this
// In databaseOperations.ts
export class AvatarGenerationDatabaseOperations {
  static async myNewOperation(...) {
    // implementation
  }
}
```

Now it's available everywhere and follows the same patterns!
