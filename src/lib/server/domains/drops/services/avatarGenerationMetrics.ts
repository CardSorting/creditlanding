/**
 * Avatar Generation Metrics
 * Comprehensive metrics collection for monitoring and observability
 * Follows industry-standard metrics patterns
 */

import logger from '../../../shared/utils/logger';

export interface AvatarGenerationMetrics {
  // Counters
  totalAvatarsGenerated: number;
  totalTraitsApplied: number;
  totalApiCalls: number;
  totalRetries: number;
  totalFailures: number;
  totalSuccesses: number;
  
  // Timing Metrics
  avgAvatarGenerationTime: number;
  avgTraitApplicationTime: number;
  avgApiCallTime: number;
  minGenerationTime: number;
  maxGenerationTime: number;
  
  // Error Metrics
  errorRate: number;
  retryRate: number;
  consecutiveFailures: number;
  
  // Circuit Breaker Metrics
  circuitBreakerOpens: number;
  circuitBreakerHalfOpens: number;
  circuitBreakerCloses: number;
  
  // Rate Limiting Metrics
  rateLimitHits: number;
  
  // Memory Metrics
  peakMemoryUsage: number;
  currentMemoryUsage: number;
  
  // Timestamps
  lastSuccessfulGeneration: Date | null;
  lastFailedGeneration: Date | null;
  firstGenerationTime: Date | null;
  lastGenerationTime: Date | null;
}

export interface TimingMetric {
  startTime: number;
  endTime?: number;
  duration?: number;
}

class AvatarGenerationMetricsCollector {
  private metrics: AvatarGenerationMetrics = {
    totalAvatarsGenerated: 0,
    totalTraitsApplied: 0,
    totalApiCalls: 0,
    totalRetries: 0,
    totalFailures: 0,
    totalSuccesses: 0,
    avgAvatarGenerationTime: 0,
    avgTraitApplicationTime: 0,
    avgApiCallTime: 0,
    minGenerationTime: Infinity,
    maxGenerationTime: 0,
    errorRate: 0,
    retryRate: 0,
    consecutiveFailures: 0,
    circuitBreakerOpens: 0,
    circuitBreakerHalfOpens: 0,
    circuitBreakerCloses: 0,
    rateLimitHits: 0,
    peakMemoryUsage: 0,
    currentMemoryUsage: 0,
    lastSuccessfulGeneration: null,
    lastFailedGeneration: null,
    firstGenerationTime: null,
    lastGenerationTime: null,
  };
  
  private timingHistory: TimingMetric[] = [];
  private readonly MAX_TIMING_HISTORY = 1000;
  
  /**
   * Record avatar generation start
   */
  recordAvatarGenerationStart(): TimingMetric {
    const timing: TimingMetric = { startTime: Date.now() };
    this.timingHistory.push(timing);
    
    if (this.timingHistory.length > this.MAX_TIMING_HISTORY) {
      this.timingHistory.shift();
    }
    
    if (!this.metrics.firstGenerationTime) {
      this.metrics.firstGenerationTime = new Date();
    }
    
    return timing;
  }
  
  /**
   * Record avatar generation completion
   */
  recordAvatarGenerationComplete(timing: TimingMetric, success: boolean): void {
    timing.endTime = Date.now();
    timing.duration = timing.endTime - timing.startTime;
    
    this.metrics.totalAvatarsGenerated++;
    this.metrics.lastGenerationTime = new Date();
    
    if (success) {
      this.metrics.totalSuccesses++;
      this.metrics.lastSuccessfulGeneration = new Date();
      this.metrics.consecutiveFailures = 0;
    } else {
      this.metrics.totalFailures++;
      this.metrics.lastFailedGeneration = new Date();
      this.metrics.consecutiveFailures++;
    }
    
    if (timing.duration) {
      // Update average
      const totalDuration = this.metrics.avgAvatarGenerationTime * (this.metrics.totalAvatarsGenerated - 1) + timing.duration;
      this.metrics.avgAvatarGenerationTime = totalDuration / this.metrics.totalAvatarsGenerated;
      
      // Update min/max
      if (timing.duration < this.metrics.minGenerationTime) {
        this.metrics.minGenerationTime = timing.duration;
      }
      if (timing.duration > this.metrics.maxGenerationTime) {
        this.metrics.maxGenerationTime = timing.duration;
      }
    }
    
    this.updateErrorRate();
    this.updateMemoryMetrics();
  }
  
  /**
   * Record trait application
   */
  recordTraitApplication(duration: number, success: boolean): void {
    this.metrics.totalTraitsApplied++;
    
    if (success) {
      const totalDuration = this.metrics.avgTraitApplicationTime * (this.metrics.totalTraitsApplied - 1) + duration;
      this.metrics.avgTraitApplicationTime = totalDuration / this.metrics.totalTraitsApplied;
    }
  }
  
  /**
   * Record API call
   */
  recordApiCall(duration: number, success: boolean): void {
    this.metrics.totalApiCalls++;
    
    if (success) {
      const totalDuration = this.metrics.avgApiCallTime * (this.metrics.totalApiCalls - 1) + duration;
      this.metrics.avgApiCallTime = totalDuration / this.metrics.totalApiCalls;
    }
  }
  
  /**
   * Record retry
   */
  recordRetry(): void {
    this.metrics.totalRetries++;
    this.updateRetryRate();
  }
  
  /**
   * Record circuit breaker event
   */
  recordCircuitBreakerEvent(event: 'open' | 'half-open' | 'close'): void {
    switch (event) {
      case 'open':
        this.metrics.circuitBreakerOpens++;
        break;
      case 'half-open':
        this.metrics.circuitBreakerHalfOpens++;
        break;
      case 'close':
        this.metrics.circuitBreakerCloses++;
        break;
    }
  }
  
  /**
   * Record rate limit hit
   */
  recordRateLimitHit(): void {
    this.metrics.rateLimitHits++;
  }
  
  /**
   * Update error rate
   */
  private updateErrorRate(): void {
    if (this.metrics.totalAvatarsGenerated > 0) {
      this.metrics.errorRate = (this.metrics.totalFailures / this.metrics.totalAvatarsGenerated) * 100;
    }
  }
  
  /**
   * Update retry rate
   */
  private updateRetryRate(): void {
    if (this.metrics.totalAvatarsGenerated > 0) {
      this.metrics.retryRate = (this.metrics.totalRetries / this.metrics.totalAvatarsGenerated) * 100;
    }
  }
  
  /**
   * Update memory metrics
   */
  private updateMemoryMetrics(): void {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const usage = process.memoryUsage();
      this.metrics.currentMemoryUsage = usage.heapUsed / (1024 * 1024); // MB
      
      if (this.metrics.currentMemoryUsage > this.metrics.peakMemoryUsage) {
        this.metrics.peakMemoryUsage = this.metrics.currentMemoryUsage;
      }
    }
  }
  
  /**
   * Get current metrics
   */
  getMetrics(): AvatarGenerationMetrics {
    this.updateMemoryMetrics();
    return { ...this.metrics };
  }
  
  /**
   * Reset metrics
   */
  resetMetrics(): void {
    this.metrics = {
      totalAvatarsGenerated: 0,
      totalTraitsApplied: 0,
      totalApiCalls: 0,
      totalRetries: 0,
      totalFailures: 0,
      totalSuccesses: 0,
      avgAvatarGenerationTime: 0,
      avgTraitApplicationTime: 0,
      avgApiCallTime: 0,
      minGenerationTime: Infinity,
      maxGenerationTime: 0,
      errorRate: 0,
      retryRate: 0,
      consecutiveFailures: 0,
      circuitBreakerOpens: 0,
      circuitBreakerHalfOpens: 0,
      circuitBreakerCloses: 0,
      rateLimitHits: 0,
      peakMemoryUsage: 0,
      currentMemoryUsage: 0,
      lastSuccessfulGeneration: null,
      lastFailedGeneration: null,
      firstGenerationTime: null,
      lastGenerationTime: null,
    };
    this.timingHistory = [];
  }
  
  /**
   * Export metrics in Prometheus format
   */
  exportPrometheusFormat(): string {
    const metrics = this.getMetrics();
    
    return `
# HELP avatar_gen_total_generated Total number of avatars generated
# TYPE avatar_gen_total_generated counter
avatar_gen_total_generated ${metrics.totalAvatarsGenerated}

# HELP avatar_gen_total_traits_applied Total number of traits applied
# TYPE avatar_gen_total_traits_applied counter
avatar_gen_total_traits_applied ${metrics.totalTraitsApplied}

# HELP avatar_gen_total_api_calls Total number of API calls
# TYPE avatar_gen_total_api_calls counter
avatar_gen_total_api_calls ${metrics.totalApiCalls}

# HELP avatar_gen_total_retries Total number of retries
# TYPE avatar_gen_total_retries counter
avatar_gen_total_retries ${metrics.totalRetries}

# HELP avatar_gen_total_failures Total number of failures
# TYPE avatar_gen_total_failures counter
avatar_gen_total_failures ${metrics.totalFailures}

# HELP avatar_gen_total_successes Total number of successes
# TYPE avatar_gen_total_successes counter
avatar_gen_total_successes ${metrics.totalSuccesses}

# HELP avatar_gen_avg_generation_time_ms Average avatar generation time in milliseconds
# TYPE avatar_gen_avg_generation_time_ms gauge
avatar_gen_avg_generation_time_ms ${metrics.avgAvatarGenerationTime}

# HELP avatar_gen_avg_trait_time_ms Average trait application time in milliseconds
# TYPE avatar_gen_avg_trait_time_ms gauge
avatar_gen_avg_trait_time_ms ${metrics.avgTraitApplicationTime}

# HELP avatar_gen_avg_api_time_ms Average API call time in milliseconds
# TYPE avatar_gen_avg_api_time_ms gauge
avatar_gen_avg_api_time_ms ${metrics.avgApiCallTime}

# HELP avatar_gen_error_rate Error rate percentage
# TYPE avatar_gen_error_rate gauge
avatar_gen_error_rate ${metrics.errorRate}

# HELP avatar_gen_retry_rate Retry rate percentage
# TYPE avatar_gen_retry_rate gauge
avatar_gen_retry_rate ${metrics.retryRate}

# HELP avatar_gen_consecutive_failures Number of consecutive failures
# TYPE avatar_gen_consecutive_failures gauge
avatar_gen_consecutive_failures ${metrics.consecutiveFailures}

# HELP avatar_gen_circuit_breaker_opens Circuit breaker open events
# TYPE avatar_gen_circuit_breaker_opens counter
avatar_gen_circuit_breaker_opens ${metrics.circuitBreakerOpens}

# HELP avatar_gen_rate_limit_hits Rate limit hits
# TYPE avatar_gen_rate_limit_hits counter
avatar_gen_rate_limit_hits ${metrics.rateLimitHits}

# HELP avatar_gen_memory_usage_mb Current memory usage in MB
# TYPE avatar_gen_memory_usage_mb gauge
avatar_gen_memory_usage_mb ${metrics.currentMemoryUsage}

# HELP avatar_gen_peak_memory_usage_mb Peak memory usage in MB
# TYPE avatar_gen_peak_memory_usage_mb gauge
avatar_gen_peak_memory_usage_mb ${metrics.peakMemoryUsage}
`.trim();
  }
  
  /**
   * Log metrics summary
   */
  logMetricsSummary(): void {
    const metrics = this.getMetrics();
    
    logger.info('Avatar Generation Metrics Summary', {
      ...metrics,
      minGenerationTime: metrics.minGenerationTime === Infinity ? 0 : metrics.minGenerationTime,
    });
  }
}

// Singleton instance
export const avatarGenerationMetrics = new AvatarGenerationMetricsCollector();

