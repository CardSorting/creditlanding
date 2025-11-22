# Documentation Style Guide

Guidelines for writing and organizing documentation in this project.

## 📝 Writing Principles

### Clarity
- Use clear, concise language
- Avoid jargon when possible
- Define technical terms on first use
- Use examples to illustrate concepts

### Structure
- Start with an overview
- Use headings to organize content
- Break long sections into smaller parts
- Use lists for multiple items

### Consistency
- Follow naming conventions
- Use consistent formatting
- Maintain consistent structure across similar documents
- Use standard terminology

## 📁 File Organization

### Directory Structure
```
docs/
├── [topic]/              # Topic-based organization
│   ├── README.md         # Always include index
│   └── [specific-files]  # Related documentation
```

### File Naming Conventions

#### Implementation Files
- Format: `DOMAIN_FEATURE_DESCRIPTION.md`
- Use `UPPER_SNAKE_CASE`
- Include domain prefix (e.g., `AVATAR_`, `CREDITS_`, `NFT_`)
- Examples:
  - `AVATAR_MARKETPLACE_ENHANCEMENTS.md`
  - `CREDITS_CENTRALIZATION.md`
  - `NFT_METADATA_IMPLEMENTATION.md`

#### Guide Files
- Format: `feature-guide.md` or `topic-guide.md`
- Use `kebab-case`
- Examples:
  - `quick-start.md`
  - `migration-guide.md`
  - `api-reference.md`

#### Index Files
- Always named `README.md`
- Located in each major directory
- Provides navigation and overview

#### Summary Files
- Format: `FEATURE_SUMMARY.md` or `TOPIC_SUMMARY.md`
- Use `UPPER_SNAKE_CASE`
- Place in appropriate domain directory

## 📋 Document Structure

### Standard Document Template

```markdown
# Document Title

Brief description of what this document covers.

## Overview

High-level overview of the topic.

## Key Concepts

Important concepts or principles.

## Detailed Content

Main content organized with headings.

## Examples

Code examples or use cases.

## Related Documentation

Links to related docs.

## References

External resources if applicable.
```

### Required Sections

#### Every Document Should Have:
1. **Title** - Clear, descriptive title
2. **Overview** - Brief description
3. **Main Content** - Organized with headings
4. **Related Documentation** - Links to related docs

#### Optional Sections:
- **Examples** - Code examples or use cases
- **Troubleshooting** - Common issues and solutions
- **Best Practices** - Recommended approaches
- **References** - External resources

## 🎨 Formatting Guidelines

### Headings
- Use `#` for main title (H1)
- Use `##` for major sections (H2)
- Use `###` for subsections (H3)
- Use `####` for sub-subsections (H4)
- Maintain consistent heading hierarchy

### Code Blocks
- Use language-specific code fences
- Include context and explanation
- Keep examples concise and relevant

```typescript
// Good: Clear example with context
// Get user credits
const credits = await creditService.getUserCredits(userId);
```

### Lists
- Use ordered lists for sequential steps
- Use unordered lists for related items
- Keep items parallel in structure

### Links
- Use descriptive link text
- Prefer relative paths for internal links
- Include full URLs for external links
- Verify all links work

### Tables
- Use tables for structured data
- Include headers
- Keep tables readable

## 🔗 Cross-References

### Internal Links
- Always use relative paths
- Link to specific sections when relevant
- Update links when files move

### Link Format
```markdown
[Link Text](./path/to/file.md)
[Link Text](./path/to/file.md#section)
```

### Related Documentation Section
Every document should include:
```markdown
## Related Documentation

- [Related Topic](./path/to/related.md)
- [Parent Section](../README.md)
- [Cross-Reference Guide](../CROSS_REFERENCES.md)
```

## 📊 Visual Elements

### Diagrams
- Use ASCII art for simple diagrams
- Use code blocks for complex diagrams
- Include descriptions

### Icons/Emojis
- Use consistently
- Don't overuse
- Use for visual organization (✅, 🚧, 📋)

### Status Indicators
- ✅ Complete
- 🚧 In Progress
- 📋 Planned
- ⚠️ Deprecated

## 🎯 Content Guidelines

### Getting Started Guides
- Start with prerequisites
- Provide step-by-step instructions
- Include verification steps
- Link to detailed documentation

### Implementation Guides
- Include architecture overview
- Provide code examples
- Document configuration
- Include troubleshooting

### API Documentation
- Document all endpoints
- Include request/response examples
- Document error cases
- Include authentication requirements

### Troubleshooting Guides
- Organize by problem type
- Provide clear solutions
- Include prevention tips
- Link to related docs

## 📚 Index Files (README.md)

### Required Sections
1. **Overview** - What this section covers
2. **Quick Links** - Important documents
3. **Structure** - Directory organization
4. **Related Documentation** - Links to other sections

### Optional Sections
- **Getting Started** - Quick start guide
- **Key Concepts** - Important concepts
- **Examples** - Usage examples
- **Troubleshooting** - Common issues

## ✅ Quality Checklist

Before submitting documentation:

- [ ] Clear, descriptive title
- [ ] Overview section included
- [ ] Proper heading hierarchy
- [ ] Code examples (if applicable)
- [ ] Related documentation links
- [ ] All links verified
- [ ] Consistent formatting
- [ ] No broken links
- [ ] Spelling and grammar checked
- [ ] Follows naming conventions

## 🔄 Maintenance

### When to Update Documentation
- When features change
- When APIs change
- When processes change
- When bugs are fixed
- When new features are added

### Documentation Review
- Review quarterly
- Update outdated information
- Remove deprecated content
- Consolidate redundant docs

## 📖 Examples

### Good Documentation
```markdown
# Avatar Marketplace Enhancements

## Overview

This document describes the enhancements made to the avatar marketplace
feature, including new filtering options and improved search functionality.

## Key Features

- Advanced filtering
- Improved search
- Better performance

## Implementation

### Database Changes
[Details...]

### API Changes
[Details...]

## Related Documentation

- [Avatar Domain](../avatar/README.md)
- [Marketplace API](./api-reference.md)
```

### Poor Documentation
```markdown
# Avatar Stuff

Some changes were made. Here's what happened.
[No structure, no links, no context]
```

## 🔗 Related Documentation

- [Main Documentation Index](./README.md)
- [Documentation Map](./DOCUMENTATION_MAP.md)
- [Getting Started Flow](./GETTING_STARTED_FLOW.md)

---

**Follow these guidelines to maintain consistency and quality across all documentation.**

