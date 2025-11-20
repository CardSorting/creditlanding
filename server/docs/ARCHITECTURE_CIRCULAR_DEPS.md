# Architecture: Preventing Circular Dependencies

## Overview

This document outlines the architecture patterns used to prevent circular dependencies in the backend codebase. Circular dependencies can cause runtime errors like `ReferenceError: Cannot access 'X' before initialization` and make the codebase harder to maintain.

## Dependency Hierarchy

The codebase follows a strict dependency hierarchy to prevent circular dependencies:

```
┌─────────────────────────────────────────┐
│         Application Layer                │
│  (index.ts, routes, controllers)        │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│         Domain Layer                    │
│  (services, domain logic)               │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      Infrastructure Layer                │
│  (config, database, storage)           │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│         Shared Utilities                │
│  (logger, cors, errors, utils)          │
└─────────────────────────────────────────┘
```

### Key Rules

1. **Infrastructure Layer** (config, database)
   - ✅ Can import from shared/utils ONLY if those utils don't import logger
   - ❌ MUST NOT import logger or anything that imports logger
   - ✅ Can read environment variables directly

2. **Shared Utilities** (logger, cors, errors)
   - ✅ Logger: Reads environment variables directly (no config import at init)
   - ✅ CORS: Can import config, but MUST NOT import logger
   - ✅ Other utils: Can import logger freely

3. **Application Layer** (index.ts, routes)
   - ✅ Can import everything
   - ✅ Responsible for initializing and syncing modules

## Critical Modules

### Logger (`shared/utils/logger.ts`)

**Problem:** Logger needs config, but config imports cors, which would import logger → circular dependency.

**Solution:** Logger reads environment variables directly at initialization, then syncs with config after initialization.

```typescript
// ✅ CORRECT: Read env vars directly
const getLoggerConfig = () => {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const logLevel = process.env.LOG_LEVEL || (nodeEnv === 'production' ? 'info' : 'debug');
  return { nodeEnv, level: logLevel };
};

// ❌ WRONG: Import config at module initialization
import { config } from '../../infrastructure/config'; // This causes circular dependency!
```

**Sync Pattern:**
```typescript
// In index.ts, after config is loaded:
import logger, { syncLoggerConfig } from './shared/utils/logger';
syncLoggerConfig(); // Syncs logger with config after initialization
```

### Config (`infrastructure/config/index.ts`)

**Problem:** Config imports `parseCorsOrigins` from `shared/utils/cors`, which must not import logger.

**Solution:** CORS utilities use `console` instead of logger for initialization logging.

```typescript
// ✅ CORRECT: Use console in cors.ts
console.warn('CORS Security Warning:', message);

// ❌ WRONG: Import logger in cors.ts
import logger from './logger'; // This creates circular dependency!
```

### CORS Utilities (`shared/utils/cors.ts`)

**Rules:**
- ✅ Can import config
- ❌ MUST NOT import logger (use console instead)
- ✅ Can be imported by config

## Patterns to Prevent Circular Dependencies

### 1. Lazy Loading

Use dynamic imports for optional dependencies:

```typescript
// ✅ CORRECT: Lazy import
export const syncLoggerConfig = () => {
  import('../../infrastructure/config').then(({ config }) => {
    // Use config after it's loaded
  });
};

// ❌ WRONG: Top-level import
import { config } from '../../infrastructure/config'; // Loads immediately
```

### 2. Environment Variables First

For core modules like logger, read environment variables directly:

```typescript
// ✅ CORRECT: Read env vars directly
const nodeEnv = process.env.NODE_ENV || 'development';

// ❌ WRONG: Import config at module init
import { config } from '../config';
const nodeEnv = config.nodeEnv; // Circular dependency risk
```

### 3. Sync After Initialization

Initialize modules independently, then sync them:

```typescript
// Module A (logger.ts)
export const syncWithConfig = () => {
  // Dynamically import and sync after init
};

// Module B (index.ts)
import logger, { syncWithConfig } from './logger';
import { config } from './config';

syncWithConfig(); // Sync after both are loaded
```

### 4. Console for Initialization

Use console for logging during module initialization:

```typescript
// ✅ CORRECT: Use console during init
console.warn('Initialization warning');

// ❌ WRONG: Use logger during init (if logger imports this module)
logger.warn('Initialization warning'); // Circular dependency!
```

## Detection Tools

### Static Analysis Script

Run the circular dependency checker:

```bash
npm run check:circular
```

This script:
- Scans all TypeScript files
- Builds a dependency graph
- Detects circular dependencies
- Checks critical modules for problematic imports

### Runtime Guard (Development Only)

Use the circular dependency guard in development:

```typescript
import { trackModuleImport } from './shared/utils/circularDependencyGuard';

trackModuleImport(__filename, 'config');
```

## Common Pitfalls

### ❌ Pitfall 1: Logger Importing Config

```typescript
// logger.ts
import { config } from '../config'; // ❌ WRONG!
```

**Fix:** Read environment variables directly, sync later.

### ❌ Pitfall 2: Config Importing Logger-Dependent Module

```typescript
// config.ts
import { someUtil } from '../shared/utils/someUtil'; // ❌ WRONG if someUtil imports logger!
```

**Fix:** Ensure utilities imported by config don't import logger.

### ❌ Pitfall 3: Utility Importing Both Config and Logger

```typescript
// cors.ts
import { config } from '../config';
import logger from './logger'; // ❌ WRONG if config imports cors!
```

**Fix:** Use console instead of logger in utilities imported by config.

## Testing

After making changes, verify:

1. **Build succeeds:**
   ```bash
   npm run server:build
   ```

2. **No circular dependencies:**
   ```bash
   npm run check:circular
   ```

3. **Application starts:**
   ```bash
   npm run server:start
   ```

4. **No initialization errors in logs**

## Summary

- ✅ Logger reads env vars directly, syncs with config after init
- ✅ Config can import utilities that don't import logger
- ✅ CORS utilities use console instead of logger
- ✅ Application layer coordinates module initialization
- ✅ Use lazy loading for optional dependencies
- ✅ Run `npm run check:circular` regularly

Following these patterns ensures a maintainable codebase free of circular dependencies.

