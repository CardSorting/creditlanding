/**
 * Centralized Stack Auth Module for Backend
 * 
 * This is the single entry point for all Stack Auth functionality in the backend.
 * Import everything auth-related from here.
 */

// Re-export Stack Server App
export { stackServerApp, getUserFromRequest } from '../../infrastructure/auth/stackServerApp';

// Re-export middleware helpers
export {
  requireAuthMiddleware,
  requireRoleMiddleware,
  requireAdminMiddleware,
  requireCreatorMiddleware,
  optionalAuthMiddleware,
} from './middleware';

// Re-export types
export type { AuthenticatedUser, UserRole } from '../../types/auth';

// Auth utilities
import { Request } from 'express';
import { AuthenticatedUser, UserRole } from '../../types/auth';
import { getUserFromRequest as getStackUser } from '../../infrastructure/auth/stackServerApp';

/**
 * Get authenticated user from request
 * Returns null if not authenticated
 */
export async function getAuthUser(req: Request): Promise<AuthenticatedUser | null> {
  return getStackUser(req);
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth(req: Request): Promise<AuthenticatedUser> {
  const user = await getAuthUser(req);
  if (!user) {
    const error = new Error('Authentication required');
    (error as any).status = 401;
    throw error;
  }
  return user;
}

/**
 * Check if user has specific role
 */
export function hasRole(user: AuthenticatedUser | null, role: UserRole): boolean {
  return user?.role === role;
}

/**
 * Require specific role - throws if user doesn't have role
 */
export async function requireRole(req: Request, role: UserRole): Promise<AuthenticatedUser> {
  const user = await requireAuth(req);
  if (!hasRole(user, role)) {
    const error = new Error(`Role '${role}' required`);
    (error as any).status = 403;
    throw error;
  }
  return user;
}

/**
 * Check if user is admin
 */
export function isAdmin(user: AuthenticatedUser | null): boolean {
  return hasRole(user, 'admin');
}

/**
 * Check if user is creator
 */
export function isCreator(user: AuthenticatedUser | null): boolean {
  return hasRole(user, 'creator');
}

/**
 * Require admin role
 */
export async function requireAdmin(req: Request): Promise<AuthenticatedUser> {
  return requireRole(req, 'admin');
}

/**
 * Require creator role
 */
export async function requireCreator(req: Request): Promise<AuthenticatedUser> {
  return requireRole(req, 'creator');
}

