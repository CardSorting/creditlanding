# GAL-X Landing Page Documentation

Welcome to the comprehensive documentation for the GAL-X Landing Page project. This documentation is organized by topic and feature area for easy navigation.

## 📚 Documentation Index

### 🚀 Getting Started
- **[WebSocket Quick Start](./getting-started/QUICK_START_WEBSOCKET.md)** - Quick reference for WebSocket/HMR configuration

### 🛠️ Development
- **[Scripts Guide](./development/SCRIPTS.md)** - Development scripts and automation
- **[Port Management](./development/PORT_MANAGEMENT.md)** - Advanced port management system

### 🗄️ Database
- **[Database Documentation](./database/README.md)** - Complete database schema, architecture, and best practices
  - Schema overview, domain architecture, functions, views
  - Migration guides, performance optimization
  - Query patterns and troubleshooting

### 🔧 Backend Server
- **[Server Documentation](./server/README.md)** - Backend server documentation organized by topic
  - **Prisma**: ORM setup, migrations, best practices
  - **Authentication**: Stack Auth OAuth setup and configuration
  - **Schema**: Database schema improvements and reference
  - **General**: Backend architecture, improvements, and requirements

### 💳 Credits Domain
- **[Credits Domain Documentation](./credits-domain/README.md)** - Comprehensive credits system documentation
  - Architecture, API reference, usage guides
  - Best practices, advanced topics, troubleshooting

### 🎨 Implementation Guides
- **[Implementation Documentation](./implementation/README.md)** - Feature implementations organized by domain
  - **Admin**: Admin panel and order management
  - **Avatar**: Attribution, authenticity, marketplace, provenance
  - **Credits**: Credits system improvements
  - **NFT**: NFT metadata, blockchain minting, drops
  - **Quality**: Quality scoring and badges
  - **General**: Cross-cutting improvements

### 🎁 NFT & Drops
- **[NFT Drops Documentation](./nft-drops/README.md)** - NFT-style drops system documentation
  - Architecture, implementation guides
  - User guides, API reference, troubleshooting

### 🚀 Deployment
- **[Deployment Guide](./deployment/DEPLOYMENT.md)** - Complete deployment procedures
- **[Fly.io Deployment Guide](./deployment/FLY_IO_DEPLOYMENT_GUIDE.md)** - Fly.io specific deployment
- **[Deployment Checklist](./deployment/DEPLOYMENT_CHECKLIST.md)** - Pre-deployment checklist
- **[Frontend Environment Variables](./deployment/FRONTEND_ENV_VARS.md)** - Frontend configuration

### 🌐 WebSocket
- **[WebSocket Configuration](./websocket/WEBSOCKET_CONFIGURATION.md)** - Comprehensive WebSocket configuration guide
- **[WebSocket Fixes](./websocket/WEBSOCKET_FIXES.md)** - Technical implementation details
- **[WebSocket Implementation Summary](./websocket/WEBSOCKET_IMPLEMENTATION_SUMMARY.md)** - Complete implementation summary

### 🎨 Styling
- **[Tailwind v4 Fixes](./styling/TAILWIND_V4_FIXES.md)** - Tailwind CSS v4 migration and fixes
- **[Styling Fixes](./styling/STYLING_FIXES.md)** - General styling improvements and fixes
- **[CSS Extraction Summary](./styling/CSS_EXTRACTION_SUMMARY.md)** - CSS optimization summary

### 🏪 Marketplace
- **[Marketplace Separation of Concerns](./marketplace/SEPARATION_OF_CONCERNS.md)** - Marketplace architecture

### 🔬 Research
- **[NFT Metadata Research](./research/NFT_METADATA_RESEARCH.md)** - Research and analysis

### 📋 Quick Reference
- **[Quick Reference Guide](./quick-reference/QUICK_REFERENCE.md)** - Quick reference cards for common tasks
- **[Keyword Index](./quick-reference/KEYWORD_INDEX.md)** - Searchable index by keywords and topics

### 📚 Summaries
- **[Reorganization Summaries](./summaries/)** - Documentation reorganization history

### 📖 Documentation Tools
- **[Getting Started Flow](./GETTING_STARTED_FLOW.md)** - Visual guide to navigate documentation
- **[Visual Structure](./VISUAL_STRUCTURE.md)** - Visual representation of documentation hierarchy
- **[Documentation Style Guide](./DOCUMENTATION_STYLE_GUIDE.md)** - Guidelines for writing documentation

---

## 🎯 Quick Navigation by Role

### For New Developers
1. **[WebSocket Quick Start](./getting-started/QUICK_START_WEBSOCKET.md)** - Start here for development setup
2. **[Scripts Guide](./development/SCRIPTS.md)** - Development workflow
3. **[Port Management](./development/PORT_MANAGEMENT.md)** - Port configuration
4. **[Database Quick Reference](./database/13-quick-reference.md)** - Database quick lookup

### For Backend Developers
1. **[Server README](./server/README.md)** - Backend overview
2. **[Backend Requirements](./server/general/BACKEND_REQUIREMENTS.md)** - Backend specifications
3. **[Prisma Setup](./server/prisma/PRISMA_SETUP.md)** - Database ORM setup
4. **[Stack Auth Quick Start](./server/auth/STACK_AUTH_OAUTH_QUICK_START.md)** - Authentication setup
5. **[Database Architecture](./database/02-domain-architecture.md)** - Database design

### For Frontend Developers
1. **[Styling Fixes](./styling/STYLING_FIXES.md)** - Styling improvements
2. **[Tailwind v4 Fixes](./styling/TAILWIND_V4_FIXES.md)** - Tailwind migration
3. **[WebSocket Configuration](./websocket/WEBSOCKET_CONFIGURATION.md)** - WebSocket setup
4. **[Implementation Guides](./implementation/README.md)** - Feature implementations

### For Database Administrators
1. **[Database README](./database/README.md)** - Complete database docs
2. **[Migration Guide](./database/07-migration-guide.md)** - How to apply migrations
3. **[Monitoring & Maintenance](./database/09-monitoring-maintenance.md)** - Performance monitoring
4. **[Prisma Migration Guide](./server/prisma/PRISMA_MIGRATION_GUIDE.md)** - Prisma migrations

### For DevOps/Deployment
1. **[Deployment Guide](./deployment/DEPLOYMENT.md)** - Complete deployment procedures
2. **[Deployment Checklist](./deployment/DEPLOYMENT_CHECKLIST.md)** - Pre-deployment checklist
3. **[Fly.io Deployment Guide](./deployment/FLY_IO_DEPLOYMENT_GUIDE.md)** - Fly.io deployment
4. **[Frontend Environment Variables](./deployment/FRONTEND_ENV_VARS.md)** - Environment configuration

### For Architects
1. **[Database Architecture](./database/02-domain-architecture.md)** - Database design
2. **[Server Architecture](../server/ARCHITECTURE.md)** - Backend architecture
3. **[NFT Drops Architecture](./nft-drops/architecture/overview.md)** - NFT system design
4. **[Credits Domain Architecture](./credits-domain/architecture/README.md)** - Credits system design

---

## 📖 Documentation Structure

```
docs/
├── README.md                    # This file - main documentation index
├── getting-started/             # Quick start guides
├── development/                 # Development tools and scripts
├── database/                    # Database schema and architecture (15 files)
├── server/                      # Backend documentation
│   ├── prisma/                  # Prisma ORM documentation
│   ├── auth/                    # Authentication documentation
│   ├── schema/                  # Schema improvements
│   └── general/                 # General backend docs
├── credits-domain/              # Credits system documentation
├── implementation/              # Feature implementations
│   ├── admin/                   # Admin features
│   ├── avatar/                  # Avatar features
│   ├── credits/                 # Credits improvements
│   ├── nft/                     # NFT implementations
│   ├── quality/                 # Quality system
│   └── general/                 # General improvements
├── nft-drops/                   # NFT drops system
├── deployment/                  # Deployment guides
├── websocket/                   # WebSocket/HMR documentation
├── styling/                     # CSS and styling documentation
├── marketplace/                 # Marketplace documentation
└── research/                    # Research and analysis
```

---

## 🔍 Finding Documentation

### Quick Access
- **[Quick Reference](./quick-reference/QUICK_REFERENCE.md)** - Common tasks and commands
- **[Keyword Index](./quick-reference/KEYWORD_INDEX.md)** - Search by keywords
- **[Cross-References](./CROSS_REFERENCES.md)** - Navigate related documentation
- **[Documentation Map](./DOCUMENTATION_MAP.md)** - Complete file structure
- **[Getting Started Flow](./GETTING_STARTED_FLOW.md)** - Visual navigation guide
- **[Visual Structure](./VISUAL_STRUCTURE.md)** - Documentation hierarchy visualization

### By Topic
- **Need to start developing?** → [Getting Started](./getting-started/)
- **Database questions?** → [Database Documentation](./database/README.md)
- **Backend architecture?** → [Server Documentation](./server/README.md)
- **Feature implementation?** → [Implementation Guides](./implementation/README.md)
- **Deployment help?** → [Deployment Guide](./deployment/DEPLOYMENT.md)
- **WebSocket issues?** → [WebSocket Documentation](./websocket/)
- **Styling problems?** → [Styling Documentation](./styling/)
- **Credits system?** → [Credits Domain](./credits-domain/README.md)
- **NFT features?** → [NFT Drops](./nft-drops/README.md)

### By Technology
- **Prisma** → [Server/Prisma](./server/prisma/)
- **Stack Auth** → [Server/Auth](./server/auth/)
- **PostgreSQL** → [Database](./database/)
- **WebSocket** → [WebSocket](./websocket/)
- **Tailwind CSS** → [Styling](./styling/)

---

## 📝 Documentation Standards

### File Naming
- Use UPPER_SNAKE_CASE for implementation and status files
- Use kebab-case for guides and references
- Include descriptive prefixes (e.g., `AVATAR_`, `CREDITS_`, `NFT_`)

### Structure
- Each major directory should have a `README.md` with navigation
- Include quick links and related documentation references
- Maintain consistent formatting and structure

### Contributing
When adding new documentation:
1. Place files in the appropriate subdirectory
2. Update the relevant `README.md` with links
3. Update this main `README.md` if adding a new major section
4. Follow existing documentation style
5. Include code examples where applicable

---

## 🔗 External Resources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Express Documentation](https://expressjs.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Stack Auth Documentation](https://stack-auth.com/docs)

---

## 📊 Documentation Statistics

- **Total Documentation Files**: 100+
- **Major Sections**: 12
- **Implementation Guides**: 47 files organized by domain
- **Database Documentation**: 15 comprehensive guides
- **Server Documentation**: 25 files organized by topic

---

## 🆘 Getting Help

1. **Check the relevant section** - Most questions are answered in the specific documentation
2. **Use the Quick Navigation** - Find docs by your role or topic
3. **Search by keyword** - Use your editor's search to find specific topics
4. **Check troubleshooting guides** - Available in most major sections

---

**Last Updated**: 2025-01-15  
**Documentation Version**: 2.0
