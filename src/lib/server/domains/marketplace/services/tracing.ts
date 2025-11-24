/**
 * Distributed Tracing Service
 * 
 * Provides distributed tracing capabilities for marketplace operations.
 * Uses OpenTelemetry-compatible API for integration with observability platforms.
 */

import logger from '../../../shared/utils/logger';

/**
 * Span context
 */
export interface SpanContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
}

/**
 * Span attributes
 */
export interface SpanAttributes {
  [key: string]: string | number | boolean | undefined;
}

/**
 * Span
 */
export interface Span {
  name: string;
  context: SpanContext;
  startTime: number;
  endTime?: number;
  attributes: SpanAttributes;
  events: SpanEvent[];
  status: 'ok' | 'error';
  error?: Error;
}

/**
 * Span event
 */
export interface SpanEvent {
  name: string;
  timestamp: number;
  attributes?: SpanAttributes;
}

/**
 * Trace
 */
export interface Trace {
  traceId: string;
  spans: Span[];
  startTime: number;
  endTime?: number;
}

/**
 * Tracing Service
 * In-memory distributed tracing implementation
 */
export class TracingService {
  private static traces = new Map<string, Trace>();
  private static activeSpans = new Map<string, Span>();
  private static maxTraces = 1000; // Keep last 1000 traces

  /**
   * Start a new trace
   */
  static startTrace(name: string, attributes?: SpanAttributes): SpanContext {
    const traceId = this.generateId();
    const spanId = this.generateId();
    
    const span: Span = {
      name,
      context: {
        traceId,
        spanId,
      },
      startTime: Date.now(),
      attributes: attributes || {},
      events: [],
      status: 'ok',
    };

    // Create trace
    const trace: Trace = {
      traceId,
      spans: [span],
      startTime: Date.now(),
    };

    this.traces.set(traceId, trace);
    this.activeSpans.set(spanId, span);

    // Cleanup old traces
    this.cleanupOldTraces();

    return span.context;
  }

  /**
   * Start a child span
   */
  static startSpan(
    name: string,
    parentContext: SpanContext,
    attributes?: SpanAttributes
  ): SpanContext {
    const spanId = this.generateId();
    
    const span: Span = {
      name,
      context: {
        traceId: parentContext.traceId,
        spanId,
        parentSpanId: parentContext.spanId,
      },
      startTime: Date.now(),
      attributes: attributes || {},
      events: [],
      status: 'ok',
    };

    // Add to trace
    const trace = this.traces.get(parentContext.traceId);
    if (trace) {
      trace.spans.push(span);
    }

    this.activeSpans.set(spanId, span);

    return span.context;
  }

  /**
   * End a span
   */
  static endSpan(spanContext: SpanContext, status: 'ok' | 'error' = 'ok', error?: Error): void {
    const span = this.activeSpans.get(spanContext.spanId);
    if (!span) {
      logger.warn('Span not found', { spanId: spanContext.spanId });
      return;
    }

    span.endTime = Date.now();
    span.status = status;
    if (error) {
      span.error = error;
      this.addEvent(spanContext, 'error', {
        error: error.message,
        stack: error.stack,
      });
    }

    this.activeSpans.delete(spanContext.spanId);

    // Log span completion
    const duration = span.endTime - span.startTime;
    logger.debug('Span completed', {
      traceId: spanContext.traceId,
      spanId: spanContext.spanId,
      name: span.name,
      duration,
      status,
    });
  }

  /**
   * Add event to span
   */
  static addEvent(
    spanContext: SpanContext,
    name: string,
    attributes?: SpanAttributes
  ): void {
    const span = this.activeSpans.get(spanContext.spanId);
    if (!span) {
      return;
    }

    span.events.push({
      name,
      timestamp: Date.now(),
      attributes,
    });
  }

  /**
   * Set span attribute
   */
  static setAttribute(
    spanContext: SpanContext,
    key: string,
    value: string | number | boolean | undefined
  ): void {
    const span = this.activeSpans.get(spanContext.spanId);
    if (!span) {
      return;
    }

    span.attributes[key] = value;
  }

  /**
   * Get trace
   */
  static getTrace(traceId: string): Trace | undefined {
    return this.traces.get(traceId);
  }

  /**
   * Get all traces
   */
  static getAllTraces(): Trace[] {
    return Array.from(this.traces.values());
  }

  /**
   * Generate unique ID
   */
  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Cleanup old traces
   */
  private static cleanupOldTraces(): void {
    if (this.traces.size <= this.maxTraces) {
      return;
    }

    // Remove oldest traces
    const traces = Array.from(this.traces.entries())
      .sort((a, b) => a[1].startTime - b[1].startTime);

    const toRemove = traces.slice(0, traces.length - this.maxTraces);
    for (const [traceId] of toRemove) {
      this.traces.delete(traceId);
    }

    logger.debug('Cleaned up old traces', {
      removed: toRemove.length,
      remaining: this.traces.size,
    });
  }

  /**
   * Export trace in OpenTelemetry format
   */
  static exportTrace(traceId: string): any {
    const trace = this.traces.get(traceId);
    if (!trace) {
      return null;
    }

    return {
      traceId: trace.traceId,
      spans: trace.spans.map(span => ({
        traceId: span.context.traceId,
        spanId: span.context.spanId,
        parentSpanId: span.context.parentSpanId,
        name: span.name,
        startTime: span.startTime,
        endTime: span.endTime,
        attributes: span.attributes,
        events: span.events,
        status: span.status,
      })),
    };
  }
}

/**
 * Trace decorator for async functions
 */
export function trace<T extends (...args: any[]) => Promise<any>>(
  name: string,
  fn: T
): T {
  return (async (...args: any[]) => {
    const context = TracingService.startTrace(name);
    try {
      const result = await fn(...args);
      TracingService.endSpan(context, 'ok');
      return result;
    } catch (error) {
      TracingService.endSpan(context, 'error', error as Error);
      throw error;
    }
  }) as T;
}

