# Style Factory Implementation Guide

## Overview

This guide explains how to implement and use the style factory pattern for generating trait prompts. The factory pattern ensures separation of concerns and makes it easy to add new styles or modify existing ones.

## Factory Pattern Structure

```
StyleFactory (Abstract)
├── CyberpunkStyleFactory
├── WatercolorStyleFactory
├── PixelArtStyleFactory
├── AnimeStyleFactory
├── OilPaintingStyleFactory
├── 3DRenderStyleFactory
├── PencilSketchStyleFactory
└── PopArtStyleFactory
```

## Implementation

### TypeScript Implementation

```typescript
// Base interface
interface StyleTraitFactory {
  styleId: string;
  styleName: string;
  promptModifier: string;
  
  getBackgroundTraits(): Trait[];
  getEyesTraits(): Trait[];
  getExpressionTraits(): Trait[];
  getClothingTraits(): Trait[];
  getAccessoriesTraits(): Trait[];
  getSpecialEffectsTraits(): Trait[];
  
  generateTraitPrompt(
    category: string,
    traitId: string
  ): string;
}

// Base factory class
abstract class BaseStyleFactory implements StyleTraitFactory {
  abstract styleId: string;
  abstract styleName: string;
  abstract promptModifier: string;
  
  abstract getBackgroundTraits(): Trait[];
  abstract getEyesTraits(): Trait[];
  abstract getExpressionTraits(): Trait[];
  abstract getClothingTraits(): Trait[];
  abstract getAccessoriesTraits(): Trait[];
  abstract getSpecialEffectsTraits(): Trait[];
  
  generateTraitPrompt(
    category: string,
    traitId: string
  ): string {
    const traits = this.getTraitsByCategory(category);
    const trait = traits.find(t => t.id === traitId);
    
    if (!trait) {
      throw new Error(`Trait ${traitId} not found in ${category}`);
    }
    
    return `
${trait.prompt}

Maintain the existing ${this.styleName} art style of the image.
Preserve the original artistic rendering technique, color palette, and visual aesthetic.

${trait.styleSpecificInstructions}

Only modify/add the specified trait, keep everything else unchanged.
`;
  }
  
  private getTraitsByCategory(category: string): Trait[] {
    switch (category) {
      case 'background': return this.getBackgroundTraits();
      case 'eyes': return this.getEyesTraits();
      case 'expressions': return this.getExpressionTraits();
      case 'clothing': return this.getClothingTraits();
      case 'accessories': return this.getAccessoriesTraits();
      case 'special-effects': return this.getSpecialEffectsTraits();
      default: throw new Error(`Unknown category: ${category}`);
    }
  }
}

// Cyberpunk factory implementation
class CyberpunkStyleFactory extends BaseStyleFactory {
  styleId = 'cyberpunk';
  styleName = 'Cyberpunk';
  promptModifier = 'cyberpunk style, neon lighting, futuristic city background, high tech visor, chromatic aberration, detailed, digital art';
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'laser-eyes',
        name: 'Laser Eyes',
        prompt: `Transform the character's eyes into intense, searing red energy beams that burst forth with explosive power, cutting through the air with razor-sharp precision.`,
        styleSpecificInstructions: `The laser effect should be sharp and angular with neon highlights, electric energy crackling at the edges, and digital glitch effects.`,
        rarity: 'ultra-rare'
      },
      // ... more traits
    ];
  }
  
  // ... other trait categories
}

// Factory creator
class StyleFactory {
  private static factories: Map<string, StyleTraitFactory> = new Map();
  
  static register(styleId: string, factory: StyleTraitFactory): void {
    this.factories.set(styleId, factory);
  }
  
  static create(styleId: string): StyleTraitFactory {
    const factory = this.factories.get(styleId);
    if (!factory) {
      throw new Error(`Style factory not found: ${styleId}`);
    }
    return factory;
  }
  
  static initialize(): void {
    StyleFactory.register('cyberpunk', new CyberpunkStyleFactory());
    StyleFactory.register('watercolor', new WatercolorStyleFactory());
    StyleFactory.register('pixel', new PixelArtStyleFactory());
    StyleFactory.register('anime', new AnimeStyleFactory());
    StyleFactory.register('oil', new OilPaintingStyleFactory());
    StyleFactory.register('3d', new ThreeDRenderStyleFactory());
    StyleFactory.register('sketch', new PencilSketchStyleFactory());
    StyleFactory.register('popart', new PopArtStyleFactory());
  }
}
```

## Usage

### Basic Usage

```typescript
// Initialize factories
StyleFactory.initialize();

// Get factory for a style
const factory = StyleFactory.create('cyberpunk');

// Get trait prompt
const prompt = factory.generateTraitPrompt('eyes', 'laser-eyes');

// Use with Nano Banana Pro
const output = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: prompt,
    image: styledAvatarUrl,
    mask: eyeMaskUrl,
    aspect_ratio: "1:1",
  }
});
```

### Batch Trait Application

```typescript
async function applyMultipleTraits(
  styleId: string,
  imageUrl: string,
  traits: Array<{ category: string; traitId: string; maskUrl?: string }>
): Promise<string> {
  const factory = StyleFactory.create(styleId);
  let currentImageUrl = imageUrl;
  
  for (const trait of traits) {
    const prompt = factory.generateTraitPrompt(
      trait.category,
      trait.traitId
    );
    
    const output = await replicate.run("google/nano-banana-pro", {
      input: {
        prompt: prompt,
        image: currentImageUrl,
        mask: trait.maskUrl,
        aspect_ratio: "1:1",
      }
    });
    
    currentImageUrl = output.url();
  }
  
  return currentImageUrl;
}
```

## File Structure

Each style directory contains:

```
styles/
└── [style-id]/
    ├── README.md (style overview and characteristics)
    ├── background-traits.md
    ├── eyes-traits.md
    ├── expressions-traits.md
    ├── clothing-traits.md
    ├── accessories-traits.md
    └── special-effects-traits.md
```

## Adding a New Style

1. **Create Style Directory**
   ```bash
   mkdir -p docs/research/styles/new-style
   ```

2. **Create README.md**
   - Define style characteristics
   - Document prompt modifier
   - List trait files

3. **Create Trait Files**
   - Copy base structure from `BASE_TRAITS.md`
   - Adapt traits to style aesthetic
   - Include style-specific instructions

4. **Implement Factory Class**
   ```typescript
   class NewStyleFactory extends BaseStyleFactory {
     styleId = 'new-style';
     styleName = 'New Style';
     promptModifier = 'new style modifier';
     
     // Implement trait getters
   }
   ```

5. **Register Factory**
   ```typescript
   StyleFactory.register('new-style', new NewStyleFactory());
   ```

## Benefits

1. **Separation of Concerns**: Each style is independent
2. **Maintainability**: Update styles without affecting others
3. **Consistency**: Standardized structure
4. **Extensibility**: Easy to add new styles
5. **Testability**: Each style can be tested independently
6. **Documentation**: Self-contained style documentation

---

*Last Updated: January 2025*

