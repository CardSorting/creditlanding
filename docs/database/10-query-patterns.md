# Query Patterns

## Common Query Patterns and Examples

**Last Updated:** 2025-01-15

---

## 🔍 Common Patterns

### Ownership Validation
```typescript
const owns = await client.query(
  'SELECT user_owns_design_set($1, $2) as owns',
  [userId, designSetId]
);
```

### Purchase Validation
```typescript
const validation = await client.query(
  'SELECT * FROM can_purchase_listing($1, $2)',
  [listingId, buyerId]
);
```

### Statistics Retrieval
```typescript
const summary = await client.query(
  'SELECT * FROM get_user_wallet_summary($1)',
  [userId]
);
```

### Search Operations
```typescript
const results = await client.query(
  'SELECT * FROM search_listings($1, $2, $3, $4)',
  [searchQuery, 'active', 20, 0]
);
```

---

## 📚 Related Documentation

- [Database Functions](./03-database-functions.md) - Function reference
- [Views & Materialized Views](./04-views.md) - View usage

