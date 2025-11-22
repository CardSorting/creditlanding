# Server Documentation

Comprehensive backend server documentation organized by topic and technology.

## 📁 Directory Structure

```
server/
├── README.md              # This file
├── prisma/                # Prisma ORM and database setup
├── auth/                  # Authentication and authorization (Stack Auth)
├── schema/                # Database schema improvements
└── general/               # General backend improvements and architecture
```

## 🎯 Quick Navigation

### Prisma & Database
- [Prisma Setup](./prisma/PRISMA_SETUP.md)
- [Prisma Setup Complete](./prisma/PRISMA_SETUP_COMPLETE.md)
- [Prisma Migration Guide](./prisma/PRISMA_MIGRATION_GUIDE.md)
- [Prisma Implementation Summary](./prisma/PRISMA_IMPLEMENTATION_SUMMARY.md)
- [Prisma Best Practices](./prisma/PRISMA_BEST_PRACTICES.md)
- [Prisma Schema Upgrade Summary](./prisma/PRISMA_SCHEMA_UPGRADE_SUMMARY.md)
- [Prisma README](./prisma/PRISMA_README.md)

### Authentication (Stack Auth)
- [Stack Auth OAuth Setup](./auth/STACK_AUTH_OAUTH_SETUP.md)
- [Stack Auth OAuth Quick Start](./auth/STACK_AUTH_OAUTH_QUICK_START.md)
- [Stack Auth Centralization](./auth/STACK_AUTH_CENTRALIZATION.md)
- [Stack Auth Centralized Summary](./auth/STACK_AUTH_CENTRALIZED_SUMMARY.md)
- [Stack Auth Improvements](./auth/STACK_AUTH_IMPROVEMENTS.md)
- [Stack Auth Streamlined](./auth/STACK_AUTH_STREAMLINED.md)

### Database Schema
- [Schema Overview](../database/01-schema-overview.md) - See database docs
- [Schema Improvements 2025](./schema/SCHEMA_IMPROVEMENTS_2025.md)
- [Schema Improvements Summary](./schema/SCHEMA_IMPROVEMENTS_SUMMARY.txt)
- [Schema Quick Reference](./schema/SCHEMA_QUICK_REFERENCE.md)
- [Schema Before/After](./schema/SCHEMA_BEFORE_AFTER.md)
- [Schema Deployment Checklist](./schema/SCHEMA_DEPLOYMENT_CHECKLIST.md)

### General Backend
- [Backend Requirements](./general/BACKEND_REQUIREMENTS.md)
- [Backend Investigation Summary](./general/BACKEND_INVESTIGATION_SUMMARY.md)
- [Backend Improvements](./general/IMPROVEMENTS.md)
- [Cache Upgrade Summary](./general/CACHE_UPGRADE_SUMMARY.md)
- [Circular Dependency Improvements](./general/CIRCULAR_DEPENDENCY_IMPROVEMENTS.md)
- [Drop Scheduling](./general/DROP_SCHEDULING.md)

## 🚀 Getting Started

### For New Backend Developers
1. Start with [Backend Requirements](./general/BACKEND_REQUIREMENTS.md)
2. Review [Prisma Setup](./prisma/PRISMA_SETUP.md)
3. Check [Stack Auth OAuth Quick Start](./auth/STACK_AUTH_OAUTH_QUICK_START.md)
4. Read [Prisma Best Practices](./prisma/PRISMA_BEST_PRACTICES.md)

### For Database Work
1. Review [Prisma Migration Guide](./prisma/PRISMA_MIGRATION_GUIDE.md)
2. Check [Schema Quick Reference](./schema/SCHEMA_QUICK_REFERENCE.md)
3. See [Database Documentation](../database/README.md) for complete schema docs

### For Authentication
1. Start with [Stack Auth OAuth Quick Start](./auth/STACK_AUTH_OAUTH_QUICK_START.md)
2. Review [Stack Auth Centralization](./auth/STACK_AUTH_CENTRALIZATION.md)
3. Check [Stack Auth Improvements](./auth/STACK_AUTH_IMPROVEMENTS.md)

## 📊 Architecture Overview

### Domain-Driven Design
The backend follows Domain-Driven Design (DDD) principles:
- **Admin Domain**: Admin operations
- **Content Domain**: Testimonials, FAQ, pricing
- **Creators Domain**: Creator management
- **Designs Domain**: Design management
- **Gemini Domain**: AI integration
- **Marketplace Domain**: Listings, purchases, credits
- **Drops Domain**: NFT-style ownership system

### Technology Stack
- **Runtime**: Node.js with Express
- **Language**: TypeScript
- **ORM**: Prisma
- **Authentication**: Stack Auth
- **Storage**: Backblaze B2
- **Database**: PostgreSQL

## 🔗 Related Documentation

- [Database Documentation](../database/README.md) - Complete database schema docs
- [Deployment Guide](../deployment/DEPLOYMENT.md) - Deployment procedures
- [Implementation Docs](../implementation/README.md) - Feature implementations
- [Credits Domain](../credits-domain/README.md) - Credits system architecture

## 📝 Contributing

When adding new server documentation:
1. Place files in the appropriate subdirectory
2. Update this README with links
3. Follow existing naming conventions
4. Include architecture diagrams where helpful
