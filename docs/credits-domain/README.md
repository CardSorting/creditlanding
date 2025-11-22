# Credits Domain Documentation

> **Note**: This directory was renamed from `credits/` to `credits-domain/` for clarity. The credits domain refers to the credit system architecture, not acknowledgments.

## Overview

Welcome to the comprehensive documentation for the Credits Domain. This documentation covers all aspects of the centralized credit system, from basic usage to advanced features.

## Table of Contents

1. [Getting Started](./getting-started/README.md) - Quick start guide
2. [Architecture](./architecture/README.md) - System architecture and design
3. [API Reference](./api-reference/README.md) - Complete API documentation
4. [Usage Guides](./usage-guides/README.md) - Practical usage examples
5. [Best Practices](./best-practices/README.md) - Recommended patterns and practices
6. [Advanced Topics](./advanced/README.md) - Advanced features and patterns
7. [Migration Guide](./migration/README.md) - Migrating from legacy systems
8. [Troubleshooting](./troubleshooting/README.md) - Common issues and solutions
9. [Examples](./examples/README.md) - Code examples and recipes

## Quick Links

- [API Endpoints](./api-reference/endpoints.md)
- [Service Reference](./api-reference/services.md)
- [Type Definitions](./api-reference/types.md)
- [Common Patterns](./usage-guides/patterns.md)
- [Error Handling](./troubleshooting/errors.md)

## Key Concepts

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

## Getting Help

- Check the [Troubleshooting Guide](./troubleshooting/README.md) for common issues
- Review [Examples](./examples/README.md) for code samples
- See [Best Practices](./best-practices/README.md) for recommended patterns

