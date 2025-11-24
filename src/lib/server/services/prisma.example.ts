/**
 * Example usage of Prisma ORM
 * 
 * This file demonstrates how to use Prisma in your services.
 * You can reference this when migrating from raw SQL to Prisma.
 */

import { prisma } from './prisma';

// Example: Get a user's credit wallet
export async function getUserWallet(userId: string) {
  return await prisma.creditWallet.findUnique({
    where: { userId },
  });
}

// Example: Create a credit transaction
export async function createCreditTransaction(
  userId: string,
  amount: number,
  type: 'purchase_debit' | 'sale_credit' | 'credit_grant' | 'refund',
  options?: {
    relatedListingId?: string;
    counterpartyId?: string;
    description?: string;
  }
) {
  return await prisma.creditTransaction.create({
    data: {
      userId,
      amount,
      type,
      relatedListingId: options?.relatedListingId,
      counterpartyId: options?.counterpartyId,
      description: options?.description,
    },
  });
}

// Example: Get marketplace listings with pagination
export async function getMarketplaceListings(
  page: number = 1,
  pageSize: number = 20,
  status: string = 'active'
) {
  const skip = (page - 1) * pageSize;
  
  const [listings, total] = await Promise.all([
    prisma.marketplaceListing.findMany({
      where: { status },
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        purchases: {
          take: 5, // Include recent purchases
          orderBy: { createdAt: 'desc' },
        },
      },
    }),
    prisma.marketplaceListing.count({ where: { status } }),
  ]);

  return {
    listings,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

// Example: Update wallet balance atomically
export async function updateWalletBalance(
  userId: string,
  amount: number
) {
  return await prisma.creditWallet.update({
    where: { userId },
    data: {
      balance: {
        increment: amount, // Atomic increment
      },
    },
  });
}

// Example: Transaction - Transfer credits between users
export async function transferCredits(
  fromUserId: string,
  toUserId: string,
  amount: number,
  description?: string
) {
  return await prisma.$transaction(async (tx) => {
    // Debit from sender
    await tx.creditWallet.update({
      where: { userId: fromUserId },
      data: { balance: { decrement: amount } },
    });

    // Credit to receiver
    await tx.creditWallet.upsert({
      where: { userId: toUserId },
      create: {
        userId: toUserId,
        balance: amount,
      },
      update: {
        balance: { increment: amount },
      },
    });

    // Create transaction records
    await tx.creditTransaction.createMany({
      data: [
        {
          userId: fromUserId,
          amount: -amount,
          type: 'purchase_debit',
          counterpartyId: toUserId,
          description: description || `Transfer to ${toUserId}`,
        },
        {
          userId: toUserId,
          amount,
          type: 'credit_grant',
          counterpartyId: fromUserId,
          description: description || `Transfer from ${fromUserId}`,
        },
      ],
    });
  });
}

// Example: Get user designs with filters
export async function getUserDesigns(
  userId: string,
  filters?: {
    variantType?: 'alpha' | 'beta';
    designSetId?: string;
    limit?: number;
  }
) {
  return await prisma.userDesign.findMany({
    where: {
      userId,
      ...(filters?.variantType && { variantType: filters.variantType }),
      ...(filters?.designSetId && { designSetId: filters.designSetId }),
    },
    orderBy: { createdAt: 'desc' },
    take: filters?.limit || 50,
  });
}

