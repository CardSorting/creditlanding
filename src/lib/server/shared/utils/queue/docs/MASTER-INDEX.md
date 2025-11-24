# Master Index

> **Complete navigation guide for all documentation**

---

## 🗺️ Documentation Map

```
docs/
├── README.md                    # Main entry point
├── 99-quick-reference.md        # Quick reference
│
├── 01-getting-started/          # 🚀 Getting Started
│   ├── README.md               # Quick start guide
│   └── core-concepts.md        # Essential concepts
│
├── 02-core/                     # 📚 Core Concepts
│   ├── README.md               # Core concepts index
│   ├── architecture.md         # System design
│   ├── service-registration.md # Service system
│   ├── job-processors.md       # Job processing
│   ├── error-handling.md       # Error management
│   ├── validation.md           # Data validation
│   ├── health-checks.md        # Service monitoring
│   └── configuration.md        # Queue configuration
│
├── 03-guides/                   # 🛠️ How-To Guides
│   ├── README.md               # Guides index
│   ├── creating-job-processor.md
│   ├── adding-service.md
│   ├── configuring-queues.md
│   ├── error-handling-patterns.md
│   └── testing-strategies.md
│
├── 04-reference/                # 📖 Reference
│   ├── README.md               # Reference index
│   ├── api-reference.md        # Complete API
│   ├── types.md                # TypeScript types
│   ├── configuration-options.md
│   └── service-names.md
│
├── 05-advanced/                 # 🎓 Advanced Topics
│   ├── README.md               # Advanced index
│   ├── patterns.md             # Advanced patterns
│   ├── performance.md         # Performance guide
│   ├── testing.md             # Advanced testing
│   └── extensions.md           # Custom extensions
│
└── 06-operations/               # 🔧 Operations
    ├── README.md               # Operations index
    ├── troubleshooting.md     # Common issues
    ├── monitoring.md          # Monitoring guide
    ├── migration.md           # Migration guide
    └── best-practices.md      # Best practices
```

---

## 🎯 Find by Role

### New Developer
**Start Here**: [Getting Started](./01-getting-started/README.md)

**Essential Reading**:
1. [Quick Start](./01-getting-started/README.md) - 5 minutes
2. [Core Concepts](./01-getting-started/core-concepts.md) - 15 minutes
3. [Creating a Job Processor](./03-guides/creating-job-processor.md) - 15 minutes
4. [Best Practices](./06-operations/best-practices.md) - 20 minutes

**Total Time**: ~1 hour to get productive

---

### Experienced Developer
**Start Here**: [Architecture](./02-core/architecture.md)

**Key Documents**:
- [Architecture](./02-core/architecture.md) - System design
- [Advanced Patterns](./05-advanced/patterns.md) - Advanced techniques
- [API Reference](./04-reference/api-reference.md) - Complete API
- [Performance](./05-advanced/performance.md) - Optimization

---

### Architect
**Start Here**: [Architecture](./02-core/architecture.md)

**Key Documents**:
- [Architecture](./02-core/architecture.md) - System design
- [Service Registration](./02-core/service-registration.md) - Service system
- [Configuration](./02-core/configuration.md) - Configuration system
- [Performance](./05-advanced/performance.md) - Scalability

---

### Maintainer
**Start Here**: [Service Registration](./02-core/service-registration.md)

**Key Documents**:
- [Service Registration](./02-core/service-registration.md) - Adding services
- [Job Processors](./02-core/job-processors.md) - Creating processors
- [Troubleshooting](./06-operations/troubleshooting.md) - Debugging
- [Migration Guide](./06-operations/migration.md) - Updating code

---

## 🔍 Find by Task

### I Want To...

| Task | Document | Time |
|------|----------|------|
| **Get started quickly** | [Getting Started](./01-getting-started/README.md) | 5 min |
| **Create a job processor** | [Creating Job Processor](./03-guides/creating-job-processor.md) | 15 min |
| **Add a service** | [Adding Service](./03-guides/adding-service.md) | 5 min |
| **Configure a queue** | [Configuring Queues](./03-guides/configuring-queues.md) | 10 min |
| **Handle errors** | [Error Handling](./02-core/error-handling.md) | 20 min |
| **Validate data** | [Validation](./02-core/validation.md) | 15 min |
| **Debug an issue** | [Troubleshooting](./06-operations/troubleshooting.md) | 10 min |
| **Optimize performance** | [Performance](./05-advanced/performance.md) | 30 min |
| **Write tests** | [Testing Strategies](./03-guides/testing-strategies.md) | 20 min |
| **Migrate code** | [Migration Guide](./06-operations/migration.md) | 30 min |

---

## 📖 Find by Topic

### Architecture & Design
- [Architecture Overview](./02-core/architecture.md) - System design
- [Design Patterns](./02-core/architecture.md#architecture-patterns) - Patterns used
- [Component Relationships](./02-core/architecture.md#component-relationships) - How components relate

### Services
- [Service Registration](./02-core/service-registration.md) - Registration system
- [Service Factory](./02-core/service-registration.md#service-factory) - Service creation
- [Service Locator](./02-core/service-registration.md#service-locator) - Service access
- [Adding a Service](./03-guides/adding-service.md) - Step-by-step

### Job Processing
- [Job Processors](./02-core/job-processors.md) - Processor patterns
- [Creating a Processor](./03-guides/creating-job-processor.md) - Step-by-step
- [BaseJobProcessor](./02-core/job-processors.md#basejobprocessor) - Base class

### Error Handling
- [Error Handling](./02-core/error-handling.md) - Error system
- [Error Classification](./02-core/error-handling.md#error-classification) - Error types
- [Error Patterns](./03-guides/error-handling-patterns.md) - Common patterns

### Validation
- [Validation](./02-core/validation.md) - Validation framework
- [Validation Rules](./02-core/validation.md#validation-rules) - Available rules
- [Custom Validation](./02-core/validation.md#advanced-patterns) - Custom rules

### Configuration
- [Configuration](./02-core/configuration.md) - Configuration system
- [Presets](./02-core/configuration.md#preset-configurations) - Available presets
- [Configuring Queues](./03-guides/configuring-queues.md) - Step-by-step

### Health & Monitoring
- [Health Checks](./02-core/health-checks.md) - Service monitoring
- [Monitoring](./06-operations/monitoring.md) - Observability
- [Troubleshooting](./06-operations/troubleshooting.md) - Debugging

### Advanced Topics
- [Advanced Patterns](./05-advanced/patterns.md) - Advanced techniques
- [Performance](./05-advanced/performance.md) - Optimization
- [Testing](./05-advanced/testing.md) - Testing strategies

---

## 🔗 Cross-References

### Related Topics

| Topic | Related Documents |
|-------|-------------------|
| **Services** | [Service Registration](./02-core/service-registration.md), [Adding Service](./03-guides/adding-service.md) |
| **Processors** | [Job Processors](./02-core/job-processors.md), [Creating Processor](./03-guides/creating-job-processor.md) |
| **Errors** | [Error Handling](./02-core/error-handling.md), [Error Patterns](./03-guides/error-handling-patterns.md) |
| **Validation** | [Validation](./02-core/validation.md), [Creating Processor](./03-guides/creating-job-processor.md#step-3-add-validation) |
| **Configuration** | [Configuration](./02-core/configuration.md), [Configuring Queues](./03-guides/configuring-queues.md) |

---

## 📊 Documentation Statistics

- **Total Documents**: 25+
- **Getting Started**: 2 documents
- **Core Concepts**: 7 documents
- **How-To Guides**: 5+ documents
- **Reference**: 4+ documents
- **Advanced**: 4 documents
- **Operations**: 4 documents

---

## 🚀 Quick Navigation

### Most Common Tasks
1. [Create Job Processor](./03-guides/creating-job-processor.md)
2. [Add Service](./03-guides/adding-service.md)
3. [Configure Queue](./03-guides/configuring-queues.md)
4. [Handle Errors](./02-core/error-handling.md)
5. [Debug Issues](./06-operations/troubleshooting.md)

### Most Referenced
1. [API Reference](./04-reference/api-reference.md)
2. [Best Practices](./06-operations/best-practices.md)
3. [Architecture](./02-core/architecture.md)
4. [Service Registration](./02-core/service-registration.md)
5. [Job Processors](./02-core/job-processors.md)

---

**Start Here**: [Getting Started](./01-getting-started/README.md) | [Quick Reference](./99-quick-reference.md)

