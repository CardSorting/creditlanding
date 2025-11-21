# Enum Migration Guide

## Overview

This guide provides a step-by-step process for migrating String types to PostgreSQL ENUMs for improved type safety, performance, and maintainability.

**Status:** Enums created, migration ready to execute

---

## 🎯 Benefits of Enum Migration

### Type Safety
- Database-level validation
- Prevents invalid values
- Clearer data model

### Performance
- Smaller storage (4 bytes vs variable length)
- Faster comparisons
- Better index performance

### Maintainability
- Single source of truth
- IDE autocomplete support
- Easier refactoring

---

## 📋 Migration Checklist

### Pre-Migration

- [x] Enums created (`transaction_type_enum`, `listing_status_enum`, etc.)
- [x] Check constraints added for validation
- [x] Data validation queries created
- [x] Helper functions created
- [ ] Application code reviewed
- [ ] Backup created
- [ ] Maintenance window scheduled

### Migration Steps

1. **Validate Data** ✅
   ```sql
   -- Check for invalid values
   SELECT enum_migration_status();
   ```

2. **Create Enums** ✅
   ```sql
   -- Already done in migration
   -- Enums are ready to use
   ```

3. **Migrate Columns** (When Ready)
   ```sql
   -- Uncomment sections in migration file
   -- Run during maintenance window
   ```

4. **Update Application Code**
   - Update Prisma schema
   - Regenerate Prisma client
   - Update TypeScript types
   - Test all enum operations

5. **Verify Migration**
   ```sql
   SELECT enum_migration_status();
   -- Should show 'MIGRATED' for all columns
   ```

6. **Cleanup**
   - Remove check constraints (replaced by enum)
   - Update documentation
   - Monitor for issues

---

## 🔄 Migration Process

### Step 1: Validate Data

```sql
-- Check transaction types
SELECT type, COUNT(*) 
FROM credit_transactions 
WHERE type NOT IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund')
GROUP BY type;

-- Check listing statuses
SELECT status, COUNT(*) 
FROM marketplace_listings 
WHERE status NOT IN ('active', 'sold_out', 'inactive', 'removed')
GROUP BY status;
```

### Step 2: Create Enums (✅ Complete)

Enums are already created:
- `transaction_type_enum`
- `listing_status_enum`
- `drop_status_enum`
- `drop_rarity_enum`
- `transfer_type_enum`
- `activity_type_enum`

### Step 3: Migrate Columns

**Example for `credit_transactions.type`:**

```sql
-- Add new enum column
ALTER TABLE credit_transactions 
ADD COLUMN type_enum transaction_type_enum;

-- Populate enum column
UPDATE credit_transactions 
SET type_enum = type::transaction_type_enum;

-- Make NOT NULL
ALTER TABLE credit_transactions 
ALTER COLUMN type_enum SET NOT NULL;

-- Create index
CREATE INDEX idx_credit_tx_type_enum ON credit_transactions(type_enum);

-- Drop old column and rename
ALTER TABLE credit_transactions 
DROP COLUMN type,
RENAME COLUMN type_enum TO type;

-- Drop check constraint (replaced by enum)
ALTER TABLE credit_transactions 
DROP CONSTRAINT IF EXISTS chk_credit_transactions_type_valid;
```

### Step 4: Update Prisma Schema

```prisma
// Before
type String @db.VarChar(32)

// After
type TransactionType @db.Enum("transaction_type_enum")
```

### Step 5: Regenerate Prisma Client

```bash
npx prisma generate
```

---

## 🔍 Monitoring

### Check Migration Status

```sql
SELECT * FROM enum_migration_status();
```

### Verify Enum Usage

```sql
-- Check enum types
SELECT typname, oid 
FROM pg_type 
WHERE typname LIKE '%_enum';

-- Check column types
SELECT 
  table_name,
  column_name,
  data_type,
  udt_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND column_name IN ('type', 'status', 'drop_status', 'drop_rarity');
```

---

## ⚠️ Rollback Plan

If issues occur:

```sql
-- Revert to VARCHAR type
ALTER TABLE credit_transactions 
ADD COLUMN type_string VARCHAR(32);

UPDATE credit_transactions 
SET type_string = type::text;

ALTER TABLE credit_transactions 
DROP COLUMN type,
RENAME COLUMN type_string TO type;
```

---

## 📊 Performance Impact

### Storage Savings

| Column | Before (VARCHAR) | After (ENUM) | Savings |
|--------|------------------|--------------|---------|
| `credit_transactions.type` | ~32 bytes | 4 bytes | **87.5%** |
| `marketplace_listings.status` | ~20 bytes | 4 bytes | **80%** |

### Query Performance

- **Faster comparisons**: Enum comparisons are faster than string comparisons
- **Better indexes**: Smaller indexes, faster lookups
- **Reduced storage**: Less disk I/O

---

## ✅ Summary

Enum migration provides:

- **Type Safety**: Database-level validation
- **Performance**: 80-87% storage reduction
- **Maintainability**: Single source of truth
- **Safety**: Reversible migration process

Migration is ready to execute when you're ready to proceed.

