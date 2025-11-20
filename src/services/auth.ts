import { apiGet, apiPost, ApiError } from '../utils/api';

/**
 * Authentication service for handling signup, signin, and token management
 */

export interface User {
  id: string;
  email: string;
  username?: string;
  fullName?: string;
  role: 'admin' | 'creator';
}

export interface SignUpRequest {
  email: string;
  password: string;
  username: string;
  fullName: string;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

const persistAuth = (authData: AuthResponse) => {
  if (authData.token) {
    localStorage.setItem('auth_token', authData.token);
    localStorage.setItem('auth_user', JSON.stringify(authData.user));
  }
};

const interpretAuthError = (error: unknown, customMessages?: Partial<Record<number, string>>): Error => {
  if (error instanceof ApiError) {
    const serverMessage =
      (typeof error.details === 'object' && error.details && (error.details as any).message) ||
      (typeof error.details === 'object' && error.details && (error.details as any).error);
    const statusMessage = (error.status && customMessages?.[error.status]) || null;

    if (statusMessage) {
      return new Error(statusMessage);
    }

    if (error.status === 429) {
      return new Error('Too many requests. Please wait a moment and retry.');
    }
    if (error.status === 401) {
      return new Error('Invalid credentials. Please check your email and password.');
    }
    if (error.status === 403) {
      return new Error('Account is disabled. Please contact support.');
    }
    if (error.status && error.status >= 500) {
      return new Error('Server error. Please try again shortly.');
    }

    return new Error(serverMessage || error.message);
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error('Unexpected authentication error. Please try again.');
};

/**
 * Sign up a new user
 */
export const signUp = async (data: SignUpRequest): Promise<AuthResponse> => {
  try {
    const authData = await apiPost<AuthResponse>('/api/auth/signup', data, {
      skipAuth: true,
      timeoutMs: 20000,
    });

    persistAuth(authData);
    return authData;
  } catch (error) {
    throw interpretAuthError(error, {
      409: 'An account with this email or username already exists.',
      400: 'Invalid input. Please check your information.',
    });
  }
};

/**
 * Sign in an existing user
 */
export const signIn = async (data: SignInRequest): Promise<AuthResponse> => {
  try {
    const authData = await apiPost<AuthResponse>('/api/auth/signin', data, {
      skipAuth: true,
      timeoutMs: 20000,
    });

    persistAuth(authData);
    return authData;
  } catch (error) {
    throw interpretAuthError(error, {
      429: 'Too many sign-in attempts. Please wait a moment and try again.',
      401: 'Invalid email or password.',
      403: 'Account is disabled. Please contact support.',
    });
  }
};

/**
 * Sign out the current user
 */
export const signOut = async (): Promise<void> => {
  const token = getToken();

  // Clear local storage first
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');

  // Call backend signout if token exists
  if (token) {
    try {
      await apiPost('/api/auth/signout', undefined, {
        skipAuth: true,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      // Ignore backend errors during signout - we've already cleared local storage
      console.warn('Failed to call signout endpoint:', error);
    }
  }
};

/**
 * Get the current user profile
 */
export const getCurrentUser = async (): Promise<User | null> => {
  const token = getToken();

  if (!token) {
    return null;
  }

  try {
    const user = await apiGet<User>('/api/auth/me');
    if (user) {
      localStorage.setItem('auth_user', JSON.stringify(user));
    }
    return user || null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearAuth();
      return null;
    }
    console.error('Failed to get current user:', error);
    return null;
  }
};

/**
 * Get stored authentication token
 */
export const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

/**
 * Get stored user from localStorage
 */
export const getStoredUser = (): User | null => {
  const userStr = localStorage.getItem('auth_user');
  if (!userStr) return null;

  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
};

/**
 * Clear all authentication data
 */
export const clearAuth = (): void => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!getToken();
};
