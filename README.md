# GAL-X Landing Page

<div align="center">

**A modern platform for designing premium vinyl decals for credit cards**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple.svg)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-4.18-green.svg)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-38bdf8.svg)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Development](#-development)

</div>

---

## 📋 Overview

GAL-X is a comprehensive platform that enables designers to create, preview, and sell premium vinyl decals for credit cards. The platform features an intuitive card designer with AI-powered image editing, a marketplace for sharing designs, and a complete e-commerce system with credits and royalties.

### What You Can Do

- 🎨 **Design Custom Decals** - Create premium vinyl decals with holographic foils, matte textures, and precision patterns
- 🖼️ **AI-Powered Editing** - Use Gemini AI to edit and enhance your designs
- 🛒 **Marketplace** - Share and sell your designs to other users
- 📚 **Knowledge Base** - Access comprehensive support articles and documentation
- 💳 **Credits System** - Manage credits for design generation and marketplace purchases
- 🎯 **Precision Preview** - See exactly how your design will look before production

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
2. **Start Services** - Run `npm start` to launch both frontend and backend
3. **Access Designer** - Navigate to `/designer` to start creating designs
4. **Explore Marketplace** - Check out `/marketplace` to see available designs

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
```

### Project Structure

```
landingpage/
├── docs/                      # 📚 Documentation
│   ├── getting-started/      # Quick start guides
│   ├── development/           # Development tools & scripts
│   ├── websocket/             # WebSocket/HMR docs
│   ├── styling/               # CSS & styling guides
│   ├── implementation/         # Implementation reports
│   └── server/                # Backend documentation
│
├── src/                        # 🎨 Frontend React application
│   ├── components/            # Reusable React components
│   ├── pages/                 # Page components
│   │   ├── CardDesigner.tsx   # Main design tool
│   │   ├── Marketplace.tsx    # Design marketplace
│   │   ├── PersonalGallery.tsx # User's designs
│   │   └── ...
│   ├── services/              # API services & integrations
│   ├── contexts/              # React contexts (Auth, etc.)
│   ├── utils/                 # Utility functions
│   └── styles.css             # Global styles
│
├── server/                     # 🔧 Backend Express server
│   ├── src/
│   │   ├── controllers/       # Route controllers
│   │   ├── services/          # Business logic
│   │   ├── middleware/        # Express middleware
│   │   ├── routes/             # API routes
│   │   ├── utils/              # Utilities
│   │   └── types/              # TypeScript types
│   └── dist/                   # Compiled JavaScript
│
├── scripts/                    # 🔨 Utility scripts
│   └── port-manager.sh         # Port management utility
│
├── start.sh                    # 🚀 Startup script
├── stop.sh                     # 🛑 Stop script
├── cleanup.sh                  # 🧹 Cleanup script
│
├── vite.config.ts              # Vite configuration
├── tailwind.config.js          # Tailwind CSS config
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
VITE_STACK_PROJECT_ID=your_project_id
VITE_STACK_PUBLISHABLE_CLIENT_KEY=your_client_key
STACK_SECRET_SERVER_KEY=your_secret_key

# AI Integration (Google Gemini)
GEMINI_API_KEY=your_gemini_api_key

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

Comprehensive documentation is available in the [`docs/`](./docs/) directory:

### Getting Started
- **[WebSocket Quick Start](./docs/getting-started/QUICK_START_WEBSOCKET.md)** - Quick reference for WebSocket/HMR setup

### Development
- **[Scripts Guide](./docs/development/SCRIPTS.md)** - Complete guide to development scripts
- **[Port Management](./docs/development/PORT_MANAGEMENT.md)** - Advanced port management system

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
- **[Server Improvements](./docs/server/IMPROVEMENTS.md)** - Backend enhancements

See the [Documentation Index](./docs/README.md) for a complete list.

## 🏗️ Tech Stack

### Frontend
- **React 18.3** - UI library
- **TypeScript 5.6** - Type safety
- **Vite 5.4** - Build tool and dev server
- **Tailwind CSS 4.1** - Utility-first CSS framework
- **React Router 6.26** - Client-side routing
- **Lucide React** - Icon library

### Backend
- **Express 4.18** - Web framework
- **TypeScript** - Type-safe server code
- **PostgreSQL** - Database (via Neon)
- **Winston** - Logging
- **Zod** - Schema validation
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing

### Integrations
- **Google Gemini AI** - Image editing and generation
- **Stack Auth** - Authentication system
- **Backblaze B2** - File storage
- **Neon** - Serverless PostgreSQL

### Development Tools
- **ESLint** - Code linting
- **TypeScript ESLint** - TypeScript-specific linting
- **tsx** - TypeScript execution
- **PostCSS** - CSS processing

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

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Make your changes**
4. **Run linting** (`npm run lint`)
5. **Commit your changes** (`git commit -m 'Add amazing feature'`)
6. **Push to the branch** (`git push origin feature/amazing-feature`)
7. **Open a Pull Request**

### Development Guidelines

- Follow TypeScript best practices
- Write meaningful commit messages
- Update documentation for new features
- Add tests for new functionality
- Follow the existing code style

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
