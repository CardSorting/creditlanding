# Queue System Documentation

> **Comprehensive technical documentation for the modernized in-memory queue system**

---

## 🚀 Quick Start

**New to the system?** Start here:
- **[Getting Started Guide](./01-getting-started/README.md)** - 5-minute quick start
- **[Quick Reference](./99-quick-reference.md)** - Common tasks at a glance

---

## 📚 Documentation Structure

### 01. Getting Started
**Start here if you're new to the system**

- **[Quick Start Guide](./01-getting-started/README.md)** - Get up and running in 5 minutes
- **[Core Concepts](./01-getting-started/core-concepts.md)** - Essential concepts overview
- **[Installation & Setup](./01-getting-started/setup.md)** - Setup instructions

### 02. Core Concepts
**Understanding the system architecture**

- **[Architecture Overview](./02-core/architecture.md)** - System design and patterns
- **[Service Registration](./02-core/service-registration.md)** - Service locator system
- **[Job Processors](./02-core/job-processors.md)** - Job processing patterns
- **[Error Handling](./02-core/error-handling.md)** - Centralized error system
- **[Validation](./02-core/validation.md)** - Job data validation
- **[Health Checks](./02-core/health-checks.md)** - Service monitoring
- **[Configuration](./02-core/configuration.md)** - Queue configuration

### 03. How-To Guides
**Step-by-step guides for common tasks**

- **[Creating a Job Processor](./03-guides/creating-job-processor.md)** - Step-by-step guide
- **[Adding a Service](./03-guides/adding-service.md)** - Service registration guide
- **[Configuring Queues](./03-guides/configuring-queues.md)** - Configuration guide
- **[Error Handling Patterns](./03-guides/error-handling-patterns.md)** - Error handling guide
- **[Testing Strategies](./03-guides/testing-strategies.md)** - Testing guide

### 04. Reference
**Complete API and technical reference**

- **[API Reference](./04-reference/api-reference.md)** - Complete API documentation
- **[Type Definitions](./04-reference/types.md)** - TypeScript types
- **[Configuration Options](./04-reference/configuration-options.md)** - All configuration options
- **[Service Names](./04-reference/service-names.md)** - Service name constants

### 05. Advanced Topics
**Advanced patterns and optimization**

- **[Advanced Patterns](./05-advanced/patterns.md)** - Advanced usage patterns
- **[Performance Optimization](./05-advanced/performance.md)** - Performance guide
- **[Testing Advanced](./05-advanced/testing.md)** - Advanced testing
- **[Custom Extensions](./05-advanced/extensions.md)** - Extending the system

### 06. Operations
**Running and maintaining the system**

- **[Troubleshooting](./06-operations/troubleshooting.md)** - Common issues and solutions
- **[Monitoring](./06-operations/monitoring.md)** - Monitoring and observability
- **[Migration Guide](./06-operations/migration.md)** - Migrating from old patterns
- **[Best Practices](./06-operations/best-practices.md)** - Industry best practices

---

## 🎯 Find What You Need

### By Role

| Role | Start Here | Key Documents |
|------|-----------|---------------|
| **New Developer** | [Getting Started](./01-getting-started/README.md) | [Job Processors](./02-core/job-processors.md), [Best Practices](./06-operations/best-practices.md) |
| **Experienced Developer** | [Architecture](./02-core/architecture.md) | [Advanced Patterns](./05-advanced/patterns.md), [API Reference](./04-reference/api-reference.md) |
| **Architect** | [Architecture](./02-core/architecture.md) | [Performance](./05-advanced/performance.md), [Configuration](./02-core/configuration.md) |
| **Maintainer** | [Service Registration](./02-core/service-registration.md) | [Troubleshooting](./06-operations/troubleshooting.md), [Migration](./06-operations/migration.md) |

### By Task

| Task | Document |
|------|----------|
| **Add a new service** | [Adding a Service](./03-guides/adding-service.md) |
| **Create a job processor** | [Creating a Job Processor](./03-guides/creating-job-processor.md) |
| **Configure a queue** | [Configuring Queues](./03-guides/configuring-queues.md) |
| **Handle errors** | [Error Handling](./02-core/error-handling.md) |
| **Debug an issue** | [Troubleshooting](./06-operations/troubleshooting.md) |
| **Optimize performance** | [Performance](./05-advanced/performance.md) |
| **Write tests** | [Testing Strategies](./03-guides/testing-strategies.md) |

---

## ✨ Key Features

| Feature | Description | Documentation |
|---------|-------------|---------------|
| **Declarative Config** | Zero-boilerplate service registration | [Service Registration](./02-core/service-registration.md) |
| **Type Safety** | Full TypeScript support | [Types](./04-reference/types.md) |
| **Error Handling** | Intelligent error classification | [Error Handling](./02-core/error-handling.md) |
| **Validation** | Runtime validation framework | [Validation](./02-core/validation.md) |
| **Health Checks** | Automatic service monitoring | [Health Checks](./02-core/health-checks.md) |
| **Configuration** | Fluent builder API | [Configuration](./02-core/configuration.md) |

---

## 📖 Document Conventions

### Icons
- 🚀 **Quick Start** - Get started quickly
- 📚 **Core Concept** - Fundamental knowledge
- 🛠️ **How-To** - Step-by-step guide
- 📖 **Reference** - API and technical details
- 🎓 **Advanced** - Advanced topics
- 🔧 **Operations** - Running and maintaining

### Code Examples
All code examples include:
- ✅ Type annotations
- ✅ Error handling
- ✅ Best practices
- ✅ Comments where needed

---

## 🔄 Version

**Current Version**: Modernized Queue System v2.0

**Features**:
- Service Factory pattern
- Declarative service registration
- Centralized error handling
- Job validation framework
- Health check system
- Configuration builder

---

## 🤝 Contributing

When updating documentation:
1. Follow the structure and conventions
2. Update the relevant section
3. Add examples for new features
4. Update cross-references
5. Keep the index current

---

## 📞 Support

- **Issues**: Check [Troubleshooting](./06-operations/troubleshooting.md)
- **Questions**: Review [Best Practices](./06-operations/best-practices.md)
- **API**: See [API Reference](./04-reference/api-reference.md)
