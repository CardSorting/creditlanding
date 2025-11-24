-- Migration: Credit System World-Class Improvements
-- Adds event store and audit log tables for event sourcing and compliance

-- ============================================
-- EVENT STORE TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS credit_domain_events (
    event_id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_id VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB NOT NULL,
    occurred_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,
    
    -- Indexes for common queries
    CONSTRAINT credit_domain_events_aggregate_id_fkey 
        FOREIGN KEY (aggregate_id) REFERENCES credit_wallets(user_id) ON DELETE CASCADE
);

-- Indexes for event store
CREATE INDEX IF NOT EXISTS idx_credit_domain_events_aggregate 
    ON credit_domain_events(aggregate_id, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_credit_domain_events_type 
    ON credit_domain_events(event_type, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_credit_domain_events_occurred_at 
    ON credit_domain_events(occurred_at DESC);

-- ============================================
-- AUDIT LOG TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS credit_audit_log (
    id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(255) NOT NULL,
    changes JSONB NOT NULL DEFAULT '[]'::jsonb,
    ip_address VARCHAR(45),
    user_agent TEXT,
    result VARCHAR(20) NOT NULL CHECK (result IN ('success', 'failure')),
    error_message TEXT,
    metadata JSONB,
    
    -- Indexes for common queries
    CONSTRAINT credit_audit_log_user_id_fkey 
        FOREIGN KEY (user_id) REFERENCES credit_wallets(user_id) ON DELETE CASCADE
);

-- Indexes for audit log
CREATE INDEX IF NOT EXISTS idx_credit_audit_log_user 
    ON credit_audit_log(user_id, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_credit_audit_log_action 
    ON credit_audit_log(action, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_credit_audit_log_resource 
    ON credit_audit_log(resource_type, resource_id, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_credit_audit_log_timestamp 
    ON credit_audit_log(timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_credit_audit_log_result 
    ON credit_audit_log(result, timestamp DESC);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE credit_domain_events IS 
    'Event store for credit domain events (event sourcing pattern)';

COMMENT ON TABLE credit_audit_log IS 
    'Audit log for compliance and security (SOX, PCI-DSS)';

COMMENT ON COLUMN credit_domain_events.aggregate_id IS 
    'Aggregate root ID (user_id for credit wallets)';

COMMENT ON COLUMN credit_domain_events.event_data IS 
    'Event payload as JSON';

COMMENT ON COLUMN credit_audit_log.changes IS 
    'Array of field changes: [{field, oldValue, newValue}]';

COMMENT ON COLUMN credit_audit_log.result IS 
    'Operation result: success or failure';

