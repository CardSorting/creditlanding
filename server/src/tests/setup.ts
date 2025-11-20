/**
 * Test setup and configuration
 */

// Mock environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '3000';
process.env.API_VERSION = '1.0.0';

// Mock logger to avoid console noise in tests
jest.mock('../../shared/utils/logger', () => ({
  default: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  },
}));

// Global test timeout
jest.setTimeout(10000);

