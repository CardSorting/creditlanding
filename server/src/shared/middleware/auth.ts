import { Request, Response, NextFunction } from 'express';
import { BadRequestError, ForbiddenError, UnauthorizedError } from '../errors';
import { UserRole, AuthenticatedUser } from '../../types/auth';
import { getUserFromRequest } from '../../infrastructure/auth/stackServerApp';

const validRoles: UserRole[] = ['admin', 'creator'];

const parseRole = (role?: string): UserRole | undefined => {
  if (!role) return undefined;
  const normalized = role.toLowerCase() as UserRole;
  return validRoles.includes(normalized) ? normalized : undefined;
};

/**
 * Attach authenticated user context from Stack Auth.
 * 
 * Stack Auth tokens are extracted from:
 *  - Authorization: Bearer <token> header (preferred)
 *  - Cookies (automatic via Stack Auth tokenStore)
 * 
 * This middleware requires Stack Auth to be properly configured.
 * If no valid token is found, req.user will be undefined.
 */
export const attachAuthenticatedUser = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get user from Stack Auth
    const stackUser = await getUserFromRequest(req);
    if (stackUser) {
      req.user = stackUser;
    }
    // If no user found, req.user remains undefined
    // Routes can check req.user to determine if authentication is required

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Require one of the allowed roles.
 */
export const requireRoles = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }

    next();
  };
};

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
