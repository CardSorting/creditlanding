/**
 * Metrics Calculator
 * Centralized metrics calculation logic
 * Reduces duplication and ensures consistency
 */

import { Job, JobStatus, QueueStats, QueueMetrics } from '../types';
import { calculateJobDuration, calculateWaitTime } from './JobFactory';

/**
 * Calculate statistics from a collection of jobs
 */
export function calculateStats(jobs: Job[]): QueueStats {
  const completedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED);
  const failedJobs = jobs.filter(j => j.status === JobStatus.FAILED);

  const totalProcessingTime = completedJobs.reduce((sum, job) => {
    return sum + calculateJobDuration(job);
  }, 0);

  const totalWaitTime = completedJobs.reduce((sum, job) => {
    return sum + calculateWaitTime(job);
  }, 0);

  const averageProcessingTime = completedJobs.length > 0
    ? totalProcessingTime / completedJobs.length
    : 0;

  const averageWaitTime = completedJobs.length > 0
    ? totalWaitTime / completedJobs.length
    : 0;

  // Calculate throughput (jobs per minute) based on last minute
  const oneMinuteAgo = Date.now() - 60000;
  const recentCompleted = completedJobs.filter(j =>
    j.completedAt && j.completedAt.getTime() > oneMinuteAgo
  );
  const throughput = recentCompleted.length;

  const errorRate = jobs.length > 0
    ? (failedJobs.length / jobs.length) * 100
    : 0;

  return {
    pending: jobs.filter(j => j.status === JobStatus.PENDING).length,
    processing: jobs.filter(j => j.status === JobStatus.PROCESSING).length,
    completed: completedJobs.length,
    failed: failedJobs.length,
    timeout: jobs.filter(j => j.status === JobStatus.TIMEOUT).length,
    cancelled: jobs.filter(j => j.status === JobStatus.CANCELLED).length,
    total: jobs.length,
    averageProcessingTime,
    averageWaitTime,
    throughput,
    errorRate,
  };
}

/**
 * Update metrics with job completion
 */
export function updateMetricsOnCompletion(
  metrics: QueueMetrics,
  job: Job,
  processingTime: number
): void {
  metrics.jobsCompleted++;
  metrics.totalProcessingTime += processingTime;
  metrics.lastProcessedAt = job.completedAt;
}

/**
 * Update metrics with job failure
 */
export function updateMetricsOnFailure(metrics: QueueMetrics): void {
  metrics.jobsFailed++;
}

/**
 * Update concurrency metrics
 */
export function updateConcurrencyMetrics(
  metrics: QueueMetrics,
  currentConcurrency: number
): void {
  metrics.currentConcurrency = currentConcurrency;
  if (currentConcurrency > metrics.peakConcurrency) {
    metrics.peakConcurrency = currentConcurrency;
  }
}

/**
 * Initialize empty metrics
 */
export function createEmptyMetrics(): QueueMetrics {
  return {
    jobsProcessed: 0,
    jobsFailed: 0,
    jobsCompleted: 0,
    totalProcessingTime: 0,
    totalWaitTime: 0,
    peakConcurrency: 0,
    currentConcurrency: 0,
    jobsDeduplicated: 0,
    jobsBatched: 0,
    circuitBreakerTrips: 0,
  };
}

