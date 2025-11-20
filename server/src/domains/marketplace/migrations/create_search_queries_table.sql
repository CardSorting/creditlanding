-- ============================================
-- Search Queries Tracking Table
-- ============================================
-- Tracks actual user search queries for analytics and suggestions
-- Created: 2025-01-XX
--
-- Purpose:
-- - Track search queries for better suggestions
-- - Analyze search patterns
-- - Improve search relevance
-- ============================================

-- Create search_queries table
CREATE TABLE IF NOT EXISTS search_queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- The search query (normalized, lowercase)
  query VARCHAR(255) NOT NULL,
  
  -- Number of results returned
  result_count INTEGER NOT NULL DEFAULT 0,
  
  -- User who performed the search (optional for anonymous searches)
  user_id VARCHAR(255),
  
  -- Timestamp of the search
  searched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Additional metadata (stored as JSONB for flexibility)
  filters JSONB,
  
  -- Indexes
  CONSTRAINT search_queries_query_length CHECK (LENGTH(query) >= 2),
  CONSTRAINT search_queries_result_count_positive CHECK (result_count >= 0)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_search_queries_query ON search_queries(query);
CREATE INDEX IF NOT EXISTS idx_search_queries_searched_at ON search_queries(searched_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_queries_user_id ON search_queries(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_search_queries_query_prefix ON search_queries(query text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_search_queries_recent ON search_queries(searched_at DESC) WHERE searched_at >= NOW() - INTERVAL '30 days';

-- Composite index for popular queries query
CREATE INDEX IF NOT EXISTS idx_search_queries_popular ON search_queries(query, searched_at DESC);

-- Partial index for active queries (last 7 days)
CREATE INDEX IF NOT EXISTS idx_search_queries_active ON search_queries(query, searched_at DESC) 
  WHERE searched_at >= NOW() - INTERVAL '7 days';

-- Add comments
COMMENT ON TABLE search_queries IS 'Tracks user search queries for analytics and suggestions';
COMMENT ON COLUMN search_queries.query IS 'Normalized search query (lowercase, trimmed)';
COMMENT ON COLUMN search_queries.result_count IS 'Number of results returned for this query';
COMMENT ON COLUMN search_queries.user_id IS 'User who performed the search (NULL for anonymous)';
COMMENT ON COLUMN search_queries.searched_at IS 'Timestamp when the search was performed';
COMMENT ON COLUMN search_queries.filters IS 'Additional search filters (tags, price range, etc.)';

-- Optional: Create a materialized view for popular queries (refreshed periodically)
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_popular_search_queries AS
SELECT
  query,
  COUNT(*) as search_count,
  AVG(result_count)::INTEGER as avg_result_count,
  MAX(searched_at) as last_searched,
  COUNT(DISTINCT user_id) as unique_users
FROM search_queries
WHERE searched_at >= NOW() - INTERVAL '30 days'
  AND LENGTH(query) >= 2
GROUP BY query
ORDER BY search_count DESC, last_searched DESC
LIMIT 100;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_popular_search_queries_query ON mv_popular_search_queries(query);

COMMENT ON MATERIALIZED VIEW mv_popular_search_queries IS 'Pre-computed popular search queries (refresh periodically)';

-- Function to refresh the materialized view (call periodically)
CREATE OR REPLACE FUNCTION refresh_popular_search_queries()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_popular_search_queries;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION refresh_popular_search_queries() IS 'Refreshes the popular search queries materialized view';

-- Optional: Cleanup old queries (older than 90 days) - run periodically
CREATE OR REPLACE FUNCTION cleanup_old_search_queries()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM search_queries
  WHERE searched_at < NOW() - INTERVAL '90 days';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION cleanup_old_search_queries() IS 'Removes search queries older than 90 days';

