# GALX Backend Server

Enterprise-grade Node.js/Express backend API with TypeScript, following industry best practices.

## Project Structure

```
server/src/
├── api/                    # API versioning layer
│   └── v1/                # Version 1 API routes
│       └── routes.ts      # Aggregates all domain routes
│
├── domains/              # Domain-driven design structure
│   ├── admin/            # Admin domain
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── validators/
│   ├── content/          # Content domain (testimonials, FAQ, pricing)
│   ├── creators/         # Creators domain
│   ├── designs/          # Designs domain (public & user designs)
│   ├── gemini/           # Gemini AI integration domain
│   ├── health/           # Health check domain
│   ├── knowledge-base/   # Knowledge base domain
│   └── marketplace/      # Marketplace domain (listings, purchases, credits)
│
├── infrastructure/       # Infrastructure layer
│   ├── config/           # Configuration management
│   ├── database/        # Database layer (Prisma, repositories)
│   └── storage/         # Storage services (Backblaze)
│
├── shared/              # Shared utilities and common code
│   ├── constants/       # Application-wide constants
│   ├── errors/         # Custom error classes
│   ├── middleware/     # Shared middleware
│   ├── types/          # Shared TypeScript types
│   ├── utils/          # Shared utility functions
│   └── validators/     # Shared validation schemas
│
├── types/               # Global type definitions
│   └── auth.ts          # Authentication types
│
├── routes/              # Main API router
│   └── api.ts           # Routes all API versions
│
└── index.ts             # Application entry point
```

## Architecture Principles

### Domain-Driven Design (DDD)
- Each domain is self-contained with its own controllers, services, validators, and routes
- Domains can be independently developed and tested
- Clear boundaries between business domains

### Separation of Concerns
- **Controllers**: Handle HTTP requests/responses, input validation
- **Services**: Business logic and orchestration
- **Repositories**: Data access layer
- **Validators**: Input validation schemas (Zod)
- **Routes**: Route definitions grouped by domain

### Infrastructure Layer
- Configuration management
- Database connections and repositories
- External service integrations (storage, AI, etc.)

### Shared Layer
- Reusable utilities, middleware, and types
- Common error classes
- Shared validation schemas
- Application constants

## API Versioning

The API supports versioning through URL paths:
- `/api/v1/*` - Version 1 endpoints
- `/api/*` - Defaults to v1 for backward compatibility

## Key Features

- ✅ TypeScript for type safety
- ✅ Express.js web framework
- ✅ Prisma ORM for database access
- ✅ Zod for schema validation
- ✅ Winston for structured logging
- ✅ Helmet for security headers
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Request ID tracking
- ✅ Error handling middleware
- ✅ Graceful shutdown
- ✅ Domain-driven organization

## Development

### Start Development Server
```bash
npm run server:dev
```

### Build for Production
```bash
npm run server:build
npm run server:start
```

### Database Migrations
```bash
npm run prisma:migrate:dev
npm run prisma:generate
```

## Environment Variables

See `.env.example` for required environment variables:
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production/test)
- `DATABASE_URL` - PostgreSQL connection string
- `GEMINI_API_KEY` - Google Gemini API key
- `STACK_SECRET_SERVER_KEY` - Auth server secret
- `CORS_ORIGIN` - Allowed CORS origins (comma-separated for multiple origins, or `*` for development only)
  - **Production**: Must specify explicit origins. Example: `https://galx.ai,https://www.galx.ai`
  - **Development**: Can use `*` for all origins or specific origins like `http://localhost:5173`
  - Wildcard (`*`) is **not allowed** in production for security reasons
  - Origins are automatically validated and normalized (trailing slashes removed)
- `CORS_CREDENTIALS` - Enable CORS credentials (set to `true` or `false`, default: `false`)
  - **Security Note**: When `true`, wildcard origins are not allowed even in development
- And more...

### CORS Security Features

The CORS implementation includes:
- ✅ **Centralized Configuration**: All CORS logic in dedicated modules
- ✅ **Origin Validation**: Validates and normalizes all origins with URL format checking
- ✅ **Pattern Matching**: Supports wildcard subdomain patterns (e.g., `*.galx.ai`)
- ✅ **Environment-Aware**: Stricter validation in production
- ✅ **Security Logging**: Logs rejected origins in production for monitoring
- ✅ **Metrics Collection**: Tracks CORS requests, rejections, and top rejected origins
- ✅ **Preflight Caching**: 24-hour cache for preflight requests (reduces overhead)
- ✅ **HTTPS Enforcement**: Production origins must use HTTPS (except localhost)
- ✅ **Wildcard Protection**: Prevents insecure wildcard usage with credentials
- ✅ **Health Check Endpoint**: `/api/cors/health` for monitoring (development only)
- ✅ **Type Safety**: Full TypeScript types for CORS configuration

### CORS Architecture

The CORS system is organized into:
- **Constants** (`shared/constants/cors.ts`): All CORS-related constants
- **Types** (`shared/types/cors.ts`): TypeScript type definitions
- **Utilities** (`shared/utils/cors.ts`): Core validation and parsing logic
- **Middleware** (`shared/middleware/cors.ts`): Express middleware setup

### CORS Health Check

In development, you can check CORS metrics at:
```
GET /api/cors/health
```

Returns configuration summary and request metrics including:
- Total/allowed/rejected request counts
- Rejection rate percentage
- Top rejected origins
- Last rejected origin timestamp

## Testing Structure

```
tests/
├── unit/           # Unit tests
├── integration/    # Integration tests
└── fixtures/       # Test fixtures and mocks
```

## Best Practices

1. **Domain Organization**: Keep related code together in domain folders
2. **Type Safety**: Use TypeScript types throughout
3. **Validation**: Validate all inputs using Zod schemas
4. **Error Handling**: Use custom error classes from `shared/errors`
5. **Logging**: Use structured logging with Winston
6. **Constants**: Extract magic numbers/strings to `shared/constants`
7. **Middleware**: Reusable middleware in `shared/middleware`
8. **API Versioning**: Add new versions in `api/v2/` when needed

## Contributing

When adding new features:
1. Identify the domain (or create a new one)
2. Add controllers, services, validators in the domain folder
3. Create routes in the domain's routes folder
4. Register routes in `api/v1/routes.ts`
5. Add tests in the appropriate test directory

