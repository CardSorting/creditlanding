/**
 * Distributed Tracing Integration
 * 
 * Provides OpenTelemetry-compatible tracing for credit operations.
 * Falls back gracefully if OpenTelemetry is not available.
 */

import { creditLogger } from '../utils/logger';

/**
 * Trace context
 */
export interface TraceContext {
  traceId?: string;
  spanId?: string;
  parentSpanId?: string;
}

/**
 * Span interface (OpenTelemetry-compatible)
 */
export interface Span {
  setAttribute(key: string, value: string | number | boolean): void;
  setStatus(status: { code: 'ok' | 'error'; message?: string }): void;
  recordException(error: Error): void;
  end(): void;
}

/**
 * Tracer interface (OpenTelemetry-compatible)
 */
export interface Tracer {
  startSpan(name: string, options?: { attributes?: Record<string, any> }): Span;
}

/**
 * Tracing service
 * Provides distributed tracing capabilities
 */
export class TracingService {
  private static tracer: Tracer | null = null;
  private static initialized = false;

  /**
   * Initialize tracing (call once at startup)
   */
  static async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      // Try to import OpenTelemetry
      const { trace } = await import('@opentelemetry/api');
      const otelTracer = trace.getTracer('credit-service');
      // Wrap OpenTelemetry tracer to match our interface
      this.tracer = {
        startSpan: (name: string, options?: { attributes?: Record<string, any> }) => {
          const span = otelTracer.startSpan(name);
          if (options?.attributes) {
            Object.entries(options.attributes).forEach(([key, value]) => {
              span.setAttribute(key, value);
            });
          }
          return {
            setAttribute: (key: string, value: string | number | boolean) => span.setAttribute(key, value),
            setStatus: (status: { code: 'ok' | 'error'; message?: string }) => {
              span.setStatus({ code: status.code === 'ok' ? 1 : 2, message: status.message });
            },
            recordException: (error: Error) => span.recordException(error),
            end: () => span.end(),
          };
        },
      };
      this.initialized = true;
      creditLogger.info('Distributed tracing initialized with OpenTelemetry');
    } catch (error) {
      // OpenTelemetry not available - use no-op implementation
      this.tracer = null;
      this.initialized = true;
      creditLogger.warn('OpenTelemetry not available. Using no-op tracing.');
    }
  }

  /**
   * Get tracer instance
   */
  static getTracer(): Tracer {
    if (!this.initialized) {
      // Return no-op tracer if not initialized
      return this.createNoOpTracer();
    }

    return this.tracer || this.createNoOpTracer();
  }

  /**
   * Create a span for an operation
   */
  static startSpan(
    name: string,
    attributes?: Record<string, any>
  ): Span {
    const tracer = this.getTracer();
    return tracer.startSpan(name, { attributes });
  }

  /**
   * Execute an operation with tracing
   */
  static async trace<T>(
    operationName: string,
    operation: (span: Span) => Promise<T>,
    attributes?: Record<string, any>
  ): Promise<T> {
    const span = this.startSpan(operationName, attributes);

    try {
      const result = await operation(span);
      span.setStatus({ code: 'ok' });
      return result;
    } catch (error) {
      span.setStatus({
        code: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
      
      if (error instanceof Error) {
        span.recordException(error);
      }
      
      throw error;
    } finally {
      span.end();
    }
  }

  /**
   * Create no-op tracer (fallback when OpenTelemetry not available)
   */
  private static createNoOpTracer(): Tracer {
    return {
      startSpan(name: string, options?: { attributes?: Record<string, any> }): Span {
        // Log span start for debugging
        creditLogger.debug(`Span started: ${name}`, options?.attributes || {});
        
        return {
          setAttribute(_key: string, _value: string | number | boolean): void {
            // No-op
          },
          setStatus(_status: { code: 'ok' | 'error'; message?: string }): void {
            // No-op
          },
          recordException(_error: Error): void {
            // No-op
          },
          end(): void {
            creditLogger.debug(`Span ended: ${name}`);
          },
        };
      },
    };
  }

  /**
   * Extract trace context from headers (for distributed tracing)
   */
  static extractTraceContext(headers: Record<string, string | string[] | undefined>): TraceContext {
    const traceId = this.getHeaderValue(headers, 'x-trace-id') || 
                    this.getHeaderValue(headers, 'traceparent')?.split('-')[1];
    const spanId = this.getHeaderValue(headers, 'x-span-id') || 
                   this.getHeaderValue(headers, 'traceparent')?.split('-')[2];
    const parentSpanId = this.getHeaderValue(headers, 'x-parent-span-id');

    return {
      traceId: traceId || undefined,
      spanId: spanId || undefined,
      parentSpanId: parentSpanId || undefined,
    };
  }

  /**
   * Inject trace context into headers (for distributed tracing)
   */
  static injectTraceContext(context: TraceContext): Record<string, string> {
    const headers: Record<string, string> = {};

    if (context.traceId) {
      headers['x-trace-id'] = context.traceId;
    }

    if (context.spanId) {
      headers['x-span-id'] = context.spanId;
    }

    if (context.parentSpanId) {
      headers['x-parent-span-id'] = context.parentSpanId;
    }

    // W3C Trace Context format
    if (context.traceId && context.spanId) {
      headers['traceparent'] = `00-${context.traceId}-${context.spanId}-01`;
    }

    return headers;
  }

  /**
   * Get header value (handles string or array)
   */
  private static getHeaderValue(
    headers: Record<string, string | string[] | undefined>,
    key: string
  ): string | undefined {
    const value = headers[key];
    if (typeof value === 'string') {
      return value;
    }
    if (Array.isArray(value) && value.length > 0) {
      return value[0];
    }
    return undefined;
  }
}

// Initialize tracing on module load
TracingService.initialize().catch((error) => {
  creditLogger.error('Failed to initialize tracing', error);
});

