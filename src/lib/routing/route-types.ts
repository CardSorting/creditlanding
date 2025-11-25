/**
 * Route Types
 *
 * Centralized type definitions for routing system.
 * Provides type safety and consistency across the routing infrastructure.
 */

import type { Metadata } from 'next';
import type { RouteSegmentConfig } from '@/types/next';

/**
 * Route protection configuration
 */
export type RouteProtection = {
  requireAuth?: boolean;
  requireRole?: 'admin' | 'creator';
};

/**
 * Route segment configuration
 */
export type RouteConfig = {
  dynamic?: RouteSegmentConfig['dynamic'];
  revalidate?: RouteSegmentConfig['revalidate'];
  fetchCache?: RouteSegmentConfig['fetchCache'];
  dynamicParams?: boolean;
};

/**
 * Route guard result
 */
export interface RouteGuardResult {
  allowed: boolean;
  redirect?: string;
  reason?: string;
}

/**
 * Route guard context
 */
export interface RouteGuardContext {
  isAuthenticated: boolean;
  userRole?: 'admin' | 'creator' | 'user';
  currentPath: string;
  route: RouteDefinition;
}

/**
 * Route definition (re-exported from config for consistency)
 */
export type RouteDefinition = {
  /** Route path (relative to app directory) */
  path: string;
  /** Component import path (relative to pages directory) */
  component: string;
  /** Metadata configuration */
  metadata: Metadata | (() => Metadata | Promise<Metadata>);
  /** Route segment config */
  config?: RouteConfig;
  /** Protection requirements */
  protection?: RouteProtection;
  /** Whether this is a client component */
  client?: boolean;
  /** Additional props to pass to component */
  props?: Record<string, unknown>;
};

/**
 * Route state
 */
export interface RouteState {
  currentRoute: RouteDefinition | null;
  previousRoute: RouteDefinition | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Route event types (for Saga-like event handling)
 */
export enum RouteEventType {
  ROUTE_ENTER = 'ROUTE_ENTER',
  ROUTE_LEAVE = 'ROUTE_LEAVE',
  ROUTE_ERROR = 'ROUTE_ERROR',
  AUTH_CHECK = 'AUTH_CHECK',
  PERMISSION_CHECK = 'PERMISSION_CHECK',
  ROUTE_LOADING = 'ROUTE_LOADING',
  ROUTE_LOADED = 'ROUTE_LOADED',
}

/**
 * Next function for middleware chain
 */
export type NextFunction = () => Promise<void> | void;

/**
 * Route event
 */
export interface RouteEvent {
  type: RouteEventType;
  route: RouteDefinition;
  timestamp: number;
  payload?: Record<string, unknown>;
}

/**
 * Route validation error
 */
export class RouteValidationError extends Error {
  constructor(
    public route: RouteDefinition,
    message: string,
    public field?: string
  ) {
    super(`Route validation error for ${route.path}: ${message}`);
    this.name = 'RouteValidationError';
  }
}
