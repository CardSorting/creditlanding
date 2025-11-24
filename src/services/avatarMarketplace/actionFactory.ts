/**
 * Avatar Marketplace Action Factory
 * 
 * Factory for creating avatar marketplace actions with minimal boilerplate.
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

import { getAvatarMarketplaceStoreActions } from './store';
import { executeAvatarMarketplaceAction } from './actionExecutor';
import type { AvatarMarketplaceOperation } from './types';
import type {
  AvatarMarketplaceActionResult,
  ActionExecutorOptions,
} from './actionExecutor';
import type {
  AvatarListing,
} from './types';

// ============================================
// Action Factory Configuration
// ============================================

export interface ActionFactoryConfig<TInput, TOutput> {
  operation: AvatarMarketplaceOperation;
  sagaBuilder: (input: TInput, metadata?: Record<string, unknown>) => Promise<any>;
  defaultOptions?: ActionExecutorOptions;
  onSuccess?: (data: TOutput, input: TInput, actions: ReturnType<typeof getAvatarMarketplaceStoreActions>) => Promise<void> | void;
  onError?: (error: any, input: TInput, actions: ReturnType<typeof getAvatarMarketplaceStoreActions>) => Promise<void> | void;
  updateStore?: boolean;
  optimistic?: boolean;
}

// ============================================
// Action Factory
// ============================================

/**
 * Create an avatar marketplace action with automatic store integration
 * 
 * This factory reduces boilerplate by automatically:
 * - Setting loading states
 * - Handling errors
 * - Updating store on success
 * - Providing consistent retry logic
 */
export function createAvatarMarketplaceActionFactory<TInput, TOutput>(
  config: ActionFactoryConfig<TInput, TOutput>
) {
  return async (
    input: TInput,
    options: ActionExecutorOptions = {}
  ): Promise<AvatarMarketplaceActionResult<TOutput>> => {
    const {
      operation,
      sagaBuilder,
      defaultOptions = {},
      onSuccess,
      onError,
      updateStore = true,
      optimistic = false,
    } = config;

    const actions = getAvatarMarketplaceStoreActions();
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
    const result = await executeAvatarMarketplaceAction<TOutput>(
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
    storeUpdater: (data: TOutput, actions: ReturnType<typeof getAvatarMarketplaceStoreActions>) => void;
  }
) {
  return createAvatarMarketplaceActionFactory<TInput, TOutput>({
    ...config,
    onSuccess: (data, _input, actions) => {
      config.storeUpdater(data, actions);
      actions.setSuccess();
    },
  });
}

/**
 * Create a create action (creates resource and adds to store)
 */
export function createCreateAction<TInput extends { id?: string }, TOutput extends { id: string }>(
  config: Omit<ActionFactoryConfig<TInput, TOutput>, 'onSuccess'> & {
    storeAdder?: (data: TOutput, actions: ReturnType<typeof getAvatarMarketplaceStoreActions>) => void;
    optimisticKey?: (input: TInput) => string;
  }
) {
  return createAvatarMarketplaceActionFactory<TInput, TOutput>({
    ...config,
    optimistic: config.optimistic ?? true,
    onSuccess: (data, input, actions) => {
      // Add to store
      if (config.storeAdder) {
        config.storeAdder(data, actions);
      } else {
        // Default: add to listings if it's a listing
        if ('avatarId' in input) {
          actions.addListing(data as any as AvatarListing);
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
    storeUpdater?: (id: string, data: TOutput, actions: ReturnType<typeof getAvatarMarketplaceStoreActions>) => void;
    optimisticKey?: (input: TInput) => string;
  }
) {
  return createAvatarMarketplaceActionFactory<TInput, TOutput>({
    ...config,
    optimistic: config.optimistic ?? true,
    onSuccess: (data, input, actions) => {
      // Update in store
      if (config.storeUpdater) {
        config.storeUpdater(input.id, data, actions);
      } else {
        // Default: update listing
        actions.updateListing(input.id, data as any as Partial<AvatarListing>);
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
    storeRemover?: (id: string, actions: ReturnType<typeof getAvatarMarketplaceStoreActions>) => void;
    optimisticKey?: (input: TInput) => string;
  }
) {
  return createAvatarMarketplaceActionFactory<TInput, void>({
    ...config,
    optimistic: config.optimistic ?? true,
    onSuccess: (_data, input, actions) => {
      // Remove from store
      if (config.storeRemover) {
        config.storeRemover(input.id, actions);
      } else {
        // Default: remove listing
        actions.removeListing(input.id);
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

