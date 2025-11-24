/**
 * A/B Testing Framework
 * 
 * Provides A/B testing capabilities for marketplace features.
 * Supports consistent variant assignment, conversion tracking, and statistical analysis.
 */

import logger from '../../../shared/utils/logger';
import { AnalyticsService } from './analyticsService';

/**
 * Experiment configuration
 */
export interface ExperimentConfig {
  name: string;
  variants: string[];
  trafficSplit?: Record<string, number>; // Percentage per variant
  startDate?: Date;
  endDate?: Date;
  enabled?: boolean;
}

/**
 * Variant assignment
 */
export interface VariantAssignment {
  experiment: string;
  variant: string;
  userId: string;
  assignedAt: Date;
}

/**
 * Conversion event
 */
export interface ConversionEvent {
  experiment: string;
  variant: string;
  userId: string;
  conversion: string;
  timestamp: Date;
}

/**
 * Experiment results
 */
export interface ExperimentResults {
  experiment: string;
  variants: Record<string, {
    participants: number;
    conversions: number;
    conversionRate: number;
    confidence: number;
  }>;
  winner?: string;
  significance: number;
}

/**
 * A/B Testing Service
 * In-memory A/B testing framework
 */
export class ABTestingService {
  // Active experiments
  private static experiments = new Map<string, ExperimentConfig>();
  
  // Variant assignments
  private static assignments = new Map<string, VariantAssignment>();
  
  // Conversion events
  private static conversions: ConversionEvent[] = [];

  /**
   * Create or update experiment
   */
  static createExperiment(config: ExperimentConfig): void {
    // Validate config
    if (config.variants.length < 2) {
      throw new Error('Experiment must have at least 2 variants');
    }

    // Set default traffic split (50/50)
    if (!config.trafficSplit) {
      const split = 100 / config.variants.length;
      config.trafficSplit = {};
      for (const variant of config.variants) {
        config.trafficSplit[variant] = split;
      }
    }

    // Validate traffic split sums to 100
    const totalSplit = Object.values(config.trafficSplit).reduce((sum, val) => sum + val, 0);
    if (Math.abs(totalSplit - 100) > 0.01) {
      throw new Error('Traffic split must sum to 100%');
    }

    config.enabled = config.enabled !== false;
    this.experiments.set(config.name, config);

    logger.info('Experiment created', {
      name: config.name,
      variants: config.variants,
      trafficSplit: config.trafficSplit,
    });
  }

  /**
   * Get variant for user (consistent assignment)
   */
  static getVariant(
    experiment: string,
    userId: string
  ): string {
    // Check if already assigned
    const assignmentKey = `${experiment}:${userId}`;
    const existing = this.assignments.get(assignmentKey);
    if (existing) {
      return existing.variant;
    }

    // Get experiment config
    const experimentConfig = this.experiments.get(experiment);
    if (!experimentConfig || !experimentConfig.enabled) {
      // Return control variant if experiment not found
      return experimentConfig?.variants[0] || 'control';
    }

    // Check date range
    const now = new Date();
    if (experimentConfig.startDate && now < experimentConfig.startDate) {
      return experimentConfig.variants[0]; // Control before start
    }
    if (experimentConfig.endDate && now > experimentConfig.endDate) {
      return experimentConfig.variants[0]; // Control after end
    }

    // Consistent assignment based on userId hash
    const hash = this.hash(`${experiment}:${userId}`);
    const random = (hash % 10000) / 10000; // 0-1

    // Assign based on traffic split
    let cumulative = 0;
    for (const variant of experimentConfig.variants) {
      cumulative += (experimentConfig.trafficSplit![variant] || 0) / 100;
      if (random < cumulative) {
        // Assign variant
        const assignment: VariantAssignment = {
          experiment,
          variant,
          userId,
          assignedAt: new Date(),
        };
        this.assignments.set(assignmentKey, assignment);

        // Track assignment
        AnalyticsService.trackEvent('ab_test.assigned', {
          experiment,
          variant,
          userId,
        }, userId).catch(console.error);

        return variant;
      }
    }

    // Fallback to first variant
    return experimentConfig.variants[0];
  }

  /**
   * Track conversion
   */
  static async trackConversion(
    experiment: string,
    userId: string,
    conversion: string
  ): Promise<void> {
    const assignmentKey = `${experiment}:${userId}`;
    const assignment = this.assignments.get(assignmentKey);
    
    if (!assignment) {
      logger.warn('Conversion tracked for unassigned user', {
        experiment,
        userId,
        conversion,
      });
      return;
    }

    const conversionEvent: ConversionEvent = {
      experiment,
      variant: assignment.variant,
      userId,
      conversion,
      timestamp: new Date(),
    };

    this.conversions.push(conversionEvent);

    // Track in analytics
    await AnalyticsService.trackEvent('ab_test.conversion', {
      experiment,
      variant: assignment.variant,
      conversion,
      userId,
    }, userId);

    logger.debug('Conversion tracked', {
      experiment,
      variant: assignment.variant,
      conversion,
      userId,
    });
  }

  /**
   * Get experiment results
   */
  static getResults(experiment: string): ExperimentResults {
    const experimentConfig = this.experiments.get(experiment);
    if (!experimentConfig) {
      throw new Error(`Experiment not found: ${experiment}`);
    }

    // Get participants per variant
    const participants: Record<string, number> = {};
    for (const variant of experimentConfig.variants) {
      participants[variant] = 0;
    }

    for (const assignment of this.assignments.values()) {
      if (assignment.experiment === experiment) {
        participants[assignment.variant] = (participants[assignment.variant] || 0) + 1;
      }
    }

    // Get conversions per variant
    const conversions: Record<string, number> = {};
    for (const variant of experimentConfig.variants) {
      conversions[variant] = 0;
    }

    for (const conversion of this.conversions) {
      if (conversion.experiment === experiment) {
        conversions[conversion.variant] = (conversions[conversion.variant] || 0) + 1;
      }
    }

    // Calculate conversion rates
    const variantResults: Record<string, any> = {};
    for (const variant of experimentConfig.variants) {
      const participantCount = participants[variant] || 0;
      const conversionCount = conversions[variant] || 0;
      const conversionRate = participantCount > 0
        ? (conversionCount / participantCount) * 100
        : 0;

      // Calculate confidence (simplified)
      const confidence = this.calculateConfidence(participantCount, conversionCount);

      variantResults[variant] = {
        participants: participantCount,
        conversions: conversionCount,
        conversionRate,
        confidence,
      };
    }

    // Determine winner
    const winner = this.determineWinner(variantResults);
    const significance = this.calculateSignificance(variantResults);

    return {
      experiment,
      variants: variantResults,
      winner,
      significance,
    };
  }

  /**
   * Hash function for consistent assignment
   */
  private static hash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Calculate confidence interval (simplified)
   */
  private static calculateConfidence(participants: number, conversions: number): number {
    if (participants === 0) return 0;
    
    const p = conversions / participants;
    const n = participants;
    const z = 1.96; // 95% confidence
    
    const margin = z * Math.sqrt((p * (1 - p)) / n);
    return Math.min(100, Math.max(0, (1 - margin) * 100));
  }

  /**
   * Determine winner (highest conversion rate with sufficient confidence)
   */
  private static determineWinner(
    variantResults: Record<string, any>
  ): string | undefined {
    const variants = Object.entries(variantResults)
      .filter(([_, stats]) => stats.participants >= 100) // Minimum sample size
      .sort(([_, a], [__, b]) => b.conversionRate - a.conversionRate);

    if (variants.length === 0) return undefined;

    const [winner, winnerStats] = variants[0];
    if (winnerStats.confidence < 80) return undefined; // Not confident enough

    return winner;
  }

  /**
   * Calculate statistical significance (simplified)
   */
  private static calculateSignificance(
    variantResults: Record<string, any>
  ): number {
    // Simplified significance calculation
    // In production, use proper statistical tests (chi-square, etc.)
    const variants = Object.values(variantResults) as any[];
    if (variants.length < 2) return 0;

    const [control, treatment] = variants;
    if (!control || !treatment) return 0;

    // Simplified: compare conversion rates
    const diff = Math.abs(treatment.conversionRate - control.conversionRate);
    return Math.min(100, diff * 10); // Rough estimate
  }

  /**
   * Get all experiments
   */
  static getExperiments(): ExperimentConfig[] {
    return Array.from(this.experiments.values());
  }

  /**
   * Enable/disable experiment
   */
  static setExperimentEnabled(experiment: string, enabled: boolean): void {
    const config = this.experiments.get(experiment);
    if (config) {
      config.enabled = enabled;
      logger.info('Experiment enabled/disabled', { experiment, enabled });
    }
  }
}

