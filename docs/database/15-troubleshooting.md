# Troubleshooting

## Common Issues and Solutions

**Last Updated:** 2025-01-15

---

## 🔧 Common Issues

### Migration Fails

**Issue:** Migration fails with constraint violation

**Solution:**
1. Check error message
2. Find violating data
3. Fix data
4. Retry migration

### Slow Queries

**Issue:** Queries are slow

**Solution:**
1. Check `v_slow_queries`
2. Review query plan
3. Add indexes if needed
4. Optimize query

### Index Not Used

**Issue:** Index exists but not used

**Solution:**
1. Check `v_index_usage_stats`
2. Review query
3. Update statistics
4. Consider query rewrite

---

## 📚 Related Documentation

- [Migration Guide](./07-migration-guide.md) - Migration troubleshooting
- [Performance Best Practices](./11-performance-best-practices.md) - Optimization

