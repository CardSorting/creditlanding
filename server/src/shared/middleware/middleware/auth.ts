import { Request, Response, NextFunction } from 'express';
import { BadRequestError, ForbiddenError, UnauthorizedError } from '../../../shared/errors';
import { UserRole, AuthenticatedUser } from '../../../types/auth';
import { TokenVerifier } from '../../../shared/utils/tokenVerifier';

const validRoles: UserRole[] = ['admin', 'creator'];

const parseRole = (role?: string): UserRole | undefined => {
  if (!role) return undefined;
  const normalized = role.toLowerCase() as UserRole;
  return validRoles.includes(normalized) ? normalized : undefined;
};

/**
 * Attach authenticated user context from headers.
 * Expected headers from frontend:
 *  - x-user-id
 *  - x-user-role (admin|creator)
 *  - x-user-email (optional)
 */
export const attachAuthenticatedUser = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  // Prefer verified token if available
  const tokenUser = TokenVerifier.getUserFromRequest(req);
  if (tokenUser) {
    req.user = tokenUser;
    return next();
  }

  const role = parseRole(req.header('x-user-role') || undefined);
  const userId = req.header('x-user-id') || undefined;
  const email = req.header('x-user-email') || undefined;

  if (req.header('x-user-role') && !role) {
    throw new BadRequestError('Invalid role supplied');
  }

  if (role && !userId) {
    throw new BadRequestError('User ID header is required when providing a role');
  }

  if (role && userId) {
    const user: AuthenticatedUser = { id: userId, userId, role, ...(email && { email }) };
    req.user = user;
  }

  next();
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
