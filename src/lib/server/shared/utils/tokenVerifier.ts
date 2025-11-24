import jwt from 'jsonwebtoken';
import { Request } from 'express';
import { config } from '../../infrastructure/config';
import { AuthenticatedUser, UserRole } from '../../types/auth';
import logger from './logger';

interface TokenClaims {
  sub?: string;
  email?: string;
  role?: string;
}

const parseRole = (role?: string): UserRole | undefined => {
  if (!role) return undefined;
  const normalized = role.toLowerCase() as UserRole;
  return ['admin', 'creator'].includes(normalized) ? normalized : undefined;
};

export class TokenVerifier {
  /**
   * Attempt to verify a bearer token using the Neon Auth server secret.
   * Returns user context if valid, otherwise undefined.
   */
  static getUserFromRequest(req: Request): AuthenticatedUser | undefined {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;

    const token = authHeader.split(' ')[1];
    if (!config.neonAuth.secretServerKey) {
      logger.warn('Auth token provided but STACK_SECRET_SERVER_KEY is not set');
      return undefined;
    }

    try {
      const decoded = jwt.verify(token, config.neonAuth.secretServerKey) as TokenClaims;
      const role = parseRole(decoded.role);
      const id = decoded.sub;

      if (!id || !role) {
        logger.warn('Token missing required claims', { hasSub: Boolean(id), hasRole: Boolean(role) });
        return undefined;
      }

      return {
        id,
        userId: id, // Alias for backward compatibility
        email: decoded.email,
        role,
      };
    } catch (error: any) {
      logger.warn('Auth token verification failed', { message: error?.message });
      return undefined;
    }
  }
}

export default TokenVerifier;
