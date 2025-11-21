/**
 * Operation Hooks Service
 * Pre/post operation hooks for extensibility
 * Allows plugins and middleware-like functionality
 */

import type { CreditWallet } from '../types';

export type HookContext = {
  operation: string;
  userId?: string;
  amount?: number;
  [key: string]: any;
};

export type PreHook = (context: HookContext) => Promise<void> | void;
export type PostHook = (context: HookContext, result: any) => Promise<void> | void;
export type ErrorHook = (context: HookContext, error: Error) => Promise<void> | void;

export interface OperationHooks {
  pre?: PreHook[];
  post?: PostHook[];
  error?: ErrorHook[];
}

/**
 * Operation hooks registry
 */
class HookRegistry {
  private hooks: Map<string, OperationHooks> = new Map();

  /**
   * Register hooks for operation type
   */
  register(operationType: string, hooks: OperationHooks): void {
    const existing = this.hooks.get(operationType) || {};
    this.hooks.set(operationType, {
      pre: [...(existing.pre || []), ...(hooks.pre || [])],
      post: [...(existing.post || []), ...(hooks.post || [])],
      error: [...(existing.error || []), ...(hooks.error || [])],
    });
  }

  /**
   * Get hooks for operation type
   */
  get(operationType: string): OperationHooks {
    return this.hooks.get(operationType) || {};
  }

  /**
   * Clear hooks for operation type
   */
  clear(operationType: string): void {
    this.hooks.delete(operationType);
  }

  /**
   * Clear all hooks
   */
  clearAll(): void {
    this.hooks.clear();
  }
}

const hookRegistry = new HookRegistry();

/**
 * Operation hooks service
 * Manages and executes hooks for credit operations
 */
export class OperationHooksService {
  /**
   * Register hooks for operation type
   */
  static register(operationType: string, hooks: OperationHooks): void {
    hookRegistry.register(operationType, hooks);
  }

  /**
   * Execute pre-operation hooks
   */
  static async executePreHooks(operationType: string, context: HookContext): Promise<void> {
    const hooks = hookRegistry.get(operationType);
    if (hooks.pre) {
      for (const hook of hooks.pre) {
        await hook(context);
      }
    }
  }

  /**
   * Execute post-operation hooks
   */
  static async executePostHooks(operationType: string, context: HookContext, result: any): Promise<void> {
    const hooks = hookRegistry.get(operationType);
    if (hooks.post) {
      for (const hook of hooks.post) {
        await hook(context, result);
      }
    }
  }

  /**
   * Execute error hooks
   */
  static async executeErrorHooks(operationType: string, context: HookContext, error: Error): Promise<void> {
    const hooks = hookRegistry.get(operationType);
    if (hooks.error) {
      for (const hook of hooks.error) {
        await hook(context, error);
      }
    }
  }

  /**
   * Clear hooks for operation type
   */
  static clear(operationType: string): void {
    hookRegistry.clear(operationType);
  }

  /**
   * Clear all hooks
   */
  static clearAll(): void {
    hookRegistry.clearAll();
  }
}

