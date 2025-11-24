/**
 * Transaction Batch Service
 * 
 * Optimizes multiple transactions by batching them together.
 * Reduces API calls and improves performance for bulk operations.
 * 
 * Industry Best Practices:
 * - Batch processing
 * - Atomic operations
 * - Performance optimization
 * - Error handling
 */

import { transactionManager, type TransactionManagerOptions } from './transactionManager';
import { WalletErrorFactory } from './errors';
import type { TransactionRequest, TransactionResult } from './transactionService';
import type { WalletActionResult } from './actions';

// ============================================
// Batch Types
// ============================================

export interface BatchTransactionRequest {
  /** Transaction request */
  request: TransactionRequest;
  
  /** Transaction options */
  options?: TransactionManagerOptions;
  
  /** Optional ID for tracking */
  id?: string;
}

export interface BatchResult {
  /** Batch ID */
  batchId: string;
  
  /** Total transactions in batch */
  total: number;
  
  /** Successful transactions */
  successful: number;
  
  /** Failed transactions */
  failed: number;
  
  /** Results for each transaction */
  results: Array<{
    id?: string;
    request: TransactionRequest;
    result: WalletActionResult<TransactionResult>;
  }>;
  
  /** Batch execution time (ms) */
  executionTime: number;
  
  /** Whether all transactions succeeded */
  allSucceeded: boolean;
}

// ============================================
// Batch Service
// ============================================

/**
 * Execute multiple transactions in a batch
 * 
 * Optimizes performance by processing transactions together.
 * 
 * @param requests - Array of transaction requests
 * @param options - Batch options
 * @returns Batch result with all transaction results
 * 
 * @example
 * ```typescript
 * const batchResult = await executeBatch([
 *   { request: { operation: 'purchase', amount: 50, listingId: 'listing1' } },
 *   { request: { operation: 'purchase', amount: 50, listingId: 'listing2' } },
 * ], {
 *   stopOnError: false,
 *   maxConcurrent: 3,
 * });
 * ```
 */
export async function executeBatch(
  requests: BatchTransactionRequest[],
  options: {
    /** Stop processing on first error */
    stopOnError?: boolean;
    
    /** Maximum concurrent transactions */
    maxConcurrent?: number;
    
    /** Batch ID for tracking */
    batchId?: string;
  } = {}
): Promise<BatchResult> {
  const startTime = Date.now();
  const batchId = options.batchId || `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const maxConcurrent = options.maxConcurrent || 3;
  const stopOnError = options.stopOnError ?? false;

  const results: BatchResult['results'] = [];
  let successful = 0;
  let failed = 0;

  // Process in chunks to limit concurrency
  for (let i = 0; i < requests.length; i += maxConcurrent) {
    const chunk = requests.slice(i, i + maxConcurrent);
    
    const chunkResults = await Promise.allSettled(
      chunk.map(async (batchRequest) => {
        const result = await transactionManager.execute(
          batchRequest.request,
          batchRequest.options || {}
        );
        
        return {
          id: batchRequest.id,
          request: batchRequest.request,
          result,
        };
      })
    );

    // Process chunk results
    for (const settled of chunkResults) {
      if (settled.status === 'fulfilled') {
        const { result } = settled.value;
        results.push(settled.value);
        
        if (result.success) {
          successful++;
        } else {
          failed++;
          if (stopOnError) {
            // Stop processing remaining requests
            return {
              batchId,
              total: requests.length,
              successful,
              failed,
              results,
              executionTime: Date.now() - startTime,
              allSucceeded: false,
            };
          }
        }
      } else {
        // Promise rejected
        failed++;
        results.push({
          id: chunk[chunkResults.indexOf(settled)]?.id,
          request: chunk[chunkResults.indexOf(settled)]?.request || {} as TransactionRequest,
          result: {
            success: false,
            error: WalletErrorFactory.createUnknownError(
              settled.reason instanceof Error ? settled.reason : new Error('Batch transaction failed'),
              {}
            ),
          },
        });
        
        if (stopOnError) {
          return {
            batchId,
            total: requests.length,
            successful,
            failed,
            results,
            executionTime: Date.now() - startTime,
            allSucceeded: false,
          };
        }
      }
    }
  }

  const executionTime = Date.now() - startTime;

  return {
    batchId,
    total: requests.length,
    successful,
    failed,
    results,
    executionTime,
    allSucceeded: failed === 0,
  };
}

/**
 * Execute batch with automatic retry for failed transactions
 */
export async function executeBatchWithRetry(
  requests: BatchTransactionRequest[],
  options: {
    maxRetries?: number;
    retryDelay?: number;
    maxConcurrent?: number;
    batchId?: string;
  } = {}
): Promise<BatchResult> {
  const maxRetries = options.maxRetries || 2;
  const retryDelay = options.retryDelay || 1000;
  
  let batchResult = await executeBatch(requests, {
    stopOnError: false,
    maxConcurrent: options.maxConcurrent,
    batchId: options.batchId,
  });

  // Retry failed transactions
  for (let attempt = 0; attempt < maxRetries && batchResult.failed > 0; attempt++) {
    const failedRequests = batchResult.results
      .filter(r => !r.result.success)
      .map(r => ({
        request: r.request,
        options: requests.find(req => 
          req.request.operation === r.request.operation &&
          req.request.amount === r.request.amount
        )?.options,
        id: r.id,
      }));

    if (failedRequests.length === 0) {
      break;
    }

    // Wait before retry
    await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));

    // Retry failed transactions
    const retryResult = await executeBatch(failedRequests, {
      stopOnError: false,
      maxConcurrent: options.maxConcurrent,
      batchId: `${options.batchId || 'batch'}_retry_${attempt + 1}`,
    });

    // Update results
    for (const retryItem of retryResult.results) {
      const originalIndex = batchResult.results.findIndex(r => 
        r.id === retryItem.id || 
        (r.request.operation === retryItem.request.operation &&
         r.request.amount === retryItem.request.amount)
      );
      
      if (originalIndex >= 0 && retryItem.result.success) {
        batchResult.results[originalIndex] = retryItem;
        batchResult.successful++;
        batchResult.failed--;
      }
    }
  }

  batchResult.allSucceeded = batchResult.failed === 0;
  return batchResult;
}

