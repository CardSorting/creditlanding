/**
 * Drops Action Factory
 * 
 * Factory for creating drops actions with minimal boilerplate.
 * Provides consistent patterns for action creation with automatic
 * store updates, error handling, and saga integration.
 * 
 * Industry Best Practices:
 * - DRY principles (no repeated action creation logic)
 * - Consistent error handling
 * - Automatic store integration
 * - Type-safe action creators
 * - Reduced boilerplate
 */

import { getDropsStoreActions } from './store';
import { executeDropsAction } from './actionExecutor';
import type { DropsOperation } from './types';
import type {
  DropsActionResult,
  ActionExecutorOptions,
} from './actionExecutor';
import type {
  DropListing,
} from './types';

// ============================================
// Action Factory Configuration
// ============================================

export interface ActionFactoryConfig<TInput, TOutput> {
  operation: DropsOperation;
  sagaBuilder: (input: TInput, metadata?: Record<string, unknown>) => Promise<any>;
  defaultOptions?: ActionExecutorOptions;
  onSuccess?: (data: TOutput, input: TInput, actions: ReturnType<typeof getDropsStoreActions>) => Promise<void> | void;
  onError?: (error: any, input: TInput, actions: ReturnType<typeof getDropsStoreActions>) => Promise<void> | void;
  updateStore?: boolean;
  optimistic?: boolean;
}

// ============================================
// Action Factory
// ============================================

/**
 * Create a drops action with automatic store integration
 * 
 * This factory reduces boilerplate by automatically:
 * - Setting loading states
 * - Handling errors
 * - Updating store on success
 * - Providing consistent retry logic
 */
export function createDropsActionFactory<TInput, TOutput>(
  config: ActionFactoryConfig<TInput, TOutput>
) {
  return async (
    input: TInput,
    options: ActionExecutorOptions = {}
  ): Promise<DropsActionResult<TOutput>> => {
    const {
      operation,
      sagaBuilder,
      defaultOptions = {},
      onSuccess,
      onError,
      updateStore = true,
      optimistic = false,
    } = config;

    const actions = getDropsStoreActions();
    const mergedOptions = { ...defaultOptions, ...options };

    // Set loading state
    if (updateStore) {
      actions.setLoadingOperation(operation);
    }

    // Create saga executor
    const sagaExecutor = async () => {
      const metadata = {
        ...mergedOptions.metadata,
        input,
      };
      return sagaBuilder(input, metadata);
    };

    // Execute action
    const result = await executeDropsAction<TOutput>(
      operation,
      sagaExecutor,
      {
        ...mergedOptions,
        optimistic,
        updateStore,
        onSuccess: async (data: TOutput) => {
          // Call custom success handler
          if (onSuccess) {
            await onSuccess(data, input, actions);
          }
          
          // Call original success handler if provided
          if (mergedOptions.onSuccess) {
            await mergedOptions.onSuccess(data);
          }
        },
        onError: async (error: any) => {
          // Call custom error handler
          if (onError) {
            await onError(error, input, actions);
          }
          
          // Call original error handler if provided
          if (mergedOptions.onError) {
            await mergedOptions.onError(error);
          }
        },
      }
    );

    return result;
  };
}

// ============================================
// Common Action Patterns
// ============================================

/**
 * Create a load action (loads data and updates store)
 */
export function createLoadAction<TInput, TOutput>(
  config: Omit<ActionFactoryConfig<TInput, TOutput>, 'onSuccess'> & {
    storeUpdater: (data: TOutput, actions: ReturnType<typeof getDropsStoreActions>, input: TInput) => void;
  }
) {
  return createDropsActionFactory<TInput, TOutput>({
    ...config,
    onSuccess: (data, input, actions) => {
      config.storeUpdater(data, actions, input);
      actions.setSuccess();
    },
  });
}

/**
 * Create a create action (creates resource and adds to store)
 */
export function createCreateAction<TInput extends { id?: string }, TOutput extends { id: string }>(
  config: Omit<ActionFactoryConfig<TInput, TOutput>, 'onSuccess'> & {
    storeAdder?: (data: TOutput, actions: ReturnType<typeof getDropsStoreActions>) => void;
    optimisticKey?: (input: TInput) => string;
  }
) {
  return createDropsActionFactory<TInput, TOutput>({
    ...config,
    optimistic: config.optimistic ?? true,
    onSuccess: (data, input, actions) => {
      // Add to store
      if (config.storeAdder) {
        config.storeAdder(data, actions);
      } else {
        // Default: add to drops if it's a drop
        if ('designSetId' in input) {
          actions.addDrop(data as any as DropListing);
        }
      }
      
      actions.setSuccess();
      
      // Remove optimistic update if it exists
      if (config.optimisticKey) {
        const key = config.optimisticKey(input);
        actions.removeOptimisticUpdate(key);
      }
    },
    onError: (error, input, actions) => {
      // Remove optimistic update on error
      if (config.optimisticKey) {
        const key = config.optimisticKey(input);
        actions.removeOptimisticUpdate(key);
      }
      
      if (config.onError) {
        config.onError(error, input, actions);
      }
    },
  });
}

/**
 * Create an update action (updates resource in store)
 */
export function createUpdateAction<TInput extends { id: string }, TOutput extends { id: string }>(
  config: Omit<ActionFactoryConfig<TInput, TOutput>, 'onSuccess'> & {
    storeUpdater?: (id: string, data: TOutput, actions: ReturnType<typeof getDropsStoreActions>) => void;
    optimisticKey?: (input: TInput) => string;
  }
) {
  return createDropsActionFactory<TInput, TOutput>({
    ...config,
    optimistic: config.optimistic ?? true,
    onSuccess: (data, input, actions) => {
      // Update in store
      if (config.storeUpdater) {
        config.storeUpdater(input.id, data, actions);
      } else {
        // Default: update drop
        actions.updateDrop(input.id, data as any as Partial<DropListing>);
      }
      
      actions.setSuccess();
      
      // Remove optimistic update if it exists
      if (config.optimisticKey) {
        const key = config.optimisticKey(input);
        actions.removeOptimisticUpdate(key);
      }
    },
    onError: (error, input, actions) => {
      // Remove optimistic update on error
      if (config.optimisticKey) {
        const key = config.optimisticKey(input);
        actions.removeOptimisticUpdate(key);
      }
      
      if (config.onError) {
        config.onError(error, input, actions);
      }
    },
  });
}

/**
 * Create a delete action (removes resource from store)
 */
export function createDeleteAction<TInput extends { id: string }>(
  config: Omit<ActionFactoryConfig<TInput, any>, 'onSuccess'> & {
    storeRemover?: (id: string, actions: ReturnType<typeof getDropsStoreActions>) => void;
    optimisticKey?: (input: TInput) => string;
  }
) {
  return createDropsActionFactory<TInput, void>({
    ...config,
    optimistic: config.optimistic ?? true,
    onSuccess: (_data, input, actions) => {
      // Remove from store
      if (config.storeRemover) {
        config.storeRemover(input.id, actions);
      } else {
        // Default: remove drop
        actions.removeDrop(input.id);
      }
      
      actions.setSuccess();
      
      // Remove optimistic update if it exists
      if (config.optimisticKey) {
        const key = config.optimisticKey(input);
        actions.removeOptimisticUpdate(key);
      }
    },
    onError: (error, input, actions) => {
      // Remove optimistic update on error
      if (config.optimisticKey) {
        const key = config.optimisticKey(input);
        actions.removeOptimisticUpdate(key);
      }
      
      if (config.onError) {
        config.onError(error, input, actions);
      }
    },
  });
}

