/**
 * Performance Metrics Collection
 * Tracks operation performance and system health
 */

export interface OperationMetrics {
  operationType: string;
  duration: number;
  success: boolean;
  userId?: string;
  amount?: number;
  error?: string;
}

export interface SystemMetrics {
  totalOperations: number;
  successfulOperations: number;
  failedOperations: number;
  averageDuration: number;
  operationsByType: Record<string, number>;
}

class MetricsCollector {
  private metrics: OperationMetrics[] = [];
  private maxMetrics = 10000; // Keep last 10k metrics

  /**
   * Record operation metrics
   */
  record(metrics: OperationMetrics): void {
    this.metrics.push(metrics);
    
    // Keep only last maxMetrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }
  }

  /**
   * Get system metrics
   */
  getSystemMetrics(): SystemMetrics {
    if (this.metrics.length === 0) {
      return {
        totalOperations: 0,
        successfulOperations: 0,
        failedOperations: 0,
        averageDuration: 0,
        operationsByType: {},
      };
    }

    const successful = this.metrics.filter(m => m.success).length;
    const failed = this.metrics.filter(m => !m.success).length;
    const totalDuration = this.metrics.reduce((sum, m) => sum + m.duration, 0);
    const averageDuration = totalDuration / this.metrics.length;

    const operationsByType: Record<string, number> = {};
    this.metrics.forEach(m => {
      operationsByType[m.operationType] = (operationsByType[m.operationType] || 0) + 1;
    });

    return {
      totalOperations: this.metrics.length,
      successfulOperations: successful,
      failedOperations: failed,
      averageDuration,
      operationsByType,
    };
  }

  /**
   * Get metrics for specific operation type
   */
  getMetricsForType(operationType: string): OperationMetrics[] {
    return this.metrics.filter(m => m.operationType === operationType);
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
  }

  /**
   * Get recent metrics (last N)
   */
  getRecentMetrics(count: number = 100): OperationMetrics[] {
    return this.metrics.slice(-count);
  }
}

export const metricsCollector = new MetricsCollector();

/**
 * Measure operation performance
 */
export async function measureOperation<T>(
  operationType: string,
  operation: () => Promise<T>,
  context?: { userId?: string; amount?: number }
): Promise<T> {
  const startTime = Date.now();
  let success = false;
  let error: string | undefined;

  try {
    const result = await operation();
    success = true;
    return result;
  } catch (err) {
    error = err instanceof Error ? err.message : String(err);
    throw err;
  } finally {
    const duration = Date.now() - startTime;
    metricsCollector.record({
      operationType,
      duration,
      success,
      error,
      ...context,
    });
  }
}

