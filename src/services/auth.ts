/**
 * Authentication service for handling signup, signin, and token management
 */

const getApiUrl = (): string => {
  return import.meta.env.VITE_API_URL || 'http://localhost:3000';
};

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

/**
 * Sign up a new user
 */
export const signUp = async (data: SignUpRequest): Promise<AuthResponse> => {
  const apiUrl = getApiUrl();
  const endpoint = `${apiUrl}/api/auth/signup`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const status = response.status;
      
      // Handle specific HTTP status codes
      if (status === 429) {
        throw new Error('Too many requests. Please wait a moment and try again.');
      } else if (status === 409) {
        throw new Error(errorData.message || 'An account with this email or username already exists.');
      } else if (status === 400) {
        throw new Error(errorData.message || errorData.error || 'Invalid input. Please check your information.');
      } else if (status === 401) {
        throw new Error(errorData.message || 'Invalid credentials.');
      } else if (status >= 500) {
        throw new Error('Server error. Please try again later.');
      }
      
      throw new Error(
        errorData.message || errorData.error || `Sign up failed: ${status}`
      );
    }

    const apiResponse = await response.json();

    // Handle standardized API response format
    if (!apiResponse.success || !apiResponse.data) {
      throw new Error(
        apiResponse.message || 'Failed to sign up'
      );
    }

    const authData = apiResponse.data as AuthResponse;

    // Store token and user info
    if (authData.token) {
      localStorage.setItem('auth_token', authData.token);
      localStorage.setItem('auth_user', JSON.stringify(authData.user));
    }

    return authData;
  } catch (error: any) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to sign up. Please try again.');
  }
};

/**
 * Sign in an existing user
 */
export const signIn = async (data: SignInRequest): Promise<AuthResponse> => {
  const apiUrl = getApiUrl();
  const endpoint = `${apiUrl}/api/auth/signin`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const status = response.status;
      
      // Handle specific HTTP status codes
      if (status === 429) {
        throw new Error('Too many sign-in attempts. Please wait a moment and try again.');
      } else if (status === 401) {
        throw new Error(errorData.message || 'Invalid email or password.');
      } else if (status === 403) {
        throw new Error(errorData.message || 'Account is disabled. Please contact support.');
      } else if (status >= 500) {
        throw new Error('Server error. Please try again later.');
      }
      
      throw new Error(
        errorData.message || errorData.error || `Sign in failed: ${status}`
      );
    }

    const apiResponse = await response.json();

    // Handle standardized API response format
    if (!apiResponse.success || !apiResponse.data) {
      throw new Error(
        apiResponse.message || 'Failed to sign in'
      );
    }

    const authData = apiResponse.data as AuthResponse;

    // Store token and user info
    if (authData.token) {
      localStorage.setItem('auth_token', authData.token);
      localStorage.setItem('auth_user', JSON.stringify(authData.user));
    }

    return authData;
  } catch (error: any) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to sign in. Please try again.');
  }
};

/**
 * Sign out the current user
 */
export const signOut = async (): Promise<void> => {
  const apiUrl = getApiUrl();
  const token = getToken();

  // Clear local storage first
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');

  // Call backend signout if token exists
  if (token) {
    try {
      const endpoint = `${apiUrl}/api/auth/signout`;
      await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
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
  const apiUrl = getApiUrl();
  const token = getToken();

  if (!token) {
    return null;
  }

  try {
    const endpoint = `${apiUrl}/api/auth/me`;
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // Token might be invalid, clear it
      if (response.status === 401) {
        clearAuth();
      }
      return null;
    }

    const apiResponse = await response.json();

    if (apiResponse.success && apiResponse.data) {
      const user = apiResponse.data as User;
      // Update stored user
      localStorage.setItem('auth_user', JSON.stringify(user));
      return user;
    }

    return null;
  } catch (error) {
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

