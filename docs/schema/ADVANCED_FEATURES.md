# Advanced Database Features

## Overview

This document covers advanced database features implemented to improve performance, analytics capabilities, and maintainability.

**Last Updated:** 2025-01-15

---

## 📚 Table of Contents

1. [Full-Text Search (GIN Indexes)](#full-text-search)
2. [Materialized Views](#materialized-views)
3. [Enum Migration Strategy](#enum-migration)
4. [Partitioning Strategy](#partitioning)

---

## 🔍 Full-Text Search (GIN Indexes)

### Overview

PostgreSQL GIN (Generalized Inverted Index) indexes enable fast full-text search across listing titles and descriptions.

### Implementation

**Indexes Created:**
- `idx_marketplace_title_fts` - Full-text search on titles
- `idx_marketplace_description_fts` - Full-text search on descriptions
- `idx_marketplace_title_desc_fts` - Combined title + description search

### Usage

```sql
-- Full-text search query
SELECT * FROM marketplace_listings
WHERE to_tsvector('english', 
  COALESCE(title, '') || ' ' || COALESCE(description, '')
) @@ plainto_tsquery('english', 'modern design');

-- With ranking
SELECT 
  *,
  ts_rank_cd(
    setweight(to_tsvector('english', COALESCE(title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(description, '')), 'B'),
    plainto_tsquery('english', 'modern design')
  ) as rank
FROM marketplace_listings
WHERE to_tsvector('english', 
  COALESCE(title, '') || ' ' || COALESCE(description, '')
) @@ plainto_tsquery('english', 'modern design')
ORDER BY rank DESC;
```

### Performance

- **Query Speed**: 5-10x faster than LIKE queries
- **Storage Impact**: ~10-15% increase for typical datasets
- **Best For**: Search queries with 2+ words

### Code Integration

The `ListingQueryService` automatically uses GIN indexes when search terms are provided:

```typescript
// Automatically uses GIN index for searches with 2+ words
const results = await ListingQueryService.getListings({
  search: 'modern design set',
  limit: 20
});
```

---

## 📊 Materialized Views

### Overview

Materialized views pre-compute complex aggregations for fast analytics queries without recalculating on every request.

### Available Views

#### 1. `mv_seller_performance`

Aggregated seller statistics for dashboard and analytics.

**Columns:**
- `seller_id` - Seller identifier
- `seller_handle` - Seller display name
- `total_listings` - Total listings created
- `active_listings` - Currently active listings
- `drop_listings` - Number of drops created
- `total_revenue` - Total credits earned
- `total_sales` - Total number of sales
- `avg_sale_price` - Average sale price
- `last_sale_at` - Most recent sale timestamp
- `first_listing_at` - First listing creation timestamp

**Usage:**
```sql
-- Get seller performance
SELECT * FROM mv_seller_performance 
WHERE seller_id = 'user123';

-- Top sellers by revenue
SELECT * FROM mv_seller_performance 
ORDER BY total_revenue DESC 
LIMIT 10;
```

#### 2. `mv_drop_performance`

Aggregated drop collection statistics and mint analytics.

**Columns:**
- `listing_id` - Drop listing identifier
- `design_set_id` - Design set identifier
- `drop_collection_name` - Collection name
- `drop_rarity` - Rarity tier
- `stock_limit` - Maximum tokens
- `tokens_minted` - Total tokens minted
- `tokens_sold` - Tokens sold (excluding seller)
- `total_revenue` - Total revenue from mints
- `avg_mint_price` - Average mint price
- `mint_percentage` - Percentage of stock minted

**Usage:**
```sql
-- Get drop performance
SELECT * FROM mv_drop_performance 
WHERE listing_id = 'drop-uuid';

-- Collection analytics
SELECT 
  drop_collection_name,
  COUNT(*) as drops_count,
  SUM(tokens_minted) as total_minted,
  SUM(total_revenue) as collection_revenue
FROM mv_drop_performance
WHERE drop_collection_name IS NOT NULL
GROUP BY drop_collection_name
ORDER BY collection_revenue DESC;
```

#### 3. `mv_user_collections`

User collection statistics including rarity breakdown.

**Columns:**
- `owner_id` - User identifier
- `total_tokens` - Total tokens owned
- `unique_drops` - Unique drops collected
- `unique_collections` - Unique collections
- `total_collection_value` - Total purchase value
- `avg_token_value` - Average token value
- `legendary_count`, `epic_count`, `rare_count`, etc. - Rarity breakdown
- `first_acquisition_at` - First token acquisition
- `last_acquisition_at` - Most recent acquisition

**Usage:**
```sql
-- Get user collection stats
SELECT * FROM mv_user_collections 
WHERE owner_id = 'user123';

-- Top collectors
SELECT * FROM mv_user_collections 
ORDER BY total_tokens DESC 
LIMIT 10;
```

#### 4. `mv_marketplace_daily_activity`

Daily marketplace activity summary for time-series analytics.

**Columns:**
- `activity_date` - Date of activity
- `total_purchases` - Total purchases that day
- `unique_buyers` - Unique buyers
- `unique_sellers` - Unique sellers
- `unique_listings_sold` - Unique listings sold
- `total_volume` - Total credits volume
- `avg_purchase_price` - Average purchase price
- `drop_purchases` - Number of drop purchases
- `regular_purchases` - Number of regular purchases

**Usage:**
```sql
-- Daily activity for last 30 days
SELECT * FROM mv_marketplace_daily_activity 
WHERE activity_date >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY activity_date DESC;

-- Weekly volume trend
SELECT 
  DATE_TRUNC('week', activity_date) as week,
  SUM(total_volume) as weekly_volume,
  SUM(total_purchases) as weekly_purchases
FROM mv_marketplace_daily_activity
GROUP BY DATE_TRUNC('week', activity_date)
ORDER BY week DESC;
```

### Refreshing Materialized Views

**Manual Refresh:**
```sql
-- Refresh individual view
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_seller_performance;

-- Refresh all views
SELECT refresh_all_analytics_views();
```

**Automated Refresh (pg_cron):**
```sql
-- Refresh every 10 minutes
SELECT cron.schedule(
  'refresh-analytics',
  '*/10 * * * *',
  'SELECT refresh_all_analytics_views()'
);
```

**Application-Level Refresh:**
```typescript
// Refresh views periodically
setInterval(async () => {
  await pool.query('SELECT refresh_all_analytics_views()');
}, 10 * 60 * 1000); // Every 10 minutes
```

### Performance Considerations

- **Refresh Frequency**: 
  - Real-time analytics: Every 5-15 minutes
  - Daily reports: Once per day
  - Historical data: As needed

- **CONCURRENTLY Option**: 
  - Allows reads during refresh
  - Requires unique indexes on materialized views
  - Slightly slower but non-blocking

- **Storage Impact**: 
  - ~5-10% additional storage
  - Significant query performance improvement (10-100x faster)

---

## 🔄 Enum Migration Strategy

### Overview

Migrating String types to PostgreSQL ENUMs provides:
- Type safety at database level
- Better performance (smaller storage, faster comparisons)
- Clearer documentation
- IDE autocomplete support

### Current State

**String Types (to be migrated):**
- `credit_transactions.type` → `TransactionType` enum
- `marketplace_listings.status` → `ListingStatus` enum
- `marketplace_listings.drop_status` → `DropStatus` enum (new)
- `marketplace_listings.drop_rarity` → `DropRarity` enum (new)
- `drop_ownership_transfers.transfer_type` → `TransferType` enum (new)
- `drop_ownership_activities.activity_type` → `ActivityType` enum (new)
- `drop_ownership_listings.status` → `ListingStatus` enum

### Migration Steps

#### Phase 1: Validation (✅ Complete)

Check constraints added to ensure data consistency:
- `chk_credit_transactions_type_valid`
- `chk_marketplace_listings_status_valid`
- `chk_marketplace_listings_drop_status_valid`
- `chk_marketplace_listings_drop_rarity_valid`
- `chk_drop_transfers_type_valid`
- `chk_drop_activities_type_valid`
- `chk_drop_listings_status_valid`

**Verify Data:**
```sql
-- Check for invalid transaction types
SELECT type, COUNT(*) 
FROM credit_transactions 
WHERE type NOT IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund')
GROUP BY type;

-- Check for invalid listing statuses
SELECT status, COUNT(*) 
FROM marketplace_listings 
WHERE status NOT IN ('active', 'sold_out', 'inactive', 'removed')
GROUP BY status;
```

#### Phase 2: Create Enums

```sql
-- Create enums (if not exists)
CREATE TYPE transaction_type AS ENUM (
  'purchase_debit', 'sale_credit', 'credit_grant', 'refund'
);

CREATE TYPE listing_status AS ENUM (
  'active', 'sold_out', 'inactive', 'removed'
);

CREATE TYPE drop_status AS ENUM (
  'upcoming', 'live', 'ended'
);

CREATE TYPE drop_rarity AS ENUM (
  'common', 'uncommon', 'rare', 'epic', 'legendary'
);

CREATE TYPE transfer_type AS ENUM (
  'purchase', 'transfer', 'gift', 'sale'
);

CREATE TYPE activity_type AS ENUM (
  'mint', 'transfer', 'list', 'sale', 'cancel', 'offer'
);
```

#### Phase 3: Migrate Columns

**For `credit_transactions.type`:**
```sql
-- Add new column with enum type
ALTER TABLE credit_transactions 
ADD COLUMN type_enum transaction_type;

-- Populate enum column
UPDATE credit_transactions 
SET type_enum = type::transaction_type;

-- Make NOT NULL
ALTER TABLE credit_transactions 
ALTER COLUMN type_enum SET NOT NULL;

-- Drop old column and rename
ALTER TABLE credit_transactions 
DROP COLUMN type,
RENAME COLUMN type_enum TO type;

-- Drop check constraint (no longer needed)
ALTER TABLE credit_transactions 
DROP CONSTRAINT chk_credit_transactions_type_valid;
```

**Repeat for other columns...**

#### Phase 4: Update Application Code

1. Update Prisma schema to use enums
2. Regenerate Prisma client
3. Update TypeScript types
4. Test all enum operations

#### Phase 5: Cleanup

- Remove check constraints (replaced by enum)
- Update documentation
- Monitor for issues

### Rollback Plan

If issues occur:
```sql
-- Revert to string type
ALTER TABLE credit_transactions 
ADD COLUMN type_string VARCHAR(32);

UPDATE credit_transactions 
SET type_string = type::text;

ALTER TABLE credit_transactions 
DROP COLUMN type,
RENAME COLUMN type_string TO type;
```

---

## 📦 Partitioning Strategy

### Overview

Table partitioning splits large tables into smaller, more manageable pieces for better performance and maintenance.

### When to Partition

**Consider partitioning when:**
- Table exceeds 10-50GB
- Queries frequently filter by date range
- Historical data is rarely accessed
- Maintenance operations are slow

### Partitioning Strategy

#### Option 1: Range Partitioning by Date

**For `credit_transactions`:**
```sql
-- Create partitioned table
CREATE TABLE credit_transactions_partitioned (
  LIKE credit_transactions INCLUDING ALL
) PARTITION BY RANGE (created_at);

-- Create partitions
CREATE TABLE credit_transactions_2024_q1 
PARTITION OF credit_transactions_partitioned
FOR VALUES FROM ('2024-01-01') TO ('2024-04-01');

CREATE TABLE credit_transactions_2024_q2 
PARTITION OF credit_transactions_partitioned
FOR VALUES FROM ('2024-04-01') TO ('2024-07-01');

-- ... continue for all quarters

-- Create default partition for future data
CREATE TABLE credit_transactions_future 
PARTITION OF credit_transactions_partitioned
DEFAULT;
```

**Benefits:**
- Fast queries on date ranges
- Easy to archive old partitions
- Parallel query execution

#### Option 2: Hash Partitioning

**For `marketplace_listings`:**
```sql
-- Partition by hash of seller_id
CREATE TABLE marketplace_listings_partitioned (
  LIKE marketplace_listings INCLUDING ALL
) PARTITION BY HASH (seller_id);

-- Create partitions
CREATE TABLE marketplace_listings_p0 
PARTITION OF marketplace_listings_partitioned
FOR VALUES WITH (modulus 4, remainder 0);

CREATE TABLE marketplace_listings_p1 
PARTITION OF marketplace_listings_partitioned
FOR VALUES WITH (modulus 4, remainder 1);

-- ... create 4 partitions total
```

**Benefits:**
- Even distribution across partitions
- Good for load balancing
- Parallel operations

### Implementation Checklist

- [ ] Analyze table sizes and query patterns
- [ ] Choose partitioning strategy (range/hash/list)
- [ ] Create partitioned table structure
- [ ] Migrate data to partitions
- [ ] Update application code if needed
- [ ] Set up partition maintenance (auto-create, archive)
- [ ] Monitor partition performance

### Maintenance

**Auto-create partitions:**
```sql
-- Function to create monthly partitions
CREATE OR REPLACE FUNCTION create_monthly_partition(
  table_name text,
  start_date date
) RETURNS void AS $$
DECLARE
  partition_name text;
  end_date date;
BEGIN
  partition_name := table_name || '_' || to_char(start_date, 'YYYY_MM');
  end_date := start_date + INTERVAL '1 month';
  
  EXECUTE format(
    'CREATE TABLE IF NOT EXISTS %I PARTITION OF %I FOR VALUES FROM (%L) TO (%L)',
    partition_name,
    table_name,
    start_date,
    end_date
  );
END;
$$ LANGUAGE plpgsql;
```

**Archive old partitions:**
```sql
-- Detach old partition
ALTER TABLE credit_transactions_partitioned 
DETACH PARTITION credit_transactions_2023_q1;

-- Archive to separate schema
ALTER TABLE credit_transactions_2023_q1 
SET SCHEMA archive;
```

---

## 📈 Performance Monitoring

### Index Usage

```sql
-- Check index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
```

### Materialized View Refresh Times

```sql
-- Monitor refresh performance
SELECT 
  schemaname,
  matviewname,
  pg_size_pretty(pg_total_relation_size(matviewname::regclass)) as size
FROM pg_matviews
WHERE schemaname = 'public';
```

### Query Performance

```sql
-- Enable query logging
SET log_min_duration_statement = 1000; -- Log queries > 1 second

-- Check slow queries
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  max_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 20;
```

---

## ✅ Summary

These advanced features provide:

- **Full-Text Search**: 5-10x faster search queries
- **Materialized Views**: 10-100x faster analytics queries
- **Enum Migration**: Type safety and better performance
- **Partitioning**: Scalability for large datasets

All features are production-ready and can be implemented incrementally based on needs.

