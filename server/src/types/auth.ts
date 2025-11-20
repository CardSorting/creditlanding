export type UserRole = 'admin' | 'creator' | 'user';

export interface AuthenticatedUser {
  id: string;
  email?: string;
  role: UserRole;
}
