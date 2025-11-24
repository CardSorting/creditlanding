# Validation Framework

## Overview

The validation framework provides type-safe, runtime validation for job data. It ensures data correctness before job processing begins, catching errors early and providing clear validation messages.

## JobValidator

### Location
`jobs/validation/JobValidator.ts`

### Purpose
- Type-safe validation
- Runtime type checking
- Range validation
- Custom validation rules
- Early error detection

## Basic Usage

### In Job Processor

```typescript
import { JobValidator, type ValidatorConfig } from '../validation/JobValidator';

export class MyJobProcessor extends BaseJobProcessor<MyJobData> {
  protected getValidationConfig(): ValidatorConfig<MyJobData> {
    return {
      required: ['userId', 'orderId'],
      rules: [
        JobValidator.fieldType('userId', 'string'),
        JobValidator.fieldType('orderId', 'string'),
      ],
    };
  }
}
```

### Automatic Validation

Validation runs automatically in `BaseJobProcessor.process()`:

```typescript
// In BaseJobProcessor
const validationConfig = this.getValidationConfig();
if (validationConfig) {
  JobValidator.validate(job, validationConfig);
  // Throws JobValidationError if validation fails
}
```

## Validation Rules

### Field Type Validation

```typescript
JobValidator.fieldType('userId', 'string')
JobValidator.fieldType('amount', 'number')
JobValidator.fieldType('isActive', 'boolean')
JobValidator.fieldType('metadata', 'object')
JobValidator.fieldType('items', 'array')
```

### String Length Validation

```typescript
// Minimum length
JobValidator.stringLength('userId', 1) // At least 1 character

// Maximum length
JobValidator.stringLength('description', undefined, 500) // At most 500 characters

// Range
JobValidator.stringLength('name', 1, 100) // Between 1 and 100 characters
```

### Numeric Range Validation

```typescript
// Minimum value
JobValidator.numericRange('amount', 0) // At least 0

// Maximum value
JobValidator.numericRange('percentage', undefined, 100) // At most 100

// Range
JobValidator.numericRange('age', 18, 120) // Between 18 and 120
```

### Custom Validation

```typescript
JobValidator.custom(
  (data) => data.userId.startsWith('user-'),
  'userId must start with "user-"'
)

JobValidator.custom(
  (data, job) => data.orderId.length === 36,
  'orderId must be 36 characters (UUID)'
)
```

## Complete Example

```typescript
export class OrderJobProcessor extends BaseJobProcessor<OrderJobData> {
  protected getValidationConfig(): ValidatorConfig<OrderJobData> {
    return {
      required: ['orderId', 'userId', 'amount'],
      rules: [
        // Type validation
        JobValidator.fieldType('orderId', 'string'),
        JobValidator.fieldType('userId', 'string'),
        JobValidator.fieldType('amount', 'number'),
        JobValidator.fieldType('items', 'array'),
        
        // String validation
        JobValidator.stringLength('orderId', 1, 100),
        JobValidator.stringLength('userId', 1, 100),
        
        // Numeric validation
        JobValidator.numericRange('amount', 0, 1000000),
        
        // Custom validation
        JobValidator.custom(
          (data) => data.orderId.startsWith('order-'),
          'orderId must start with "order-"'
        ),
        JobValidator.custom(
          (data) => Array.isArray(data.items) && data.items.length > 0,
          'items must be a non-empty array'
        ),
      ],
    };
  }
}
```

## Validation Result

### Interface
```typescript
interface ValidationResult {
  valid: boolean;
  errors: string[];
}
```

### Usage
```typescript
const result = JobValidator.validate(job, config);

if (!result.valid) {
  console.log(result.errors); // Array of error messages
}
```

## Error Handling

### JobValidationError

Validation failures throw `JobValidationError`:

```typescript
// Automatically thrown by JobValidator.validate()
throw new JobValidationError(
  'Job validation failed: userId is required; amount must be positive',
  job.id
);
```

### Non-Retryable

`JobValidationError` is **non-retryable** by default:

```typescript
// In BaseJobProcessor.shouldRetryOnError()
if (error instanceof JobValidationError) {
  return false; // Don't retry validation errors
}
```

## Best Practices

### 1. Validate Early
✅ **Good**: Validation in getValidationConfig()
```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  return {
    required: ['userId'],
    rules: [JobValidator.fieldType('userId', 'string')],
  };
}
```

❌ **Bad**: Manual validation in executeJob()
```typescript
protected async executeJob(context: JobExecutionContext<MyJobData>): Promise<void> {
  if (!context.job.data.userId) {
    throw new Error('userId required'); // Too late
  }
}
```

### 2. Use Type-Safe Rules
✅ **Good**: Type-safe field access
```typescript
JobValidator.fieldType('userId', 'string')
```

❌ **Bad**: String literals
```typescript
// No type safety
if (typeof data['userId'] !== 'string') { ... }
```

### 3. Provide Clear Messages
✅ **Good**: Descriptive error messages
```typescript
JobValidator.custom(
  (data) => data.amount > 0,
  'amount must be greater than 0'
)
```

❌ **Bad**: Vague messages
```typescript
JobValidator.custom(
  (data) => data.amount > 0,
  'Invalid'
)
```

### 4. Validate All Required Fields
✅ **Good**: Complete validation
```typescript
required: ['userId', 'orderId', 'amount'],
rules: [
  JobValidator.fieldType('userId', 'string'),
  JobValidator.fieldType('orderId', 'string'),
  JobValidator.fieldType('amount', 'number'),
]
```

❌ **Bad**: Incomplete validation
```typescript
required: ['userId', 'orderId'], // Missing amount
```

## Advanced Patterns

### Conditional Validation
```typescript
protected getValidationConfig(): ValidatorConfig<MyJobData> {
  const rules: ValidationRule<MyJobData>[] = [
    JobValidator.fieldType('type', 'string'),
  ];
  
  // Add conditional rules
  if (this.shouldValidateAmount()) {
    rules.push(JobValidator.numericRange('amount', 0));
  }
  
  return {
    required: ['type'],
    rules,
  };
}
```

### Nested Validation
```typescript
// Validate nested objects
JobValidator.custom(
  (data) => {
    if (!data.address) return false;
    return data.address.street && data.address.city;
  },
  'address must have street and city'
)
```

### Array Validation
```typescript
JobValidator.custom(
  (data) => {
    if (!Array.isArray(data.items)) return false;
    return data.items.every(item => item.id && item.quantity > 0);
  },
  'items must be an array with valid items'
)
```

## Testing

### Unit Testing
```typescript
describe('JobValidator', () => {
  it('should validate required fields', () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: {}, // Missing required fields
    };
    
    const config: ValidatorConfig<MyJobData> = {
      required: ['userId'],
    };
    
    expect(() => JobValidator.validate(job, config)).toThrow(JobValidationError);
  });
  
  it('should validate field types', () => {
    const job: Job<MyJobData> = {
      id: 'job-1',
      data: { userId: 123 }, // Wrong type
    };
    
    const config: ValidatorConfig<MyJobData> = {
      rules: [JobValidator.fieldType('userId', 'string')],
    };
    
    expect(() => JobValidator.validate(job, config)).toThrow(JobValidationError);
  });
});
```

## Performance

### Validation Overhead
- **Type checks**: O(1) per field
- **String length**: O(1) per field
- **Numeric range**: O(1) per field
- **Custom rules**: Depends on implementation

### Best Practices
- Validate early (before processing)
- Keep custom rules simple
- Cache validation results if needed
- Don't validate in hot paths

## Integration with Error Handling

### Automatic Classification
Validation errors are automatically classified:

```typescript
// In ErrorHandler.classify()
if (error instanceof JobValidationError) {
  return {
    category: ErrorCategory.VALIDATION,
    severity: ErrorSeverity.MEDIUM,
    retryable: false,
    // ...
  };
}
```

### Error Messages
Validation errors include all validation failures:

```typescript
// Multiple errors combined
'Job validation failed: userId is required; amount must be positive; items must be an array'
```

## Common Validation Patterns

### Email Validation
```typescript
JobValidator.custom(
  (data) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email),
  'email must be a valid email address'
)
```

### UUID Validation
```typescript
JobValidator.custom(
  (data) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.id),
  'id must be a valid UUID'
)
```

### Enum Validation
```typescript
JobValidator.custom(
  (data) => ['pending', 'processing', 'completed'].includes(data.status),
  'status must be one of: pending, processing, completed'
)
```

