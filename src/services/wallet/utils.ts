/**
 * Wallet Utility Functions
 * 
 * Helper utilities for wallet-related operations.
 * Provides common functionality used across the wallet module.
 * 
 * Industry Best Practices:
 * - Reusable utility functions
 * - Pure functions where possible
 * - Type-safe operations
 * - Clear documentation
 */

import type { WalletSummary, CreditTransaction } from './types';

/**
 * Format balance as currency-like string
 */
export function formatBalance(balance: number): string {
  return balance.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/**
 * Format balance with credit suffix
 */
export function formatBalanceWithCredits(balance: number): string {
  return `${formatBalance(balance)} cr`;
}

/**
 * Check if wallet has sufficient balance
 */
export function hasSufficientBalance(
  wallet: WalletSummary | null,
  amount: number
): boolean {
  if (!wallet) return false;
  return wallet.balance >= amount;
}

/**
 * Calculate total from transactions
 */
export function calculateTotalFromTransactions(
  transactions: CreditTransaction[],
  filter?: (tx: CreditTransaction) => boolean
): number {
  const filtered = filter ? transactions.filter(filter) : transactions;
  return filtered.reduce((sum, tx) => sum + tx.amount, 0);
}

/**
 * Get recent transactions
 */
export function getRecentTransactions(
  transactions: CreditTransaction[],
  limit: number = 10
): CreditTransaction[] {
  return [...transactions]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);
}

/**
 * Filter transactions by type
 */
export function filterTransactionsByType(
  transactions: CreditTransaction[],
  type: CreditTransaction['type']
): CreditTransaction[] {
  return transactions.filter(tx => tx.type === type);
}

/**
 * Get transactions in date range
 */
export function getTransactionsInRange(
  transactions: CreditTransaction[],
  startDate: Date,
  endDate: Date
): CreditTransaction[] {
  return transactions.filter(tx => {
    const txDate = new Date(tx.created_at);
    return txDate >= startDate && txDate <= endDate;
  });
}

/**
 * Group transactions by date
 */
export function groupTransactionsByDate(
  transactions: CreditTransaction[]
): Record<string, CreditTransaction[]> {
  const groups: Record<string, CreditTransaction[]> = {};
  
  transactions.forEach(tx => {
    const date = new Date(tx.created_at);
    const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
    
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(tx);
  });
  
  return groups;
}

/**
 * Calculate transaction statistics
 */
export function calculateTransactionStats(transactions: CreditTransaction[]) {
  const totalEarned = calculateTotalFromTransactions(
    transactions,
    tx => tx.amount > 0
  );
  
  const totalSpent = Math.abs(calculateTotalFromTransactions(
    transactions,
    tx => tx.amount < 0
  ));
  
  const transactionCount = transactions.length;
  const avgTransaction = transactionCount > 0
    ? Math.abs(calculateTotalFromTransactions(transactions)) / transactionCount
    : 0;
  
  return {
    totalEarned,
    totalSpent,
    net: totalEarned - totalSpent,
    transactionCount,
    avgTransaction,
  };
}

/**
 * Validate credit amount
 */
export function isValidCreditAmount(amount: number): boolean {
  return amount > 0 && Number.isFinite(amount) && Number.isInteger(amount);
}

/**
 * Format transaction date for display
 */
export function formatTransactionDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: diffDays > 365 ? 'numeric' : undefined,
  });
}

