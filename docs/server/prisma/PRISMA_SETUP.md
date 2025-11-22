# Prisma ORM Setup Guide

This project uses [Prisma](https://www.prisma.io/) as the ORM for database access with enterprise-grade best practices.

## Overview

Prisma provides type-safe database access with an intuitive query API. Our setup includes:
- ✅ Type-safe schema with enums
- ✅ Connection pooling and singleton pattern
- ✅ Comprehensive error handling
- ✅ Repository pattern for clean architecture
- ✅ Query logging and performance monitoring
- ✅ Graceful shutdown handling

> **Note:** For detailed best practices, see [PRISMA_BEST_PRACTICES.md](./PRISMA_BEST_PRACTICES.md)

## Setup

### 1. Environment Variables

Ensure your `.env` file includes:
```env
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require&sslaccept=strict"
```

### 2. Generate Prisma Client

After making changes to `prisma/schema.prisma`, generate the Prisma client:

```bash
npm run prisma:generate
```

### 3. Database Migrations

#### Create a new migration:
```bash
npm run prisma:migrate:dev --name migration_name
```

#### Apply migrations in production:
```bash
npm run prisma:migrate:deploy
```

#### Reset database (development only):
```bash
npm run prisma:migrate:reset
```

## Usage

### Option 1: Direct Prisma Client (Simple)

```typescript
import { prisma } from '../services/prisma';

const wallet = await prisma.creditWallet.findUnique({
  where: { userId: 'user123' },
});
```

### Option 2: Repository Pattern (Recommended)

```typescript
import { creditWalletRepository } from '../repositories';

// Built-in error handling and logging
const wallet = await creditWalletRepository.getByUserId('user123');

// Atomic operations
await creditWalletRepository.incrementBalance('user123', 100);

// Pagination
const result = await creditWalletRepository.findManyPaginated({
  where: { balance: { gte: 100 } },
  page: 1,
  pageSize: 20,
});
```

### Error Handling

All repository methods and the error utility handle Prisma errors automatically:

```typescript
import { handlePrismaError, RecordNotFoundError } from '../utils/prismaErrors';

try {
  const wallet = await creditWalletRepository.getByUserId('user123');
  if (!wallet) {
    throw new RecordNotFoundError('CreditWallet', 'user123');
  }
} catch (error) {
  const dbError = handlePrismaError(error, 'CreditWallet');
  console.error(dbError.code, dbError.statusCode, dbError.message);
}
```

### Transactions

```typescript
await prisma.$transaction(async (tx) => {
  await tx.creditWallet.update({
    where: { userId: 'user123' },
    data: { balance: { increment: 100 } },
  });
  
  await tx.creditTransaction.create({
    data: {
      userId: 'user123',
      amount: 100,
      type: 'credit_grant',
    },
  });
});
```

### Example Files

See `server/src/services/prisma.example.ts` for comprehensive usage examples.

## Models

The following models are available:

- `CreditWallet` - User credit balances
- `CreditTransaction` - Credit transaction history
- `MarketplaceListing` - Marketplace design listings
- `DesignSetPurchase` - Purchase records
- `UserDesign` - User-created designs

## Partial Indexes

Some partial unique indexes cannot be defined directly in Prisma schema. These need to be created via raw SQL migrations:

1. **ux_active_listing_once** - Ensures only one active listing per design_set_id and seller_id
2. **ux_purchases_idempotency** - Ensures idempotency for purchases

To add these indexes, create a migration:

```bash
npm run prisma:migrate:dev --name add_partial_indexes
```

Then add the SQL in the migration file:

```sql
CREATE UNIQUE INDEX IF NOT EXISTS ux_active_listing_once 
ON marketplace_listings(design_set_id, seller_id) 
WHERE status = 'active';

CREATE UNIQUE INDEX IF NOT EXISTS ux_purchases_idempotency 
ON design_set_purchases(buyer_id, idempotency_key) 
WHERE idempotency_key IS NOT NULL;
```

## Prisma Studio

View and edit your database using Prisma Studio:

```bash
npm run prisma:studio
```

This opens a web interface at `http://localhost:5555` where you can browse and edit your data.

## Migration from Raw SQL

The existing services (`marketplaceService.ts`, `userDesignService.ts`) still use raw SQL queries via the `pg` Pool. You can gradually migrate to Prisma by:

1. Replacing `pool.query()` calls with Prisma queries
2. Using Prisma's type-safe API instead of raw SQL
3. Leveraging Prisma's relation handling for joins

## Architecture

### Layers

```
Controllers (HTTP)
    ↓
Repositories (Data Access) ← Use this layer
    ↓
Prisma Client (ORM)
    ↓
Database (PostgreSQL)
```

### File Structure

```
server/src/
├── services/
│   ├── prisma.ts              # Prisma client singleton
│   └── prisma.example.ts      # Usage examples
├── repositories/
│   ├── BaseRepository.ts      # Generic repository
│   ├── CreditWalletRepository.ts
│   └── index.ts               # Export all repositories
├── utils/
│   └── prismaErrors.ts        # Error handling utilities
└── ...
```

## Best Practices

1. **Use Repository Pattern** - Abstract data access through repositories
2. **Always generate the client** after schema changes: `npm run prisma:generate`
3. **Use transactions** for operations that must succeed or fail together
4. **Handle errors properly** - Use the provided error utilities
5. **Add indexes** - Index foreign keys and query fields
6. **Paginate results** - Don't fetch unbounded result sets
7. **Select specific fields** - Don't fetch unnecessary data
8. **Monitor performance** - Check logs for slow queries
9. **Run migrations** before deploying to production
10. **Use Prisma Studio** for debugging and data inspection

For comprehensive best practices, see [PRISMA_BEST_PRACTICES.md](./PRISMA_BEST_PRACTICES.md)

## Troubleshooting

### Client out of sync
If you see type errors, regenerate the client:
```bash
npm run prisma:generate
```

### Migration conflicts
If migrations conflict, you can reset (development only):
```bash
npm run prisma:migrate:reset
```

### Connection issues
Ensure `DATABASE_URL` is set correctly in your `.env` file.
