# Backend Deployment Guide

## Overview

This guide covers the deployment process for the backend application on Fly.io, including health checks, monitoring, and troubleshooting.

## Health Checks

The backend provides two types of health checks:

### 1. Liveness Probe (`/api/health`)
- **Purpose**: Fast check to verify the service is running
- **Response Time**: < 100ms
- **Use Case**: Kubernetes/Fly.io liveness checks
- **Response**: Basic status, uptime, version

### 2. Readiness Probe (`/api/health/ready`)
- **Purpose**: Detailed check including database connectivity
- **Response Time**: < 500ms (includes database ping)
- **Use Case**: Load balancer readiness checks
- **Response**: Status, uptime, version, database connectivity

## Deployment Configuration

### Fly.io Configuration (`server/fly.toml`)

```toml
[http_service.checks]
  # Liveness check - fast check
  grace_period = "10s"
  interval = "15s"
  timeout = "3s"
  path = "/api/health"

  # Readiness check - detailed check
  grace_period = "10s"
  interval = "10s"
  timeout = "5s"
  path = "/api/health/ready"
```

### Environment Variables

Required environment variables:

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require

# Application
NODE_ENV=production
PORT=3000

# Optional
LOG_LEVEL=info
LOG_FORMAT=json
```

## Docker Build Process

The Dockerfile uses multi-stage builds for optimization:

1. **deps stage**: Install dependencies
2. **builder stage**: Build TypeScript and generate Prisma Client
3. **runner stage**: Minimal production image

### Build Optimizations

- Layer caching for dependencies
- Separate production and dev dependencies
- Prisma Client generation verification
- Source maps for production debugging

## Startup Process

The startup script (`server/scripts/start.sh`) performs:

1. ✅ Database migration check
2. ✅ Prisma Client verification
3. ✅ Server startup

### Migration Strategy

Migrations run automatically on startup:
- If migrations fail, the server continues (for external migration management)
- Migrations are idempotent and safe to run multiple times

## Graceful Shutdown

The application handles shutdown gracefully:

1. **SIGTERM/SIGINT**: Received from orchestrator
2. **Stop accepting connections**: HTTP server closes
3. **Close database connections**: Prisma client disconnects
4. **Timeout**: Force exit after 10 seconds

## Monitoring

### Health Check Endpoints

```bash
# Liveness check
curl https://your-app.fly.dev/api/health

# Readiness check
curl https://your-app.fly.dev/api/health/ready
```

### Expected Responses

**Liveness (200 OK):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "uptime": 3600,
    "environment": "production",
    "version": "1.0.0"
  }
}
```

**Readiness (200 OK):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "uptime": 3600,
    "environment": "production",
    "version": "1.0.0",
    "checks": {
      "database": {
        "status": "ok",
        "latencyMs": 5
      }
    }
  }
}
```

## Troubleshooting

### Common Issues

#### 1. Health Check Failing

**Symptoms**: Service marked as unhealthy

**Diagnosis**:
```bash
# Check logs
fly logs -a landingpage-backend

# Test health endpoint manually
curl https://your-app.fly.dev/api/health
```

**Solutions**:
- Verify DATABASE_URL is set correctly
- Check database connectivity
- Review application logs for errors

#### 2. Migration Failures

**Symptoms**: Startup fails during migration

**Diagnosis**:
```bash
# Check migration status
fly ssh console -a landingpage-backend
npx prisma migrate status
```

**Solutions**:
- Run migrations manually if needed
- Check database permissions
- Verify migration files are correct

#### 3. Prisma Client Not Found

**Symptoms**: `PrismaClient` import errors

**Diagnosis**:
```bash
# Check if Prisma Client exists
fly ssh console -a landingpage-backend
ls -la node_modules/.prisma/client
```

**Solutions**:
- Prisma Client is auto-generated on build
- Verify Dockerfile includes Prisma generation step
- Check build logs for Prisma generation errors

#### 4. Memory Issues

**Symptoms**: Application crashes or OOM errors

**Solutions**:
- Increase memory in `fly.toml`: `memory_mb = 1024`
- Optimize Node.js memory: `NODE_OPTIONS="--max-old-space-size=768"`
- Review memory usage in Fly.io dashboard

## Deployment Commands

### Deploy to Fly.io

```bash
# Deploy backend
fly deploy -c server/fly.toml -a landingpage-backend

# Check deployment status
fly status -a landingpage-backend

# View logs
fly logs -a landingpage-backend

# SSH into machine
fly ssh console -a landingpage-backend
```

### Local Testing

```bash
# Build Docker image locally
docker build -f server/Dockerfile -t landingpage-backend .

# Run locally
docker run -p 3000:3000 \
  -e DATABASE_URL="your-database-url" \
  -e NODE_ENV=production \
  landingpage-backend

# Test health checks
curl http://localhost:3000/api/health
curl http://localhost:3000/api/health/ready
```

## Performance Optimization

### Resource Allocation

Current configuration:
- **CPU**: 1 shared CPU
- **Memory**: 512 MB
- **Scaling**: 1-3 machines

### Optimization Tips

1. **Increase memory** if experiencing OOM errors
2. **Use dedicated CPU** for better performance
3. **Enable auto-scaling** for traffic spikes
4. **Monitor metrics** in Fly.io dashboard

## Security

### Best Practices

1. ✅ **Non-root user**: Application runs as `nodejs` user
2. ✅ **HTTPS enforced**: `force_https = true` in fly.toml
3. ✅ **Database SSL**: Required for production connections
4. ✅ **Environment variables**: Secrets stored in Fly.io secrets
5. ✅ **Security headers**: Helmet.js middleware enabled

### Setting Secrets

```bash
# Set database URL
fly secrets set DATABASE_URL="postgresql://..." -a landingpage-backend

# Set other secrets
fly secrets set GEMINI_API_KEY="..." -a landingpage-backend
```

## Rollback

If deployment fails:

```bash
# List releases
fly releases -a landingpage-backend

# Rollback to previous release
fly releases rollback -a landingpage-backend
```

## Continuous Deployment

For CI/CD integration:

```bash
# In your CI pipeline
fly deploy -c server/fly.toml -a landingpage-backend \
  --remote-only \
  --strategy immediate
```

## Monitoring and Alerts

### Fly.io Metrics

Monitor in Fly.io dashboard:
- CPU usage
- Memory usage
- Request rate
- Error rate
- Response times

### Application Logs

```bash
# Stream logs
fly logs -a landingpage-backend

# Filter by level
fly logs -a landingpage-backend | grep ERROR

# Follow logs
fly logs -a landingpage-backend --follow
```

## Summary

The backend deployment includes:
- ✅ Health checks (liveness and readiness)
- ✅ Graceful shutdown
- ✅ Database migration handling
- ✅ Error recovery
- ✅ Monitoring endpoints
- ✅ Security best practices

For issues or questions, check logs and health endpoints first.

