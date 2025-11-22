# Credits Domain Documentation

> **Comprehensive credits system documentation** - From basic usage to advanced features.

**Note**: This directory was renamed from `credits/` to `credits-domain/` for clarity. The credits domain refers to the credit system architecture, not acknowledgments.

---

## 🚀 Quick Start

**New to the credits system?** Start here:

| Step | Document | Description |
|------|----------|-------------|
| 1 | [Getting Started](./getting-started/README.md) | Quick start guide |
| 2 | [Architecture](./architecture/README.md) | System architecture |
| 3 | [Usage Guides](./usage-guides/README.md) | Practical examples |

---

## 📚 Documentation Structure

### 🎯 Core Documentation
| Document | Description |
|----------|-------------|
| [Getting Started](./getting-started/README.md) | Quick start guide |
| [Architecture](./architecture/README.md) | System architecture and design |
| [API Reference](./api-reference/README.md) | Complete API documentation |
| [Usage Guides](./usage-guides/README.md) | Practical usage examples |
| [Best Practices](./best-practices/README.md) | Recommended patterns |
| [Advanced Topics](./advanced/README.md) | Advanced features |
| [Migration Guide](./migration/README.md) | Migrating from legacy systems |
| [Troubleshooting](./troubleshooting/README.md) | Common issues and solutions |
| [Examples](./examples/README.md) | Code examples and recipes |

### 🔗 Quick Links
| Resource | Link |
|----------|------|
| **API Endpoints** | [Endpoints](./api-reference/endpoints.md) |
| **Service Reference** | [Services](./api-reference/services.md) |
| **Type Definitions** | [Types](./api-reference/types.md) |
| **Common Patterns** | [Patterns](./usage-guides/patterns.md) |
| **Error Handling** | [Errors](./troubleshooting/errors.md) |
| **Quick Reference** | [Quick Reference](./QUICK_REFERENCE.md) |
| **Complete Index** | [Index](./INDEX.md) |

---

## 🎯 Key Concepts

### Single Source of Truth
All credit operations go through the centralized Credits Domain, ensuring consistency and maintainability.

### Three Service Layers
1. **Low-Level Services** - Direct database operations (`CreditService`, `TransactionService`, `WalletService`)
2. **Transaction-Aware Services** - Work within existing transactions (`PurchaseOperations`)
3. **High-Level Facade** - Automatic transaction management (`CreditOperations`)

### Core Principles
- **Atomicity** - All operations are transaction-safe
- **Idempotency** - Safe retries with idempotency keys
- **Validation** - Pre-flight validation before execution
- **Extensibility** - Hooks and policies for customization
- **Observability** - Transaction IDs and rich error context

---

## 📖 Learning Paths

### Beginner Path
```
Getting Started → Usage Guides → Examples → Best Practices
```

### Intermediate Path
```
Architecture → API Reference → Usage Guides → Advanced Topics
```

### Advanced Path
```
Architecture → Advanced Topics → Migration Guide → Best Practices
```

---

## 🔗 Related Documentation

| Topic | Documentation |
|-------|---------------|
| **Credits Implementation** | [Implementation/Credits](../implementation/credits/) |
| **Database Schema** | [Database Documentation](../database/README.md) |
| **Credits Centralization** | [Credits Centralization](../implementation/credits/CREDITS_CENTRALIZATION.md) |
| **Credits Improvements** | [Credits Improvements](../implementation/credits/CREDITS_ADVANCED_IMPROVEMENTS.md) |
| **Main Index** | [Documentation Index](../README.md) |

---

## 🆘 Getting Help

**Need assistance?**

1. Check the [Troubleshooting Guide](./troubleshooting/README.md) for common issues
2. Review [Examples](./examples/README.md) for code samples
3. See [Best Practices](./best-practices/README.md) for recommended patterns
4. Consult [API Reference](./api-reference/README.md) for detailed API docs

---

**Last Updated**: 2025-01-15
