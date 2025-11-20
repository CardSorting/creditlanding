export type UserRole = 'admin' | 'creator';

export interface AuthenticatedUser {
  id: string;
  email?: string;
  role: UserRole;
}
