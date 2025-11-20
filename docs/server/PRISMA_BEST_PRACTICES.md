# Prisma Best Practices Guide

This guide documents the best practices implemented in our Prisma setup and provides guidance for maintaining high-quality database operations.

## Table of Contents

1. [Schema Design](#schema-design)
2. [Connection Management](#connection-management)
3. [Error Handling](#error-handling)
4. [Repository Pattern](#repository-pattern)
5. [Query Optimization](#query-optimization)
6. [Middleware](#middleware)
7. [Testing](#testing)
8. [Security](#security)

---

## Schema Design

### Use Enums for Fixed Value Sets

✅ **Good:**
```prisma
enum TransactionType {
  purchase_debit
  sale_credit
  credit_grant
  refund
}

model CreditTransaction {
  type TransactionType
}
```

❌ **Avoid:**
```prisma
model CreditTransaction {
  type String // Allows any value
}
```

### Proper Indexing

Always add indexes for:
- Foreign keys
- Fields used in WHERE clauses
- Fields used in ORDER BY
- Composite indexes for common query patterns

```prisma
model UserDesign {
  userId String
  designSetId String
  createdAt DateTime
  
  @@index([userId])
  @@index([createdAt(sort: Desc)])
  @@index([userId, designSetId]) // Composite for common queries
}
```

### Naming Conventions

- Models: PascalCase (singular) - `UserDesign`, `CreditWallet`
- Fields: camelCase - `userId`, `createdAt`
- Database tables: snake_case via `@@map("user_designs")`
- Database columns: snake_case via `@map("user_id")`

### Timestamps

Always include `createdAt` and `updatedAt` fields:

```prisma
model Example {
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## Connection Management

### Singleton Pattern

We use a singleton pattern to prevent multiple Prisma instances:

```typescript
// services/prisma.ts
export const prisma = globalThis.prisma ?? createPrismaClient();

if (config.nodeEnv !== 'production') {
  globalThis.prisma = prisma;
}
```

### Connection Pooling

For production environments, configure connection pooling in your `DATABASE_URL`:

```env
# Example with connection pooling
DATABASE_URL="postgresql://user:password@host:5432/db?connection_limit=20&pool_timeout=10"
```

Recommended pool sizes:
- Development: 5-10 connections
- Production: 10-20 connections per instance
- Serverless: Use connection pooling services (PgBouncer, Neon)

### Graceful Shutdown

Always disconnect Prisma on application shutdown:

```typescript
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
```

---

## Error Handling

### Use Typed Error Handlers

We provide comprehensive error handling utilities:

```typescript
import { handlePrismaError, withErrorHandling } from '../utils/prismaErrors';

// Wrap operations
async function getUser(id: string) {
  return withErrorHandling(async () => {
    return await prisma.user.findUnique({ where: { id } });
  }, 'User');
}

// Or catch and handle
try {
  await prisma.user.create({ data: newUser });
} catch (error) {
  const dbError = handlePrismaError(error, 'User');
  // dbError is now a typed DatabaseError
  console.error(dbError.code, dbError.statusCode);
}
```

### Custom Error Types

Available error types:
- `RecordNotFoundError` (404)
- `UniqueConstraintError` (409)
- `ForeignKeyConstraintError` (400)
- `ValidationError` (400)
- `DatabaseError` (generic)

---

## Repository Pattern

### Use BaseRepository

Extend `BaseRepository` for type-safe database operations:

```typescript
import { BaseRepository } from './BaseRepository';
import { Prisma } from '@prisma/client';

export class UserDesignRepository extends BaseRepository<
  'userDesign',
  Prisma.UserDesignWhereInput,
  Prisma.UserDesignCreateInput,
  Prisma.UserDesignUpdateInput
> {
  constructor() {
    super('userDesign');
  }

  // Add custom methods
  async getByUserId(userId: string) {
    return this.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
```

### Benefits of Repository Pattern

1. **Separation of Concerns**: Business logic separate from data access
2. **Testability**: Easy to mock repositories for testing
3. **Error Handling**: Built-in error handling in base repository
4. **Type Safety**: Full TypeScript type inference
5. **Consistency**: Standardized data access patterns

---

## Query Optimization

### Use Select for Specific Fields

✅ **Good:**
```typescript
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
  }
});
```

❌ **Avoid:**
```typescript
const users = await prisma.user.findMany(); // Returns all fields
```

### Pagination

Always paginate large datasets:

```typescript
const page = 1;
const pageSize = 20;

const [data, total] = await Promise.all([
  prisma.listing.findMany({
    skip: (page - 1) * pageSize,
    take: pageSize,
  }),
  prisma.listing.count(),
]);
```

Or use the repository's built-in pagination:

```typescript
const result = await repository.findManyPaginated({
  where: { status: 'active' },
  page: 1,
  pageSize: 20,
});
```

### Batch Operations

Use batch operations for multiple records:

```typescript
// Create many
await prisma.user.createMany({
  data: users,
  skipDuplicates: true,
});

// Update many
await prisma.user.updateMany({
  where: { status: 'pending' },
  data: { status: 'active' },
});
```

### Avoid N+1 Queries

✅ **Good:**
```typescript
const listings = await prisma.listing.findMany({
  include: {
    purchases: true,
  },
});
```

❌ **Avoid:**
```typescript
const listings = await prisma.listing.findMany();
for (const listing of listings) {
  const purchases = await prisma.purchase.findMany({
    where: { listingId: listing.id }
  });
}
```

---

## Middleware

### Query Logging

We automatically log slow queries (>1000ms):

```typescript
client.$use(async (params, next) => {
  const before = Date.now();
  const result = await next(params);
  const after = Date.now();
  
  if (after - before > 1000) {
    logger.warn('Slow Query', {
      model: params.model,
      action: params.action,
      duration: `${after - before}ms`,
    });
  }
  
  return result;
});
```

### Custom Middleware

Add your own middleware for cross-cutting concerns:

```typescript
// Soft delete middleware
client.$use(async (params, next) => {
  if (params.action === 'delete') {
    params.action = 'update';
    params.args.data = { deletedAt: new Date() };
  }
  return next(params);
});
```

---

## Testing

### Mock Prisma Client

Use `jest-mock-extended` for testing:

```bash
npm install --save-dev jest-mock-extended
```

```typescript
import { mockDeep } from 'jest-mock-extended';
import { PrismaClient } from '@prisma/client';

const prismaMock = mockDeep<PrismaClient>();

test('should create user', async () => {
  prismaMock.user.create.mockResolvedValue({
    id: '1',
    name: 'Test',
  });
  
  const user = await userService.create({ name: 'Test' });
  expect(user.name).toBe('Test');
});
```

### Test Database

For integration tests, use a separate test database:

```env
# .env.test
DATABASE_URL="postgresql://user:password@localhost:5432/test_db"
```

### Seed Data

Create seed scripts for development and testing:

```typescript
// prisma/seed.ts
import { prisma } from '../src/services/prisma';

async function main() {
  await prisma.user.create({
    data: {
      id: '1',
      name: 'Test User',
    },
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

---

## Security

### Parameterized Queries

Prisma automatically parameterizes queries, but for raw SQL, always use tagged templates:

✅ **Good:**
```typescript
await prisma.$queryRaw`SELECT * FROM users WHERE id = ${userId}`;
```

❌ **Dangerous:**
```typescript
await prisma.$queryRawUnsafe(`SELECT * FROM users WHERE id = '${userId}'`);
```

### Input Validation

Always validate input before database operations:

```typescript
import { z } from 'zod';

const createUserSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email(),
});

async function createUser(data: unknown) {
  const validated = createUserSchema.parse(data);
  return prisma.user.create({ data: validated });
}
```

### Least Privilege

Create database users with minimal required permissions:

```sql
-- Read-only user for reporting
CREATE USER report_user WITH PASSWORD 'secure_password';
GRANT SELECT ON ALL TABLES IN SCHEMA public TO report_user;

-- Application user with limited permissions
CREATE USER app_user WITH PASSWORD 'secure_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
```

### Environment Variables

Never commit sensitive credentials:

```env
# .env (git ignored)
DATABASE_URL="postgresql://user:password@localhost:5432/db"
```

### TLS and Network Isolation

- Force TLS from the client: append `?sslmode=require&sslaccept=strict` (Postgres) to `DATABASE_URL`.
- Keep the database on a private network segment; only the application subnet and migration runners should reach it.
- For serverless Postgres (Neon/Supabase/etc.), prefer their connection-proxy endpoints to avoid opening the primary database to the public internet.

### Secrets Management & Rotation

- Store `DATABASE_URL` in a secret manager (AWS Secrets Manager, GCP Secret Manager, 1Password Connect) instead of `.env` in production.
- Rotate database passwords at least quarterly; prefer short‑lived credentials (IAM auth / GCP IAM DB Auth) when available.
- Use separate credentials per environment and per component (app server vs. migration worker).

### Log Hygiene

- Disable verbose query logging in production. If you need it temporarily, **redact parameters** before emitting logs:

```typescript
client.$on('query', (e) => {
  logger.debug('Prisma Query', {
    model: e.target,
    action: e.query.split(' ')[0],
    durationMs: e.duration,
    paramsRedacted: true, // don't log e.params
  });
});
```

- Centralize logs and alert on slow queries/error codes; treat `P2002` (unique violation) spikes as potential abuse signals.

### Guardrails Around Raw SQL

- Ban `$executeRawUnsafe` in code review; prefer tagged templates (`$queryRaw`) so parameters are always bound.
- For maintenance tasks that must use unsafe SQL, isolate them in scripts with additional validation and run with reduced privileges.

### Per-Tenant Access Controls

- Enforce tenant scoping in middleware or `$extends` to prevent cross-tenant reads/writes:

```typescript
const tenantScoped = prisma.$extends({
  query: {
    $allModels({ query, args }) {
      if ('where' in args) {
        args.where = { ...(args.where ?? {}), tenantId: currentTenantId() };
      }
      return query(args as any);
    },
  },
});
```

- Combine with Postgres Row Level Security for an additional server-side guard; index `tenant_id` on all multi-tenant tables.

### Transactions and Consistency

- Use explicit isolation for critical money/ledger flows:

```typescript
await prisma.$transaction(async (tx) => {
  // critical updates
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
```

- Prefer `FOR UPDATE` style row locks (via `tx.$queryRaw`) when sequencing is important; keep transactions short to avoid contention.

### Migration Safety

- Use `prisma migrate diff` to preview production changes and require peer review before applying.
- Deploy schema changes in two phases when backfilling: (1) additive columns/tables, (2) code writes to new columns, (3) drop old columns after backfill.
- Run migrations with a dedicated credential that cannot mutate app data tables beyond DDL.

### Backups, DR, and Auditing

- Enable automated backups with tested restore procedures; rehearse point-in-time recovery regularly.
- Add audit tables or event streams (e.g., insert triggers to an audit schema) for sensitive models such as payments and credits.
- Track schema change history outside Prisma (migration artifacts + changelog) for compliance.

---

## Performance Tips

### 1. Use Transactions for Multiple Operations

```typescript
await prisma.$transaction(async (tx) => {
  await tx.wallet.update({ where: { id }, data: { balance: { decrement: 100 } } });
  await tx.transaction.create({ data: { amount: -100 } });
});
```

### 2. Use Connection Pooling

For serverless or high-concurrency applications, use external pooling:
- PgBouncer
- Neon serverless driver
- Supabase

### 3. Monitor Query Performance

```typescript
// Enable query logging in development
log: ['query', 'info', 'warn', 'error']
```

### 4. Index Foreign Keys

Always index foreign key columns for faster joins.

### 5. Use Prisma Studio

Explore data visually:
```bash
npm run prisma:studio
```

---

## Migration Best Practices

### Development Workflow

```bash
# 1. Modify schema.prisma
# 2. Create migration
npm run prisma:migrate:dev --name add_user_email

# 3. Generate client
npm run prisma:generate
```

### Production Deployment

```bash
# 1. Apply migrations
npm run prisma:migrate:deploy

# 2. Generate client (if not in build step)
npm run prisma:generate
```

### Rollback Strategy

Prisma doesn't have built-in rollback. Options:
1. Create a new migration to reverse changes
2. Restore from database backup
3. Use transactions for data modifications

---

## Summary Checklist

- [ ] Schema uses enums for fixed values
- [ ] All foreign keys and query fields are indexed
- [ ] Timestamps (createdAt/updatedAt) on all models
- [ ] Singleton pattern for Prisma client
- [ ] Connection pooling configured
- [ ] Error handling with typed errors
- [ ] Repository pattern for data access
- [ ] Queries use select for specific fields
- [ ] Pagination for large datasets
- [ ] Middleware for logging and monitoring
- [ ] Input validation with Zod
- [ ] Parameterized queries for raw SQL
- [ ] Test database and seed data
- [ ] Environment variables secured
- [ ] TLS required on `DATABASE_URL` and DB is on a private network
- [ ] Secrets stored in a manager and rotated regularly
- [ ] Query logs redacted in non-development environments
- [ ] Guardrails in place for raw SQL and tenant scoping
- [ ] Critical flows use explicit transaction isolation
- [ ] Migration review/backout plan and tested backups
- [ ] Graceful shutdown handlers

---

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
- [Repository Pattern](https://martinfowler.com/eaaCatalog/repository.html)
- [Database Indexing Guide](https://www.postgresql.org/docs/current/indexes.html)
