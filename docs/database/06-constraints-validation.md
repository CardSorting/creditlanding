# Constraints & Validation

## Data Integrity and Validation Guide

This document covers all database constraints and validation rules.

**Last Updated:** 2025-01-15

---

## 🔒 Constraint Types

### 1. Primary Keys
Unique identifiers for each record.

**Examples:**
- `CreditWallet.userId` - User identifier
- `CreditTransaction.id` - Transaction UUID
- `MarketplaceListing.id` - Listing UUID

### 2. Foreign Keys
Referential integrity between tables.

**Examples:**
- `CreditTransaction.userId` → `CreditWallet.userId`
- `DesignSetPurchase.listingId` → `MarketplaceListing.id`
- `DropOwnership.listingId` → `MarketplaceListing.id`

**Cascade Rules:**
- `ON DELETE CASCADE` - Delete related records
- `ON UPDATE CASCADE` - Update related records

### 3. Unique Constraints
Ensure uniqueness of values.

**Examples:**
- `Tag.name` - Unique tag names
- `DesignSetPurchase(listingId, buyerId)` - One purchase per listing per buyer
- `DropOwnership(listingId, tokenNumber)` - Unique token numbers

**Partial Unique:**
- `ux_active_listing_once` - One active listing per design set per seller
- `ux_purchases_idempotency` - Unique idempotency keys

### 4. Check Constraints
Validate data values.

**Examples:**
- Balance non-negative
- Price positive
- Stock consistency
- Transfer owners different

---

## 📋 Constraints by Domain

### Credits Domain

#### `credit_wallets`

**Constraints:**
- `chk_credit_wallets_balance_non_negative` - Balance >= 0

**Enforcement:**
- Database-level constraint
- Application-level validation also required

#### `credit_transactions`

**Constraints:**
- `chk_credit_transactions_amount_non_zero` - Amount != 0
- `chk_credit_transactions_type_valid` - Type in enum values

**Enforcement:**
- Database-level validation
- Prevents invalid transactions

---

### Marketplace Domain

#### `marketplace_listings`

**Constraints:**
- `chk_marketplace_listings_price_positive` - Price > 0
- `chk_marketplace_listings_stock_consistent` - Stock consistency
- `chk_marketplace_listings_total_sales_non_negative` - Total sales >= 0
- `chk_marketplace_listings_status_valid` - Status in enum values
- `chk_marketplace_listings_drop_status_valid` - Drop status valid
- `chk_marketplace_listings_drop_rarity_valid` - Rarity valid
- `chk_drop_start_time_required` - Start time required if drop
- `chk_drop_time_order` - End time after start time

**Stock Consistency:**
```sql
CHECK (
  (stock_limit IS NULL AND stock_available IS NULL) OR
  (stock_limit IS NOT NULL AND stock_limit > 0 
   AND stock_available IS NOT NULL 
   AND stock_available >= 0 
   AND stock_available <= stock_limit)
)
```

#### `design_set_purchases`

**Constraints:**
- `chk_design_purchases_credits_positive` - Credits spent > 0
- `ux_design_purchases_unique` - Unique (listingId, buyerId)
- `ux_purchases_idempotency` - Unique idempotency keys

#### `tags`

**Constraints:**
- `chk_tags_usage_count_non_negative` - Usage count >= 0
- `tags_name_key` - Unique tag names

---

### Drops Domain

#### `drop_ownership`

**Constraints:**
- `chk_drop_ownership_token_number_positive` - Token number > 0
- `chk_drop_ownership_purchase_price_positive` - Purchase price > 0
- `ux_drop_ownership_purchase` - Unique purchase ID
- `ux_drop_ownership_token` - Unique (listingId, tokenNumber)

#### `drop_ownership_transfers`

**Constraints:**
- `chk_drop_transfers_owners_different` - From != To
- `chk_drop_transfers_price_positive` - Transfer price > 0 if set
- `chk_drop_transfers_type_valid` - Transfer type valid

#### `drop_ownership_listings`

**Constraints:**
- `chk_drop_listings_price_positive` - Price > 0
- `chk_drop_listings_status_valid` - Status valid
- `ux_drop_listing_active` - One active listing per token

#### `drop_ownership_activities`

**Constraints:**
- `chk_drop_activities_price_positive` - Price > 0 if set
- `chk_drop_activities_type_valid` - Activity type valid

---

## ✅ Validation Functions

### Database-Level Validation

Functions provide additional validation:

- `can_create_listing()` - Listing creation validation
- `can_purchase_listing()` - Purchase validation
- `can_claim_daily_credits()` - Daily claim validation
- `drop_can_be_purchased()` - Drop purchase validation

### Application-Level Validation

Application code should also validate:
- Business rules
- User permissions
- Rate limiting
- Complex validations

---

## 🔍 Constraint Enforcement Levels

### Database-Level (Enforced)

**Always Enforced:**
- Primary keys
- Foreign keys
- Unique constraints
- Check constraints
- NOT NULL constraints

**Benefits:**
- Data integrity guaranteed
- Prevents invalid data
- Works even if application has bugs

### Application-Level (Recommended)

**Should Also Validate:**
- Business rules
- User permissions
- Rate limiting
- Complex validations
- User-friendly error messages

**Benefits:**
- Better error messages
- Faster feedback
- User experience

---

## 📊 Constraint Performance

### Impact on Performance

**Positive Impact:**
- Indexes on unique constraints improve lookups
- Check constraints prevent invalid data early
- Foreign keys enable optimizations

**Negative Impact:**
- Constraint checks add overhead
- Foreign key checks on inserts/updates
- Unique constraint checks on inserts

**Mitigation:**
- Indexes optimize constraint checks
- Batch operations reduce overhead
- Appropriate constraint placement

---

## 🛠️ Managing Constraints

### Adding Constraints

```sql
-- Add check constraint
ALTER TABLE table_name
ADD CONSTRAINT constraint_name
CHECK (condition);

-- Add unique constraint
ALTER TABLE table_name
ADD CONSTRAINT constraint_name
UNIQUE (column1, column2);
```

### Removing Constraints

```sql
-- Drop constraint
ALTER TABLE table_name
DROP CONSTRAINT constraint_name;
```

### Disabling Constraints (Not Recommended)

```sql
-- Disable constraint (use with caution)
ALTER TABLE table_name
DISABLE CONSTRAINT constraint_name;
```

---

## 📝 Best Practices

### When to Use Constraints

✅ **Use constraints for:**
- Data integrity rules
- Business rules that must be enforced
- Referential integrity
- Uniqueness requirements

❌ **Don't use constraints for:**
- Frequently changing rules
- Complex business logic
- User permissions
- Rate limiting

### Constraint Design

- **Clear names:** Descriptive constraint names
- **Appropriate level:** Database vs application
- **Performance:** Consider impact on inserts/updates
- **Documentation:** Document constraint purpose

---

## 📚 Related Documentation

- [Schema Overview](./01-schema-overview.md) - Schema reference
- [Database Functions](./03-database-functions.md) - Validation functions
- [Query Patterns](./10-query-patterns.md) - Usage examples

