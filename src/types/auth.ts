/**
 * Authentication types
 */
export type UserRole = 'admin' | 'creator';

export interface AuthenticatedUser {
  id: string;
  userId: string;
  email?: string;
  role: UserRole;
}

