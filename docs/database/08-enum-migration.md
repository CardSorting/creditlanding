# Enum Migration Guide

## String to Enum Migration

Complete guide for migrating String types to PostgreSQL ENUMs.

**Last Updated:** 2025-01-15

---

## 🎯 Overview

### Benefits

- **Type Safety:** Database-level validation
- **Performance:** 80-87% storage reduction
- **Maintainability:** Single source of truth
- **IDE Support:** Autocomplete and type checking

### Current State

**String Types (to be migrated):**
- `credit_transactions.type` → `transaction_type_enum`
- `marketplace_listings.status` → `listing_status_enum`
- `marketplace_listings.drop_status` → `drop_status_enum`
- `marketplace_listings.drop_rarity` → `drop_rarity_enum`
- `drop_ownership_transfers.transfer_type` → `transfer_type_enum`
- `drop_ownership_activities.activity_type` → `activity_type_enum`
- `drop_ownership_listings.status` → `listing_status_enum`

---

## 📋 Migration Checklist

### Pre-Migration

- [x] Enums created
- [x] Check constraints added
- [x] Data validation queries created
- [x] Helper functions created
- [ ] Application code reviewed
- [ ] Backup created
- [ ] Maintenance window scheduled

### Migration Steps

- [ ] Validate data
- [ ] Create enums (already done)
- [ ] Migrate columns
- [ ] Update application code
- [ ] Verify migration
- [ ] Cleanup

---

## 🔍 Step-by-Step Process

### Step 1: Validate Data

**Check for Invalid Values:**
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

-- Check drop statuses
SELECT drop_status, COUNT(*) 
FROM marketplace_listings 
WHERE drop_status IS NOT NULL 
  AND drop_status NOT IN ('upcoming', 'live', 'ended')
GROUP BY drop_status;
```

**Fix Invalid Data:**
```sql
-- Example: Fix invalid status
UPDATE marketplace_listings 
SET status = 'active' 
WHERE status = 'pending'; -- If 'pending' should be 'active'
```

---

### Step 2: Create Enums (✅ Complete)

Enums are already created in migration `20250101000013_enum_migration_implementation`.

**Verify Enums:**
```sql
-- Check enum types
SELECT typname, oid 
FROM pg_type 
WHERE typname LIKE '%_enum';

-- Check enum values
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'transaction_type_enum'::regtype;
```

---

### Step 3: Migrate Columns

**Example: Migrate `credit_transactions.type`**

```sql
BEGIN;

-- Add new enum column
ALTER TABLE credit_transactions 
ADD COLUMN type_enum transaction_type_enum;

-- Populate enum column
UPDATE credit_transactions 
SET type_enum = type::transaction_type_enum;

-- Verify data
SELECT type, type_enum, COUNT(*) 
FROM credit_transactions 
GROUP BY type, type_enum;

-- Make NOT NULL
ALTER TABLE credit_transactions 
ALTER COLUMN type_enum SET NOT NULL;

-- Create index
CREATE INDEX idx_credit_tx_type_enum 
ON credit_transactions(type_enum);

-- Drop old column and rename
ALTER TABLE credit_transactions 
DROP COLUMN type,
RENAME COLUMN type_enum TO type;

-- Drop check constraint (replaced by enum)
ALTER TABLE credit_transactions 
DROP CONSTRAINT IF EXISTS chk_credit_transactions_type_valid;

COMMIT;
```

**Repeat for other columns...**

---

### Step 4: Update Prisma Schema

**Before:**
```prisma
model CreditTransaction {
  type String @db.VarChar(32)
}
```

**After:**
```prisma
model CreditTransaction {
  type TransactionType @db.Enum("transaction_type_enum")
}
```

**Regenerate Prisma Client:**
```bash
npx prisma generate
```

---

### Step 5: Update Application Code

**Before:**
```typescript
const transaction = {
  type: 'purchase_debit' as string
};
```

**After:**
```typescript
import { TransactionType } from '@prisma/client';

const transaction = {
  type: TransactionType.purchase_debit
};
```

---

### Step 6: Verify Migration

**Check Migration Status:**
```sql
SELECT * FROM enum_migration_status();
```

**Verify Column Types:**
```sql
SELECT 
  table_name,
  column_name,
  data_type,
  udt_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND column_name IN ('type', 'status', 'drop_status', 'drop_rarity');
```

**Test Queries:**
```sql
-- Test enum queries
SELECT * FROM credit_transactions 
WHERE type = 'purchase_debit'::transaction_type_enum;

-- Test enum in functions
SELECT * FROM get_user_wallet_summary('user123');
```

---

## 🔙 Rollback Plan

If issues occur:

```sql
BEGIN;

-- Revert to VARCHAR type
ALTER TABLE credit_transactions 
ADD COLUMN type_string VARCHAR(32);

UPDATE credit_transactions 
SET type_string = type::text;

ALTER TABLE credit_transactions 
DROP COLUMN type,
RENAME COLUMN type_string TO type;

-- Restore check constraint
ALTER TABLE credit_transactions 
ADD CONSTRAINT chk_credit_transactions_type_valid 
CHECK (type IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund'));

COMMIT;
```

---

## 📊 Performance Impact

### Storage Savings

| Column | Before (VARCHAR) | After (ENUM) | Savings |
|--------|------------------|--------------|---------|
| `credit_transactions.type` | ~32 bytes | 4 bytes | **87.5%** |
| `marketplace_listings.status` | ~20 bytes | 4 bytes | **80%** |
| `marketplace_listings.drop_status` | ~20 bytes | 4 bytes | **80%** |

### Query Performance

- **Faster Comparisons:** Enum comparisons are faster
- **Better Indexes:** Smaller indexes, faster lookups
- **Reduced Storage:** Less disk I/O

---

## ⚠️ Considerations

### Application Compatibility

- Update all code using String types
- Regenerate Prisma client
- Update TypeScript types
- Test all enum operations

### Migration Timing

- Apply during maintenance window
- Test in staging first
- Have rollback plan ready
- Monitor after migration

### Data Validation

- Validate all data before migration
- Fix invalid values
- Verify enum values match
- Test with sample data

---

## 📚 Related Documentation

- [Migration Guide](./07-migration-guide.md) - General migration guide
- [Schema Overview](./01-schema-overview.md) - Schema reference
- [Constraints & Validation](./06-constraints-validation.md) - Validation guide

