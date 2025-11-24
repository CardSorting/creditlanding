# Documentation Structure

> **Complete guide to the documentation organization**

---

## 📁 Directory Structure

```
docs/
│
├── README.md                    # 🏠 Main entry point
├── MASTER-INDEX.md              # 📑 Complete navigation
├── 99-quick-reference.md        # ⚡ Quick reference
│
├── 01-getting-started/          # 🚀 Getting Started
│   ├── README.md               # Quick start (5 min)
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
│   └── configuration.md       # Queue configuration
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
│   ├── types.md               # TypeScript types
│   ├── configuration-options.md
│   └── service-names.md
│
├── 05-advanced/                 # 🎓 Advanced Topics
│   ├── README.md               # Advanced index
│   ├── patterns.md            # Advanced patterns
│   ├── performance.md         # Performance guide
│   ├── testing.md            # Advanced testing
│   └── extensions.md          # Custom extensions
│
└── 06-operations/               # 🔧 Operations
    ├── README.md              # Operations index
    ├── troubleshooting.md     # Common issues
    ├── monitoring.md         # Monitoring guide
    ├── migration.md          # Migration guide
    └── best-practices.md     # Best practices
```

---

## 📋 Document Organization Principles

### 1. Hierarchical Structure
- **Top-level**: Main categories (getting-started, core, guides, etc.)
- **Sub-levels**: Specific topics within categories
- **Index files**: README.md in each directory for navigation

### 2. Consistent Format
Every document includes:
- ✅ **Title** with description
- ✅ **Table of Contents** (📋)
- ✅ **Overview** section
- ✅ **Main Content** with clear sections
- ✅ **Related Documentation** links
- ✅ **Next Steps** navigation

### 3. Navigation
- **Breadcrumbs**: Clear path to document
- **Cross-references**: Links to related docs
- **Next Steps**: Suggested reading order
- **Quick Links**: Common tasks and patterns

### 4. Scanability
- **Icons**: Visual indicators (🚀, 📚, 🛠️, etc.)
- **Tables**: Quick reference tables
- **Code Blocks**: Syntax-highlighted examples
- **Callouts**: ✅ DO / ❌ DON'T patterns

---

## 🎯 Navigation Patterns

### By Role

| Role | Entry Point | Key Documents |
|------|-------------|---------------|
| **New Developer** | [Getting Started](./01-getting-started/README.md) | Quick start, Core concepts |
| **Experienced Developer** | [Architecture](./02-core/architecture.md) | Architecture, Advanced patterns |
| **Architect** | [Architecture](./02-core/architecture.md) | Architecture, Performance |
| **Maintainer** | [Service Registration](./02-core/service-registration.md) | Service registration, Troubleshooting |

### By Task

| Task | Document | Location |
|------|----------|----------|
| Create processor | [Creating Job Processor](./03-guides/creating-job-processor.md) | 03-guides/ |
| Add service | [Adding Service](./03-guides/adding-service.md) | 03-guides/ |
| Configure queue | [Configuring Queues](./03-guides/configuring-queues.md) | 03-guides/ |
| Handle errors | [Error Handling](./02-core/error-handling.md) | 02-core/ |
| Debug issue | [Troubleshooting](./06-operations/troubleshooting.md) | 06-operations/ |

### By Topic

| Topic | Documents | Location |
|-------|-----------|----------|
| **Services** | Service Registration, Adding Service | 02-core/, 03-guides/ |
| **Jobs** | Job Processors, Creating Processor | 02-core/, 03-guides/ |
| **Errors** | Error Handling, Error Patterns | 02-core/, 03-guides/ |
| **Validation** | Validation | 02-core/ |
| **Configuration** | Configuration, Configuring Queues | 02-core/, 03-guides/ |

---

## 📖 Document Structure Template

Every document follows this structure:

```markdown
# Document Title

> **Brief description**

---

## 📋 Table of Contents

- [Section 1](#section-1)
- [Section 2](#section-2)
- [Related Documentation](#related-documentation)

---

## Section 1

Content...

---

## Related Documentation

- [Related Doc 1](./path/to/doc.md)
- [Related Doc 2](./path/to/doc.md)

---

**Next Steps**: [Next Doc](./path/to/next.md) | [Related Doc](./path/to/related.md)
```

---

## 🔍 Finding Information

### Quick Lookup

1. **Know the topic?** → Check relevant directory
2. **Need step-by-step?** → Check 03-guides/
3. **Need API details?** → Check 04-reference/
4. **Need advanced techniques?** → Check 05-advanced/
5. **Having issues?** → Check 06-operations/

### Search Strategy

1. **Start with README.md** - Overview and navigation
2. **Check MASTER-INDEX.md** - Complete navigation
3. **Use 99-quick-reference.md** - Common tasks
4. **Browse by directory** - Logical grouping

---

## ✨ Key Features

### Visual Hierarchy
- **Icons** for quick identification
- **Tables** for structured information
- **Code blocks** for examples
- **Callouts** for best practices

### Cross-References
- **Related Documentation** sections
- **Next Steps** navigation
- **Internal links** throughout

### Consistency
- **Same structure** across documents
- **Same format** for code examples
- **Same navigation** patterns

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

## 🔄 Maintenance

### When to Update

1. **New Feature Added** → Update relevant docs
2. **API Changed** → Update API reference
3. **Pattern Changed** → Update best practices
4. **Issue Found** → Update troubleshooting

### How to Update

1. **Find relevant document** using structure
2. **Update content** following format
3. **Update cross-references** if needed
4. **Update index** if new document added

---

**Navigation**: [Master Index](./MASTER-INDEX.md) | [Quick Reference](./99-quick-reference.md) | [Getting Started](./01-getting-started/README.md)

