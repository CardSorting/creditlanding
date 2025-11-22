# Quick Reference Guide

Quick reference cards for common tasks and information lookup.

## 🚀 Getting Started

### New Developer Setup
```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env

# 3. Start development
npm run dev
```

**Docs**: [WebSocket Quick Start](../getting-started/QUICK_START_WEBSOCKET.md)

### Database Setup
```bash
# 1. Generate Prisma client
npx prisma generate

# 2. Run migrations
npx prisma migrate dev

# 3. Seed database (if needed)
npx prisma db seed
```

**Docs**: [Database Setup](../database/07-migration-guide.md) | [Prisma Setup](../server/prisma/PRISMA_SETUP.md)

### Authentication Setup
```bash
# Stack Auth OAuth configuration
# See: server/auth/STACK_AUTH_OAUTH_QUICK_START.md
```

**Docs**: [Stack Auth Quick Start](../server/auth/STACK_AUTH_OAUTH_QUICK_START.md)

---

## 🔧 Common Development Tasks

### Port Management
```bash
# Check port usage
./scripts/port-manager.sh check

# Kill process on port
./scripts/port-manager.sh kill 3000
```

**Docs**: [Port Management](../development/PORT_MANAGEMENT.md)

### Database Migrations
```bash
# Create migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database
npx prisma migrate reset
```

**Docs**: [Migration Guide](../database/07-migration-guide.md) | [Prisma Migration](../server/prisma/PRISMA_MIGRATION_GUIDE.md)

### View Database
```bash
# Open Prisma Studio
npx prisma studio
```

---

## 🗄️ Database Quick Reference

### Key Domains
- **Credits**: Credit wallets and transactions
- **Marketplace**: Listings, purchases, tags
- **Drops**: NFT-style ownership system
- **User**: User designs

### Common Queries
```sql
-- Get user credits
SELECT * FROM credit_wallets WHERE user_id = ?;

-- Get marketplace listings
SELECT * FROM marketplace_listings WHERE status = 'active';

-- Get drop ownership
SELECT * FROM drop_ownerships WHERE user_id = ?;
```

**Docs**: [Query Patterns](../database/10-query-patterns.md) | [Quick Reference](../database/13-quick-reference.md)

---

## 🚀 Deployment

### Fly.io Deployment
```bash
# Deploy backend
flyctl deploy --config server/fly.toml

# Deploy frontend
flyctl deploy --config fly.toml

# Check status
flyctl status
```

**Docs**: [Fly.io Deployment](../deployment/FLY_IO_DEPLOYMENT_GUIDE.md) | [Deployment Checklist](../deployment/DEPLOYMENT_CHECKLIST.md)

### Environment Variables
```bash
# Set secrets
flyctl secrets set KEY=value

# List secrets
flyctl secrets list
```

**Docs**: [Frontend Env Vars](../deployment/FRONTEND_ENV_VARS.md)

---

## 🎨 Feature Implementation

### Avatar Features
- Marketplace: `implementation/avatar/AVATAR_MARKETPLACE_ENHANCEMENTS.md`
- Attribution: `implementation/avatar/AVATAR_ATTRIBUTION_IMPLEMENTATION_COMPLETE.md`
- Authenticity: `implementation/avatar/AVATAR_AUTHENTICITY_IMPLEMENTATION.md`

### NFT Features
- Architecture: `implementation/nft/HYBRID_NFT_ARCHITECTURE.md`
- Metadata: `implementation/nft/NFT_METADATA_IMPLEMENTATION.md`
- Minting: `implementation/nft/BLOCKCHAIN_MINTING_IMPLEMENTATION.md`

### Credits System
- Centralization: `implementation/credits/CREDITS_CENTRALIZATION.md`
- API: `credits-domain/api-reference/`

**Docs**: [Implementation Index](../implementation/README.md)

---

## 🔍 Troubleshooting

### WebSocket Issues
- Check configuration: `websocket/WEBSOCKET_CONFIGURATION.md`
- Common fixes: `websocket/WEBSOCKET_FIXES.md`

### Database Issues
- Troubleshooting: `database/15-troubleshooting.md`
- Performance: `database/11-performance-best-practices.md`

### Authentication Issues
- Stack Auth: `server/auth/STACK_AUTH_TROUBLESHOOTING.md` (if exists)
- OAuth setup: `server/auth/STACK_AUTH_OAUTH_SETUP.md`

### Styling Issues
- Tailwind: `styling/TAILWIND_V4_FIXES.md`
- General: `styling/STYLING_FIXES.md`

---

## 📚 Documentation Navigation

### By Role
- **New Developer**: [Getting Started](../README.md#for-new-developers)
- **Backend Developer**: [Server Docs](../server/README.md)
- **Frontend Developer**: [Implementation](../implementation/README.md)
- **DevOps**: [Deployment](../deployment/DEPLOYMENT.md)

### By Topic
- **Database**: [Database Docs](../database/README.md)
- **Authentication**: [Auth Docs](../server/auth/)
- **NFT**: [NFT Docs](../nft-drops/README.md)
- **Credits**: [Credits Docs](../credits-domain/README.md)

### Complete Map
- [Documentation Map](../DOCUMENTATION_MAP.md)

---

## 🔗 Quick Links

### Main Documentation
- [Main Index](../README.md)
- [Documentation Map](../DOCUMENTATION_MAP.md)
- [Implementation Index](../implementation/README.md)
- [Server Index](../server/README.md)

### Key Features
- [Database Architecture](../database/02-domain-architecture.md)
- [Credits Domain](../credits-domain/README.md)
- [NFT Drops](../nft-drops/README.md)
- [Deployment Guide](../deployment/DEPLOYMENT.md)

---

**Last Updated**: 2025-01-15  
**For detailed information, see the full documentation in each section**

