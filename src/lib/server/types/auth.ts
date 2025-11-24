export type UserRole = 'admin' | 'creator' | 'user';

export interface AuthenticatedUser {
  id: string;
  userId: string; // Alias for id for backward compatibility
  email?: string;
  role: UserRole;
}
