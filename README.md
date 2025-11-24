# GALX Platform

<div align="center">

**A modern, production-ready platform for designing premium vinyl decals for credit cards**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![Next.js](https://img.shields.io/badge/Next.js-15.1-black.svg)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express-4.18-green.svg)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-38bdf8.svg)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Development](#-development)

</div>

---

## 📋 Overview

**GALX** is a modern, production-ready platform that enables designers to create, preview, and sell premium vinyl decals for credit cards. The platform features an intuitive card designer with AI-powered image editing, a marketplace for sharing designs, and a complete e-commerce system with credits and royalties.

### Current Status

✅ **Production Ready** - Fully functional platform with clean architecture  
✅ **Modern Stack** - Latest versions of React, TypeScript, Tailwind CSS v4  
✅ **Authentication** - Stack Auth integration for secure user management  
✅ **Database** - PostgreSQL with Prisma ORM for type-safe database access  
✅ **API** - RESTful backend with domain-driven design architecture  
✅ **Documentation** - Comprehensive documentation organized in `docs/` directory  
✅ **Code Quality** - Clean codebase with legacy components removed

### What You Can Do

- 🎨 **Design Custom Decals** - Create premium vinyl decals with holographic foils, matte textures, and precision patterns
- 🖼️ **AI-Powered Editing** - Use Gemini AI to edit and enhance your designs
- 🛒 **Marketplace** - Share and sell your designs to other users
- 📚 **Knowledge Base** - Access comprehensive support articles and documentation
- 💳 **Credits System** - Manage credits for design generation and marketplace purchases
- 🎯 **Precision Preview** - See exactly how your design will look before production
- 🏷️ **Creator Attribution** - Automatic attribution tracking with industry standards
  - Original creator identification and linking
  - Derivative work tracking
  - Provenance chain visualization
  - Embedded metadata in images

## ✨ Features

### Frontend Features
- ⚡ **Lightning Fast** - Vite-powered development with instant HMR
- 🎨 **Modern UI** - Tailwind CSS v4 with custom animations and transitions
- 🛡️ **Type Safe** - Full TypeScript coverage for reliability
- 📱 **Responsive** - Mobile-first design that works on all devices
- ♿ **Accessible** - WCAG compliant with keyboard navigation and screen reader support
- 🔄 **Real-time Updates** - WebSocket support for live collaboration

### Backend Features
- 🔒 **Secure API** - Express.js with Helmet, CORS, and rate limiting
- 🗄️ **Database Ready** - PostgreSQL integration with Neon
- 🔐 **Authentication** - JWT-based auth with Stack Auth integration
- 📊 **Logging** - Winston logger with structured logging
- 🛡️ **Error Handling** - Comprehensive error handling and validation
- 🚀 **Production Ready** - Optimized builds and graceful shutdown
- 🏷️ **Creator Attribution** - Industry-standard attribution system (C2PA, IPTC/EXIF, CRediT)
  - C2PA Content Credentials with cryptographic signatures
  - IPTC/EXIF metadata embedding in images
  - Provenance chain tracking
  - Creative Commons attribution support

### Development Tools
- 🔧 **Port Management** - Advanced port conflict resolution and cleanup
- 📝 **Scripts** - Comprehensive npm scripts for all workflows
- 🧹 **Auto Cleanup** - Automatic cleanup of ports and processes
- 🔍 **Health Checks** - Port and service health monitoring
- 📚 **Documentation** - Extensive documentation and guides

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** or **yarn**
- **PostgreSQL** (optional, for production)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd landingpage

# Install dependencies
npm install

# Copy environment variables template
cp .env.example .env  # Edit with your configuration

# Start development servers
npm start
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

### First Steps

1. **Configure Environment** - Set up your `.env` file (see [Configuration](#-configuration))
2. **Set Up Database** - Run `npm run prisma:generate` to generate Prisma Client
3. **Start Services** - Run `npm start` to launch both frontend and backend
4. **Access Landing Page** - Navigate to `/` to see the modern landing page
5. **Access Designer** - Navigate to `/designer` to start creating designs
6. **Explore Marketplace** - Check out `/marketplace` to see available designs

## 🛠️ Development

### Available Scripts

#### Development
```bash
npm start              # Start frontend and backend together
npm stop               # Stop all services gracefully
npm run dev            # Start frontend only (Vite)
npm run server:dev     # Start backend only (Express with watch)
```

#### Port Management
```bash
npm run port:check     # Check status of a specific port
npm run port:scan      # Scan all common developer ports
npm run port:find      # Find next available port
npm run port:health    # Health check multiple ports
```

#### Cleanup
```bash
npm run cleanup        # Clean up ports and processes
npm run cleanup:all    # Full cleanup including build artifacts
npm run cleanup:ports  # Clean up all listening ports
```

#### Build & Deploy
```bash
npm run build          # Build frontend for production
npm run server:build   # Build backend TypeScript
npm run server:start   # Start production server
npm run preview        # Preview production build locally
```

#### Code Quality
```bash
npm run lint           # Run ESLint
npm run check:circular # Check for circular dependencies
```

#### Database (Prisma)
```bash
npm run prisma:generate    # Generate Prisma Client
npm run prisma:migrate:dev # Create and apply migrations
npm run prisma:studio      # Open Prisma Studio (database GUI)
npm run prisma:format      # Format Prisma schema
npm run prisma:validate    # Validate Prisma schema
```

### Project Structure

```
landingpage/
├── docs/                       # 📚 Comprehensive Documentation
│   ├── deployment/             # Deployment guides & checklists
│   ├── development/            # Development tools & scripts
│   ├── getting-started/        # Quick start guides
│   ├── implementation/         # Implementation reports & guides
│   ├── marketplace/            # Marketplace-specific docs
│   ├── migration/               # Migration guides (Tailwind, etc.)
│   ├── server/                  # Backend documentation
│   ├── styling/                # CSS & styling guides
│   └── websocket/              # WebSocket/HMR configuration
│
├── src/                        # 🎨 Frontend React Application
│   ├── components/            # Reusable React components
│   │   ├── admin/             # Admin panel components
│   │   ├── checkout/          # Checkout flow components
│   │   ├── gallery/           # Gallery components
│   │   ├── icons/             # Icon components
│   │   ├── landing/           # Landing page components
│   │   └── marketplace/       # Marketplace components
│   ├── pages/                 # Page components
│   │   ├── LandingPageMinimal.tsx  # Modern landing page
│   │   ├── CardDesigner.tsx   # Main design tool
│   │   ├── Marketplace.tsx    # Design marketplace
│   │   ├── PersonalGallery.tsx # User's designs
│   │   └── Admin*.tsx         # Admin pages
│   ├── services/              # API services & integrations
│   ├── contexts/              # React contexts (Auth)
│   ├── hooks/                 # Custom React hooks
│   ├── utils/                 # Utility functions
│   └── styles-minimal.css     # Global styles
│
├── server/                     # 🔧 Backend Express Server
│   ├── src/
│   │   ├── api/               # API versioning layer
│   │   ├── domains/           # Domain-driven design structure
│   │   │   ├── admin/         # Admin domain
│   │   │   ├── content/       # Content domain
│   │   │   ├── creators/      # Creators domain
│   │   │   ├── designs/       # Designs domain
│   │   │   ├── gemini/        # Gemini AI integration
│   │   │   ├── knowledge-base/ # Knowledge base
│   │   │   └── marketplace/   # Marketplace domain
│   │   ├── infrastructure/    # Infrastructure layer
│   │   │   ├── config/        # Configuration
│   │   │   ├── database/      # Database layer (Prisma)
│   │   │   └── storage/       # Storage services
│   │   └── shared/           # Shared utilities
│   └── dist/                   # Compiled JavaScript
│
├── prisma/                     # 🗄️ Database Schema
│   ├── schema.prisma          # Prisma schema definition
│   └── migrations/            # Database migrations
│
├── scripts/                    # 🔨 Utility Scripts
│   ├── start.sh                # 🚀 Startup script
│   ├── stop.sh                 # 🛑 Stop script
│   ├── cleanup.sh              # 🧹 Cleanup script
│   └── port-manager.sh         # Port management utility (if present)
│
├── deploy/                     # 🚀 Deployment Configuration
│   ├── Dockerfile.frontend     # Frontend Dockerfile
│   ├── fly.toml                # Fly.io configuration
│   ├── fly-backend.toml        # Backend Fly.io config
│   └── nginx.conf              # Nginx configuration
│
├── docs/                       # 📚 Documentation
│   └── legacy-vite.config.ts   # Legacy Vite config (archived)
├── tailwind.config.js          # Tailwind CSS v4 config
├── tsconfig.json               # TypeScript config
└── package.json                # Dependencies & scripts
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Server Configuration
PORT=3000
NODE_ENV=development
API_VERSION=1.0.0

# Frontend Configuration
VITE_PORT=5173
VITE_API_URL=http://localhost:3000

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
CORS_CREDENTIALS=true

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Database (PostgreSQL/Neon)
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require&sslaccept=strict

# Authentication (Stack Auth)
# Get these from Stack Auth dashboard after provisioning Neon Auth
# Note: Frontend uses VITE_ prefix (for Vite), backend uses STACK_ prefix
VITE_STACK_PROJECT_ID=your_project_id
VITE_STACK_PUBLISHABLE_CLIENT_KEY=your_client_key
STACK_SECRET_SERVER_KEY=your_secret_key

# OAuth Providers (GitHub, Google)
# Enable OAuth providers in Stack Auth dashboard:
# 1. Go to Settings → OAuth Providers
# 2. Enable GitHub and/or Google
# 3. Use Shared Keys for development, or configure your own OAuth apps for production
# See docs/server/STACK_AUTH_OAUTH_QUICK_START.md for details

# AI Integration (Google Gemini)
GEMINI_API_KEY=your_gemini_api_key

# Avatar Generation (Replicate - Nano Banana Pro)
REPLICATE_API_TOKEN=your_replicate_api_token

# Storage (Backblaze B2)
B2_KEY_ID=your_b2_key_id
B2_APPLICATION_KEY=your_b2_app_key
B2_BUCKET_ID=your_bucket_id
B2_BUCKET_NAME=your_bucket_name
B2_DOWNLOAD_URL=https://your-b2-url.com

# Logging
LOG_LEVEL=debug
LOG_FORMAT=simple
```

### WebSocket Configuration

For WebSocket/HMR configuration in Docker, WSL2, or cloud environments, see:
- [WebSocket Quick Start](./docs/getting-started/QUICK_START_WEBSOCKET.md)
- [WebSocket Configuration Guide](./docs/websocket/WEBSOCKET_CONFIGURATION.md)

## 📚 Documentation

Comprehensive documentation is organized in the [`docs/`](./docs/) directory:

### Getting Started
- **[WebSocket Quick Start](./docs/getting-started/QUICK_START_WEBSOCKET.md)** - Quick reference for WebSocket/HMR setup

### Development
- **[Scripts Guide](./docs/development/SCRIPTS.md)** - Complete guide to development scripts
- **[Port Management](./docs/development/PORT_MANAGEMENT.md)** - Advanced port management system

### Deployment
- **[Fly.io Deployment Guide](./docs/deployment/FLY_IO_DEPLOYMENT_GUIDE.md)** - Complete Fly.io deployment guide ⭐
- **[Deployment Guide](./docs/deployment/DEPLOYMENT.md)** - Production deployment instructions
- **[Deployment Checklist](./docs/deployment/DEPLOYMENT_CHECKLIST.md)** - Pre-deployment checklist
- **[Frontend Environment Variables](./docs/deployment/FRONTEND_ENV_VARS.md)** - Frontend env vars guide
- **[Fly.io Improvements](./docs/deployment/FLY_IO_IMPROVEMENTS.md)** - Fly.io deployment optimizations

### Migration Guides
- **[Migration Progress](./docs/migration/MIGRATION_PROGRESS.md)** - Overall migration status
- **[Tailwind Migration](./docs/migration/TAILWIND_MIGRATION_SUMMARY.md)** - Tailwind CSS v4 migration
- **[Tailwind Conversion](./docs/migration/TAILWIND_CONVERSION_GUIDE.md)** - Conversion guide

### Implementation
- **[Implementation Checklist](./docs/implementation/IMPLEMENTATION_CHECKLIST.md)** - Feature implementation status
- **[Admin Panel](./docs/implementation/ADMIN_PANEL_IMPLEMENTATION.md)** - Admin panel implementation
- **[Animated Numbers](./docs/implementation/ANIMATED_NUMBERS_IMPLEMENTATION.md)** - Animation implementation

### WebSocket & HMR
- **[WebSocket Configuration](./docs/websocket/WEBSOCKET_CONFIGURATION.md)** - Comprehensive configuration guide
- **[WebSocket Fixes](./docs/websocket/WEBSOCKET_FIXES.md)** - Technical implementation details
- **[Implementation Summary](./docs/websocket/WEBSOCKET_IMPLEMENTATION_SUMMARY.md)** - Complete overview

### Styling
- **[Styling Fixes](./docs/styling/STYLING_FIXES.md)** - CSS and styling improvements
- **[Tailwind v4](./docs/styling/TAILWIND_V4_FIXES.md)** - Tailwind CSS v4 migration guide

### Backend
- **[Server README](./docs/server/README.md)** - Backend server documentation
- **[Backend Requirements](./docs/server/BACKEND_REQUIREMENTS.md)** - API specifications
- **[Prisma Setup](./docs/server/PRISMA_SETUP.md)** - Database setup guide
- **[Prisma Best Practices](./docs/server/PRISMA_BEST_PRACTICES.md)** - Database best practices
- **[Schema Reference](./docs/server/SCHEMA_QUICK_REFERENCE.md)** - Database schema quick reference

See the [Documentation Index](./docs/README.md) for a complete list.

## 🏗️ Tech Stack

### Frontend
- **React 18.3** - UI library
- **TypeScript 5.6** - Type safety
- **Vite 5.4** - Build tool and dev server
- **Tailwind CSS 4.1** - Utility-first CSS framework (latest version)
- **React Router 6.26** - Client-side routing
- **Lucide React** - Icon library
- **Stack Auth** - Authentication UI components

### Backend
- **Express 4.18** - Web framework
- **TypeScript 5.6** - Type-safe server code
- **PostgreSQL** - Database (via Neon)
- **Prisma 6.19** - Type-safe ORM and database toolkit
- **Winston** - Structured logging
- **Zod** - Schema validation
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Swagger** - API documentation

### Integrations
- **Google Gemini AI** - AI-powered image editing and generation
- **Stack Auth** - Modern authentication system (replaces NextAuth)
- **Backblaze B2** - Object storage for file uploads
- **Neon** - Serverless PostgreSQL database
- **Prisma** - Next-generation ORM for type-safe database access

### Development Tools
- **ESLint** - Code linting
- **TypeScript ESLint** - TypeScript-specific linting
- **tsx** - TypeScript execution
- **PostCSS** - CSS processing
- **Prisma Studio** - Database GUI (`npm run prisma:studio`)

## 🐛 Troubleshooting

### Port Conflicts

If you encounter port conflicts:

```bash
# Check what's using a port
npm run port:check 3000

# Find next available port
npm run port:find 3000

# Clean up all ports
npm run cleanup:ports
```

The startup script will automatically detect and help resolve port conflicts.

### WebSocket/HMR Issues

For WebSocket connection problems:

1. Check [WebSocket Quick Start](./docs/getting-started/QUICK_START_WEBSOCKET.md)
2. Verify environment variables are set correctly
3. Check firewall/network settings
4. Enable debug mode: `VITE_DEBUG=true npm run dev`

### Build Issues

```bash
# Clean build artifacts
npm run cleanup:all

# Rebuild from scratch
rm -rf node_modules dist server/dist
npm install
npm run build
```

### Database Connection

If you're having database connection issues:

1. Verify `DATABASE_URL` is set correctly
2. Check database is accessible
3. Review [Server README](./docs/server/README.md) for database setup

## 🧪 Testing

```bash
# Run linting
npm run lint

# Type checking (via TypeScript compiler)
npm run server:build  # Will show type errors
```

## 📦 Deployment

### Production Build

```bash
# Build frontend
npm run build

# Build backend
npm run server:build

# Start production server
npm run server:start
```

### Environment Setup

1. Set `NODE_ENV=production`
2. Configure production database URL
3. Set up environment variables
4. Configure CORS for your domain
5. Set up SSL/TLS certificates

## 🎯 Project Status

### ✅ Completed Features
- Modern landing page with minimal design
- Card designer with AI-powered editing
- Marketplace for buying/selling designs
- Personal gallery for user designs
- Admin panel for order management
- Authentication with Stack Auth
- Credits system for transactions
- Knowledge base support system
- Responsive design (mobile-first)
- Production-ready deployment setup

### 🧹 Recent Improvements
- **Code Cleanup** - Removed 36+ legacy components
- **Documentation** - Organized all docs into structured directories
- **Architecture** - Domain-driven design backend structure
- **Type Safety** - Full TypeScript coverage with Prisma
- **Modern Stack** - Upgraded to Tailwind CSS v4

### 🔄 Current Focus
- Production deployment optimization
- Performance improvements
- Enhanced error handling
- API documentation with Swagger

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Make your changes**
4. **Run linting** (`npm run lint`)
5. **Check for circular dependencies** (`npm run check:circular`)
6. **Commit your changes** (`git commit -m 'Add amazing feature'`)
7. **Push to the branch** (`git push origin feature/amazing-feature`)
8. **Open a Pull Request**

### Development Guidelines

- Follow TypeScript best practices
- Write meaningful commit messages
- Update documentation for new features
- Follow domain-driven design principles for backend
- Use Prisma for all database operations
- Follow the existing code style
- Keep components modular and reusable

## 📝 License

[Add your license here]

## 🙏 Acknowledgments

- [Vite](https://vitejs.dev/) for the amazing build tool
- [React](https://react.dev/) for the UI framework
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS
- [Express](https://expressjs.com/) for the backend framework
- [Neon](https://neon.tech/) for serverless PostgreSQL

## 📞 Support

- **Documentation**: See [`docs/`](./docs/) directory
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)

---

<div align="center">

**Made with ❤️ for designers**

[Documentation](./docs/) • [Contributing](#-contributing) • [Support](#-support)

</div>
