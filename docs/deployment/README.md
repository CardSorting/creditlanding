# Deployment Documentation

> **Complete deployment guides and checklists** - Everything you need to deploy the GAL-X Landing Page project.

---

## 🚀 Quick Start

**First time deploying?** Follow this path:

| Step | Document | Description |
|------|----------|-------------|
| 1 | [Deployment Checklist](./DEPLOYMENT_CHECKLIST.md) | Pre-deployment checklist |
| 2 | [Main Deployment Guide](./DEPLOYMENT.md) | Step-by-step instructions |
| 3 | [Fly.io Deployment Guide](./FLY_IO_DEPLOYMENT_GUIDE.md) | Fly.io specific setup |

---

## 📚 Documentation Files

| Document | Purpose | When to Use |
|----------|---------|-------------|
| [DEPLOYMENT.md](./DEPLOYMENT.md) | **Main deployment guide** | Complete deployment procedures |
| [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) | Pre-deployment checklist | Before every deployment |
| [DEPLOYMENT_IMPROVEMENTS.md](./DEPLOYMENT_IMPROVEMENTS.md) | Backend improvements | Backend-specific deployment |
| [FLY_IO_DEPLOYMENT_GUIDE.md](./FLY_IO_DEPLOYMENT_GUIDE.md) | Fly.io guide | Fly.io platform deployment |
| [FLY_IO_IMPROVEMENTS.md](./FLY_IO_IMPROVEMENTS.md) | Fly.io optimizations | Fly.io configuration |
| [FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md) | Environment variables | Frontend configuration |

---

## 🎯 Deployment Paths

### Backend Deployment
| Step | Document | Description |
|------|----------|-------------|
| 1 | [Deployment Guide](./DEPLOYMENT.md) | General procedures |
| 2 | [Deployment Improvements](./DEPLOYMENT_IMPROVEMENTS.md) | Backend-specific |
| 3 | [Fly.io Improvements](./FLY_IO_IMPROVEMENTS.md) | Fly.io configuration |

### Frontend Deployment
| Step | Document | Description |
|------|----------|-------------|
| 1 | [Deployment Guide](./DEPLOYMENT.md) | General procedures |
| 2 | [Frontend Environment Variables](./FRONTEND_ENV_VARS.md) | Environment config |
| 3 | [Fly.io Deployment Guide](./FLY_IO_DEPLOYMENT_GUIDE.md) | Fly.io setup |

---

## 📋 Common Deployment Tasks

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

---

## 🔍 Quick Reference

### Health Checks
| Service | Liveness | Readiness |
|---------|----------|-----------|
| **Backend** | `/api/health` | `/api/health/ready` |
| **Frontend** | `/health` | `/` |

### Environment Variables
- See [FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md) for complete list
- Set via: `flyctl secrets set KEY=value`

### Monitoring
| Resource | Location |
|----------|----------|
| **Fly.io Dashboard** | https://fly.io/dashboard |
| **Logs** | `flyctl logs` |
| **Metrics** | Fly.io dashboard |

---

## 📖 Documentation Overview

### Main Deployment Guide
**[DEPLOYMENT.md](./DEPLOYMENT.md)** - Comprehensive guide covering:
- Environment setup
- Database migrations
- Backend deployment
- Frontend deployment
- Health checks
- Monitoring

### Deployment Checklist
**[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Pre-deployment checklist:
- Environment variables
- Database migrations
- Dependencies
- Build verification
- Health checks

### Fly.io Specific
| Document | Covers |
|----------|--------|
| [FLY_IO_DEPLOYMENT_GUIDE.md](./FLY_IO_DEPLOYMENT_GUIDE.md) | Fly.io setup, configuration, deployment commands, troubleshooting |
| [FLY_IO_IMPROVEMENTS.md](./FLY_IO_IMPROVEMENTS.md) | Dockerfile optimizations, health checks, Nginx config, performance |

### Backend Improvements
**[DEPLOYMENT_IMPROVEMENTS.md](./DEPLOYMENT_IMPROVEMENTS.md)** - Backend deployment improvements:
- Enhanced health checks
- Fly.io configuration
- Dockerfile optimizations
- Error handling

### Frontend Configuration
**[FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md)** - Frontend environment variables:
- Required variables
- Optional variables
- Configuration examples
- Build-time vs runtime

---

## 📝 Deployment Best Practices

1. **Always run checklist** before deployment
2. **Test migrations** in staging first
3. **Monitor health checks** after deployment
4. **Keep secrets secure** - use Fly.io secrets
5. **Version control** all configuration files
6. **Document changes** in deployment notes

---

## 🆘 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| **Health check failures** | Check [DEPLOYMENT_IMPROVEMENTS.md](./DEPLOYMENT_IMPROVEMENTS.md) |
| **Environment variables** | See [FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md) |
| **Database connection** | Check [Database Documentation](../database/README.md) |
| **Build failures** | Review [FLY_IO_IMPROVEMENTS.md](./FLY_IO_IMPROVEMENTS.md) |

### Getting Help
1. Check relevant deployment guide
2. Review Fly.io documentation
3. Check application logs: `flyctl logs`
4. Review health check endpoints

---

## 🔗 Related Documentation

| Topic | Documentation |
|-------|---------------|
| **Backend Architecture** | [Server Documentation](../server/README.md) |
| **Database Setup** | [Database Documentation](../database/README.md) |
| **Development Tools** | [Development Scripts](../development/SCRIPTS.md) |
| **Quick Commands** | [Quick Reference](../quick-reference/QUICK_REFERENCE.md) |
| **Main Index** | [Documentation Index](../README.md) |

---

**Last Updated**: 2025-01-15  
**For detailed deployment procedures, see the individual guides above**
