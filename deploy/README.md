# Deployment Configuration

This directory contains all deployment-related configuration files.

## Files

### Docker

- **`Dockerfile.frontend`** - Multi-stage Dockerfile for Next.js frontend
  - Optimized for Fly.io deployment
  - Uses Next.js standalone output mode
  - Includes Prisma client generation

### Fly.io Configuration

- **`fly.toml`** - Main Fly.io configuration for frontend deployment
- **`fly-backend.toml`** - Backend service configuration (if applicable)
- **`fly.production.toml.example`** - Example production configuration template

### Web Server

- **`nginx.conf`** - Nginx configuration for reverse proxy (if used)

## Usage

### Docker Build

```bash
# Build from project root
docker build -f deploy/Dockerfile.frontend -t landingpage-frontend .
```

### Fly.io Deployment

```bash
# Deploy using fly.toml in deploy directory
cd deploy
fly deploy --config fly.toml

# Or from project root
fly deploy --config deploy/fly.toml
```

## Environment Variables

Deployment configurations support environment variables passed as build arguments. See `docs/deployment/` for detailed deployment guides.

## Notes

- All deployment files are centralized here for better organization
- Configuration files reference paths relative to project root
- See `docs/deployment/` for comprehensive deployment documentation

