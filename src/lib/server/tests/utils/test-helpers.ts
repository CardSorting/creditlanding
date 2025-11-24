/**
 * Test utilities and helpers
 */

import { Request, Response } from 'express';
import { AuthenticatedUser } from '../../types/auth';

/**
 * Create a mock Express Request
 */
export function createMockRequest(overrides: Partial<Request> = {}): Partial<Request> {
  return {
    body: {},
    query: {},
    params: {},
    headers: {},
    user: undefined,
    ...overrides,
  } as Partial<Request>;
}

/**
 * Create a mock Express Response
 */
export function createMockResponse(): Partial<Response> {
  const res: Partial<Response> = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    setHeader: jest.fn().mockReturnThis(),
  };
  return res;
}

/**
 * Create a mock authenticated user
 */
export function createMockUser(overrides: Partial<AuthenticatedUser> = {}): AuthenticatedUser {
  return {
    id: 'test-user-id',
    userId: 'test-user-id',
    role: 'user',
    email: 'test@example.com',
    ...overrides,
  };
}

/**
 * Create a mock admin user
 */
export function createMockAdmin(): AuthenticatedUser {
  return createMockUser({ role: 'admin' });
}

/**
 * Create a mock creator user
 */
export function createMockCreator(): AuthenticatedUser {
  return createMockUser({ role: 'creator' });
}

/**
 * Wait for async operations to complete
 */
export async function waitFor(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mock logger for tests
 */
export const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

