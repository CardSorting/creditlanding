# Supported Art Styles

This document lists all supported art styles for trait generation.

## Complete Style List

| Style ID | Style Name | Factory Class | Description |
|----------|------------|--------------|-------------|
| `cyberpunk` | Cyberpunk | `CyberpunkStyleFactory` | Sharp, angular, neon, digital |
| `watercolor` | Watercolor | `WatercolorStyleFactory` | Soft, flowing, organic, pastel |
| `pixel-art` | Pixel Art | `PixelArtStyleFactory` | Blocky, 8-bit, retro, limited palette |
| `anime` | Anime | `AnimeStyleFactory` | Stylized, vibrant, expressive |
| `oil-painting` | Oil Painting | `OilPaintingStyleFactory` | Textured, dramatic, classical |
| `3d-render` | 3D Render | `ThreeDRenderStyleFactory` | Volumetric, soft lighting, Pixar-like |
| `pencil-sketch` | Pencil Sketch | `PencilSketchStyleFactory` | Monochrome, hand-drawn, sketchy |
| `pop-art` | Pop Art | `PopArtStyleFactory` | Bold, graphic, high contrast |

## Usage

```typescript
import { StyleFactory } from './StyleFactory';

// Initialize (happens automatically on first use)
StyleFactory.initialize();

// Get factory for a style
const factory = StyleFactory.create('cyberpunk');

// Get available styles
const availableStyles = StyleFactory.getAvailableStyles();
// Returns: ['cyberpunk', 'watercolor', 'pixel-art', 'anime', 'oil-painting', '3d-render', 'pencil-sketch', 'pop-art']

// Check if style exists
if (StyleFactory.hasStyle('watercolor')) {
  const factory = StyleFactory.create('watercolor');
}
```

## Trait Categories

Each style supports the following trait categories:

1. **Background** - Background variations
2. **Eyes** - Eye variations and effects
3. **Expression** - Facial expressions
4. **Clothing** - Outfits and apparel
5. **Accessories** - Jewelry and additional items
6. **Special Effects** - Auras, glows, and effects

## Rarity Distribution

All styles follow the base rarity distribution:

- **Common**: 50-60%
- **Uncommon**: 20-30%
- **Rare**: 5-15%
- **Epic**: 1-5%
- **Legendary**: <1%

## API Usage

When calling the trait generation API, use one of the supported style IDs:

```json
{
  "styleId": "cyberpunk",
  "stockLimit": 100,
  "rarityDistribution": {
    "common": 0.55,
    "uncommon": 0.25,
    "rare": 0.15,
    "epic": 0.04,
    "legendary": 0.01
  }
}
```

## Error Handling

If an invalid style ID is provided, `StyleFactory.create()` will throw an error:

```
Error: Style factory not found: invalid-style. Available styles: cyberpunk, watercolor, pixel-art, anime, oil-painting, 3d-render, pencil-sketch, pop-art
```

---

**Last Updated:** January 2025

