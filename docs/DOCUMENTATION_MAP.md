# Documentation Map

Complete navigation map for all documentation in the project. Use this as a reference to quickly locate any documentation.

## 📍 Quick Reference Map

> **Quick Access**: [Quick Reference Guide](./quick-reference/QUICK_REFERENCE.md) | [Keyword Index](./quick-reference/KEYWORD_INDEX.md) | [Cross-References](./CROSS_REFERENCES.md) | [Getting Started Flow](./GETTING_STARTED_FLOW.md) | [Visual Structure](./VISUAL_STRUCTURE.md)

### Core Documentation
```
docs/
├── README.md                    # Main index (start here)
├── DOCUMENTATION_MAP.md         # This file - complete map
├── CROSS_REFERENCES.md         # Cross-reference guide
├── GETTING_STARTED_FLOW.md     # Visual navigation guide
├── VISUAL_STRUCTURE.md         # Documentation hierarchy
├── DOCUMENTATION_STYLE_GUIDE.md # Style guidelines
├── IMPROVEMENTS_SUMMARY.md     # Improvements log
│
├── getting-started/             # 🚀 Quick Start Guides
│   └── QUICK_START_WEBSOCKET.md
│
├── development/                 # 🛠️ Development Tools
│   ├── SCRIPTS.md
│   └── PORT_MANAGEMENT.md
│
├── database/                    # 🗄️ Database (15 files)
│   ├── README.md                # Main index
│   ├── 01-schema-overview.md
│   ├── 02-domain-architecture.md
│   ├── 03-database-functions.md
│   ├── 04-views.md
│   ├── 05-indexes-performance.md
│   ├── 06-constraints-validation.md
│   ├── 07-migration-guide.md
│   ├── 08-enum-migration.md
│   ├── 09-monitoring-maintenance.md
│   ├── 10-query-patterns.md
│   ├── 11-performance-best-practices.md
│   ├── 12-development-workflow.md
│   ├── 13-quick-reference.md
│   ├── 14-api-reference.md
│   └── 15-troubleshooting.md
│
├── server/                      # 🔧 Backend Server
│   ├── README.md                # Main index
│   │
│   ├── prisma/                  # Prisma ORM (7 files)
│   │   ├── PRISMA_SETUP.md
│   │   ├── PRISMA_SETUP_COMPLETE.md
│   │   ├── PRISMA_MIGRATION_GUIDE.md
│   │   ├── PRISMA_IMPLEMENTATION_SUMMARY.md
│   │   ├── PRISMA_BEST_PRACTICES.md
│   │   ├── PRISMA_SCHEMA_UPGRADE_SUMMARY.md
│   │   └── PRISMA_README.md
│   │
│   ├── auth/                    # Authentication (6 files)
│   │   ├── STACK_AUTH_OAUTH_SETUP.md
│   │   ├── STACK_AUTH_OAUTH_QUICK_START.md
│   │   ├── STACK_AUTH_CENTRALIZATION.md
│   │   ├── STACK_AUTH_CENTRALIZED_SUMMARY.md
│   │   ├── STACK_AUTH_IMPROVEMENTS.md
│   │   └── STACK_AUTH_STREAMLINED.md
│   │
│   ├── schema/                  # Schema Improvements (5 files)
│   │   ├── SCHEMA_IMPROVEMENTS_2025.md
│   │   ├── SCHEMA_IMPROVEMENTS_SUMMARY.txt
│   │   ├── SCHEMA_QUICK_REFERENCE.md
│   │   ├── SCHEMA_BEFORE_AFTER.md
│   │   └── SCHEMA_DEPLOYMENT_CHECKLIST.md
│   │
│   └── general/                 # General Backend (6 files)
│       ├── BACKEND_REQUIREMENTS.md
│       ├── BACKEND_INVESTIGATION_SUMMARY.md
│       ├── IMPROVEMENTS.md
│       ├── CACHE_UPGRADE_SUMMARY.md
│       ├── CIRCULAR_DEPENDENCY_IMPROVEMENTS.md
│       └── DROP_SCHEDULING.md
│
├── credits-domain/              # 💳 Credits System
│   ├── README.md                # Main index
│   ├── INDEX.md
│   ├── QUICK_REFERENCE.md
│   ├── getting-started/
│   ├── architecture/
│   ├── api-reference/
│   ├── usage-guides/
│   ├── best-practices/
│   ├── advanced/
│   ├── migration/
│   ├── troubleshooting/
│   └── examples/
│
├── implementation/              # 🎨 Feature Implementations
│   ├── README.md                # Main index
│   │
│   ├── admin/                   # Admin Features (4 files)
│   │   ├── ADMIN_PANEL_IMPLEMENTATION.md
│   │   ├── ADMIN_PANEL_DESIGN_OVERHAUL.md
│   │   ├── ADMIN_ORDER_PANEL_STATUS.md
│   │   └── ORDER_FLOW_IMPROVEMENTS.md
│   │
│   ├── avatar/                  # Avatar Features (15 files)
│   │   ├── AVATAR_MARKETPLACE_ENHANCEMENTS.md
│   │   ├── AVATAR_ATTRIBUTION_*.md (4 files)
│   │   ├── AVATAR_AUTHENTICITY_*.md (4 files)
│   │   ├── AVATAR_CREATOR_ATTRIBUTION*.md (2 files)
│   │   ├── AVATAR_FORGE_*.md (2 files)
│   │   └── AVATAR_PROVENANCE_*.md (2 files)
│   │
│   ├── credits/                 # Credits Improvements (4 files)
│   │   ├── CREDITS_CENTRALIZATION.md
│   │   ├── CREDITS_ADVANCED_IMPROVEMENTS.md
│   │   ├── CREDITS_VELOCITY_IMPROVEMENTS.md
│   │   └── CREDITS_FINAL_IMPROVEMENTS.md
│   │
│   ├── nft/                     # NFT & Drops (9 files)
│   │   ├── HYBRID_NFT_ARCHITECTURE.md
│   │   ├── HYBRID_NFT_QUICK_START.md
│   │   ├── NFT_METADATA_*.md (4 files)
│   │   ├── BLOCKCHAIN_MINTING_IMPLEMENTATION.md
│   │   └── DROP_NFT_*.md (2 files)
│   │
│   ├── quality/                 # Quality System (3 files)
│   │   ├── QUALITY_SCORE_IMPLEMENTATION_SUMMARY.md
│   │   ├── QUALITY_SCORE_ENHANCEMENTS.md
│   │   └── QUALITY_BADGE_INVESTIGATION.md
│   │
│   └── general/                 # General Improvements (12 files)
│       ├── IMPLEMENTATION_CHECKLIST.md
│       ├── IMPLEMENTATION_REPORT.md
│       ├── IMPLEMENTATION_VERIFICATION.md
│       ├── PHASE2_*.md (2 files)
│       ├── ANIMATED_NUMBERS_*.md (2 files)
│       ├── DEMO_IMPROVEMENTS_SUMMARY.md
│       ├── MODAL_TO_PAGE_CONVERSION.md
│       ├── SYSTEM_SEPARATION.md
│       ├── TRANSFER_SECURITY_IMPROVEMENTS.md
│       └── VISUAL_HIERARCHY_IMPROVEMENTS.md
│
├── nft-drops/                   # 🎁 NFT Drops System
│   ├── README.md                # Main index
│   ├── INDEX.md
│   ├── DOCUMENTATION_SUMMARY.md
│   ├── IMPLEMENTATION_ROADMAP.md
│   ├── architecture/            # (3 files)
│   ├── implementation/           # (4 files)
│   ├── guides/                   # (4 files)
│   ├── reference/                # (3 files)
│   └── task-list/                # (4 files)
│
├── deployment/                  # 🚀 Deployment
│   ├── README.md                # Deployment index
│   ├── DEPLOYMENT.md
│   ├── DEPLOYMENT_CHECKLIST.md
│   ├── DEPLOYMENT_IMPROVEMENTS.md
│   ├── FLY_IO_DEPLOYMENT_GUIDE.md
│   ├── FLY_IO_IMPROVEMENTS.md
│   └── FRONTEND_ENV_VARS.md
│
├── websocket/                   # 🌐 WebSocket
│   ├── WEBSOCKET_CONFIGURATION.md
│   ├── WEBSOCKET_FIXES.md
│   └── WEBSOCKET_IMPLEMENTATION_SUMMARY.md
│
├── styling/                     # 🎨 Styling
│   ├── TAILWIND_V4_FIXES.md
│   ├── STYLING_FIXES.md
│   └── CSS_EXTRACTION_SUMMARY.md
│
├── marketplace/                 # 🏪 Marketplace
│   └── SEPARATION_OF_CONCERNS.md
│
├── research/                    # 🔬 Research
│   └── NFT_METADATA_RESEARCH.md
│
├── quick-reference/             # 📋 Quick Reference
│   ├── QUICK_REFERENCE.md       # Quick reference cards
│   └── KEYWORD_INDEX.md         # Searchable keyword index
│
└── summaries/                   # 📚 Summaries
    ├── README.md                # Summaries index
    ├── REORGANIZATION_SUMMARY.md
    └── REORGANIZATION_2025.md
```

## 🔍 Search by Topic

### Authentication & Authorization
- Stack Auth Setup: `server/auth/STACK_AUTH_OAUTH_SETUP.md`
- Stack Auth Quick Start: `server/auth/STACK_AUTH_OAUTH_QUICK_START.md`
- Stack Auth Centralization: `server/auth/STACK_AUTH_CENTRALIZATION.md`

### Database & Prisma
- Database Overview: `database/01-schema-overview.md`
- Domain Architecture: `database/02-domain-architecture.md`
- Prisma Setup: `server/prisma/PRISMA_SETUP.md`
- Migration Guide: `database/07-migration-guide.md`
- Prisma Migration: `server/prisma/PRISMA_MIGRATION_GUIDE.md`

### Credits System
- Credits Domain: `credits-domain/README.md`
- Credits Centralization: `implementation/credits/CREDITS_CENTRALIZATION.md`
- Credits API: `credits-domain/api-reference/`

### Avatar Features
- Avatar Marketplace: `implementation/avatar/AVATAR_MARKETPLACE_ENHANCEMENTS.md`
- Avatar Attribution: `implementation/avatar/AVATAR_ATTRIBUTION_IMPLEMENTATION_COMPLETE.md`
- Avatar Authenticity: `implementation/avatar/AVATAR_AUTHENTICITY_IMPLEMENTATION.md`
- Avatar Provenance: `implementation/avatar/AVATAR_PROVENANCE_TABS_IMPLEMENTATION.md`

### NFT & Blockchain
- NFT Architecture: `implementation/nft/HYBRID_NFT_ARCHITECTURE.md`
- NFT Metadata: `implementation/nft/NFT_METADATA_IMPLEMENTATION.md`
- Blockchain Minting: `implementation/nft/BLOCKCHAIN_MINTING_IMPLEMENTATION.md`
- NFT Drops: `nft-drops/README.md`

### Admin & Order Management
- Admin Panel: `implementation/admin/ADMIN_PANEL_IMPLEMENTATION.md`
- Order Flow: `implementation/admin/ORDER_FLOW_IMPROVEMENTS.md`

### Deployment
- Deployment Guide: `deployment/DEPLOYMENT.md`
- Fly.io Guide: `deployment/FLY_IO_DEPLOYMENT_GUIDE.md`
- Checklist: `deployment/DEPLOYMENT_CHECKLIST.md`

### Development Tools
- Scripts: `development/SCRIPTS.md`
- Port Management: `development/PORT_MANAGEMENT.md`
- WebSocket Setup: `getting-started/QUICK_START_WEBSOCKET.md`

## 📊 Documentation Statistics

- **Total Files**: 100+
- **Major Sections**: 12
- **Implementation Files**: 47 (organized by domain)
- **Database Files**: 15
- **Server Files**: 25 (organized by topic)
- **Credits Domain Files**: 20+
- **NFT Drops Files**: 20+

## 🎯 Common Paths

### Starting Development
1. `getting-started/QUICK_START_WEBSOCKET.md`
2. `development/SCRIPTS.md`
3. `development/PORT_MANAGEMENT.md`

### Backend Setup
1. `server/general/BACKEND_REQUIREMENTS.md`
2. `server/prisma/PRISMA_SETUP.md`
3. `server/auth/STACK_AUTH_OAUTH_QUICK_START.md`

### Database Work
1. `database/README.md`
2. `database/01-schema-overview.md`
3. `database/07-migration-guide.md`

### Feature Implementation
1. `implementation/README.md`
2. Navigate to specific domain folder
3. Check related server/docs

### Deployment
1. `deployment/DEPLOYMENT.md`
2. `deployment/DEPLOYMENT_CHECKLIST.md`
3. `deployment/FLY_IO_DEPLOYMENT_GUIDE.md`

---

**Last Updated**: 2025-01-15  
**Use this map to quickly locate any documentation in the project**

