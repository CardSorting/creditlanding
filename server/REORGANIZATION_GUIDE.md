# Backend Reorganization Guide

This document describes the comprehensive reorganization of the backend server to follow industry best practices.

## What Changed

### New Structure

The backend has been reorganized into a **domain-driven design** structure with clear separation of concerns:

```
server/src/
├── api/v1/              # API versioning layer
├── domains/             # Business domains (marketplace, designs, etc.)
├── infrastructure/      # Infrastructure (config, database, storage)
├── shared/              # Shared utilities, middleware, types
└── types/               # Global types
```

### Key Improvements

1. **Domain-Driven Design**: Code organized by business domain
2. **API Versioning**: Support for multiple API versions
3. **Constants**: Centralized constants instead of magic numbers
4. **Shared Layer**: Reusable utilities and middleware
5. **Infrastructure Layer**: Clear separation of infrastructure concerns
6. **Better Exports**: Index files for cleaner imports

## Migration Steps

### 1. Update Imports in Controllers

Controllers need to update imports from:
```typescript
// Old
import { AppError } from '../utils/errors';
import { ApiResponseHelper } from '../utils/response';
import { config } from '../config';

// New
import { AppError } from '../../../shared/errors';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { config } from '../../../infrastructure/config';
```

### 2. Update Imports in Services

Services need to update imports:
```typescript
// Old
import logger from '../utils/logger';
import { prisma } from './prisma';

// New
import logger from '../../../shared/utils/logger';
import { prisma } from '../../../infrastructure/database/prisma';
```

### 3. Update Imports in Validators

Validators should import from shared:
```typescript
// Old
import { z } from 'zod';

// New (if using shared validators)
import { paginationSchema } from '../../../shared/validators';
```

### 4. Update Route Imports

Routes are now domain-specific:
```typescript
// Old (in routes/api.ts)
import { CreatorController } from '../controllers/creatorController';

// New (in domains/creators/routes/index.ts)
import { CreatorController } from '../controllers/creatorController';
```

### 5. Update Main Entry Point

The main `index.ts` now imports from new locations:
```typescript
// Old
import { errorHandler } from './middleware/errorHandler';
import { config } from './config';

// New
import { errorHandler } from './shared/middleware/errorHandler';
import { config } from './infrastructure/config';
```

## Import Path Reference

### Shared Utilities
- `shared/utils/response` - ApiResponseHelper
- `shared/utils/logger` - Logger instance
- `shared/utils/pagination` - Pagination utilities
- `shared/utils/errors` - Error classes (deprecated, use shared/errors)
- `shared/errors` - Error classes (AppError, BadRequestError, etc.)
- `shared/constants` - Application constants

### Middleware
- `shared/middleware/errorHandler` - Error handling
- `shared/middleware/auth` - Authentication middleware
- `shared/middleware/validator` - Request validation
- `shared/middleware/security` - Security middleware

### Infrastructure
- `infrastructure/config` - Configuration
- `infrastructure/database/prisma` - Prisma client
- `infrastructure/database/repositories` - Repository classes
- `infrastructure/storage/backblazeService` - Storage service

### Domain Structure
Each domain follows this structure:
```
domains/{domain}/
├── controllers/    # HTTP request handlers
├── services/       # Business logic
├── validators/     # Input validation schemas
├── types/          # Domain-specific types
└── routes/         # Route definitions
```

## Constants Usage

Instead of magic numbers, use constants:
```typescript
// Old
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

// New
import { RATE_LIMITS } from '../../../shared/constants';
const limiter = rateLimit({
  windowMs: RATE_LIMITS.GEMINI_WINDOW_MS,
  max: RATE_LIMITS.GEMINI_MAX,
});
```

## Testing

Tests should mirror the source structure:
```
tests/
├── unit/
│   ├── domains/
│   ├── shared/
│   └── infrastructure/
└── integration/
```

## Next Steps

1. **Update All Imports**: Systematically update imports in all moved files
2. **Update Tests**: Move and update test files to match new structure
3. **Update Documentation**: Update API docs to reflect new structure
4. **Remove Old Files**: After verification, remove old files from root directories

## Benefits

- ✅ **Better Organization**: Code grouped by business domain
- ✅ **Easier Navigation**: Clear structure makes finding code easier
- ✅ **Scalability**: Easy to add new domains or API versions
- ✅ **Maintainability**: Clear separation of concerns
- ✅ **Testability**: Domains can be tested independently
- ✅ **Team Collaboration**: Multiple developers can work on different domains

## Questions?

Refer to the main `server/README.md` for detailed architecture documentation.

