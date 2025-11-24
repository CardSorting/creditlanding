/**
 * Operation Policies Service
 * Configurable policies for credit operations
 * Ensures consistency and enforceability of business rules
 */

export interface OperationPolicy {
  minAmount?: number;
  maxAmount?: number;
  allowedUsers?: string[];
  blockedUsers?: string[];
  rateLimit?: {
    maxOperations: number;
    windowMs: number;
  };
  requireApproval?: boolean;
}

export interface PolicyConfig {
  purchase?: OperationPolicy;
  refund?: OperationPolicy;
  transfer?: OperationPolicy;
  grant?: OperationPolicy;
  claim?: OperationPolicy;
}

/**
 * Default policies
 */
const DEFAULT_POLICIES: PolicyConfig = {
  purchase: {
    minAmount: 1,
    maxAmount: 100000,
  },
  refund: {
    minAmount: 1,
    maxAmount: 100000,
  },
  transfer: {
    minAmount: 1,
    maxAmount: 10000,
    rateLimit: {
      maxOperations: 10,
      windowMs: 60 * 60 * 1000, // 1 hour
    },
  },
  grant: {
    minAmount: 1,
    maxAmount: 1000000,
    requireApproval: true,
  },
  claim: {
    minAmount: 200,
    maxAmount: 200,
  },
};

/**
 * Operation policies service
 * Manages and enforces policies for credit operations
 */
export class OperationPolicies {
  private static policies: PolicyConfig = DEFAULT_POLICIES;

  /**
   * Configure policies
   */
  static configure(policies: Partial<PolicyConfig>): void {
    this.policies = {
      ...this.policies,
      ...policies,
    };
  }

  /**
   * Get policy for operation type
   */
  static getPolicy(operationType: keyof PolicyConfig): OperationPolicy | undefined {
    return this.policies[operationType];
  }

  /**
   * Validate amount against policy
   */
  static validateAmount(operationType: keyof PolicyConfig, amount: number): {
    valid: boolean;
    error?: string;
  } {
    const policy = this.getPolicy(operationType);
    if (!policy) {
      return { valid: true };
    }

    if (policy.minAmount !== undefined && amount < policy.minAmount) {
      return {
        valid: false,
        error: `Amount must be at least ${policy.minAmount} credits`,
      };
    }

    if (policy.maxAmount !== undefined && amount > policy.maxAmount) {
      return {
        valid: false,
        error: `Amount cannot exceed ${policy.maxAmount} credits`,
      };
    }

    return { valid: true };
  }

  /**
   * Check if user is allowed
   */
  static isUserAllowed(operationType: keyof PolicyConfig, userId: string): {
    allowed: boolean;
    reason?: string;
  } {
    const policy = this.getPolicy(operationType);
    if (!policy) {
      return { allowed: true };
    }

    if (policy.blockedUsers?.includes(userId)) {
      return {
        allowed: false,
        reason: 'User is blocked from this operation',
      };
    }

    if (policy.allowedUsers && !policy.allowedUsers.includes(userId)) {
      return {
        allowed: false,
        reason: 'User is not authorized for this operation',
      };
    }

    return { allowed: true };
  }

  /**
   * Check if approval is required
   */
  static requiresApproval(operationType: keyof PolicyConfig): boolean {
    const policy = this.getPolicy(operationType);
    return policy?.requireApproval === true;
  }

  /**
   * Get rate limit for operation type
   */
  static getRateLimit(operationType: keyof PolicyConfig): OperationPolicy['rateLimit'] {
    const policy = this.getPolicy(operationType);
    return policy?.rateLimit;
  }
}

