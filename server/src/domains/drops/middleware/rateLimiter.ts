/**
 * Drop Rate Limiter Middleware
 * Provides rate limiting for drop-related endpoints
 */

import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';

/**
 * Rate limiter for drop purchases
 * Prevents abuse and ensures fair access
 */
export const dropPurchaseLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 purchases per 15 minutes
  message: {
    error: 'Too many drop purchases',
    message: 'You have exceeded the maximum number of drop purchases. Please try again later.',
    retryAfter: 15 * 60, // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req: Request) => {
    // Skip rate limiting for admin users (if you have admin check)
    return false; // Implement admin check if needed
  },
});

/**
 * Rate limiter for drop queries (upcoming, live, etc.)
 * Prevents excessive API calls
 */
export const dropQueryLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the maximum number of requests. Please try again later.',
    retryAfter: 60, // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for rarity calculations
 * Expensive operation - limit to prevent abuse
 */
export const rarityCalculationLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20, // 20 calculations per 5 minutes
  message: {
    error: 'Too many rarity calculations',
    message: 'You have exceeded the maximum number of rarity calculations. Please try again later.',
    retryAfter: 5 * 60, // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for trait generation
 * Expensive operation - limit to prevent abuse
 */
export const traitGenerationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 generations per hour
  message: {
    error: 'Too many trait generations',
    message: 'You have exceeded the maximum number of trait generations. Please try again later.',
    retryAfter: 60 * 60, // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for collection queries
 * Moderate rate limit for user collection endpoints
 */
export const collectionQueryLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  message: {
    error: 'Too many collection queries',
    message: 'You have exceeded the maximum number of collection queries. Please try again later.',
    retryAfter: 60, // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

