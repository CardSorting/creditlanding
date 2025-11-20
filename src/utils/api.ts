/**
 * API client utility with automatic auth header injection
 */

const getApiUrl = (): string => {
  return import.meta.env.VITE_API_URL || 'http://localhost:3000';
};

const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

const getStoredUser = (): { id: string; email?: string; role: string } | null => {
  const userStr = localStorage.getItem('auth_user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
}

/**
 * Make an API request with automatic authentication headers
 */
export const apiRequest = async <T = any>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> => {
  const apiUrl = getApiUrl();
  const url = endpoint.startsWith('http') ? endpoint : `${apiUrl}${endpoint}`;
  
  const { skipAuth = false, headers = {}, ...fetchOptions } = options;

  // Prepare headers
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  // Add authentication if not skipped
  if (!skipAuth) {
    const token = getToken();
    const user = getStoredUser();

    // Prefer Bearer token if available
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }

    // Fallback to header-based auth if no token but user exists
    if (!token && user) {
      requestHeaders['x-user-id'] = user.id;
      if (user.role) {
        requestHeaders['x-user-role'] = user.role;
      }
      if (user.email) {
        requestHeaders['x-user-email'] = user.email;
      }
    }
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers: requestHeaders,
    });

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.text() as any;
    }

    const data = await response.json();

    if (!response.ok) {
      // Handle 401 Unauthorized - token might be invalid
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        // Trigger auth state update if needed
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }

      throw new Error(
        data.message || data.error || `API error: ${response.status}`
      );
    }

    // Handle standardized API response format
    if (data.success !== undefined) {
      return data.data ?? data;
    }

    return data;
  } catch (error: any) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('API request failed');
  }
};

/**
 * GET request helper
 */
export const apiGet = <T = any>(
  endpoint: string,
  options?: ApiRequestOptions
): Promise<T> => {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'GET',
  });
};

/**
 * POST request helper
 */
export const apiPost = <T = any>(
  endpoint: string,
  data?: any,
  options?: ApiRequestOptions
): Promise<T> => {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
};

/**
 * PUT request helper
 */
export const apiPut = <T = any>(
  endpoint: string,
  data?: any,
  options?: ApiRequestOptions
): Promise<T> => {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
};

/**
 * DELETE request helper
 */
export const apiDelete = <T = any>(
  endpoint: string,
  options?: ApiRequestOptions
): Promise<T> => {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'DELETE',
  });
};

