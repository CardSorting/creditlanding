# Testing Guide

## Overview

This guide covers testing strategies and examples for the queue system.

## Unit Testing

### Testing Job Processors

```typescript
import { MyJobProcessor } from './MyJobProcessor';
import { ServiceNames } from '../services/ServiceLocator';
import { ServiceLocator } from '../services/ServiceLocator';
import type { Job } from '../../types';

describe('MyJobProcessor', () => {
  let processor: MyJobProcessor;
  let mockService: jest.Mocked<MyServiceType>;
  
  beforeEach(() => {
    processor = new MyJobProcessor();
    mockService = {
      process: jest.fn().mockResolvedValue({ success: true }),
    } as any;
    
    ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
  });
  
  afterEach(() => {
    ServiceLocator.clear();
  });
  
  it('should process job successfully', async () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: { userId: 'user-1', action: 'test' },
    };
    
    await processor.process(job);
    
    expect(mockService.process).toHaveBeenCalledWith('user-1', 'test');
  });
  
  it('should handle validation errors', async () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: {}, // Missing required fields
    };
    
    await expect(processor.process(job)).rejects.toThrow();
  });
  
  it('should handle service errors', async () => {
    mockService.process.mockRejectedValue(new Error('Service error'));
    
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: { userId: 'user-1', action: 'test' },
    };
    
    await expect(processor.process(job)).rejects.toThrow();
  });
});
```

### Testing Validation

```typescript
import { JobValidator } from '../validation/JobValidator';
import type { Job } from '../../types';

describe('JobValidator', () => {
  it('should validate required fields', () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: {}, // Missing required fields
    };
    
    const config = {
      required: ['userId'],
    };
    
    expect(() => JobValidator.validate(job, config)).toThrow();
  });
  
  it('should validate field types', () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: { userId: 123 }, // Wrong type
    };
    
    const config = {
      rules: [JobValidator.fieldType('userId', 'string')],
    };
    
    expect(() => JobValidator.validate(job, config)).toThrow();
  });
});
```

### Testing Error Handling

```typescript
import { ErrorHandler } from '../errors/ErrorHandler';
import { ErrorCategory, ErrorSeverity } from '../errors/ErrorHandler';

describe('ErrorHandler', () => {
  it('should classify network errors', () => {
    const error = new Error('ECONNREFUSED');
    const classification = ErrorHandler.classify(error);
    
    expect(classification.category).toBe(ErrorCategory.NETWORK);
    expect(classification.retryable).toBe(true);
  });
  
  it('should classify validation errors', () => {
    const error = new JobValidationError('Invalid input', 'job-1');
    const classification = ErrorHandler.classify(error);
    
    expect(classification.category).toBe(ErrorCategory.VALIDATION);
    expect(classification.retryable).toBe(false);
  });
});
```

## Integration Testing

### Testing Queue Processing

```typescript
import { QueueManager } from '../../QueueManager';
import { MyJobProcessor } from './MyJobProcessor';

describe('Queue Integration', () => {
  let queue: InMemoryQueue;
  
  beforeEach(() => {
    QueueManager.initialize();
    queue = QueueManager.getQueue('test-queue', {
      concurrency: 1,
      maxAttempts: 1,
    });
    
    const processor = new MyJobProcessor();
    queue.process('test-processor', processor);
  });
  
  afterEach(async () => {
    await QueueManager.stopAll();
  });
  
  it('should process jobs', async () => {
    await queue.add('job-1', { userId: 'user-1' });
    
    // Wait for processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Assertions
  });
});
```

### Testing Service Initialization

```typescript
import { ServiceFactory } from '../services/ServiceFactory';
import { ServiceRegistrations } from '../services/ServiceRegistrations';

describe('Service Initialization', () => {
  beforeEach(() => {
    ServiceFactory.registerAll(ServiceRegistrations);
  });
  
  afterEach(() => {
    ServiceFactory.clear();
  });
  
  it('should initialize all services', async () => {
    await ServiceFactory.initializeAll();
    
    // Verify services are registered
    expect(ServiceLocator.has(ServiceNames.MY_SERVICE)).toBe(true);
  });
  
  it('should resolve dependencies', async () => {
    await ServiceFactory.initializeAll();
    
    // Verify dependent service is available
    const service = ServiceLocator.get(ServiceNames.DEPENDENT_SERVICE);
    expect(service).toBeDefined();
  });
});
```

## Mocking Strategies

### Mock Services

```typescript
// Create mock service
const mockService = {
  process: jest.fn().mockResolvedValue({ success: true }),
  validate: jest.fn().mockReturnValue(true),
} as any;

// Register mock
ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);

// Use in tests
expect(mockService.process).toHaveBeenCalled();
```

### Mock External Dependencies

```typescript
// Mock external API
jest.mock('../../../../external/api', () => ({
  ExternalAPI: {
    call: jest.fn().mockResolvedValue({ data: 'test' }),
  },
}));
```

## Test Utilities

### Test Helpers

```typescript
// test-utils.ts
export function createMockJob<T>(data: T): Job<T> {
  return {
    id: `job-${Date.now()}`,
    data,
  };
}

export function createMockService<T>(methods: Partial<T>): T {
  return methods as T;
}

export function waitForProcessing(timeout = 5000): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, timeout));
}
```

### Test Fixtures

```typescript
// fixtures.ts
export const mockOrderData = {
  orderId: 'order-123',
  userId: 'user-456',
  amount: 100,
};

export const mockJob = createMockJob(mockOrderData);
```

## Best Practices

### 1. Isolate Tests
✅ **Good**: Clear setup/teardown
```typescript
beforeEach(() => {
  // Setup
});

afterEach(() => {
  // Cleanup
});
```

❌ **Bad**: Shared state
```typescript
// Tests share state - can cause flaky tests
```

### 2. Mock External Dependencies
✅ **Good**: Mock services
```typescript
ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
```

❌ **Bad**: Use real services
```typescript
// Real service calls - slow, unreliable tests
```

### 3. Test Error Cases
✅ **Good**: Test error scenarios
```typescript
it('should handle errors', async () => {
  mockService.process.mockRejectedValue(new Error('Error'));
  await expect(processor.process(job)).rejects.toThrow();
});
```

❌ **Bad**: Only test happy path
```typescript
// Missing error case tests
```

### 4. Use Descriptive Test Names
✅ **Good**: Clear test names
```typescript
it('should process job with valid data', async () => { ... });
it('should throw validation error for missing userId', async () => { ... });
```

❌ **Bad**: Vague test names
```typescript
it('should work', async () => { ... });
```

## Coverage Goals

- **Unit Tests**: 80%+ coverage
- **Integration Tests**: Critical paths covered
- **Error Cases**: All error paths tested
- **Edge Cases**: Boundary conditions tested

## Continuous Integration

### Test Script

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

### CI Configuration

```yaml
# .github/workflows/test.yml
- name: Run tests
  run: npm test

- name: Check coverage
  run: npm run test:coverage
```

