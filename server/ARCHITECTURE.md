# Backend Architecture Documentation

## 🎯 Overview

This backend follows **industry-standard best practices** for Node.js/Express/TypeScript applications, implementing:

- **Domain-Driven Design (DDD)** for business logic organization
- **Clean Architecture** principles for separation of concerns
- **SOLID** principles for maintainable code
- **API Versioning** for backward compatibility
- **Type Safety** with comprehensive TypeScript usage
- **Test Infrastructure** for quality assurance

## 📐 Architecture Layers

```
┌─────────────────────────────────────────┐
│           API Layer (api/)              │  ← API Versioning
├─────────────────────────────────────────┤
│        Domain Layer (domains/)          │  ← Business Logic
├─────────────────────────────────────────┤
│     Infrastructure Layer (infra/)       │  ← External Services
├─────────────────────────────────────────┤
│        Shared Layer (shared/)           │  ← Reusable Code
└─────────────────────────────────────────┘
```

### Layer Responsibilities

1. **API Layer**: Route aggregation, versioning, API contracts
2. **Domain Layer**: Business logic, domain models, use cases
3. **Infrastructure Layer**: Database, storage, external APIs
4. **Shared Layer**: Utilities, middleware, common types

## 🏛️ Domain Structure

Each domain follows this structure:

```
domains/{domain}/
├── controllers/     # HTTP request handlers
├── services/        # Business logic
├── dto/            # Data Transfer Objects
├── validators/      # Input validation
├── types/          # Domain-specific types
├── routes/         # Route definitions
└── index.ts        # Barrel export
```

### Domain Responsibilities

- **Controllers**: Handle HTTP requests/responses, delegate to services
- **Services**: Implement business logic, orchestrate operations
- **DTOs**: Type-safe data transfer with validation
- **Validators**: Input validation schemas (Zod)
- **Routes**: Route definitions grouped by domain

## 🔧 Key Components

### 1. DTOs (Data Transfer Objects)

**Purpose**: Type-safe request/response objects with validation

**Location**: `shared/dto/` (base) and `domains/*/dto/` (domain-specific)

**Example**:
```typescript
export class CreateListingDTO extends RequestDTO {
  schema = z.object({
    designSetId: z.string().uuid(),
    title: z.string().min(1).max(255),
    priceCredits: z.number().int().positive(),
  });
}

// Usage
const dto = CreateListingDTO.validate(req.body);
```

### 2. Service Interfaces

**Purpose**: Define contracts for services

**Location**: `shared/interfaces/`

**Interfaces**:
- `IService` - Base service contract
- `IRepository<T>` - Data access pattern
- `IPaginatedService<T>` - Pagination support

**Example**:
```typescript
export class ListingService implements IService, IPaginatedService<Listing> {
  async initialize() { /* ... */ }
  async findMany(params) { /* ... */ }
}
```

### 3. Constants

**Purpose**: Centralized application constants

**Location**: `shared/constants/`

**Categories**:
- `API_VERSIONS` - API version identifiers
- `HTTP_STATUS` - HTTP status codes
- `ERROR_CODES` - Error code constants
- `RATE_LIMITS` - Rate limiting configuration
- `REQUEST_LIMITS` - Request size limits
- `PAGINATION` - Pagination defaults
- `USER_ROLES` - User role types

### 4. Error Handling

**Purpose**: Consistent error handling across the application

**Location**: `shared/errors/`

**Error Classes**:
- `AppError` - Base error class
- `BadRequestError` - 400 errors
- `UnauthorizedError` - 401 errors
- `ForbiddenError` - 403 errors
- `NotFoundError` - 404 errors
- `ConflictError` - 409 errors
- `ValidationError` - 422 errors
- `InternalServerError` - 500 errors

### 5. Middleware

**Purpose**: Reusable request/response processing

**Location**: `shared/middleware/`

**Middleware**:
- `errorHandler` - Global error handling
- `auth` - Authentication & authorization
- `validator` - Request validation
- `security` - Security headers & validation
- `logger` - Request logging
- `requestId` - Request ID tracking
- `requestContext` - Context propagation

### 6. Test Infrastructure

**Purpose**: Testing utilities and helpers

**Location**: `tests/`

**Components**:
- `utils/test-helpers.ts` - Mock creators
- `utils/fixtures.ts` - Test data
- `setup.ts` - Test configuration

## 📦 Import Patterns

### Using Barrel Exports (Recommended)

```typescript
// Single import from shared
import { 
  AppError, 
  BadRequestError,
  ApiResponseHelper,
  config,
  logger,
  RATE_LIMITS 
} from '../../../shared';
```

### Domain Imports

```typescript
// Domain-specific imports
import { ListingService } from '../services/listingService';
import { CreateListingDTO } from '../dto';
import { validate } from '../../../shared/middleware/validator';
```

### Infrastructure Imports

```typescript
// Infrastructure imports
import { config } from '../../../infrastructure/config';
import { prisma } from '../../../infrastructure/database/prisma';
```

## 🔄 Request Flow

```
HTTP Request
    ↓
Middleware Stack
    ↓
Route Handler (api/v1/routes.ts)
    ↓
Domain Route (domains/*/routes/index.ts)
    ↓
Controller (domains/*/controllers/)
    ↓
Service (domains/*/services/)
    ↓
Repository (infrastructure/database/repositories/)
    ↓
Database (Prisma)
```

## 🧪 Testing Strategy

### Unit Tests
- Test individual services, controllers, utilities
- Mock dependencies
- Location: `tests/unit/`

### Integration Tests
- Test API endpoints end-to-end
- Use test database
- Location: `tests/integration/`

### Test Utilities
```typescript
import { 
  createMockRequest, 
  createMockResponse, 
  createMockUser 
} from '../../tests/utils';

const req = createMockRequest({ user: createMockUser() });
const res = createMockResponse();
```

## 📋 Code Organization Principles

1. **Single Responsibility**: Each file/class has one responsibility
2. **Dependency Inversion**: Depend on abstractions (interfaces)
3. **Don't Repeat Yourself**: Use shared utilities
4. **Separation of Concerns**: Clear boundaries between layers
5. **Domain-Driven**: Organize by business domain
6. **Type Safety**: Use TypeScript types throughout

## 🚀 Adding New Features

### 1. New Domain

```
domains/new-domain/
├── controllers/
│   └── newDomainController.ts
├── services/
│   └── newDomainService.ts
├── dto/
│   └── newDomain.dto.ts
├── validators/
│   └── index.ts
├── routes/
│   └── index.ts
└── index.ts
```

### 2. Register Routes

Add to `api/v1/routes.ts`:
```typescript
import newDomainRoutes from '../../domains/new-domain/routes';
router.use(newDomainRoutes);
```

### 3. Add DTOs

Create domain-specific DTOs:
```typescript
export class CreateNewDomainDTO extends RequestDTO {
  schema = z.object({ /* ... */ });
}
```

## 📚 Documentation Files

- `README.md` - Quick start guide
- `ARCHITECTURE.md` - This file (architecture overview)
- `REORGANIZATION_GUIDE.md` - Migration guide
- `STRUCTURE_SUMMARY.md` - Structure summary
- `IMPROVEMENTS_SUMMARY.md` - Recent improvements
- `FINAL_STRUCTURE.md` - Complete structure reference

## ✅ Best Practices Checklist

- ✅ Domain-driven design
- ✅ API versioning
- ✅ Type-safe DTOs
- ✅ Service interfaces
- ✅ Centralized constants
- ✅ Comprehensive error handling
- ✅ Request validation
- ✅ Security middleware
- ✅ Logging & monitoring
- ✅ Test infrastructure
- ✅ Clean imports
- ✅ Documentation

## 🎓 References

- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [RESTful API Design](https://restfulapi.net/)
- [TypeScript Best Practices](https://typescript-eslint.io/rules/)

---

**This architecture provides a solid foundation for building scalable, maintainable backend applications.**

