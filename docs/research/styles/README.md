# Avatar Style Documentation

## Overview

This directory contains style-specific trait documentation organized using a factory pattern with separation of concerns. Each art style has its own directory with style-specific trait prompts and documentation.

## Architecture

The trait system uses a factory pattern with a fluent builder API:

- **Base Structure**: Defined in `BASE_TRAITS.md`
- **Factory Pattern**: Explained in `STYLE_FACTORY_PATTERN.md`
- **Implementation**: Guide in `STYLE_FACTORY_IMPLEMENTATION.md`
- **Builder Pattern**: Fluent API for trait creation - `STYLE_TRAIT_SET_BUILDER.md`
- **Style Directories**: Each style has its own directory with trait files

## Style Directories

| Style | Directory | Description |
|-------|-----------|-------------|
| **Cyberpunk** | [cyberpunk/](./cyberpunk/) | Sharp, angular, neon, digital |
| **Watercolor** | [watercolor/](./watercolor/) | Soft, flowing, organic, pastel |
| **Pixel Art** | [pixel-art/](./pixel-art/) | Blocky, 8-bit, retro, limited palette |
| **Anime** | [anime/](./anime/) | Stylized, vibrant, expressive |
| **Oil Painting** | [oil-painting/](./oil-painting/) | Textured, dramatic, classical |
| **3D Render** | [3d-render/](./3d-render/) | Volumetric, soft lighting, Pixar-like |
| **Pencil Sketch** | [pencil-sketch/](./pencil-sketch/) | Monochrome, hand-drawn, sketchy |
| **Pop Art** | [pop-art/](./pop-art/) | Bold, graphic, high contrast |

## Directory Structure

Each style directory contains:

```
[style-name]/
├── README.md (style overview and characteristics)
├── background-traits.md
├── eyes-traits.md
├── expressions-traits.md
├── clothing-traits.md
├── accessories-traits.md
└── special-effects-traits.md
```

## Usage

### Getting Style-Specific Traits

1. Navigate to the style directory
2. Open the relevant trait file (e.g., `eyes-traits.md`)
3. Find the trait you want
4. Use the prompt with Nano Banana Pro

### Factory Pattern Usage

```typescript
import { StyleFactory } from './styles';

// Initialize
StyleFactory.initialize();

// Get factory
const factory = StyleFactory.create('cyberpunk');

// Get trait prompt
const prompt = factory.generateTraitPrompt('eyes', 'laser-eyes');
```

## Benefits

1. **Separation of Concerns**: Each style is independent
2. **Maintainability**: Easy to update individual styles
3. **Scalability**: Simple to add new styles
4. **Consistency**: Standardized structure
5. **Documentation**: Self-contained style docs

## Related Documentation

- [Base Trait Structure](./BASE_TRAITS.md)
- [Factory Pattern Overview](./STYLE_FACTORY_PATTERN.md)
- [Factory Implementation Guide](./STYLE_FACTORY_IMPLEMENTATION.md)
- [Style Trait Set Builder](./STYLE_TRAIT_SET_BUILDER.md) - Fluent API builder for creating trait sets
- [Main Research Documentation](../README.md)
- [User Journey Documentation](../user-journey/README.md)
- [Technical Documentation](../technical/README.md)

---

*Last Updated: January 2025*

