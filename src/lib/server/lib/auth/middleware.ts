/**
 * Stack Auth Middleware Helpers
 * 
 * Convenient middleware functions for protecting routes
 */

import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError, ForbiddenError } from '../../shared/errors';
import { getAuthUser, requireAuth, requireRole, requireAdmin, requireCreator } from './index';
import { AuthenticatedUser, UserRole } from '../../types/auth';

/**
 * Middleware to require authentication
 * Throws 401 if not authenticated
 */
export const requireAuthMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await requireAuth(req);
    next();
  } catch (error: any) {
    next(new UnauthorizedError(error.message || 'Authentication required'));
  }
};

/**
 * Middleware to require specific role
 * Throws 403 if user doesn't have required role
 */
export const requireRoleMiddleware = (role: UserRole) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      await requireRole(req, role);
      next();
    } catch (error: any) {
      if (error.status === 401) {
        next(new UnauthorizedError(error.message || 'Authentication required'));
      } else {
        next(new ForbiddenError(error.message || `Role '${role}' required`));
      }
    }
  };
};

/**
 * Middleware to require admin role
 */
export const requireAdminMiddleware = requireRoleMiddleware('admin');

/**
 * Middleware to require creator role
 */
export const requireCreatorMiddleware = requireRoleMiddleware('creator');

/**
 * Optional auth middleware - attaches user if available but doesn't require it
 */
export const optionalAuthMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await getAuthUser(req);
    if (user) {
      req.user = user;
    }
    next();
  } catch (error) {
    // Ignore auth errors for optional auth
    next();
  }
};

/**
 * User-friendly authentication middleware for avatar routes
 * Returns a graceful error response with helpful guidance
 * Uses 200 status code for better UX (frontend can handle gracefully)
 */
export const requireAuthMiddlewareFriendly = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await requireAuth(req);
    next();
  } catch (error: any) {
    // Return a user-friendly error response with 200 status for graceful handling
    // Frontend can check success: false to handle the error appropriately
    const response = {
      success: false,
      error: 'AUTHENTICATION_REQUIRED',
      message: 'Please sign in to use the avatar generation service. Create an account or sign in to continue.',
      timestamp: new Date().toISOString(),
      details: {
        action: 'sign_in_required',
        helpText: 'You need to be signed in to generate avatars. Please sign in or create an account to continue.',
        redirectTo: '/signin',
        statusCode: 401, // Include original status code for reference
      },
    };
    res.status(200).json(response);
  }
};

