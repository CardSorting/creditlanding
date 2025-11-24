# Testing Strategies

> **Comprehensive guide to testing job processors**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Unit Testing](#unit-testing)
- [Integration Testing](#integration-testing)
- [Mocking Services](#mocking-services)
- [Test Utilities](#test-utilities)
- [Best Practices](#best-practices)
- [Related Documentation](#related-documentation)

---

## Overview

This guide covers testing strategies for job processors, services, and the queue system.

---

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
});
```

---

## Mocking Services

### Mock Service

```typescript
const mockService = {
  process: jest.fn().mockResolvedValue({ success: true }),
  validate: jest.fn().mockReturnValue(true),
} as any;

ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
```

---

## Best Practices

### ✅ DO: Mock Services

```typescript
ServiceLocator.register(ServiceNames.MY_SERVICE, mockService);
```

### ❌ DON'T: Use Real Services

```typescript
// Bad: Real service calls
const service = await import('path/to/service');
```

---

## Related Documentation

- **[Advanced Testing](../05-advanced/testing.md)** - Advanced testing
- **[Job Processors](../02-core/job-processors.md)** - Processor patterns

---

**Next Steps**: [Advanced Testing](../05-advanced/testing.md) | [Job Processors](../02-core/job-processors.md)

