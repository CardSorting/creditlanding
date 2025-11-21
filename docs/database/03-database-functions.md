# Database Functions Reference

## Complete Database Functions Guide

This document provides a comprehensive reference for all database functions.

**Last Updated:** 2025-01-15

---

## 📚 Function Categories

1. [Ownership & Validation](#ownership-validation)
2. [Stock & Availability](#stock-availability)
3. [Drop Status](#drop-status)
4. [Statistics & Analytics](#statistics-analytics)
5. [Search & Discovery](#search-discovery)
6. [Validation](#validation)
7. [Utilities](#utilities)

---

## 🔐 Ownership & Validation

### `user_owns_design_set(user_id, design_set_id)`

Check if user owns a design set (not deleted).

**Parameters:**
- `user_id` (VARCHAR(255)) - User identifier
- `design_set_id` (UUID) - Design set identifier

**Returns:** `BOOLEAN`

**Example:**
```sql
SELECT user_owns_design_set('user123', 'design-set-uuid');
-- Returns: true or false
```

**Code Usage:**
```typescript
const result = await client.query(
  'SELECT user_owns_design_set($1, $2) as owns',
  [userId, designSetId]
);
const owns = result.rows[0].owns;
```

---

### `user_purchased_design_set(user_id, design_set_id)`

Check if user purchased a design set.

**Parameters:**
- `user_id` (VARCHAR(255)) - User identifier
- `design_set_id` (UUID) - Design set identifier

**Returns:** `BOOLEAN`

**Example:**
```sql
SELECT user_purchased_design_set('user123', 'design-set-uuid');
```

---

### `user_owns_drop_token(user_id, ownership_id)`

Check if user owns a specific drop token.

**Parameters:**
- `user_id` (VARCHAR(255)) - User identifier
- `ownership_id` (UUID) - Ownership token identifier

**Returns:** `BOOLEAN`

**Example:**
```sql
SELECT user_owns_drop_token('user123', 'token-uuid');
```

---

### `can_create_listing(seller_id, design_set_id)`

Check if seller can create a listing (no active listing exists).

**Parameters:**
- `seller_id` (VARCHAR(255)) - Seller identifier
- `design_set_id` (UUID) - Design set identifier

**Returns:** `BOOLEAN`

**Example:**
```sql
SELECT can_create_listing('seller123', 'design-set-uuid');
```

---

### `can_purchase_listing(listing_id, buyer_id)`

Comprehensive purchase validation with detailed reason.

**Parameters:**
- `listing_id` (UUID) - Listing identifier
- `buyer_id` (VARCHAR(255)) - Buyer identifier

**Returns:** Table with `can_purchase`, `reason`, `required_balance`

**Example:**
```sql
SELECT * FROM can_purchase_listing('listing-uuid', 'buyer-uuid');
-- Returns: can_purchase, reason, required_balance
```

**Possible Reasons:**
- `listing_not_found` - Listing doesn't exist
- `listing_not_active` - Listing is not active
- `cannot_purchase_own_listing` - Buyer is the seller
- `out_of_stock` - No stock available
- `already_purchased` - Already purchased
- `insufficient_credits` - Not enough credits
- `drop_not_available` - Drop is not available

---

## 📦 Stock & Availability

### `listing_has_stock(listing_id)`

Check if listing has available stock.

**Parameters:**
- `listing_id` (UUID) - Listing identifier

**Returns:** `BOOLEAN`

**Example:**
```sql
SELECT listing_has_stock('listing-uuid');
-- Returns: true if unlimited or stock_available > 0
```

---

### `get_listing_stock_status(listing_id)`

Get detailed stock status for a listing.

**Parameters:**
- `listing_id` (UUID) - Listing identifier

**Returns:** Table with `has_stock`, `stock_available`, `stock_limit`, `is_unlimited`

**Example:**
```sql
SELECT * FROM get_listing_stock_status('listing-uuid');
```

---

## 🎯 Drop Status

### `calculate_drop_status(drop_start_time, drop_end_time, stock_available, stock_limit)`

Calculate drop status based on current time and stock.

**Parameters:**
- `drop_start_time` (TIMESTAMPTZ) - Drop start time
- `drop_end_time` (TIMESTAMPTZ) - Drop end time (nullable)
- `stock_available` (INTEGER) - Available stock (nullable)
- `stock_limit` (INTEGER) - Stock limit (nullable)

**Returns:** `'upcoming' | 'live' | 'ended'`

**Example:**
```sql
SELECT calculate_drop_status(
  '2025-01-20 10:00:00'::timestamptz,
  '2025-01-25 10:00:00'::timestamptz,
  50,
  100
);
```

---

### `drop_can_be_purchased(listing_id)`

Check if a drop can be purchased (live and in stock).

**Parameters:**
- `listing_id` (UUID) - Listing identifier

**Returns:** `BOOLEAN`

**Example:**
```sql
SELECT drop_can_be_purchased('listing-uuid');
```

---

## 📊 Statistics & Analytics

### `get_user_wallet_summary(user_id)`

Get comprehensive wallet summary for a user.

**Returns:** Table with `balance`, `total_earned`, `total_spent`, `transaction_count`

**Example:**
```sql
SELECT * FROM get_user_wallet_summary('user123');
```

---

### `get_listing_stats(listing_id)`

Get statistics for a listing.

**Returns:** Table with `total_sales`, `total_revenue`, `avg_sale_price`, `first_sale_at`, `last_sale_at`

**Example:**
```sql
SELECT * FROM get_listing_stats('listing-uuid');
```

---

### `get_seller_stats(seller_id)`

Get seller performance statistics.

**Returns:** Table with `total_listings`, `active_listings`, `total_sales`, `total_revenue`, `avg_sale_price`

**Example:**
```sql
SELECT * FROM get_seller_stats('seller-uuid');
```

---

### `get_user_rarity_breakdown(user_id)`

Get user collection rarity breakdown.

**Returns:** Table with `rarity`, `count`, `total_value`

**Example:**
```sql
SELECT * FROM get_user_rarity_breakdown('user123');
```

---

### `get_collection_floor_price(collection_name)`

Get lowest listed price for a collection.

**Parameters:**
- `collection_name` (VARCHAR(255)) - Collection name

**Returns:** `INTEGER` - Floor price (0 if none)

**Example:**
```sql
SELECT get_collection_floor_price('Summer 2025 Collection');
```

---

### `get_user_collection_value(user_id)`

Get total purchase value of user collection.

**Parameters:**
- `user_id` (VARCHAR(255)) - User identifier

**Returns:** `INTEGER` - Total value

**Example:**
```sql
SELECT get_user_collection_value('user123');
```

---

## 🔍 Search & Discovery

### `search_listings(search_query, status, limit, offset)`

Full-text search listings with ranking.

**Parameters:**
- `search_query` (TEXT) - Search query
- `status` (VARCHAR(20)) - Listing status (default: 'active')
- `limit` (INTEGER) - Result limit (default: 20)
- `offset` (INTEGER) - Result offset (default: 0)

**Returns:** Table with listing fields and `rank`

**Example:**
```sql
SELECT * FROM search_listings('modern design', 'active', 20, 0);
```

---

### `get_similar_listings(listing_id, limit)`

Find similar listings based on tags and collection.

**Parameters:**
- `listing_id` (UUID) - Listing identifier
- `limit` (INTEGER) - Result limit (default: 5)

**Returns:** Table with `id`, `title`, `price_credits`, `similarity_score`

**Example:**
```sql
SELECT * FROM get_similar_listings('listing-uuid', 5);
```

---

## ✅ Validation

### `can_claim_daily_credits(user_id, cooldown_hours, weekly_cap, daily_amount)`

Validate daily credit claim eligibility with detailed reasons.

**Parameters:**
- `user_id` (VARCHAR(255)) - User identifier
- `cooldown_hours` (INTEGER) - Cooldown hours (default: 24)
- `weekly_cap` (INTEGER) - Weekly cap (default: 1200)
- `daily_amount` (INTEGER) - Daily amount (default: 200)

**Returns:** Table with `can_claim`, `reason`, `hours_until_eligible`, `weekly_total`

**Example:**
```sql
SELECT * FROM can_claim_daily_credits('user123');
```

**Possible Reasons:**
- `cooldown` - Within cooldown period
- `weekly_cap` - Weekly cap reached
- `NULL` - Can claim

---

## 🛠️ Utilities

### `get_next_token_number(listing_id)`

Get next token number for drop minting.

**Parameters:**
- `listing_id` (UUID) - Listing identifier

**Returns:** `INTEGER` - Next token number

**Example:**
```sql
SELECT get_next_token_number('listing-uuid');
```

---

### `idempotency_key_exists(idempotency_key, buyer_id)`

Check if idempotency key already exists.

**Parameters:**
- `idempotency_key` (VARCHAR(512)) - Idempotency key
- `buyer_id` (VARCHAR(255)) - Buyer identifier

**Returns:** `BOOLEAN`

**Example:**
```sql
SELECT idempotency_key_exists('key-123', 'buyer-uuid');
```

---

### `get_listing_purchase_count(listing_id)`

Get purchase count for a listing.

**Parameters:**
- `listing_id` (UUID) - Listing identifier

**Returns:** `INTEGER` - Purchase count

**Example:**
```sql
SELECT get_listing_purchase_count('listing-uuid');
```

---

## 📝 Function Performance

All functions are marked as `STABLE` or `IMMUTABLE` for optimization:
- `STABLE` - Results consistent within a transaction
- `IMMUTABLE` - Results never change

Functions are optimized for:
- Fast execution
- Index usage
- Minimal database load

---

## 🔄 Function Usage Patterns

### Pattern 1: Validation Before Operation
```typescript
// Check if can purchase
const validation = await client.query(
  'SELECT * FROM can_purchase_listing($1, $2)',
  [listingId, buyerId]
);

if (!validation.rows[0].can_purchase) {
  throw new Error(validation.rows[0].reason);
}
```

### Pattern 2: Statistics Retrieval
```typescript
// Get wallet summary
const summary = await client.query(
  'SELECT * FROM get_user_wallet_summary($1)',
  [userId]
);
```

### Pattern 3: Search Operations
```typescript
// Search listings
const results = await client.query(
  'SELECT * FROM search_listings($1, $2, $3, $4)',
  [searchQuery, 'active', 20, 0]
);
```

---

## 📚 Related Documentation

- [Views & Materialized Views](./04-views.md) - View reference
- [Query Patterns](./10-query-patterns.md) - Usage examples
- [Performance Best Practices](./11-performance-best-practices.md) - Optimization guide

