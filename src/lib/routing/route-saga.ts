/**
 * Route Saga Orchestrator
 *
 * Implements Saga pattern for managing route lifecycle and side effects.
 * Handles complex route transitions, async operations, and event coordination.
 *
 * Saga Pattern Benefits:
 * - Coordinated side effects
 * - Transaction-like behavior
 * - Error recovery
 * - Event-driven architecture
 */

import type { RouteDefinition, RouteEvent } from './route-types';
import { RouteEventType } from './route-types';
import { routeStateManager } from './route-state';
import { RouteErrorHandler } from './route-errors';

/**
 * Saga step handler
 */
export type SagaStepHandler = (context: SagaContext) => Promise<void> | void;

/**
 * Saga context
 */
export interface SagaContext {
  route: RouteDefinition;
  previousRoute: RouteDefinition | null;
  event: RouteEvent;
  data?: Record<string, unknown>;
  abort?: () => void;
}

/**
 * Saga step definition
 */
export interface SagaStep {
  name: string;
  handler: SagaStepHandler;
  onError?: (error: Error, context: SagaContext) => Promise<void> | void;
  retry?: {
    maxAttempts: number;
    delay: number;
  };
}

/**
 * Route Saga - Manages route lifecycle and side effects
 */
export class RouteSaga {
  private steps: SagaStep[] = [];
  private compensationSteps: SagaStep[] = [];
  private isExecuting = false;
  private executionHistory: SagaStep[] = [];

  /**
   * Add a step to the saga
   */
  step(name: string, handler: SagaStepHandler, options?: {
    onError?: SagaStep['onError'];
    retry?: SagaStep['retry'];
  }): this {
    this.steps.push({
      name,
      handler,
      onError: options?.onError,
      retry: options?.retry,
    });
    return this;
  }

  /**
   * Add a compensation step (rollback)
   */
  compensate(name: string, handler: SagaStepHandler): this {
    this.compensationSteps.push({
      name,
      handler,
    });
    return this;
  }

  /**
   * Execute saga steps
   */
  async execute(context: SagaContext): Promise<void> {
    if (this.isExecuting) {
      throw new Error('Saga is already executing');
    }

    this.isExecuting = true;
    this.executionHistory = [];

    try {
      // Execute steps sequentially
      for (const step of this.steps) {
        await this.executeStep(step, context);
        this.executionHistory.push(step);
      }
    } catch (error) {
      // Execute compensation steps on error
      await this.executeCompensation(context);
      throw error;
    } finally {
      this.isExecuting = false;
    }
  }

  /**
   * Execute a single step with retry logic
   */
  private async executeStep(step: SagaStep, context: SagaContext): Promise<void> {
    const maxAttempts = step.retry?.maxAttempts || 1;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await step.handler(context);
        return; // Success
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Handle error if handler provided
        if (step.onError) {
          try {
            await step.onError(lastError, context);
          } catch (onErrorError) {
            RouteErrorHandler.log(onErrorError);
          }
        }

        // Retry if configured
        if (attempt < maxAttempts && step.retry) {
          await this.delay(step.retry.delay * attempt); // Exponential backoff
          continue;
        }

        throw lastError;
      }
    }
  }

  /**
   * Execute compensation steps
   */
  private async executeCompensation(context: SagaContext): Promise<void> {
    // Execute compensation steps in reverse order
    for (let i = this.compensationSteps.length - 1; i >= 0; i--) {
      const step = this.compensationSteps[i];
      try {
        await step.handler(context);
      } catch (error) {
        RouteErrorHandler.log(error);
        // Continue compensation even if one fails
      }
    }
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Reset saga
   */
  reset(): this {
    this.steps = [];
    this.compensationSteps = [];
    this.executionHistory = [];
    return this;
  }
}

/**
 * Route lifecycle saga - Handles route transitions
 */
export class RouteLifecycleSaga extends RouteSaga {
  constructor() {
    super();

    // Pre-route checks
    this.step('validate-route', async (context) => {
      if (!context.route) {
        throw new Error('Route is required');
      }
    });

    // Guard checks
    this.step('check-guards', async (_context) => {
      // Guards are checked separately via routeGuardManager
      // This step can be used for additional validation
    });

    // Pre-route hooks
    this.step('pre-route-hooks', async (_context) => {
      // Emit pre-route event
      routeStateManager.onEvent(RouteEventType.ROUTE_ENTER, () => {
        // Hook executed
      });
    });

    // Route transition
    this.step('transition-route', async (context) => {
      routeStateManager.setRoute(context.route);
    });

    // Post-route hooks
    this.step('post-route-hooks', async (_context) => {
      // Emit post-route event
      // Analytics, logging, etc.
    });

    // Compensation: Revert route change
    this.compensate('revert-route', async (context) => {
      if (context.previousRoute) {
        routeStateManager.setRoute(context.previousRoute);
      } else {
        routeStateManager.setRoute(null);
      }
    });
  }
}

/**
 * Singleton route lifecycle saga
 */
export const routeLifecycleSaga = new RouteLifecycleSaga();

/**
 * Execute route transition with saga
 */
export async function executeRouteTransition(
  route: RouteDefinition,
  previousRoute: RouteDefinition | null = null,
  data?: Record<string, unknown>
): Promise<void> {
  const context: SagaContext = {
    route,
    previousRoute,
    event: {
      type: RouteEventType.ROUTE_ENTER,
      route,
      timestamp: Date.now(),
      payload: data,
    },
    data,
  };

  await routeLifecycleSaga.execute(context);
}
