# Prisma ORM - Enterprise Setup

## 🎯 Overview

This project uses Prisma ORM with enterprise-grade best practices, including:

- ✅ **Type-safe schema** with enums and proper indexing
- ✅ **Singleton pattern** for efficient connection management
- ✅ **Connection pooling** for production environments
- ✅ **Comprehensive error handling** with custom error types
- ✅ **Repository pattern** for clean architecture
- ✅ **Query logging** and performance monitoring
- ✅ **Middleware** for cross-cutting concerns
- ✅ **Graceful shutdown** handling

## 📚 Documentation

- **[Setup Guide](./PRISMA_SETUP.md)** - Installation and configuration
- **[Best Practices](./PRISMA_BEST_PRACTICES.md)** - Comprehensive best practices guide
- **[Examples](../../server/src/services/prisma.example.ts)** - Code examples

## 🚀 Quick Start

### 1. Install Dependencies

Already installed:
- `@prisma/client` - Prisma client for database access
- `prisma` - Prisma CLI for migrations and generation

### 2. Set Environment Variable

```bash
# Add to .env
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require&sslaccept=strict"
```

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Run Migrations (if needed)

```bash
npm run prisma:migrate:dev --name init
```

## 💻 Usage Examples

### Using Repository Pattern (Recommended)

```typescript
import { creditWalletRepository } from '../repositories';

// Get or create wallet
const wallet = await creditWalletRepository.getOrCreate('user123');

// Increment balance (atomic)
await creditWalletRepository.incrementBalance('user123', 100);

// Find with pagination
const result = await creditWalletRepository.findManyPaginated({
  where: { balance: { gte: 100 } },
  page: 1,
  pageSize: 20,
});
```

### Using Direct Prisma Client

```typescript
import { prisma } from '../services/prisma';

const wallet = await prisma.creditWallet.findUnique({
  where: { userId: 'user123' },
});
```

### Error Handling

```typescript
import { handlePrismaError, RecordNotFoundError } from '../utils/prismaErrors';

try {
  const wallet = await creditWalletRepository.getByUserId('user123');
  if (!wallet) {
    throw new RecordNotFoundError('CreditWallet', 'user123');
  }
} catch (error) {
  const dbError = handlePrismaError(error);
  // dbError.code, dbError.statusCode, dbError.message
}
```

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         Controllers (HTTP Layer)        │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│    Repositories (Data Access Layer)     │ ← Use This
│  - CreditWalletRepository               │
│  - UserDesignRepository (add as needed) │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│       Prisma Client (ORM Layer)         │
│  - Type-safe queries                    │
│  - Automatic parameterization           │
│  - Connection pooling                   │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│      PostgreSQL Database (Neon)         │
└─────────────────────────────────────────┘
```

## 📁 File Structure

```
server/src/
├── services/
│   ├── prisma.ts              # Prisma client singleton with middleware
│   └── prisma.example.ts      # Comprehensive usage examples
│
├── repositories/
│   ├── BaseRepository.ts      # Generic repository with CRUD operations
│   ├── CreditWalletRepository.ts  # Wallet-specific operations
│   └── index.ts               # Export all repositories
│
├── utils/
│   └── prismaErrors.ts        # Error handling utilities
│
prisma/
└── schema.prisma              # Database schema with models and enums
```

## 🔧 Available Scripts

```bash
# Generate Prisma client after schema changes
npm run prisma:generate

# Create a new migration
npm run prisma:migrate:dev --name migration_name

# Apply migrations (production)
npm run prisma:migrate:deploy

# Reset database (development only)
npm run prisma:migrate:reset

# Open Prisma Studio
npm run prisma:studio

# Format schema file
npm run prisma:format

# Validate schema
npm run prisma:validate

# Push schema changes without migrations
npm run prisma:push
```

## 🎨 Features

### 1. Type Safety

Prisma generates TypeScript types from your schema:

```typescript
// Fully typed!
const wallet: CreditWallet = await prisma.creditWallet.create({
  data: {
    userId: 'user123',
    balance: 250,
  },
});
```

### 2. Enums

```prisma
enum TransactionType {
  purchase_debit
  sale_credit
  credit_grant
  refund
}
```

### 3. Middleware

Automatic query logging and slow query detection:

```typescript
// Logs queries in development
// Warns about slow queries (>1000ms)
// Enriches errors with context
```

### 4. Error Handling

Custom error types with HTTP status codes:

- `RecordNotFoundError` (404)
- `UniqueConstraintError` (409)
- `ForeignKeyConstraintError` (400)
- `ValidationError` (400)

### 5. Repository Pattern

Built-in CRUD operations:

- `findUnique()`, `findFirst()`, `findMany()`
- `findManyPaginated()` - Automatic pagination
- `create()`, `createMany()`
- `update()`, `updateMany()`
- `upsert()`
- `delete()`, `deleteMany()`
- `count()`, `exists()`
- `transaction()`

## 🔍 Monitoring

### Query Logging

Development mode logs all queries with duration:

```typescript
logger.debug('Prisma Query', {
  query: 'SELECT * FROM credit_wallets WHERE ...',
  params: ['user123'],
  duration: '15ms',
});
```

### Slow Query Detection

Automatically logs queries taking >1000ms:

```typescript
logger.warn('Slow Query Detected', {
  model: 'CreditWallet',
  action: 'findMany',
  duration: '1523ms',
});
```

### Health Checks

Built-in health check with connection count:

```typescript
import { prismaHealthCheck } from '../services/prisma';

const health = await prismaHealthCheck();
// { status: 'ok', latencyMs: 15, connectionCount: 3 }
```

## 🧪 Testing

### Mock Prisma for Unit Tests

```bash
npm install --save-dev jest-mock-extended
```

```typescript
import { mockDeep } from 'jest-mock-extended';
import { PrismaClient } from '@prisma/client';

const prismaMock = mockDeep<PrismaClient>();

test('repository test', async () => {
  prismaMock.creditWallet.findUnique.mockResolvedValue({
    userId: 'user123',
    balance: 250,
    updatedAt: new Date(),
  });
  
  // Test your repository...
});
```

## 🔐 Security

### Automatic SQL Injection Prevention

Prisma automatically parameterizes all queries:

```typescript
// Safe - parameterized automatically
await prisma.user.findMany({
  where: { email: userInput },
});
```

### For Raw SQL

Always use tagged templates:

```typescript
// Safe
await prisma.$queryRaw`SELECT * FROM users WHERE id = ${userId}`;

// Dangerous - never use
await prisma.$queryRawUnsafe(`SELECT * FROM users WHERE id = '${userId}'`);
```

## 📊 Models

### Available Models

- `CreditWallet` - User credit balances
- `CreditTransaction` - Credit transaction history
- `MarketplaceListing` - Marketplace design listings
- `DesignSetPurchase` - Purchase records
- `UserDesign` - User-created designs

### Schema Location

See `prisma/schema.prisma` for complete schema definition.

## 🚨 Troubleshooting

### Issue: "Client is not generated"

**Solution:**
```bash
npm run prisma:generate
```

### Issue: Type errors after schema changes

**Solution:**
```bash
npm run prisma:generate
# Restart TypeScript server in your editor
```

### Issue: Migration conflicts

**Solution (development only):**
```bash
npm run prisma:migrate:reset
```

### Issue: Connection errors

**Solution:**
1. Verify `DATABASE_URL` in `.env`
2. Check database is accessible
3. Verify connection string format

### Issue: Slow queries

**Solution:**
1. Check logs for slow query warnings
2. Add indexes to frequently queried fields
3. Use `select` to fetch only needed fields
4. Implement pagination for large result sets

## 📖 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Best Practices](https://www.postgresql.org/docs/current/index.html)
- [Repository Pattern](https://martinfowler.com/eaaCatalog/repository.html)
- [Error Handling Best Practices](https://www.prisma.io/docs/guides/database/error-handling)

## 🤝 Contributing

When adding new models:

1. Update `prisma/schema.prisma`
2. Run `npm run prisma:migrate:dev --name add_model_name`
3. Create a repository in `server/src/repositories/`
4. Export from `server/src/repositories/index.ts`
5. Add examples if needed

## ✅ Checklist for New Developers

- [ ] Set `DATABASE_URL` environment variable
- [ ] Run `npm run prisma:generate`
- [ ] Read [Best Practices Guide](./PRISMA_BEST_PRACTICES.md)
- [ ] Review example file: `server/src/services/prisma.example.ts`
- [ ] Understand repository pattern: `server/src/repositories/`
- [ ] Test database connection: Check `/api/health` endpoint

---

**Need Help?** Check the [Best Practices Guide](./PRISMA_BEST_PRACTICES.md) or [Setup Guide](./PRISMA_SETUP.md)
