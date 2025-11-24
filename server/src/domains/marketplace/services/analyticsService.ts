/**
 * Advanced Analytics Service
 * 
 * Comprehensive analytics platform for marketplace operations.
 * Tracks events, metrics, and user behavior.
 */

import logger from '../../../shared/utils/logger';
import { MarketplaceMessageQueue } from './messageQueue';

/**
 * Analytics event
 */
export interface AnalyticsEvent {
  event: string;
  userId?: string;
  properties: Record<string, any>;
  timestamp: Date;
}

/**
 * Key metrics
 */
export interface KeyMetrics {
  totalListings: number;
  totalPurchases: number;
  revenue: number;
  averageListingPrice: number;
  conversionRate: number;
  topSellers: Array<{ sellerId: string; sales: number; revenue: number }>;
  topListings: Array<{ listingId: string; sales: number; revenue: number }>;
}

/**
 * User behavior analysis
 */
export interface UserBehaviorAnalysis {
  purchaseHistory: Array<{
    listingId: string;
    amount: number;
    timestamp: Date;
  }>;
  browsingPatterns: {
    totalViews: number;
    averageSessionDuration: number;
    favoriteCategories: string[];
  };
  preferences: {
    averagePriceRange: { min: number; max: number };
    preferredTags: string[];
    preferredSellers: string[];
  };
  lifetimeValue: number;
}

/**
 * Analytics Service
 * In-memory analytics with event tracking
 */
export class AnalyticsService {
  // In-memory event store
  private static events: AnalyticsEvent[] = [];
  private static maxEvents = 10000; // Keep last 10k events

  /**
   * Track an analytics event
   */
  static async trackEvent(
    event: string,
    properties: Record<string, any> = {},
    userId?: string
  ): Promise<void> {
    const analyticsEvent: AnalyticsEvent = {
      event,
      userId,
      properties,
      timestamp: new Date(),
    };

    // Store event
    this.events.push(analyticsEvent);
    
    // Cleanup old events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    // Publish to message queue for async processing
    await MarketplaceMessageQueue.publishAnalyticsEvent(event, properties);

    logger.debug('Analytics event tracked', {
      event,
      userId,
      propertiesCount: Object.keys(properties).length,
    });
  }

  /**
   * Track purchase event
   */
  static async trackPurchase(
    purchaseId: string,
    listingId: string,
    buyerId: string,
    sellerId: string,
    amount: number
  ): Promise<void> {
    await this.trackEvent('purchase.completed', {
      purchaseId,
      listingId,
      buyerId,
      sellerId,
      amount,
    }, buyerId);
  }

  /**
   * Track listing view
   */
  static async trackListingView(
    listingId: string,
    userId?: string
  ): Promise<void> {
    await this.trackEvent('listing.viewed', {
      listingId,
    }, userId);
  }

  /**
   * Track listing creation
   */
  static async trackListingCreation(
    listingId: string,
    sellerId: string,
    priceCredits: number
  ): Promise<void> {
    await this.trackEvent('listing.created', {
      listingId,
      sellerId,
      priceCredits,
    }, sellerId);
  }

  /**
   * Get key metrics for date range
   */
  static async getKeyMetrics(
    startDate: Date,
    endDate: Date
  ): Promise<KeyMetrics> {
    // Filter events by date range
    const filteredEvents = this.events.filter(
      e => e.timestamp >= startDate && e.timestamp <= endDate
    );

    // Calculate metrics
    const purchases = filteredEvents.filter(e => e.event === 'purchase.completed');
    const listings = filteredEvents.filter(e => e.event === 'listing.created');

    const totalPurchases = purchases.length;
    const totalListings = listings.length;
    
    const revenue = purchases.reduce((sum, e) => sum + (e.properties.amount || 0), 0);
    const averageListingPrice = listings.length > 0
      ? listings.reduce((sum, e) => sum + (e.properties.priceCredits || 0), 0) / listings.length
      : 0;

    // Calculate conversion rate (simplified)
    const views = filteredEvents.filter(e => e.event === 'listing.viewed').length;
    const conversionRate = views > 0 ? (totalPurchases / views) * 100 : 0;

    // Top sellers (simplified)
    const sellerMap = new Map<string, { sales: number; revenue: number }>();
    for (const purchase of purchases) {
      const sellerId = purchase.properties.sellerId;
      if (sellerId) {
        const existing = sellerMap.get(sellerId) || { sales: 0, revenue: 0 };
        existing.sales++;
        existing.revenue += purchase.properties.amount || 0;
        sellerMap.set(sellerId, existing);
      }
    }
    const topSellers = Array.from(sellerMap.entries())
      .map(([sellerId, stats]) => ({ sellerId, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Top listings (simplified)
    const listingMap = new Map<string, { sales: number; revenue: number }>();
    for (const purchase of purchases) {
      const listingId = purchase.properties.listingId;
      if (listingId) {
        const existing = listingMap.get(listingId) || { sales: 0, revenue: 0 };
        existing.sales++;
        existing.revenue += purchase.properties.amount || 0;
        listingMap.set(listingId, existing);
      }
    }
    const topListings = Array.from(listingMap.entries())
      .map(([listingId, stats]) => ({ listingId, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    return {
      totalListings,
      totalPurchases,
      revenue,
      averageListingPrice,
      conversionRate,
      topSellers,
      topListings,
    };
  }

  /**
   * Analyze user behavior
   */
  static async analyzeUserBehavior(userId: string): Promise<UserBehaviorAnalysis> {
    const userEvents = this.events.filter(e => e.userId === userId);

    // Purchase history
    const purchases = userEvents
      .filter(e => e.event === 'purchase.completed')
      .map(e => ({
        listingId: e.properties.listingId,
        amount: e.properties.amount || 0,
        timestamp: e.timestamp,
      }));

    // Browsing patterns
    const views = userEvents.filter(e => e.event === 'listing.viewed');
    const totalViews = views.length;
    
    // Calculate average session duration (simplified)
    const sessions = this.groupIntoSessions(userEvents);
    const averageSessionDuration = sessions.length > 0
      ? sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length
      : 0;

    // Preferences
    const purchaseAmounts = purchases.map(p => p.amount);
    const averagePriceRange = purchaseAmounts.length > 0
      ? {
          min: Math.min(...purchaseAmounts),
          max: Math.max(...purchaseAmounts),
        }
      : { min: 0, max: 0 };

    // Lifetime value
    const lifetimeValue = purchases.reduce((sum, p) => sum + p.amount, 0);

    return {
      purchaseHistory: purchases,
      browsingPatterns: {
        totalViews,
        averageSessionDuration,
        favoriteCategories: [], // TODO: Calculate from tags
      },
      preferences: {
        averagePriceRange,
        preferredTags: [], // TODO: Calculate from purchases
        preferredSellers: [], // TODO: Calculate from purchases
      },
      lifetimeValue,
    };
  }

  /**
   * Group events into sessions
   */
  private static groupIntoSessions(events: AnalyticsEvent[]): Array<{ duration: number }> {
    // Simplified session grouping (30 minute inactivity = new session)
    const sessions: Array<{ duration: number }> = [];
    let currentSession: AnalyticsEvent[] = [];
    let lastEventTime: Date | null = null;

    for (const event of events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())) {
      if (!lastEventTime || (event.timestamp.getTime() - lastEventTime.getTime()) > 30 * 60 * 1000) {
        // New session
        if (currentSession.length > 0) {
          const duration = currentSession[currentSession.length - 1].timestamp.getTime() -
            currentSession[0].timestamp.getTime();
          sessions.push({ duration });
        }
        currentSession = [event];
      } else {
        currentSession.push(event);
      }
      lastEventTime = event.timestamp;
    }

    // Add last session
    if (currentSession.length > 0) {
      const duration = currentSession[currentSession.length - 1].timestamp.getTime() -
        currentSession[0].timestamp.getTime();
      sessions.push({ duration });
    }

    return sessions;
  }

  /**
   * Get event statistics
   */
  static getStats(): {
    totalEvents: number;
    eventTypes: Record<string, number>;
    dateRange: { start: Date; end: Date };
  } {
    const eventTypes: Record<string, number> = {};
    for (const event of this.events) {
      eventTypes[event.event] = (eventTypes[event.event] || 0) + 1;
    }

    const timestamps = this.events.map(e => e.timestamp.getTime());
    return {
      totalEvents: this.events.length,
      eventTypes,
      dateRange: {
        start: timestamps.length > 0 ? new Date(Math.min(...timestamps)) : new Date(),
        end: timestamps.length > 0 ? new Date(Math.max(...timestamps)) : new Date(),
      },
    };
  }
}

