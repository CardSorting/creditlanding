import packageJson from '../../package.json';

const DEFAULT_API_URL = 'http://localhost:3000';
const APP_VERSION = import.meta.env.VITE_APP_VERSION || packageJson.version || 'dev';
const APP_NAME = import.meta.env.VITE_APP_NAME || 'galx-landing';
const REQUEST_TIMEOUT_MS = 15000;

const getToken = (): string | null => localStorage.getItem('auth_token');

const getStoredUser = (): { id: string; email?: string; role: string } | null => {
  const userStr = localStorage.getItem('auth_user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

const inferApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return envUrl.replace(/\/+$/, '');

  if (typeof window !== 'undefined') {
    const { origin, hostname, port } = window.location;
    // Local Vite dev server: assume backend on 3000 unless overridden
    if (hostname === 'localhost' && (port === '5173' || port === '4173')) {
      return DEFAULT_API_URL;
    }
    if (origin) return origin.replace(/\/+$/, '');
  }

  return DEFAULT_API_URL;
};

export const API_BASE_URL = inferApiBaseUrl();

const normalizeHeaders = (headers?: HeadersInit): Record<string, string> => {
  if (!headers) return {};
  if (headers instanceof Headers) {
    const normalized: Record<string, string> = {};
    headers.forEach((value, key) => {
      normalized[key] = value;
    });
    return normalized;
  }
  if (Array.isArray(headers)) {
    return headers.reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {} as Record<string, string>);
  }
  return { ...(headers as Record<string, string>) };
};

const createRequestId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

export class ApiError extends Error {
  status?: number;
  requestId?: string;
  details?: unknown;

  constructor(message: string, options?: { status?: number; requestId?: string; details?: unknown }) {
    super(message);
    this.name = 'ApiError';
    this.status = options?.status;
    this.requestId = options?.requestId;
    this.details = options?.details;
  }
}

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
  timeoutMs?: number;
  /**
   * Emit request/response lifecycle events to `window` (api:request/api:response/api:error)
   * Defaults to true in browsers; ignored in SSR.
   */
  emitEvents?: boolean;
}

/**
 * Make an API request with automatic authentication headers, timeouts, and correlation IDs.
 */
export const apiRequest = async <T = any>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> => {
  const baseUrl = API_BASE_URL;
  const url = endpoint.startsWith('http')
    ? endpoint
    : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const {
    skipAuth = false,
    headers,
    timeoutMs = REQUEST_TIMEOUT_MS,
    signal: callerSignal,
    ...fetchOptions
  } = options;

  const baseHeaders = normalizeHeaders(headers);

  // Prepare headers
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Client-Version': APP_VERSION,
    'X-Client-Name': APP_NAME,
    ...(baseHeaders as Record<string, string>),
  };

  // Preserve caller-provided request ID or generate one
  const requestId = baseHeaders['X-Request-ID'] || baseHeaders['x-request-id'] || createRequestId();
  requestHeaders['X-Request-ID'] = requestId;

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

  // Create abort controller to support both caller signal and timeout
  const controller = timeoutMs > 0 || callerSignal ? new AbortController() : null;
  if (controller && callerSignal) {
    if (callerSignal.aborted) {
      controller.abort(callerSignal.reason);
    } else {
      callerSignal.addEventListener(
        'abort',
        () => controller.abort((callerSignal as any).reason),
        { once: true }
      );
    }
  }

  const timeoutId =
    controller && timeoutMs > 0
      ? setTimeout(() => controller.abort('timeout'), timeoutMs)
      : null;

  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const emitEvents = options.emitEvents ?? typeof window !== 'undefined';
  const emit = (name: string, detail: Record<string, unknown>) => {
    if (!emitEvents || typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(name, { detail }));
  };

  emit('api:request', {
    url,
    method: fetchOptions.method || 'GET',
    requestId,
  });

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers: requestHeaders,
      signal: controller?.signal || callerSignal,
    });

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');
    const responseRequestId = response.headers.get('x-request-id') || requestId;

    let data: any;
    if (isJson) {
      data = await response.json().catch(() => undefined);
    } else {
      data = await response.text().catch(() => undefined);
    }

    if (!response.ok) {
      // Handle 401 Unauthorized - token might be invalid
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }

      const message =
        (data && (data.message || data.error)) ||
        `API error: ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;

      emit('api:error', {
        url,
        method: fetchOptions.method || 'GET',
        status: response.status,
        requestId: responseRequestId,
        durationMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt,
      });

      throw new ApiError(message, {
        status: response.status,
        requestId: responseRequestId,
        details: data,
      });
    }

    // Handle non-JSON responses
    if (!isJson) {
      return data as any;
    }

    // Handle standardized API response format
    if (data && data.success !== undefined) {
      const payload = data.data ?? data;
      emit('api:response', {
        url,
        method: fetchOptions.method || 'GET',
        status: response.status,
        requestId: responseRequestId,
        durationMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt,
      });
      return payload;
    }

    emit('api:response', {
      url,
      method: fetchOptions.method || 'GET',
      status: response.status,
      requestId: responseRequestId,
      durationMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt,
    });

    return data as T;
  } catch (error: any) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    if (error?.name === 'AbortError' || error === 'timeout') {
      throw new ApiError('Request timed out while contacting the backend', {
        status: 408,
        requestId,
      });
    }

    emit('api:error', {
      url,
      method: fetchOptions.method || 'GET',
      status: error?.status,
      requestId,
      durationMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt,
    });

    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error) {
      throw new ApiError(`Network request failed: ${error.message}`, { requestId });
    }

    throw new ApiError('Network request failed: unable to reach backend', { requestId });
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
 * PATCH request helper
 */
export const apiPatch = <T = any>(
  endpoint: string,
  data?: any,
  options?: ApiRequestOptions
): Promise<T> => {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'PATCH',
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
