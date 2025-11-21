# Views & Materialized Views

## Complete Views Reference

This document provides a comprehensive reference for all database views and materialized views.

**Last Updated:** 2025-01-15

---

## 📊 View Categories

1. [Helper Views](#helper-views) - Reusable query views
2. [Materialized Views](#materialized-views) - Pre-computed analytics
3. [Monitoring Views](#monitoring-views) - Performance monitoring

---

## 👁️ Helper Views

### `v_active_listings`

Active listings with purchase statistics and stock status.

**Columns:** All `marketplace_listings` columns plus:
- `purchase_count` - Number of purchases
- `total_revenue` - Total revenue from sales
- `has_stock` - Whether listing has stock
- `calculated_drop_status` - Calculated drop status

**Usage:**
```sql
-- Get active listings with stats
SELECT * FROM v_active_listings
WHERE seller_id = 'seller-uuid'
ORDER BY total_revenue DESC;

-- Filter by stock availability
SELECT * FROM v_active_listings
WHERE has_stock = true;
```

**Performance:** Uses indexes on underlying tables

---

### `v_user_collections`

User's drop collection with listing details.

**Columns:**
- `ownership_id` - Ownership token ID
- `owner_id` - Owner identifier
- `token_number` - Token number
- `acquired_at` - Acquisition timestamp
- `purchase_price` - Purchase price
- `listing_id` - Listing identifier
- `design_set_id` - Design set identifier
- `listing_title` - Listing title
- `drop_collection_name` - Collection name
- `drop_rarity` - Rarity tier
- `drop_traits` - Traits (JSONB)
- `seller_id` - Seller identifier
- `seller_handle` - Seller handle

**Usage:**
```sql
-- Get user's collection
SELECT * FROM v_user_collections
WHERE owner_id = 'user-uuid'
ORDER BY acquired_at DESC;

-- Filter by collection
SELECT * FROM v_user_collections
WHERE owner_id = 'user-uuid'
  AND drop_collection_name = 'Summer 2025 Collection';
```

---

### `v_seller_listings`

Seller's listings with aggregated statistics.

**Columns:** All `marketplace_listings` columns plus:
- `total_sales` - Total number of sales
- `total_revenue` - Total revenue
- `avg_sale_price` - Average sale price
- `first_sale_at` - First sale timestamp
- `last_sale_at` - Last sale timestamp
- `sales_last_7_days` - Sales in last 7 days
- `sales_last_30_days` - Sales in last 30 days

**Usage:**
```sql
-- Get seller's listings with stats
SELECT * FROM v_seller_listings
WHERE seller_id = 'seller-uuid'
ORDER BY total_revenue DESC;

-- Filter by recent sales
SELECT * FROM v_seller_listings
WHERE seller_id = 'seller-uuid'
  AND sales_last_7_days > 0;
```

---

### `v_user_transactions`

User transactions with related listing information.

**Columns:** All `credit_transactions` columns plus:
- `listing_title` - Listing title
- `listing_seller_id` - Listing seller ID
- `listing_seller_handle` - Listing seller handle
- `type_display` - Human-readable type

**Usage:**
```sql
-- Get user transactions with listing details
SELECT * FROM v_user_transactions
WHERE user_id = 'user-uuid'
ORDER BY created_at DESC;

-- Filter by transaction type
SELECT * FROM v_user_transactions
WHERE user_id = 'user-uuid'
  AND type = 'purchase_debit';
```

---

### `v_drop_collections`

Drop collections with aggregated statistics.

**Columns:**
- `drop_collection_name` - Collection name
- `total_drops` - Total drops in collection
- `live_drops` - Live drops count
- `upcoming_drops` - Upcoming drops count
- `ended_drops` - Ended drops count
- `total_tokens_minted` - Total tokens minted
- `total_collection_revenue` - Total revenue
- `avg_mint_price` - Average mint price
- `first_drop_at` - First drop timestamp
- `last_drop_at` - Last drop timestamp

**Usage:**
```sql
-- Get collection statistics
SELECT * FROM v_drop_collections
ORDER BY total_collection_revenue DESC;

-- Filter by collection
SELECT * FROM v_drop_collections
WHERE drop_collection_name = 'Summer 2025 Collection';
```

---

### `v_popular_listings`

Popular listings ranked by sales and revenue.

**Columns:** All `marketplace_listings` columns plus:
- `sales_count` - Number of sales
- `total_revenue` - Total revenue
- `avg_price` - Average price
- `recent_sales` - Sales in last 7 days
- `popularity_rank` - Popularity rank

**Usage:**
```sql
-- Get top popular listings
SELECT * FROM v_popular_listings
ORDER BY popularity_rank
LIMIT 20;

-- Filter by recent activity
SELECT * FROM v_popular_listings
WHERE recent_sales > 0
ORDER BY popularity_rank;
```

---

## 📊 Materialized Views

### `mv_seller_performance`

Aggregated seller performance metrics.

**Columns:**
- `seller_id` - Seller identifier
- `seller_handle` - Seller handle
- `total_listings` - Total listings created
- `active_listings` - Currently active listings
- `drop_listings` - Number of drops
- `total_revenue` - Total credits earned
- `total_sales` - Total number of sales
- `avg_sale_price` - Average sale price
- `last_sale_at` - Most recent sale
- `first_listing_at` - First listing creation

**Usage:**
```sql
-- Get seller performance
SELECT * FROM mv_seller_performance
WHERE seller_id = 'seller-uuid';

-- Top sellers by revenue
SELECT * FROM mv_seller_performance
ORDER BY total_revenue DESC
LIMIT 10;
```

**Refresh:**
```sql
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_seller_performance;
```

---

### `mv_drop_performance`

Aggregated drop collection statistics.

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
- `first_mint_at` - First mint timestamp
- `last_mint_at` - Last mint timestamp
- `mint_percentage` - Percentage of stock minted

**Usage:**
```sql
-- Get drop performance
SELECT * FROM mv_drop_performance
WHERE listing_id = 'listing-uuid';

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

**Refresh:**
```sql
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_drop_performance;
```

---

### `mv_user_collections`

User collection statistics with rarity breakdown.

**Columns:**
- `owner_id` - User identifier
- `total_tokens` - Total tokens owned
- `unique_drops` - Unique drops collected
- `unique_collections` - Unique collections
- `total_collection_value` - Total purchase value
- `avg_token_value` - Average token value
- `legendary_count` - Legendary tokens count
- `epic_count` - Epic tokens count
- `rare_count` - Rare tokens count
- `uncommon_count` - Uncommon tokens count
- `common_count` - Common tokens count
- `first_acquisition_at` - First token acquisition
- `last_acquisition_at` - Most recent acquisition

**Usage:**
```sql
-- Get user collection stats
SELECT * FROM mv_user_collections
WHERE owner_id = 'user-uuid';

-- Top collectors
SELECT * FROM mv_user_collections
ORDER BY total_tokens DESC
LIMIT 10;
```

**Refresh:**
```sql
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_user_collections;
```

---

### `mv_marketplace_daily_activity`

Daily marketplace activity summary.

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

**Refresh:**
```sql
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_marketplace_daily_activity;
```

---

## 📈 Monitoring Views

### `v_slow_queries`

Monitor slow queries (requires `pg_stat_statements` extension).

**Columns:**
- `query` - Query text
- `calls` - Number of calls
- `total_exec_time` - Total execution time
- `mean_exec_time` - Mean execution time
- `max_exec_time` - Maximum execution time
- `min_exec_time` - Minimum execution time
- `stddev_exec_time` - Standard deviation
- `cache_hit_ratio` - Cache hit ratio percentage

**Usage:**
```sql
-- Get slow queries
SELECT * FROM v_slow_queries
LIMIT 10;

-- Queries taking more than 500ms
SELECT * FROM v_slow_queries
WHERE mean_exec_time > 500
ORDER BY mean_exec_time DESC;
```

**Setup:**
```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

---

### `v_index_usage_stats`

Monitor index usage and identify unused indexes.

**Columns:**
- `schemaname` - Schema name
- `tablename` - Table name
- `indexname` - Index name
- `index_scans` - Number of index scans
- `tuples_read` - Tuples read
- `tuples_fetched` - Tuples fetched
- `index_size` - Index size (formatted)
- `usage_level` - Usage level (UNUSED, LOW, MEDIUM, HIGH)

**Usage:**
```sql
-- Find unused indexes
SELECT * FROM v_index_usage_stats
WHERE usage_level = 'UNUSED';

-- Low usage indexes
SELECT * FROM v_index_usage_stats
WHERE usage_level = 'LOW'
ORDER BY index_scans ASC;
```

---

### `v_table_statistics`

Monitor table sizes and maintenance statistics.

**Columns:**
- `schemaname` - Schema name
- `tablename` - Table name
- `total_size` - Total size (table + indexes)
- `table_size` - Table size only
- `indexes_size` - Indexes size
- `row_count` - Live row count
- `dead_rows` - Dead row count
- `last_vacuum` - Last vacuum timestamp
- `last_autovacuum` - Last autovacuum timestamp
- `last_analyze` - Last analyze timestamp
- `last_autoanalyze` - Last autoanalyze timestamp

**Usage:**
```sql
-- Largest tables
SELECT * FROM v_table_statistics
ORDER BY total_size DESC
LIMIT 10;

-- Tables needing vacuum
SELECT * FROM v_table_statistics
WHERE dead_rows > 1000
ORDER BY dead_rows DESC;
```

---

### `v_function_performance`

Monitor database function performance.

**Columns:**
- `schemaname` - Schema name
- `funcname` - Function name
- `calls` - Number of calls
- `total_time` - Total execution time
- `mean_time` - Mean execution time
- `self_time` - Self execution time
- `avg_time_per_call` - Average time per call

**Usage:**
```sql
-- Slowest functions
SELECT * FROM v_function_performance
ORDER BY mean_time DESC
LIMIT 10;

-- Most called functions
SELECT * FROM v_function_performance
ORDER BY calls DESC
LIMIT 10;
```

---

## 🔄 Refresh Strategy

### Materialized Views Refresh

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

### Refresh Frequency Recommendations

- **Real-time Analytics:** Every 5-15 minutes
- **Daily Reports:** Once per day
- **Historical Data:** As needed
- **Monitoring Views:** Real-time (no refresh needed)

---

## 📊 Performance Considerations

### Helper Views
- **Performance:** Fast (uses indexes)
- **Refresh:** Automatic (no refresh needed)
- **Storage:** No additional storage

### Materialized Views
- **Performance:** Very fast (pre-computed)
- **Refresh:** Manual or scheduled
- **Storage:** Additional storage required (~5-10%)

### Monitoring Views
- **Performance:** Fast (reads from system tables)
- **Refresh:** Automatic
- **Storage:** No additional storage

---

## 📚 Related Documentation

- [Database Functions](./03-database-functions.md) - Function reference
- [Indexes & Performance](./05-indexes-performance.md) - Performance guide
- [Monitoring & Maintenance](./09-monitoring-maintenance.md) - Maintenance guide

