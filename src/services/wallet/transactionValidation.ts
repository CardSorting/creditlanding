/**
 * Transaction Validation Rules Engine
 * 
 * Dynamic validation rules for transactions.
 * Supports custom rules, rule composition, and rule chaining.
 * 
 * Industry Best Practices:
 * - Rules engine pattern
 * - Dynamic validation
 * - Rule composition
 * - Extensible validation
 */

import { walletStore } from './store';
import { WalletErrorFactory } from './errors';
import type { TransactionRequest } from './transactionService';

// ============================================
// Validation Types
// ============================================

export interface ValidationRule {
  /** Rule name/identifier */
  name: string;
  
  /** Rule description */
  description: string;
  
  /** Validation function */
  validate: (request: TransactionRequest, context: ValidationContext) => ValidationResult;
  
  /** Rule priority (higher = checked first) */
  priority?: number;
  
  /** Whether to stop validation on failure */
  stopOnFailure?: boolean;
}

export interface ValidationContext {
  /** Current wallet balance */
  balance: number;
  
  /** Recent transactions */
  recentTransactions: number;
  
  /** User ID */
  userId?: string;
  
  /** Additional context */
  metadata?: Record<string, unknown>;
}

export interface ValidationResult {
  /** Whether validation passed */
  valid: boolean;
  
  /** Error message if invalid */
  error?: string;
  
  /** Warning message (non-blocking) */
  warning?: string;
  
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

// ============================================
// Built-in Validation Rules
// ============================================

/**
 * Built-in validation rules
 */
export const BUILT_IN_RULES: Record<string, ValidationRule> = {
  /** Minimum amount rule */
  minAmount: {
    name: 'minAmount',
    description: 'Transaction amount must be at least the minimum',
    priority: 10,
    validate: (request, context) => {
      const minAmount = (context.metadata?.minAmount as number) || 1;
      if (request.amount < minAmount) {
        return {
          valid: false,
          error: `Transaction amount must be at least ${minAmount} credits`,
        };
      }
      return { valid: true };
    },
  },

  /** Maximum amount rule */
  maxAmount: {
    name: 'maxAmount',
    description: 'Transaction amount must not exceed the maximum',
    priority: 10,
    validate: (request, context) => {
      const maxAmount = context.metadata?.maxAmount as number;
      if (maxAmount && request.amount > maxAmount) {
        return {
          valid: false,
          error: `Transaction amount must not exceed ${maxAmount} credits`,
        };
      }
      return { valid: true };
    },
  },

  /** Sufficient balance rule */
  sufficientBalance: {
    name: 'sufficientBalance',
    description: 'User must have sufficient balance for debit operations',
    priority: 20,
    validate: (request, context) => {
      if (request.operation === 'purchase' && context.balance < request.amount) {
        return {
          valid: false,
          error: `Insufficient balance. Required: ${request.amount}, Available: ${context.balance}`,
        };
      }
      return { valid: true };
    },
  },

  /** Daily limit rule */
  dailyLimit: {
    name: 'dailyLimit',
    description: 'Transaction must not exceed daily limit',
    priority: 15,
    validate: (request, context) => {
      const dailyLimit = (context.metadata?.dailyLimit as number) || Infinity;
      const dailyTotal = (context.metadata?.dailyTotal as number) || 0;
      
      if (dailyTotal + request.amount > dailyLimit) {
        return {
          valid: false,
          error: `Daily transaction limit exceeded. Limit: ${dailyLimit}, Current: ${dailyTotal}`,
        };
      }
      
      if (dailyTotal + request.amount > dailyLimit * 0.9) {
        return {
          valid: true,
          warning: `Approaching daily limit: ${dailyTotal + request.amount}/${dailyLimit}`,
        };
      }
      
      return { valid: true };
    },
  },

  /** Rate limit rule */
  rateLimit: {
    name: 'rateLimit',
    description: 'Transaction must not exceed rate limit',
    priority: 15,
    validate: (request, context) => {
      const maxPerHour = (context.metadata?.maxPerHour as number) || Infinity;
      const recentCount = context.recentTransactions;
      
      if (recentCount >= maxPerHour) {
        return {
          valid: false,
          error: `Rate limit exceeded. Maximum ${maxPerHour} transactions per hour`,
        };
      }
      
      return { valid: true };
    },
  },
};

// ============================================
// Validation Engine
// ============================================

/**
 * Transaction Validation Engine
 * 
 * Manages validation rules and executes them against transaction requests.
 */
class TransactionValidationEngine {
  private rules: Map<string, ValidationRule> = new Map();

  constructor() {
    // Register built-in rules
    Object.values(BUILT_IN_RULES).forEach(rule => {
      this.registerRule(rule);
    });
  }

  /**
   * Register a validation rule
   */
  registerRule(rule: ValidationRule): void {
    this.rules.set(rule.name, rule);
  }

  /**
   * Unregister a validation rule
   */
  unregisterRule(name: string): boolean {
    return this.rules.delete(name);
  }

  /**
   * Get all registered rules
   */
  getRules(): ValidationRule[] {
    return Array.from(this.rules.values())
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  }

  /**
   * Validate transaction request
   */
  async validate(
    request: TransactionRequest,
    ruleNames?: string[],
    context?: Partial<ValidationContext>
  ): Promise<{
    valid: boolean;
    errors: string[];
    warnings: string[];
    results: Array<{ rule: string; result: ValidationResult }>;
  }> {
    const state = walletStore.getState();
    
    // Build validation context
    // Note: Balance from store might be stale, but we validate again in saga step
    // This is a pre-check, final validation happens in transaction saga
    const storeBalance = state.wallet?.balance;
    const balance = typeof storeBalance === 'number' && !isNaN(storeBalance) ? storeBalance : 0;
    
    const validationContext: ValidationContext = {
      balance,
      recentTransactions: state.wallet?.transactions.filter(tx => {
        if (!tx.created_at) return false;
        const txDate = new Date(tx.created_at);
        if (isNaN(txDate.getTime())) return false;
        const hoursSince = (Date.now() - txDate.getTime()) / (1000 * 60 * 60);
        return hoursSince < 1;
      }).length || 0,
      userId: context?.userId,
      metadata: context?.metadata,
    };

    // Get rules to execute
    const rulesToExecute = ruleNames
      ? ruleNames.map(name => this.rules.get(name)).filter((r): r is ValidationRule => !!r)
      : this.getRules();

    const errors: string[] = [];
    const warnings: string[] = [];
    const results: Array<{ rule: string; result: ValidationResult }> = [];

    // Execute rules
    for (const rule of rulesToExecute) {
      const result = rule.validate(request, validationContext);
      results.push({ rule: rule.name, result });

      if (!result.valid) {
        errors.push(result.error || `Validation failed: ${rule.name}`);
        if (rule.stopOnFailure) {
          break;
        }
      } else if (result.warning) {
        warnings.push(result.warning);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      results,
    };
  }
}

// ============================================
// Singleton Instance
// ============================================

export const validationEngine = new TransactionValidationEngine();

// ============================================
// Convenience Functions
// ============================================

/**
 * Validate transaction request
 */
export async function validateTransaction(
  request: TransactionRequest,
  ruleNames?: string[],
  context?: Partial<ValidationContext>
) {
  return validationEngine.validate(request, ruleNames, context);
}

/**
 * Register custom validation rule
 */
export function registerValidationRule(rule: ValidationRule): void {
  validationEngine.registerRule(rule);
}

/**
 * Unregister validation rule
 */
export function unregisterValidationRule(name: string): boolean {
  return validationEngine.unregisterRule(name);
}

/**
 * Get all validation rules
 */
export function getValidationRules(): ValidationRule[] {
  return validationEngine.getRules();
}

