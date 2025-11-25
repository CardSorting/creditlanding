/**
 * Route Hooks System
 *
 * Before/after hooks for route lifecycle events.
 * Allows plugins and extensions to hook into route processing.
 */

import type { RouteDefinition, RouteEvent } from './route-types';
import { RouteEventType } from './route-types';

/**
 * Hook handler function
 */
export type RouteHookHandler = (context: RouteHookContext) => Promise<void> | void;

/**
 * Hook context
 */
export interface RouteHookContext {
  route: RouteDefinition;
  previousRoute?: RouteDefinition | null;
  event: RouteEvent;
  data?: Record<string, unknown>;
  abort?: () => void;
}

/**
 * Hook registration
 */
export interface RouteHook {
  name: string;
  handler: RouteHookHandler;
  priority?: number; // Lower = higher priority
  once?: boolean; // Execute only once
}

/**
 * Route hooks manager
 */
export class RouteHooksManager {
  private hooks: Map<RouteEventType, RouteHook[]> = new Map();
  private executedHooks: Set<string> = new Set();

  /**
   * Register a hook
   */
  on(
    eventType: RouteEventType,
    handler: RouteHookHandler,
    options?: {
      name?: string;
      priority?: number;
      once?: boolean;
    }
  ): () => void {
    const hook: RouteHook = {
      name: options?.name || `hook-${Date.now()}`,
      handler,
      priority: options?.priority || 100,
      once: options?.once || false,
    };

    if (!this.hooks.has(eventType)) {
      this.hooks.set(eventType, []);
    }

    const hooks = this.hooks.get(eventType)!;
    hooks.push(hook);
    // Sort by priority
    hooks.sort((a, b) => (a.priority || 100) - (b.priority || 100));

    // Return unsubscribe function
    return () => {
      const currentHooks = this.hooks.get(eventType);
      if (currentHooks) {
        const index = currentHooks.findIndex((h) => h.name === hook.name);
        if (index !== -1) {
          currentHooks.splice(index, 1);
        }
      }
    };
  }

  /**
   * Execute hooks for an event
   */
  async execute(eventType: RouteEventType, context: RouteHookContext): Promise<void> {
    const hooks = this.hooks.get(eventType) || [];

    for (const hook of hooks) {
      // Skip if already executed and it's a once hook
      if (hook.once && this.executedHooks.has(hook.name)) {
        continue;
      }

      try {
        await hook.handler(context);
        if (hook.once) {
          this.executedHooks.add(hook.name);
        }

        // Check if aborted
        if (context.abort) {
          return;
        }
      } catch (error) {
        console.error(`[RouteHooks] Hook "${hook.name}" failed:`, error);
        // Continue with other hooks
      }
    }
  }

  /**
   * Clear all hooks
   */
  clear(): void {
    this.hooks.clear();
    this.executedHooks.clear();
  }

  /**
   * Clear executed hooks cache
   */
  clearExecuted(): void {
    this.executedHooks.clear();
  }
}

/**
 * Singleton hooks manager
 */
export const routeHooksManager = new RouteHooksManager();

/**
 * Convenience functions for common hooks
 */
export const RouteHooks = {
  /**
   * Before route enters
   */
  beforeEnter: (handler: RouteHookHandler, options?: { priority?: number; once?: boolean }) => {
    return routeHooksManager.on(RouteEventType.ROUTE_ENTER, handler, {
      name: 'before-enter',
      ...options,
    });
  },

  /**
   * After route enters
   */
  afterEnter: (handler: RouteHookHandler, options?: { priority?: number; once?: boolean }) => {
    return routeHooksManager.on(RouteEventType.ROUTE_ENTER, handler, {
      name: 'after-enter',
      priority: 200, // Lower priority = runs after
      ...options,
    });
  },

  /**
   * Before route leaves
   */
  beforeLeave: (handler: RouteHookHandler, options?: { priority?: number; once?: boolean }) => {
    return routeHooksManager.on(RouteEventType.ROUTE_LEAVE, handler, {
      name: 'before-leave',
      ...options,
    });
  },

  /**
   * On route error
   */
  onError: (handler: RouteHookHandler, options?: { priority?: number; once?: boolean }) => {
    return routeHooksManager.on(RouteEventType.ROUTE_ERROR, handler, {
      name: 'on-error',
      ...options,
    });
  },
};
