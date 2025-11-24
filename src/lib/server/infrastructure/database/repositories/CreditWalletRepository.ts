/**
 * Credit Wallet Repository
 * 
 * Provides database operations for credit wallets with business logic.
 */

import { Prisma } from '@prisma/client';
import { BaseRepository } from './BaseRepository';
import { RecordNotFoundError } from '../../../shared/utils/prismaErrors';

export class CreditWalletRepository extends BaseRepository<
  'creditWallet',
  Prisma.CreditWalletWhereInput,
  Prisma.CreditWalletCreateInput,
  Prisma.CreditWalletUpdateInput
> {
  constructor() {
    super('creditWallet');
  }

  /**
   * Get wallet by user ID
   */
  async getByUserId(userId: string) {
    return this.findUnique({ userId });
  }

  /**
   * Get wallet or create with default balance
   */
  async getOrCreate(userId: string, defaultBalance = 250) {
    return this.upsert(
      { userId },
      {
        userId,
        balance: defaultBalance,
      },
      {} // No update needed if exists
    );
  }

  /**
   * Increment balance (atomic operation)
   */
  async incrementBalance(userId: string, amount: number) {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    return this.update(
      { userId },
      {
        balance: {
          increment: amount,
        },
      }
    );
  }

  /**
   * Decrement balance (atomic operation with validation)
   */
  async decrementBalance(userId: string, amount: number) {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    // First check if user has sufficient balance
    const wallet = await this.getByUserId(userId);
    if (!wallet) {
      throw new RecordNotFoundError('CreditWallet', userId);
    }

    if (wallet.balance < amount) {
      throw new Error('Insufficient balance');
    }

    return this.update(
      { userId },
      {
        balance: {
          decrement: amount,
        },
      }
    );
  }

  /**
   * Set balance to specific amount
   */
  async setBalance(userId: string, balance: number) {
    if (balance < 0) {
      throw new Error('Balance cannot be negative');
    }

    return this.update({ userId }, { balance });
  }

  /**
   * Get wallets with balance above threshold
   */
  async getWalletsAboveBalance(minBalance: number) {
    return this.findMany({
      where: {
        balance: {
          gte: minBalance,
        },
      },
      orderBy: {
        balance: 'desc',
      },
    });
  }

  /**
   * Get total balance across all wallets
   */
  async getTotalBalance(): Promise<number> {
    const result = await this.client.creditWallet.aggregate({
      _sum: {
        balance: true,
      },
    });

    return result._sum.balance || 0;
  }
}

export const creditWalletRepository = new CreditWalletRepository();

