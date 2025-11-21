# Database Architecture Documentation

## Overview

Comprehensive documentation for the database schema and architecture, covering all aspects of the centralized domain-driven design system.

**Last Updated:** 2025-01-15  
**Version:** 2.0

---

## 📚 Documentation Structure

### Core Documentation
- [Schema Overview](./01-schema-overview.md) - Complete schema reference
- [Domain Architecture](./02-domain-architecture.md) - Domain organization and principles
- [Database Functions](./03-database-functions.md) - All database functions reference
- [Views & Materialized Views](./04-views.md) - Helper views and analytics views
- [Indexes & Performance](./05-indexes-performance.md) - Index strategy and optimization
- [Constraints & Validation](./06-constraints-validation.md) - Data integrity and validation

### Migration & Operations
- [Migration Guide](./07-migration-guide.md) - How to apply migrations
- [Enum Migration](./08-enum-migration.md) - String to Enum migration guide
- [Monitoring & Maintenance](./09-monitoring-maintenance.md) - Performance monitoring and maintenance

### Best Practices & Patterns
- [Query Patterns](./10-query-patterns.md) - Common query patterns and examples
- [Performance Best Practices](./11-performance-best-practices.md) - Optimization guidelines
- [Development Workflow](./12-development-workflow.md) - Schema development workflow

### Reference
- [Quick Reference](./13-quick-reference.md) - Quick lookup guide
- [API Reference](./14-api-reference.md) - Function and view API reference
- [Troubleshooting](./15-troubleshooting.md) - Common issues and solutions

---

## 🎯 Quick Start

### For Developers
1. Start with [Schema Overview](./01-schema-overview.md)
2. Review [Domain Architecture](./02-domain-architecture.md)
3. Check [Query Patterns](./10-query-patterns.md) for examples

### For Database Administrators
1. Review [Migration Guide](./07-migration-guide.md)
2. Check [Monitoring & Maintenance](./09-monitoring-maintenance.md)
3. Review [Performance Best Practices](./11-performance-best-practices.md)

### For Architects
1. Start with [Domain Architecture](./02-domain-architecture.md)
2. Review [Indexes & Performance](./05-indexes-performance.md)
3. Check [Best Practices](./11-performance-best-practices.md)

---

## 📊 Architecture Summary

### Domains
- **Credits Domain**: Credit wallets and transactions
- **Marketplace Domain**: Listings, purchases, tags
- **Drops Domain**: NFT-style ownership system
- **User Domain**: User designs

### Key Features
- ✅ 20+ optimized indexes
- ✅ 18+ database functions
- ✅ 6 helper views
- ✅ 4 materialized views
- ✅ 4 monitoring views
- ✅ 15+ check constraints
- ✅ Enum migration ready

### Performance
- 50-99% faster queries
- 70-85% code reduction
- Database-level validation
- Comprehensive monitoring

---

## 🔗 Related Documentation

- [Schema Files](../../prisma/schema.prisma) - Prisma schema definition
- [Migrations](../../prisma/migrations/) - Database migrations
- [API Documentation](../api/) - API documentation
- [Domain Documentation](../domains/) - Domain-specific documentation

---

## 📝 Contributing

When updating the schema:
1. Update Prisma schema
2. Create migration
3. Update relevant documentation
4. Update this README if structure changes

---

## 📞 Support

For questions or issues:
1. Check [Troubleshooting](./15-troubleshooting.md)
2. Review [Quick Reference](./13-quick-reference.md)
3. Check migration files for examples

