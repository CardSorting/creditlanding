/**
 * Operation Validator Service
 * Pre-flight validation for credit operations
 * Reduces errors by validating before execution
 */

import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { CreditService } from './creditService';
import { WalletService } from './walletService';
import { validateCreditAmount, validateUserId } from '../validators';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface PurchaseValidationOptions {
  buyerId: string;
  sellerId: string;
  amount: number;
}

export interface TransferValidationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
}

/**
 * Pre-flight validation for credit operations
 */
export class OperationValidator {
  /**
   * Validate purchase operation before execution
   */
  static async validatePurchase(
    client: PoolClient,
    options: PurchaseValidationOptions
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    const { buyerId, sellerId, amount } = options;

    // Validate inputs
    try {
      validateUserId(buyerId);
    } catch (error: any) {
      errors.push(`Invalid buyer ID: ${error.message}`);
    }

    try {
      validateUserId(sellerId);
    } catch (error: any) {
      errors.push(`Invalid seller ID: ${error.message}`);
    }

    try {
      validateCreditAmount(amount);
    } catch (error: any) {
      errors.push(`Invalid amount: ${error.message}`);
    }

    if (buyerId === sellerId) {
      errors.push('Buyer and seller cannot be the same user');
    }

    if (amount <= 0) {
      errors.push('Purchase amount must be positive');
    }

    // Check wallets exist
    try {
      await WalletService.ensureWallet(buyerId, client);
    } catch (error: any) {
      errors.push(`Failed to ensure buyer wallet: ${error.message}`);
    }

    try {
      await WalletService.ensureWallet(sellerId, client);
    } catch (error: any) {
      errors.push(`Failed to ensure seller wallet: ${error.message}`);
    }

    // Check buyer balance
    try {
      const balance = await CreditService.getBalance(buyerId, client);
      
      // Validate balance is a valid number
      if (typeof balance !== 'number' || isNaN(balance) || !isFinite(balance)) {
        errors.push(`Invalid buyer balance: ${balance}`);
      } else if (balance < amount) {
        errors.push(`Insufficient credits. Balance: ${balance}, Required: ${amount}`);
      } else if (balance < amount * 1.1) {
        warnings.push(`Low balance warning. Balance: ${balance}, Purchase: ${amount}`);
      }
    } catch (error: any) {
      errors.push(`Failed to check balance: ${error.message}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate transfer operation before execution
   */
  static async validateTransfer(
    client: PoolClient,
    options: TransferValidationOptions
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    const { fromUserId, toUserId, amount } = options;

    // Validate inputs
    try {
      validateUserId(fromUserId);
    } catch (error: any) {
      errors.push(`Invalid sender ID: ${error.message}`);
    }

    try {
      validateUserId(toUserId);
    } catch (error: any) {
      errors.push(`Invalid receiver ID: ${error.message}`);
    }

    try {
      validateCreditAmount(amount);
    } catch (error: any) {
      errors.push(`Invalid amount: ${error.message}`);
    }

    if (fromUserId === toUserId) {
      errors.push('Cannot transfer credits to yourself');
    }

    if (amount <= 0) {
      errors.push('Transfer amount must be positive');
    }

    // Check wallets exist
    try {
      await WalletService.ensureWallet(fromUserId, client);
    } catch (error: any) {
      errors.push(`Failed to ensure sender wallet: ${error.message}`);
    }

    try {
      await WalletService.ensureWallet(toUserId, client);
    } catch (error: any) {
      errors.push(`Failed to ensure receiver wallet: ${error.message}`);
    }

    // Check sender balance
    try {
      const balance = await CreditService.getBalance(fromUserId, client);
      
      // Validate balance is a valid number
      if (typeof balance !== 'number' || isNaN(balance) || !isFinite(balance)) {
        errors.push(`Invalid sender balance: ${balance}`);
      } else if (balance < amount) {
        errors.push(`Insufficient credits. Balance: ${balance}, Required: ${amount}`);
      } else if (balance < amount * 1.1) {
        warnings.push(`Low balance warning. Balance: ${balance}, Transfer: ${amount}`);
      }
    } catch (error: any) {
      errors.push(`Failed to check balance: ${error.message}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate grant operation before execution
   */
  static async validateGrant(
    client: PoolClient,
    userId: string,
    amount: number
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate inputs
    try {
      validateUserId(userId);
    } catch (error: any) {
      errors.push(`Invalid user ID: ${error.message}`);
    }

    try {
      validateCreditAmount(amount);
    } catch (error: any) {
      errors.push(`Invalid amount: ${error.message}`);
    }

    if (amount <= 0) {
      errors.push('Grant amount must be positive');
    }

    // Check wallet exists
    try {
      await WalletService.ensureWallet(userId, client);
    } catch (error: any) {
      errors.push(`Failed to ensure wallet: ${error.message}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

