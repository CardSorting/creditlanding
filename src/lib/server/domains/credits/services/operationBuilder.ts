/**
 * Operation Builder
 * Fluent API for building credit operations
 * Reduces friction with a chainable, intuitive interface
 */

import { BadRequestError } from '../../../shared/errors';
import { CreditOperations } from './creditOperations';
import { OperationValidator } from './operationValidator';
import { IdempotencyService } from './idempotencyService';
import { withTransaction } from '../utils/transactionHelpers';
import type { CreditWallet } from '../types';
import type { PurchaseOperationOptions, RefundOperationOptions, TransferOperationOptions } from './creditOperations';

export interface OperationContext {
  idempotencyKey?: string;
  validate?: boolean;
  metadata?: Record<string, any>;
}

/**
 * Fluent builder for credit operations
 * Provides chainable API for building complex operations
 */
export class OperationBuilder {
  private context: OperationContext = {};
  private operationType: 'purchase' | 'refund' | 'transfer' | 'grant' | null = null;
  private operationOptions: any = {};

  /**
   * Set idempotency key for safe retries
   */
  idempotent(key?: string): this {
    this.context.idempotencyKey = key || IdempotencyService.generateKey();
    return this;
  }

  /**
   * Enable pre-flight validation
   */
  validate(): this {
    this.context.validate = true;
    return this;
  }

  /**
   * Add operation metadata
   */
  metadata(data: Record<string, any>): this {
    this.context.metadata = { ...this.context.metadata, ...data };
    return this;
  }

  /**
   * Build purchase operation
   */
  purchase(options: PurchaseOperationOptions): PurchaseOperationBuilder {
    this.operationType = 'purchase';
    this.operationOptions = options;
    return new PurchaseOperationBuilder(this.context, options);
  }

  /**
   * Build refund operation
   */
  refund(options: RefundOperationOptions): RefundOperationBuilder {
    this.operationType = 'refund';
    this.operationOptions = options;
    return new RefundOperationBuilder(this.context, options);
  }

  /**
   * Build transfer operation
   */
  transfer(options: TransferOperationOptions): TransferOperationBuilder {
    this.operationType = 'transfer';
    this.operationOptions = options;
    return new TransferOperationBuilder(this.context, options);
  }

  /**
   * Build grant operation
   */
  grant(userId: string, amount: number, description?: string): GrantOperationBuilder {
    this.operationType = 'grant';
    this.operationOptions = { userId, amount, description };
    return new GrantOperationBuilder(this.context, { userId, amount, description });
  }
}

/**
 * Purchase operation builder
 */
export class PurchaseOperationBuilder {
  constructor(
    private context: OperationContext,
    private options: PurchaseOperationOptions
  ) {}

  idempotent(key?: string): this {
    this.context.idempotencyKey = key || IdempotencyService.generateKey();
    return this;
  }

  validate(): this {
    this.context.validate = true;
    return this;
  }

  metadata(data: Record<string, any>): this {
    this.context.metadata = { ...this.context.metadata, ...data };
    return this;
  }

  async execute() {
    if (this.context.validate) {
      return withTransaction(async (client) => {
        const validation = await OperationValidator.validatePurchase(client, {
          buyerId: this.options.buyerId,
          sellerId: this.options.sellerId,
          amount: this.options.amount,
        });

        if (!validation.valid) {
          throw new BadRequestError(`Validation failed: ${validation.errors.join(', ')}`);
        }

        if (this.context.idempotencyKey) {
          return IdempotencyService.executeWithIdempotency(
            this.context.idempotencyKey,
            'purchase',
            this.options.buyerId,
            () => CreditOperations.processPurchase(this.options),
            client
          );
        }

        return CreditOperations.processPurchase(this.options);
      });
    }

    if (this.context.idempotencyKey) {
      return withTransaction(async (client) => {
        return IdempotencyService.executeWithIdempotency(
          this.context.idempotencyKey!,
          'purchase',
          this.options.buyerId,
          () => CreditOperations.processPurchase(this.options),
          client
        );
      });
    }

    return CreditOperations.processPurchase(this.options);
  }
}

/**
 * Refund operation builder
 */
export class RefundOperationBuilder {
  constructor(
    private context: OperationContext,
    private options: RefundOperationOptions
  ) {}

  idempotent(key?: string): this {
    this.context.idempotencyKey = key || IdempotencyService.generateKey();
    return this;
  }

  validate(): this {
    this.context.validate = true;
    return this;
  }

  metadata(data: Record<string, any>): this {
    this.context.metadata = { ...this.context.metadata, ...data };
    return this;
  }

  async execute() {
    if (this.context.validate) {
      return withTransaction(async (client) => {
        const validation = await OperationValidator.validateTransfer(client, {
          fromUserId: this.options.fromUserId,
          toUserId: this.options.toUserId,
          amount: this.options.amount,
        });

        if (!validation.valid) {
          throw new BadRequestError(`Validation failed: ${validation.errors.join(', ')}`);
        }

        if (this.context.idempotencyKey) {
          return IdempotencyService.executeWithIdempotency(
            this.context.idempotencyKey,
            'refund',
            this.options.fromUserId,
            () => CreditOperations.processRefund(this.options),
            client
          );
        }

        return CreditOperations.processRefund(this.options);
      });
    }

    if (this.context.idempotencyKey) {
      return withTransaction(async (client) => {
        return IdempotencyService.executeWithIdempotency(
          this.context.idempotencyKey!,
          'refund',
          this.options.fromUserId,
          () => CreditOperations.processRefund(this.options),
          client
        );
      });
    }

    return CreditOperations.processRefund(this.options);
  }
}

/**
 * Transfer operation builder
 */
export class TransferOperationBuilder {
  constructor(
    private context: OperationContext,
    private options: TransferOperationOptions
  ) {}

  idempotent(key?: string): this {
    this.context.idempotencyKey = key || IdempotencyService.generateKey();
    return this;
  }

  validate(): this {
    this.context.validate = true;
    return this;
  }

  metadata(data: Record<string, any>): this {
    this.context.metadata = { ...this.context.metadata, ...data };
    return this;
  }

  async execute() {
    if (this.context.validate) {
      return withTransaction(async (client) => {
        const validation = await OperationValidator.validateTransfer(client, {
          fromUserId: this.options.fromUserId,
          toUserId: this.options.toUserId,
          amount: this.options.amount,
        });

        if (!validation.valid) {
          throw new BadRequestError(`Validation failed: ${validation.errors.join(', ')}`);
        }

        if (this.context.idempotencyKey) {
          return IdempotencyService.executeWithIdempotency(
            this.context.idempotencyKey,
            'transfer',
            this.options.fromUserId,
            () => CreditOperations.processTransfer(this.options),
            client
          );
        }

        return CreditOperations.processTransfer(this.options);
      });
    }

    if (this.context.idempotencyKey) {
      return withTransaction(async (client) => {
        return IdempotencyService.executeWithIdempotency(
          this.context.idempotencyKey!,
          'transfer',
          this.options.fromUserId,
          () => CreditOperations.processTransfer(this.options),
          client
        );
      });
    }

    return CreditOperations.processTransfer(this.options);
  }
}

/**
 * Grant operation builder
 */
export class GrantOperationBuilder {
  constructor(
    private context: OperationContext,
    private options: { userId: string; amount: number; description?: string }
  ) {}

  idempotent(key?: string): this {
    this.context.idempotencyKey = key || IdempotencyService.generateKey();
    return this;
  }

  validate(): this {
    this.context.validate = true;
    return this;
  }

  metadata(data: Record<string, any>): this {
    this.context.metadata = { ...this.context.metadata, ...data };
    return this;
  }

  async execute(): Promise<CreditWallet> {
    if (this.context.validate) {
      return withTransaction(async (client) => {
        const validation = await OperationValidator.validateGrant(
          client,
          this.options.userId,
          this.options.amount
        );

        if (!validation.valid) {
          throw new BadRequestError(`Validation failed: ${validation.errors.join(', ')}`);
        }

        if (this.context.idempotencyKey) {
          return IdempotencyService.executeWithIdempotency(
            this.context.idempotencyKey,
            'grant',
            this.options.userId,
            () => CreditOperations.grantCredits(
              this.options.userId,
              this.options.amount,
              this.options.description
            ),
            client
          );
        }

        return CreditOperations.grantCredits(
          this.options.userId,
          this.options.amount,
          this.options.description
        );
      });
    }

    if (this.context.idempotencyKey) {
      return withTransaction(async (client) => {
        return IdempotencyService.executeWithIdempotency(
          this.context.idempotencyKey!,
          'grant',
          this.options.userId,
          () => CreditOperations.grantCredits(
            this.options.userId,
            this.options.amount,
            this.options.description
          ),
          client
        );
      });
    }

    return CreditOperations.grantCredits(
      this.options.userId,
      this.options.amount,
      this.options.description
    );
  }
}

/**
 * Create a new operation builder
 */
export function createOperation(): OperationBuilder {
  return new OperationBuilder();
}

