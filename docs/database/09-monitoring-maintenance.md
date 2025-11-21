# Monitoring & Maintenance

## Performance Monitoring and Database Maintenance

**Last Updated:** 2025-01-15

---

## 📊 Monitoring Views

### `v_slow_queries`
Monitor queries taking >100ms on average.

**Usage:**
```sql
SELECT * FROM v_slow_queries LIMIT 10;
```

### `v_index_usage_stats`
Track index usage and find unused indexes.

**Usage:**
```sql
SELECT * FROM v_index_usage_stats WHERE usage_level = 'UNUSED';
```

### `v_table_statistics`
Monitor table sizes and maintenance needs.

**Usage:**
```sql
SELECT * FROM v_table_statistics ORDER BY total_size DESC;
```

### `v_function_performance`
Track database function performance.

**Usage:**
```sql
SELECT * FROM v_function_performance ORDER BY mean_time DESC;
```

---

## 🔄 Maintenance Tasks

### Daily
- Monitor slow queries
- Check index usage
- Review table statistics

### Weekly
- Refresh materialized views
- Analyze tables
- Review function performance

### Monthly
- Review unused indexes
- Optimize slow queries
- Update statistics

---

## 📚 Related Documentation

See [Views & Materialized Views](./04-views.md) for detailed monitoring view reference.

