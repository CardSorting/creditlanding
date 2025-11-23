# Queue System - Single-Instance Production Guide

> **Complete guide for single-instance, low-to-medium volume production deployments**  
> When and how to use the current queue implementation in production

**Last Updated:** January 2025 | **Version:** 2.0 | **Status:** ✅ Production Ready (Single Instance)

---

## 🚀 Quick Navigation

**Related Documents:**
- 📘 [README.md](./README.md) - Main entry point
- 📗 [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) - Readiness assessment
- 📙 [COMPARISON_GUIDE.md](./COMPARISON_GUIDE.md) - Deployment comparison
- 📙 [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) - Limitations & workarounds
- 📙 [IMPROVEMENT_ROADMAP.md](./IMPROVEMENT_ROADMAP.md) - Future improvements

**Quick Links:**
- [When to Use](#when-to-use-this-guide) - Suitability checklist
- [Configuration Recommendations](#configuration-recommendations) - Setup guide
- [Best Practices](#best-practices) - Operational guidance
- [Monitoring & Operations](#monitoring--operations) - Operations guide
- [Limitations & Workarounds](#limitations--workarounds) - Constraints & solutions

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [When to Use This Guide](#when-to-use-this-guide)
3. [Use Case Definition](#use-case-definition)
4. [Production Readiness for Single-Instance](#production-readiness-for-single-instance)
5. [Configuration Recommendations](#configuration-recommendations)
6. [Best Practices](#best-practices)
7. [Monitoring & Operations](#monitoring--operations)
8. [Comparison: Single-Instance vs Multi-Instance](#comparison-single-instance-vs-multi-instance)
9. [Limitations & Workarounds](#limitations--workarounds)
10. [Migration Path When Scaling](#migration-path-when-scaling)

---

## Overview

### Purpose

This guide focuses on **single-instance, low-to-medium volume production deployments** where the current in-memory queue implementation is **production-ready and suitable**.

### Key Message

✅ **The queue system is production-ready for single-instance deployments** with appropriate configuration and operational practices.

---

## When to Use This Guide

### ✅ Suitable Scenarios

Use this guide if your deployment meets these criteria:

1. **Single Instance Only**
   - ✅ Running on a single server/container
   - ✅ No horizontal scaling required
   - ✅ Single point of processing acceptable

2. **Low-to-Medium Volume**
   - ✅ < 10,000 jobs/day
   - ✅ < 100 concurrent jobs
   - ✅ Job processing time < 5 minutes average

3. **Acceptable Constraints**
   - ✅ Jobs can be recreated on failure
   - ✅ Job loss on restart acceptable (with idempotency)
   - ✅ No strict persistence requirements

4. **Resource Availability**
   - ✅ Sufficient memory (2GB+ recommended)
   - ✅ Single server can handle all load
   - ✅ No distributed infrastructure needed

### ❌ Not Suitable For

Do NOT use single-instance deployment if:

- ❌ Horizontal scaling required
- ❌ High-availability requirements
- ❌ Very high volume (> 100k jobs/day)
- ❌ Critical jobs requiring guaranteed persistence
- ❌ Multi-region deployments

**→ For these scenarios, see [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) and migrate to distributed queue**

---

## Use Case Definition

### Single-Instance Deployment

**Definition:** Queue runs on a single server instance with no shared state across multiple instances.

**Characteristics:**
- Single process handles all job processing
- All queue state in memory
- No coordination with other instances
- Simple deployment model

**When Appropriate:**
- Small-to-medium applications
- Internal tools and services
- Development/staging environments
- Prototypes and MVPs
- Services with natural single-instance boundaries

### Low-to-Medium Volume

**Low Volume:**
- < 1,000 jobs/day
- < 10 concurrent jobs
- Simple job processing
- Minimal resource usage

**Medium Volume:**
- 1,000 - 10,000 jobs/day
- 10 - 50 concurrent jobs
- Moderate job complexity
- Moderate resource usage

**Examples:**
- ✅ Trait generation jobs (current usage)
- ✅ Image processing (low volume)
- ✅ Email sending (medium volume)
- ✅ Report generation
- ✅ Data synchronization tasks

### Production Criteria Met

For single-instance, low-to-medium volume:

✅ **Functionality:** All required features available  
✅ **Reliability:** Suitable with idempotent jobs  
✅ **Performance:** Adequate for workload  
✅ **Maintainability:** Excellent code quality  
✅ **Operational:** Manageable with proper monitoring

---

## Production Readiness for Single-Instance

### ✅ Production Ready Features

| Feature | Status | Notes |
|---------|--------|-------|
| **Job Processing** | ✅ Ready | Fully functional |
| **Retry Logic** | ✅ Ready | Exponential backoff |
| **Priority Queue** | ✅ Ready | Four priority levels |
| **Timeouts** | ✅ Ready | Per-job and default |
| **Rate Limiting** | ✅ Ready | Token bucket algorithm |
| **Dead Letter Queue** | ✅ Ready | Failed jobs preserved |
| **Metrics** | ✅ Ready | Comprehensive metrics |
| **Health Checks** | ✅ Ready | Built-in monitoring |
| **Graceful Shutdown** | ✅ Ready | Waits for jobs |
| **Circuit Breaker** | ✅ Ready | Fault protection |
| **Middleware** | ✅ Ready | Pluggable middleware |

### ⚠️ Acceptable Limitations

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| **No Persistence** | ⚠️ Jobs lost on restart | Make jobs idempotent |
| **Single Instance** | ⚠️ No scaling | Acceptable for use case |
| **Memory Bound** | ⚠️ Limited by memory | Monitor and cleanup |
| **No Crash Recovery** | ⚠️ Jobs lost on crash | Idempotent jobs + retry |

### Risk Assessment

| Risk | Probability | Impact | Severity | Mitigation |
|------|-------------|--------|----------|------------|
| **Job Loss on Restart** | Medium | Medium | 🟡 MEDIUM | Idempotent jobs |
| **Server Failure** | Low | High | 🟡 MEDIUM | Monitoring + alerts |
| **Memory Issues** | Low | Medium | 🟢 LOW | Monitoring + limits |
| **Performance Issues** | Low | Medium | 🟢 LOW | Load testing |

**Overall Risk:** 🟢 **LOW to MEDIUM** (Acceptable with proper practices)

---

## Configuration Recommendations

### Recommended Configuration

```typescript
const queue = QueueManager.getQueue('my-queue', {
  // Concurrency: Match to server capacity
  concurrency: 3,  // 3-5 for low, 5-10 for medium
  
  // Retry: Reasonable retry strategy
  maxAttempts: 3,  // 3 attempts sufficient
  retryDelay: 10000,  // 10 seconds
  retryBackoff: true,  // Exponential backoff
  
  // Timeout: Prevent hung jobs
  defaultTimeout: 300000,  // 5 minutes default
  
  // Rate Limiting: Prevent overload
  rateLimit: {
    max: 10,  // 10 jobs per window
    window: 60000,  // 1 minute window
  },
  
  // Dead Letter Queue: Capture failures
  enableDeadLetterQueue: true,
  
  // Metrics: Enable monitoring
  enableMetrics: true,
  
  // Circuit Breaker: Prevent cascading failures
  circuitBreaker: {
    failureThreshold: 5,  // Open after 5 failures
    resetTimeout: 60000,  // Try again after 1 minute
  },
  
  // Backpressure: Prevent queue overflow
  maxQueueSize: 1000,  // Max 1000 pending jobs
  
  // Deduplication: Prevent duplicate jobs
  deduplication: {
    enabled: true,
    ttl: 3600000,  // 1 hour TTL
  },
});
```

### Configuration by Volume

#### Low Volume (< 1,000 jobs/day)

```typescript
{
  concurrency: 3,
  maxAttempts: 3,
  retryDelay: 5000,
  defaultTimeout: 300000,
  rateLimit: { max: 5, window: 60000 },
  maxQueueSize: 500,
}
```

#### Medium Volume (1,000 - 10,000 jobs/day)

```typescript
{
  concurrency: 5,
  maxAttempts: 3,
  retryDelay: 10000,
  defaultTimeout: 600000,
  rateLimit: { max: 10, window: 60000 },
  maxQueueSize: 1000,
}
```

### Resource Recommendations

#### Memory

- **Minimum:** 1GB available for queue
- **Recommended:** 2GB+ available
- **Monitoring:** Track memory usage, set alerts at 80%

#### CPU

- **Low Volume:** 1-2 cores sufficient
- **Medium Volume:** 2-4 cores recommended
- **Monitoring:** Track CPU usage, set alerts at 70%

#### Storage

- **Minimal:** Only for application logs
- **Logging:** Ensure sufficient disk for logs

---

## Best Practices

### 1. Make Jobs Idempotent ✅

**Critical:** All jobs must be idempotent (safe to retry)

```typescript
class MyJobProcessor implements QueueProcessor<MyData> {
  async process(job: Job<MyData>): Promise<void> {
    // ✅ GOOD: Check if already processed
    const existing = await db.getResult(job.data.id);
    if (existing) {
      return; // Already processed, skip
    }
    
    // Process job...
    await db.saveResult(job.data.id, result);
  }
}
```

**Why:** Jobs may be lost on restart; idempotency ensures safe retries.

---

### 2. Implement Job Tracking ✅

Track jobs externally for monitoring and recovery:

```typescript
// When adding job
await db.trackJob(jobId, {
  type: 'trait-generation',
  status: 'pending',
  createdAt: new Date(),
});

// Update on completion
await db.updateJob(jobId, {
  status: 'completed',
  completedAt: new Date(),
});
```

**Why:** External tracking allows monitoring and manual recovery if needed.

---

### 3. Monitor Queue Health ✅

Set up monitoring and alerts:

```typescript
// Health check endpoint
app.get('/health/queue', (req, res) => {
  const health = queue.healthCheck();
  const stats = queue.getStats();
  
  if (health.healthy && stats.pending < 1000) {
    res.json({ status: 'healthy', stats });
  } else {
    res.status(503).json({ status: 'unhealthy', health, stats });
  }
});
```

**Key Metrics to Monitor:**
- Queue size (pending jobs)
- Processing jobs count
- Failed jobs count
- Error rate
- Memory usage
- Processing time

---

### 4. Set Appropriate Limits ✅

Configure limits to prevent overload:

```typescript
{
  maxQueueSize: 1000,  // Prevent queue overflow
  concurrency: 5,  // Limit concurrent processing
  rateLimit: { max: 10, window: 60000 },  // Rate limiting
  defaultTimeout: 300000,  // Prevent hung jobs
}
```

**Why:** Limits prevent resource exhaustion and ensure stability.

---

### 5. Handle Graceful Shutdown ✅

Ensure proper shutdown:

```typescript
process.on('SIGTERM', async () => {
  logger.info('Shutting down gracefully...');
  await QueueManager.stopAll();
  process.exit(0);
});
```

**Why:** Graceful shutdown ensures jobs complete before exit.

---

### 6. Regular Cleanup ✅

Clean up old jobs regularly:

```typescript
// Automatic cleanup (QueueManager handles this)
QueueManager.initialize();  // Sets up automatic cleanup

// Manual cleanup if needed
queue.cleanup(3600000);  // Remove jobs older than 1 hour
```

**Why:** Prevents memory growth and keeps queue manageable.

---

### 7. Use Dead Letter Queue ✅

Monitor and handle DLQ:

```typescript
// Periodic DLQ monitoring
setInterval(() => {
  const dlq = queue.getDeadLetterQueue();
  if (dlq.length > 0) {
    logger.warn(`DLQ has ${dlq.length} jobs`);
    // Alert operations team
    // Attempt replay if appropriate
  }
}, 60000);  // Check every minute
```

**Why:** DLQ captures failures for investigation and potential replay.

---

### 8. Log Comprehensively ✅

Log all important events:

```typescript
queue.on('job:added', (job) => {
  logger.info('Job added', { jobId: job.id, type: job.type });
});

queue.on('job:failed', (job) => {
  logger.error('Job failed', {
    jobId: job.id,
    error: job.error,
    attempts: job.attempts,
  });
});
```

**Why:** Comprehensive logging aids debugging and monitoring.

---

### 9. Use Middleware ✅

Leverage middleware for cross-cutting concerns:

```typescript
queue.process('my-job', processor, [
  loggingMiddleware(),  // Log all jobs
  timingMiddleware(),  // Track performance
  retryTrackingMiddleware(),  // Track retries
]);
```

**Why:** Middleware provides consistent behavior across jobs.

---

### 10. Test Thoroughly ✅

Test job processing flows:

```typescript
// Manual testing
await queue.add('test-job', testData);
const job = queue.getJob(jobId);
// Verify job processing...

// Load testing
for (let i = 0; i < 100; i++) {
  await queue.add('load-test', testData);
}
// Monitor queue performance...
```

**Why:** Testing ensures reliability before production.

---

## Monitoring & Operations

### Key Metrics to Monitor

#### Queue Metrics

```typescript
const stats = queue.getStats();
// Monitor:
// - stats.pending (should stay < maxQueueSize)
// - stats.processing (should stay < concurrency)
// - stats.failed (track failure rate)
// - stats.errorRate (should stay < 10%)
```

#### System Metrics

- **Memory Usage:** Monitor queue memory consumption
- **CPU Usage:** Monitor processing CPU usage
- **Queue Size:** Track pending jobs count
- **Processing Time:** Track average job duration

#### Health Checks

```typescript
const health = queue.healthCheck();
// Monitor:
// - health.healthy (should be true)
// - health.issues (should be empty)
```

### Alerting Recommendations

Set up alerts for:

1. **Queue Size:** Alert if pending > 80% of maxQueueSize
2. **Error Rate:** Alert if error rate > 10%
3. **DLQ Size:** Alert if DLQ > 10 jobs
4. **Memory:** Alert if memory usage > 80%
5. **Processing:** Alert if no jobs processing but pending > 0

### Operational Procedures

#### Daily Operations

1. **Monitor Queue Health**
   - Check queue statistics
   - Review error logs
   - Check DLQ size

2. **Review Metrics**
   - Processing times
   - Error rates
   - Queue utilization

#### Weekly Operations

1. **DLQ Review**
   - Review failed jobs
   - Identify patterns
   - Replay if appropriate

2. **Performance Review**
   - Analyze processing times
   - Identify bottlenecks
   - Optimize if needed

#### On Restart

1. **Pre-Restart Checklist**
   - Wait for jobs to complete (or accept loss)
   - Note current queue state
   - Prepare for job recreation if needed

2. **Post-Restart**
   - Verify queue initialization
   - Check health status
   - Monitor for issues

---

## Comparison: Single-Instance vs Multi-Instance

### Feature Comparison

| Feature | Single-Instance | Multi-Instance | Notes |
|---------|----------------|----------------|-------|
| **Deployment** | ✅ Simple | ❌ Complex | Single instance easier |
| **Scaling** | ❌ Vertical only | ✅ Horizontal | Multi-instance scales out |
| **High Availability** | ❌ Single point of failure | ✅ Redundant | Multi-instance more resilient |
| **State Sharing** | ✅ Not needed | ❌ Required | Multi-instance needs shared state |
| **Persistence** | ⚠️ Optional | ✅ Required | Multi-instance requires persistence |
| **Complexity** | ✅ Low | ❌ High | Single instance simpler |
| **Resource Usage** | ✅ Lower | ❌ Higher | Multi-instance uses more resources |
| **Cost** | ✅ Lower | ❌ Higher | Single instance cheaper |

### Use Case Comparison

#### Single-Instance Suitable When:

✅ Small-to-medium applications  
✅ Low-to-medium volume  
✅ Simple deployment model preferred  
✅ Cost-conscious  
✅ Internal tools/services  
✅ Jobs can be recreated  

#### Multi-Instance Required When:

✅ High volume (100k+ jobs/day)  
✅ High availability needed  
✅ Horizontal scaling required  
✅ Critical jobs requiring persistence  
✅ Multi-region deployment  
✅ Enterprise-scale applications  

### Decision Matrix

```
Volume: Low-Medium (< 10k jobs/day)
  └─> Single-Instance ✅

Volume: High (> 100k jobs/day)
  └─> Multi-Instance Required ❌

Availability: Single point acceptable
  └─> Single-Instance ✅

Availability: High availability required
  └─> Multi-Instance Required ❌

Jobs: Can be recreated
  └─> Single-Instance ✅

Jobs: Critical, cannot be recreated
  └─> Multi-Instance Required ❌
```

---

## Limitations & Workarounds

### Accepted Limitations

For single-instance, low-to-medium volume, these limitations are **acceptable**:

#### 1. No Job Persistence

**Impact:** Jobs lost on restart  
**Acceptable:** Yes, with idempotent jobs  
**Workaround:** Make jobs idempotent, external tracking

#### 2. Single Point of Failure

**Impact:** Service unavailable if instance fails  
**Acceptable:** Yes, for non-critical services  
**Workaround:** Monitoring and quick recovery

#### 3. Memory Bound

**Impact:** Limited by available memory  
**Acceptable:** Yes, for low-to-medium volume  
**Workaround:** Monitor memory, set limits

#### 4. No Crash Recovery

**Impact:** Jobs lost on crash  
**Acceptable:** Yes, with idempotent jobs  
**Workaround:** Idempotent jobs, external tracking

### Mitigation Strategies

1. **Idempotent Jobs:** All jobs safe to retry
2. **External Tracking:** Track jobs in database
3. **Monitoring:** Comprehensive monitoring and alerts
4. **Limits:** Appropriate resource limits
5. **Graceful Shutdown:** Proper shutdown handling
6. **Regular Cleanup:** Automatic job cleanup

---

## Migration Path When Scaling

### When to Migrate

Migrate to multi-instance/distributed queue when:

- 📈 **Volume exceeds capacity** (> 10k jobs/day consistently)
- 🚀 **Horizontal scaling needed**
- 🔒 **High availability required**
- 💾 **Persistence required**
- 🌍 **Multi-region deployment needed**

### Migration Strategy

#### Step 1: Assessment

1. Evaluate current usage
2. Identify scaling requirements
3. Choose distributed queue solution (BullMQ recommended)

#### Step 2: Preparation

1. Make all jobs idempotent (if not already)
2. Add external job tracking
3. Test job recreation logic

#### Step 3: Migration

1. Set up Redis infrastructure
2. Install BullMQ
3. Migrate queue configuration
4. Update job processors (minimal changes)
5. Test thoroughly

#### Step 4: Deployment

1. Deploy gradually
2. Monitor closely
3. Rollback plan ready

See [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) for detailed migration guidance.

---

## Summary

### ✅ Production Ready For

- Single-instance deployments
- Low-to-medium volume (1-10k jobs/day)
- Services where jobs can be recreated
- Applications with acceptable single point of failure

### ✅ Key Practices

1. **Idempotent Jobs:** Critical for reliability
2. **External Tracking:** Monitor and recover
3. **Monitoring:** Comprehensive monitoring
4. **Limits:** Appropriate resource limits
5. **Testing:** Thorough testing before production

### ✅ Configuration

- Concurrency: 3-5 (low), 5-10 (medium)
- Max queue size: 500-1000
- Retry attempts: 3
- Enable DLQ and metrics
- Use circuit breaker

### ⚠️ Limitations Accepted

- No persistence (jobs lost on restart)
- Single point of failure
- Memory bound
- No crash recovery

### 🚀 When to Scale

Migrate to distributed queue when:
- Volume > 10k jobs/day
- Horizontal scaling needed
- High availability required

---

## 🔗 Related Documentation

### Next Steps
- **Production Readiness:** [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) - Complete assessment
- **Limitations:** [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) - Detailed constraints

### Related Documents
- 📘 [README.md](./README.md) - Main entry point
- 📘 [BASELINE_STATUS.md](./BASELINE_STATUS.md) - Current status
- 📙 [COMPARISON_GUIDE.md](./COMPARISON_GUIDE.md) - Deployment comparison
- 📙 [IMPROVEMENT_ROADMAP.md](./IMPROVEMENT_ROADMAP.md) - Future improvements

### Navigation
- 📋 [INDEX.md](./INDEX.md) - Complete document index
- 🔝 [Back to Top](#queue-system---single-instance-production-guide) - Top of document

---

**Guide Version:** 2.0  
**Last Updated:** January 2025  
**Next Review:** Quarterly or on usage pattern changes

