# Avatar Style Factory Pattern

## Overview

The trait system uses a factory pattern with separation of concerns, where each art style has its own directory containing style-specific trait prompts and documentation. This architecture ensures:

- **Separation of Concerns**: Each style is self-contained
- **Maintainability**: Easy to update individual styles
- **Scalability**: Simple to add new styles
- **Consistency**: Standardized structure across all styles

## Architecture

```
docs/research/styles/
├── STYLE_FACTORY_PATTERN.md (this file)
├── BASE_TRAITS.md (base trait structure)
├── cyberpunk/
│   ├── README.md
│   ├── background-traits.md
│   ├── eyes-traits.md
│   ├── expressions-traits.md
│   ├── clothing-traits.md
│   ├── accessories-traits.md
│   └── special-effects-traits.md
├── watercolor/
│   └── [same structure]
├── pixel-art/
│   └── [same structure]
├── anime/
│   └── [same structure]
├── oil-painting/
│   └── [same structure]
├── 3d-render/
│   └── [same structure]
├── pencil-sketch/
│   └── [same structure]
└── pop-art/
    └── [same structure]
```

## Factory Pattern Implementation

### Style Factory Interface

Each style directory implements a standard interface:

```typescript
interface StyleTraitFactory {
  styleId: string;
  styleName: string;
  promptModifier: string;
  getBackgroundTraits(): BackgroundTrait[];
  getEyesTraits(): EyesTrait[];
  getExpressionTraits(): ExpressionTrait[];
  getClothingTraits(): ClothingTrait[];
  getAccessoriesTraits(): AccessoriesTrait[];
  getSpecialEffectsTraits(): SpecialEffectsTrait[];
}
```

### Base Trait Structure

All styles inherit from a base trait structure defined in `BASE_TRAITS.md`:

- Common traits (50-60%)
- Uncommon traits (20-30%)
- Rare traits (5-15%)
- Ultra-rare traits (1-5%)
- Legendary traits (<1%)

### Style-Specific Adaptations

Each style adapts base traits to match its aesthetic:

- **Cyberpunk**: Sharp, angular, neon, digital
- **Watercolor**: Soft, flowing, organic, pastel
- **Pixel Art**: Blocky, 8-bit, retro, limited palette
- **Anime**: Stylized, vibrant, motion lines, sparkles
- **Oil Painting**: Textured, dramatic, chiaroscuro, museum quality
- **3D Render**: Volumetric, soft lighting, Pixar-like
- **Pencil Sketch**: Monochrome, graphite, charcoal, sketchbook
- **Pop Art**: Bold, graphic, halftone, high contrast

## Usage

### Getting Style-Specific Traits

```typescript
import { StyleTraitFactory } from './styles/cyberpunk';
import { StyleTraitFactory } from './styles/watercolor';
// etc.

const cyberpunkFactory = new CyberpunkStyleFactory();
const laserEyes = cyberpunkFactory.getEyesTraits().find(t => t.id === 'laser-eyes');
```

### Generating Trait Prompt

```typescript
function generateTraitPrompt(
  styleId: string,
  traitCategory: string,
  traitId: string
): string {
  const factory = StyleFactory.create(styleId);
  const trait = factory.getTrait(traitCategory, traitId);
  
  return `
    ${trait.prompt}
    Maintain the existing ${styleId} art style.
    Preserve the original artistic rendering technique.
    ${trait.styleSpecificInstructions}
  `;
}
```

## Benefits

1. **Modularity**: Each style is independent
2. **Maintainability**: Update one style without affecting others
3. **Consistency**: Standardized structure
4. **Extensibility**: Easy to add new styles
5. **Testability**: Each style can be tested independently

---

*Last Updated: January 2025*

