/**
 * Transaction Queue Service
 * 
 * Supports offline transactions by queuing them for later execution.
 * Implements retry logic and persistence for reliable transaction processing.
 * 
 * Industry Best Practices:
 * - Queue-based processing
 * - Offline support
 * - Retry with exponential backoff
 * - Persistent storage
 * - Idempotency
 */

import { walletStore, getWalletStoreActions } from './store';
import { WalletErrorFactory } from './errors';
import { transactionManager, type TransactionManagerOptions } from './transactionManager';
import type { TransactionRequest, TransactionResult } from './transactionService';
import type { WalletActionResult } from './actions';

// ============================================
// Queue Types
// ============================================

export interface QueuedTransaction {
  /** Unique queue ID */
  id: string;
  
  /** Transaction request */
  request: TransactionRequest;
  
  /** Queue timestamp */
  queuedAt: Date;
  
  /** Last attempt timestamp */
  lastAttemptAt: Date | null;
  
  /** Number of attempts */
  attempts: number;
  
  /** Maximum retry attempts */
  maxAttempts: number;
  
  /** Queue status */
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  
  /** Transaction result (if completed) */
  result?: TransactionResult;
  
  /** Error (if failed) */
  error?: Error;
  
  /** Options for transaction execution */
  options?: TransactionManagerOptions;
  
  /** Priority (higher = processed first) */
  priority: number;
}

export interface QueueStats {
  /** Total queued transactions */
  total: number;
  
  /** Pending transactions */
  pending: number;
  
  /** Processing transactions */
  processing: number;
  
  /** Completed transactions */
  completed: number;
  
  /** Failed transactions */
  failed: number;
  
  /** Cancelled transactions */
  cancelled: number;
}

// ============================================
// Transaction Queue
// ============================================

/**
 * Transaction Queue Manager
 * 
 * Manages queued transactions with offline support and retry logic.
 */
class TransactionQueueManager {
  private queue: Map<string, QueuedTransaction> = new Map();
  private processing: Set<string> = new Set();
  private isProcessing = false;
  private processInterval: NodeJS.Timeout | null = null;

  /**
   * Add transaction to queue
   */
  enqueue(
    request: TransactionRequest,
    options: TransactionManagerOptions = {},
    priority: number = 0
  ): string {
    const id = `queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const queuedTransaction: QueuedTransaction = {
      id,
      request,
      queuedAt: new Date(),
      lastAttemptAt: null,
      attempts: 0,
      maxAttempts: options.retry?.maxAttempts || 3,
      status: 'pending',
      options,
      priority,
    };

    this.queue.set(id, queuedTransaction);
    this.persistQueue();
    this.startProcessing();

    return id;
  }

  /**
   * Remove transaction from queue
   */
  dequeue(id: string): boolean {
    const removed = this.queue.delete(id);
    if (removed) {
      this.processing.delete(id);
      this.persistQueue();
    }
    return removed;
  }

  /**
   * Cancel queued transaction
   */
  cancel(id: string): boolean {
    const transaction = this.queue.get(id);
    if (transaction && transaction.status === 'pending') {
      transaction.status = 'cancelled';
      this.persistQueue();
      return true;
    }
    return false;
  }

  /**
   * Get queued transaction
   */
  get(id: string): QueuedTransaction | undefined {
    return this.queue.get(id);
  }

  /**
   * Get all queued transactions
   */
  getAll(): QueuedTransaction[] {
    return Array.from(this.queue.values())
      .sort((a, b) => b.priority - a.priority || a.queuedAt.getTime() - b.queuedAt.getTime());
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    const transactions = Array.from(this.queue.values());
    return {
      total: transactions.length,
      pending: transactions.filter(t => t.status === 'pending').length,
      processing: transactions.filter(t => t.status === 'processing').length,
      completed: transactions.filter(t => t.status === 'completed').length,
      failed: transactions.filter(t => t.status === 'failed').length,
      cancelled: transactions.filter(t => t.status === 'cancelled').length,
    };
  }

  /**
   * Start processing queue
   */
  private startProcessing(): void {
    if (this.isProcessing || this.processInterval) {
      return;
    }

    this.isProcessing = true;
    this.processInterval = setInterval(() => {
      this.processQueue();
    }, 5000); // Process every 5 seconds

    // Process immediately
    this.processQueue();
  }

  /**
   * Stop processing queue
   */
  stopProcessing(): void {
    if (this.processInterval) {
      clearInterval(this.processInterval);
      this.processInterval = null;
    }
    this.isProcessing = false;
  }

  /**
   * Process queued transactions
   */
  private async processQueue(): Promise<void> {
    if (this.processing.size >= 3) {
      // Limit concurrent processing
      return;
    }

    const pending = this.getAll()
      .filter(t => t.status === 'pending')
      .slice(0, 3 - this.processing.size);

    for (const transaction of pending) {
      this.processTransaction(transaction).catch(error => {
        console.error('Error processing queued transaction:', error);
      });
    }
  }

  /**
   * Process a single transaction
   */
  private async processTransaction(transaction: QueuedTransaction): Promise<void> {
    if (this.processing.has(transaction.id)) {
      return;
    }

    this.processing.add(transaction.id);
    transaction.status = 'processing';
    transaction.attempts++;
    transaction.lastAttemptAt = new Date();
    this.persistQueue();

    try {
      const result = await transactionManager.execute(transaction.request, {
        ...transaction.options,
        throwOnError: false,
      });

      if (result.success && result.data) {
        transaction.status = 'completed';
        transaction.result = result.data;
        this.dequeue(transaction.id);
      } else {
        // Retry if attempts remaining
        if (transaction.attempts < transaction.maxAttempts) {
          transaction.status = 'pending';
          // Exponential backoff: wait 2^attempts seconds
          const backoffMs = Math.min(60000, 1000 * Math.pow(2, transaction.attempts));
          setTimeout(() => {
            this.processing.delete(transaction.id);
          }, backoffMs);
        } else {
          transaction.status = 'failed';
          transaction.error = result.error || new Error('Transaction failed');
          this.persistQueue();
        }
      }
    } catch (error) {
      if (transaction.attempts < transaction.maxAttempts) {
        transaction.status = 'pending';
        const backoffMs = Math.min(60000, 1000 * Math.pow(2, transaction.attempts));
        setTimeout(() => {
          this.processing.delete(transaction.id);
        }, backoffMs);
      } else {
        transaction.status = 'failed';
        transaction.error = error instanceof Error ? error : new Error('Unknown error');
        this.persistQueue();
      }
    } finally {
      this.processing.delete(transaction.id);
    }
  }

  /**
   * Persist queue to localStorage
   */
  private persistQueue(): void {
    try {
      const queueData = Array.from(this.queue.values());
      localStorage.setItem('wallet_transaction_queue', JSON.stringify(queueData));
    } catch (error) {
      console.warn('Failed to persist transaction queue:', error);
    }
  }

  /**
   * Load queue from localStorage
   */
  loadQueue(): void {
    try {
      const stored = localStorage.getItem('wallet_transaction_queue');
      if (stored) {
        const queueData: QueuedTransaction[] = JSON.parse(stored);
        for (const transaction of queueData) {
          // Restore dates
          transaction.queuedAt = new Date(transaction.queuedAt);
          if (transaction.lastAttemptAt) {
            transaction.lastAttemptAt = new Date(transaction.lastAttemptAt);
          }
          // Reset processing status
          if (transaction.status === 'processing') {
            transaction.status = 'pending';
          }
          this.queue.set(transaction.id, transaction);
        }
        this.startProcessing();
      }
    } catch (error) {
      console.warn('Failed to load transaction queue:', error);
    }
  }

  /**
   * Clear completed and failed transactions
   */
  clearCompleted(): void {
    const toRemove: string[] = [];
    for (const [id, transaction] of this.queue.entries()) {
      if (transaction.status === 'completed' || transaction.status === 'failed') {
        toRemove.push(id);
      }
    }
    toRemove.forEach(id => this.dequeue(id));
  }
}

// ============================================
// Singleton Instance
// ============================================

export const transactionQueue = new TransactionQueueManager();

// Initialize on load
if (typeof window !== 'undefined') {
  transactionQueue.loadQueue();
}

// ============================================
// Convenience Functions
// ============================================

/**
 * Queue a transaction for later execution
 */
export function queueTransaction(
  request: TransactionRequest,
  options?: TransactionManagerOptions,
  priority?: number
): string {
  return transactionQueue.enqueue(request, options, priority);
}

/**
 * Get queued transaction
 */
export function getQueuedTransaction(id: string): QueuedTransaction | undefined {
  return transactionQueue.get(id);
}

/**
 * Cancel queued transaction
 */
export function cancelQueuedTransaction(id: string): boolean {
  return transactionQueue.cancel(id);
}

/**
 * Get queue statistics
 */
export function getQueueStats(): QueueStats {
  return transactionQueue.getStats();
}

/**
 * Clear completed transactions from queue
 */
export function clearCompletedTransactions(): void {
  transactionQueue.clearCompleted();
}

