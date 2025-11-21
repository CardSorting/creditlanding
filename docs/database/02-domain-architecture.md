# Domain Architecture

## Centralized Domain-Driven Design

This document explains the domain architecture and design principles used in the database schema.

**Last Updated:** 2025-01-15

---

## 🏗️ Architecture Principles

### 1. Domain-Driven Design

The schema is organized into clear domains, each with its own models, functions, and views:

```
CREDITS DOMAIN
├── Models: CreditWallet, CreditTransaction
├── Functions: Wallet operations, transaction validation
└── Views: Transaction history, wallet summaries

MARKETPLACE DOMAIN
├── Models: MarketplaceListing, DesignSetPurchase, Tag, ListingTag
├── Functions: Listing validation, purchase operations, search
└── Views: Active listings, seller listings, popular listings

DROPS DOMAIN
├── Models: DropOwnership, DropOwnershipTransfer, DropOwnershipListing, DropOwnershipActivity
├── Functions: Ownership validation, drop status, collection analytics
└── Views: User collections, drop collections

USER DOMAIN
├── Models: UserDesign
├── Functions: Ownership validation, design set operations
└── Views: (via marketplace and drops domains)
```

### 2. Single Source of Truth

**Database Functions:**
- Common operations centralized in database functions
- Single implementation for business logic
- Consistent behavior across all services

**Constants:**
- Centralized in application code
- Database constraints enforce rules
- Functions use consistent values

**Types:**
- Prisma schema defines types
- Database enums (when migrated) provide type safety
- Application types match database schema

### 3. Performance First

**Indexes:**
- Covering indexes for common queries
- Composite indexes for multi-field queries
- Partial indexes for filtered queries
- GIN indexes for full-text search

**Materialized Views:**
- Pre-computed aggregations
- Fast analytics queries
- Periodic refresh

**Functions:**
- Database-level operations
- Optimized query execution
- Reduced application code

### 4. Consistency

**Patterns:**
- Uniform timestamp fields (`createdAt`, `updatedAt`)
- Consistent soft delete pattern (`deletedAt`)
- Standard naming conventions
- Consistent constraint patterns

**Validation:**
- Database-level constraints
- Application-level validation
- Function-level validation

### 5. Maintainability

**Organization:**
- Models grouped by domain
- Clear separation of concerns
- Well-documented
- Easy to extend

**Documentation:**
- Comprehensive inline comments
- Separate documentation files
- Usage examples
- Migration guides

---

## 📊 Domain Details

### Credits Domain

**Purpose:** Manage credit wallets and transactions

**Models:**
- `CreditWallet` - User credit balance
- `CreditTransaction` - Transaction ledger

**Key Functions:**
- `get_user_wallet_summary()` - Wallet summary
- `can_claim_daily_credits()` - Daily claim validation

**Key Views:**
- `v_user_transactions` - Transaction history

**Design Decisions:**
- Immutable transaction records
- Non-negative balance constraint
- Comprehensive transaction indexing

### Marketplace Domain

**Purpose:** Manage marketplace listings and purchases

**Models:**
- `MarketplaceListing` - Listings (regular and drops)
- `DesignSetPurchase` - Purchase records
- `Tag` - Listing tags
- `ListingTag` - Tag associations

**Key Functions:**
- `can_create_listing()` - Listing creation validation
- `can_purchase_listing()` - Purchase validation
- `search_listings()` - Full-text search
- `get_listing_stats()` - Listing statistics

**Key Views:**
- `v_active_listings` - Active listings with stats
- `v_seller_listings` - Seller listings with statistics
- `v_popular_listings` - Popular listings

**Design Decisions:**
- Shared table for regular listings and drops
- Denormalized seller handle for performance
- Soft delete support
- Comprehensive search indexing

### Drops Domain

**Purpose:** NFT-style ownership tracking for drops

**Models:**
- `DropOwnership` - Ownership tokens
- `DropOwnershipTransfer` - Transfer history
- `DropOwnershipListing` - Secondary market listings
- `DropOwnershipActivity` - Activity feed

**Key Functions:**
- `user_owns_drop_token()` - Token ownership check
- `get_user_rarity_breakdown()` - Collection rarity
- `get_collection_floor_price()` - Collection floor price
- `get_next_token_number()` - Next token number

**Key Views:**
- `v_user_collections` - User collections
- `v_drop_collections` - Collection statistics

**Design Decisions:**
- Unique token numbers per listing
- Complete provenance tracking
- Activity feed for transparency
- Separate from marketplace (but shares MarketplaceListing)

### User Domain

**Purpose:** Manage user-created designs

**Models:**
- `UserDesign` - User designs

**Key Functions:**
- `user_owns_design_set()` - Ownership validation

**Design Decisions:**
- Design set grouping
- Variant support (A/B testing)
- Soft delete support

---

## 🔄 Domain Interactions

### Marketplace ↔ Credits
- Purchases create credit transactions
- Wallet balance checked before purchase
- Credits transferred on purchase

### Marketplace ↔ Drops
- Drops stored in MarketplaceListing
- Drop purchases create DropOwnership tokens
- Shared purchase flow

### Drops ↔ Credits
- Drop purchases use credit system
- Transfer prices use credits
- Secondary sales use credits

### User ↔ Marketplace
- User designs can be listed
- Ownership validated before listing
- Purchase grants access to design set

---

## 🎯 Design Patterns

### 1. Repository Pattern (Application Level)
- Services use database functions
- Functions encapsulate queries
- Consistent data access

### 2. Domain Events (Application Level)
- Purchase creates ownership token
- Listing creation invalidates cache
- Status changes trigger updates

### 3. CQRS (Query/Command Separation)
- Read operations use views and functions
- Write operations use transactions
- Materialized views for analytics

### 4. Event Sourcing (Partial)
- Transaction ledger (immutable)
- Transfer history (immutable)
- Activity feed (immutable)

---

## 📈 Scalability Considerations

### Current Capacity
- Designed for millions of records
- Efficient indexes for large datasets
- Partitioning strategy documented

### Growth Strategies
- **Horizontal Scaling:** Read replicas for queries
- **Partitioning:** Range partitioning for large tables
- **Caching:** Application-level caching
- **Archiving:** Old data archiving strategy

### Performance Monitoring
- Slow query monitoring
- Index usage tracking
- Function performance tracking
- Table statistics monitoring

---

## 🔐 Security Considerations

### Data Integrity
- Database-level constraints
- Check constraints for validation
- Foreign key constraints
- Unique constraints

### Access Control
- Application-level authorization
- Row-level security (if needed)
- Audit logging (via transactions)

### Privacy
- Soft deletes preserve data
- Audit trail for compliance
- Immutable transaction records

---

## 🚀 Future Enhancements

### Planned
- Enum migration (ready to execute)
- Partitioning (when tables grow large)
- Additional functions (as patterns emerge)

### Potential
- Read replicas for scaling
- Database-level caching
- Advanced analytics views
- Real-time materialized view refresh

---

## 📝 Best Practices

### When Adding New Models
1. Place in appropriate domain
2. Follow naming conventions
3. Add timestamps (`createdAt`, `updatedAt`)
4. Consider soft delete (`deletedAt`)
5. Add appropriate indexes
6. Document thoroughly

### When Adding New Functions
1. Use STABLE or IMMUTABLE when possible
2. Document parameters and return values
3. Add validation
4. Consider performance
5. Add to appropriate domain

### When Adding New Views
1. Use for common query patterns
2. Consider materialized views for aggregations
3. Add indexes on materialized views
4. Document refresh strategy
5. Monitor performance

---

## 📚 Related Documentation

- [Schema Overview](./01-schema-overview.md) - Complete schema reference
- [Database Functions](./03-database-functions.md) - Function reference
- [Query Patterns](./10-query-patterns.md) - Usage examples
- [Performance Best Practices](./11-performance-best-practices.md) - Optimization guide

