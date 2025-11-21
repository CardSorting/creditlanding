# Fly.io Deployment Checklist

Use this checklist to ensure a smooth deployment process.

## Pre-Deployment

### Backend
- [ ] Install Fly CLI: `curl -L https://fly.io/install.sh | sh`
- [ ] Login to Fly.io: `fly auth login`
- [ ] Create backend app: `fly apps create landingpage-backend`
- [ ] Set up PostgreSQL database (Fly Postgres or external)
- [ ] Set required secrets:
  - [ ] `DATABASE_URL`
  - [ ] `CORS_ORIGIN` (set after frontend deployment)
  - [ ] `NODE_ENV=production`
- [ ] Set optional secrets (if using):
  - [ ] `VITE_STACK_PROJECT_ID`
  - [ ] `VITE_STACK_PUBLISHABLE_CLIENT_KEY`
  - [ ] `STACK_SECRET_SERVER_KEY`
  - [ ] `GEMINI_API_KEY`
  - [ ] `B2_KEY_ID`, `B2_APPLICATION_KEY`, `B2_BUCKET_ID`, `B2_BUCKET_NAME`, `B2_DOWNLOAD_URL`

### Frontend
- [ ] Create frontend app: `fly apps create landingpage-frontend`
- [ ] Set required secrets:
  - [ ] `VITE_API_URL` (backend URL)
- [ ] Verify build works locally: `npm run build`

## Deployment

### Backend
- [ ] Deploy backend: `fly deploy -a landingpage-backend -c fly-backend.toml`
- [ ] Verify deployment: `fly status -a landingpage-backend`
- [ ] Check logs: `fly logs -a landingpage-backend`
- [ ] Test health endpoint: `curl https://landingpage-backend.fly.dev/api/health`
- [ ] Verify database migrations ran successfully

### Frontend
- [ ] Deploy frontend: `fly deploy -a landingpage-frontend -c fly.toml`
- [ ] Verify deployment: `fly status -a landingpage-frontend`
- [ ] Check logs: `fly logs -a landingpage-frontend`
- [ ] Test frontend: `curl https://landingpage-frontend.fly.dev`

## Post-Deployment

- [ ] Update backend CORS_ORIGIN with frontend URL
- [ ] Redeploy backend if CORS was updated
- [ ] Test full flow: Frontend → Backend → Database
- [ ] Verify HTTPS is working
- [ ] Check security headers
- [ ] Monitor metrics: `fly dashboard`
- [ ] Set up alerts (optional)

## Production Hardening

- [ ] Enable auto-scaling (adjust `min_machines_running` in fly.toml)
- [ ] Set up monitoring/alerting
- [ ] Configure database backups
- [ ] Set up CI/CD pipeline
- [ ] Document runbooks
- [ ] Test disaster recovery procedures
- [ ] Review and update resource limits
- [ ] Enable metrics collection

## Troubleshooting

### Common Issues

**Backend won't start:**
- Check logs: `fly logs -a landingpage-backend`
- Verify DATABASE_URL is set correctly
- Check Prisma migrations completed

**Frontend shows API errors:**
- Verify VITE_API_URL points to backend
- Check CORS_ORIGIN includes frontend URL
- Test backend health endpoint directly

**Database connection errors:**
- Verify DATABASE_URL format
- Check database is accessible from Fly.io
- Verify connection pool settings

**Build failures:**
- Check Dockerfile syntax
- Verify all dependencies are in package.json
- Review build logs for specific errors

### Useful Commands

```bash
# View logs
fly logs -a landingpage-backend
fly logs -a landingpage-frontend

# SSH into machine
fly ssh console -a landingpage-backend

# Check status
fly status -a landingpage-backend

# Scale app
fly scale count 2 -a landingpage-backend

# View secrets (values hidden)
fly secrets list -a landingpage-backend

# Restart app
fly apps restart landingpage-backend

# View metrics
fly dashboard
```

