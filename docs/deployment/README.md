# Deployment Documentation

Complete deployment guides and checklists for the GAL-X Landing Page project.

## 📁 Documentation Structure

```
deployment/
├── README.md                    # This file
├── DEPLOYMENT.md                # Main deployment guide
├── DEPLOYMENT_CHECKLIST.md      # Pre-deployment checklist
├── DEPLOYMENT_IMPROVEMENTS.md   # Backend deployment improvements
├── FLY_IO_DEPLOYMENT_GUIDE.md   # Fly.io specific deployment
├── FLY_IO_IMPROVEMENTS.md       # Fly.io configuration improvements
└── FRONTEND_ENV_VARS.md         # Frontend environment variables
```

## 🚀 Quick Start

### For First-Time Deployment
1. **[Deployment Checklist](./DEPLOYMENT_CHECKLIST.md)** - Complete pre-deployment checklist
2. **[Main Deployment Guide](./DEPLOYMENT.md)** - Step-by-step deployment instructions
3. **[Fly.io Deployment Guide](./FLY_IO_DEPLOYMENT_GUIDE.md)** - Fly.io specific instructions

### For Backend Deployment
1. **[Deployment Guide](./DEPLOYMENT.md)** - General deployment procedures
2. **[Deployment Improvements](./DEPLOYMENT_IMPROVEMENTS.md)** - Backend-specific improvements
3. **[Fly.io Improvements](./FLY_IO_IMPROVEMENTS.md)** - Fly.io configuration details

### For Frontend Deployment
1. **[Deployment Guide](./DEPLOYMENT.md)** - General deployment procedures
2. **[Frontend Environment Variables](./FRONTEND_ENV_VARS.md)** - Environment configuration
3. **[Fly.io Deployment Guide](./FLY_IO_DEPLOYMENT_GUIDE.md)** - Fly.io specific instructions

## 📚 Documentation Overview

### Main Deployment Guide
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Comprehensive deployment guide covering:
  - Environment setup
  - Database migrations
  - Backend deployment
  - Frontend deployment
  - Health checks
  - Monitoring

### Deployment Checklist
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Pre-deployment checklist:
  - Environment variables
  - Database migrations
  - Dependencies
  - Build verification
  - Health checks

### Fly.io Specific
- **[FLY_IO_DEPLOYMENT_GUIDE.md](./FLY_IO_DEPLOYMENT_GUIDE.md)** - Fly.io deployment:
  - Fly.io setup
  - Configuration files
  - Deployment commands
  - Troubleshooting

- **[FLY_IO_IMPROVEMENTS.md](./FLY_IO_IMPROVEMENTS.md)** - Fly.io improvements:
  - Dockerfile optimizations
  - Health check configuration
  - Nginx configuration
  - Performance optimizations

### Backend Improvements
- **[DEPLOYMENT_IMPROVEMENTS.md](./DEPLOYMENT_IMPROVEMENTS.md)** - Backend deployment improvements:
  - Enhanced health checks
  - Fly.io configuration
  - Dockerfile optimizations
  - Error handling

### Frontend Configuration
- **[FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md)** - Frontend environment variables:
  - Required variables
  - Optional variables
  - Configuration examples
  - Build-time vs runtime

## 🎯 Common Deployment Tasks

### Initial Setup
```bash
# 1. Install Fly CLI
curl -L https://fly.io/install.sh | sh

# 2. Login to Fly.io
flyctl auth login

# 3. Initialize app (if needed)
flyctl launch
```

### Backend Deployment
```bash
# Deploy backend
cd server
flyctl deploy --config fly.toml

# Check status
flyctl status

# View logs
flyctl logs
```

### Frontend Deployment
```bash
# Deploy frontend
flyctl deploy --config fly.toml

# Set environment variables
flyctl secrets set VITE_API_URL=https://api.example.com
```

### Database Migrations
```bash
# Run migrations
flyctl ssh console -C "cd /app && npx prisma migrate deploy"
```

## 🔍 Quick Reference

### Health Checks
- **Backend**: `/api/health` (liveness), `/api/health/ready` (readiness)
- **Frontend**: `/health` (liveness), `/` (readiness)

### Environment Variables
- See [FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md) for complete list
- Set via: `flyctl secrets set KEY=value`

### Monitoring
- **Fly.io Dashboard**: https://fly.io/dashboard
- **Logs**: `flyctl logs`
- **Metrics**: Available in Fly.io dashboard

## 🔗 Related Documentation

- [Server Documentation](../server/README.md) - Backend architecture
- [Database Documentation](../database/README.md) - Database setup and migrations
- [Development Scripts](../development/SCRIPTS.md) - Development tools
- [Quick Reference](../quick-reference/QUICK_REFERENCE.md) - Quick commands

## 📝 Deployment Best Practices

1. **Always run checklist** before deployment
2. **Test migrations** in staging first
3. **Monitor health checks** after deployment
4. **Keep secrets secure** - use Fly.io secrets
5. **Version control** all configuration files
6. **Document changes** in deployment notes

## 🆘 Troubleshooting

### Common Issues
- **Health check failures**: Check [DEPLOYMENT_IMPROVEMENTS.md](./DEPLOYMENT_IMPROVEMENTS.md)
- **Environment variables**: See [FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md)
- **Database connection**: Check [Database Documentation](../database/README.md)
- **Build failures**: Review [FLY_IO_IMPROVEMENTS.md](./FLY_IO_IMPROVEMENTS.md)

### Getting Help
1. Check relevant deployment guide
2. Review Fly.io documentation
3. Check application logs: `flyctl logs`
4. Review health check endpoints

---

**Last Updated**: 2025-01-15  
**For detailed deployment procedures, see the individual guides above**

