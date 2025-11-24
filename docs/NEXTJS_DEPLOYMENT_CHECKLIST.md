# Next.js Deployment Checklist

## Pre-Deployment Checklist

### ✅ Code Quality
- [ ] All linting errors resolved
- [ ] TypeScript compilation successful
- [ ] No console errors in production build
- [ ] All tests passing (if applicable)

### ✅ Next.js Configuration
- [ ] `next.config.js` properly configured
- [ ] Environment variables set
- [ ] Image optimization configured
- [ ] Output mode set (standalone recommended)
- [ ] Security headers configured

### ✅ API Routes
- [ ] All route handlers have proper error handling
- [ ] Route segment configs optimized
- [ ] Async params properly handled (Next.js 15)
- [ ] Authentication middleware in place
- [ ] Validation schemas defined

### ✅ Server Components
- [ ] Pages optimized as Server Components where possible
- [ ] Route segment configs exported properly
- [ ] Metadata exports configured
- [ ] Loading states implemented

### ✅ Background Jobs
- [ ] Server initialization in `instrumentation.ts`
- [ ] Background jobs properly initialized
- [ ] Graceful shutdown handling
- [ ] Job processors configured

### ✅ Environment Variables
- [ ] Database connection strings
- [ ] API keys and secrets
- [ ] Next.js public variables (`NEXT_PUBLIC_*`)
- [ ] Authentication configuration
- [ ] External service URLs

### ✅ Database
- [ ] Prisma migrations up to date
- [ ] Database schema synced
- [ ] Connection pool configured
- [ ] Health checks working

### ✅ Performance
- [ ] Route segment configs optimized
- [ ] Image optimization enabled
- [ ] Static generation where applicable
- [ ] Caching strategies configured
- [ ] Bundle size optimized

### ✅ Security
- [ ] Authentication working
- [ ] Authorization checks in place
- [ ] CORS configured
- [ ] Rate limiting (if applicable)
- [ ] Input validation on all routes
- [ ] SQL injection prevention
- [ ] XSS protection

---

## Build Process

### Production Build
```bash
npm run build
```

### Verify Build
- [ ] Build completes without errors
- [ ] Standalone output generated
- [ ] No missing dependencies
- [ ] All routes accessible

---

## Deployment Steps

### 1. Environment Setup
- [ ] Set production environment variables
- [ ] Configure database connections
- [ ] Set up authentication providers
- [ ] Configure external services

### 2. Database Migration
```bash
npm run prisma:migrate:deploy
```

### 3. Build Application
```bash
npm run build
```

### 4. Start Server
```bash
npm start
```

### 5. Health Check
- [ ] `/api/v1/health` returns 200
- [ ] `/api/v1/health/ready` returns 200
- [ ] All routes responding

---

## Post-Deployment Verification

### ✅ API Routes
- [ ] Health endpoints working
- [ ] Authentication working
- [ ] All API routes responding
- [ ] Error handling working
- [ ] Rate limiting working (if applicable)

### ✅ Pages
- [ ] All pages loading
- [ ] Server Components rendering
- [ ] Loading states working
- [ ] Error boundaries working
- [ ] Metadata displaying

### ✅ Background Jobs
- [ ] Drop scheduler running
- [ ] Job processors initialized
- [ ] Scheduled tasks executing
- [ ] Queue processing working

### ✅ Performance
- [ ] Page load times acceptable
- [ ] API response times acceptable
- [ ] Image optimization working
- [ ] Caching working
- [ ] Bundle sizes reasonable

### ✅ Monitoring
- [ ] Error tracking configured
- [ ] Performance monitoring active
- [ ] Logs accessible
- [ ] Alerts configured

---

## Production Environment Variables

### Required
```env
NODE_ENV=production
DATABASE_URL=...
NEXT_PUBLIC_API_URL=...
NEXT_PUBLIC_STACK_PROJECT_ID=...
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=...
```

### Optional
```env
NEXT_RUNTIME=nodejs
PORT=3000
HOSTNAME=0.0.0.0
```

---

## Rollback Plan

### If Issues Occur
1. [ ] Identify problematic deployment
2. [ ] Revert to previous version
3. [ ] Verify health checks
4. [ ] Check logs for errors
5. [ ] Restore database if needed

---

## Monitoring Checklist

### Application Metrics
- [ ] Response times
- [ ] Error rates
- [ ] Request rates
- [ ] Memory usage
- [ ] CPU usage

### Business Metrics
- [ ] User registrations
- [ ] API usage
- [ ] Feature adoption
- [ ] Error frequency

---

## Troubleshooting

### Common Issues

1. **Server won't start**
   - Check environment variables
   - Verify database connection
   - Check port availability

2. **Background jobs not running**
   - Verify `instrumentation.ts` is called
   - Check server initialization logs
   - Verify job processor configuration

3. **API routes returning 500**
   - Check error logs
   - Verify authentication
   - Check database connections

4. **Slow page loads**
   - Check route segment configs
   - Verify caching configuration
   - Check database query performance

---

## Resources

- [Next.js Deployment Documentation](https://nextjs.org/docs/deployment)
- [Next.js Production Checklist](https://nextjs.org/docs/going-to-production)
- [Next.js Performance Optimization](https://nextjs.org/docs/app/building-your-application/optimizing)

---

**Last Updated:** Current Session  
**Version:** 1.0

