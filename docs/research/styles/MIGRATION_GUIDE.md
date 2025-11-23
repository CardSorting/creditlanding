# Migration Guide: Old Structure to Factory Pattern

## Overview

This guide explains how to migrate from the old trait prompt structure to the new factory pattern with style-specific directories.

## Old Structure (Removed)

The old structure with mixed-style trait files has been removed. All traits are now organized by style in the factory pattern structure.

**Issues:**
- All styles mixed together
- Hard to find style-specific traits
- Difficult to maintain
- No separation of concerns

## New Structure

```
docs/research/styles/
├── BASE_TRAITS.md
├── STYLE_FACTORY_PATTERN.md
├── STYLE_FACTORY_IMPLEMENTATION.md
├── cyberpunk/
│   ├── README.md
│   ├── eyes-traits.md (cyberpunk-specific)
│   └── [other trait files]
├── watercolor/
│   ├── README.md
│   ├── eyes-traits.md (watercolor-specific)
│   └── [other trait files]
└── [other styles...]
```

**Benefits:**
- Each style is self-contained
- Easy to find style-specific traits
- Easy to maintain
- Clear separation of concerns

## Migration Steps

### Step 1: Identify Style-Specific Traits

For each trait in the old files, identify which style it belongs to:

**Example:**
- "Laser eyes with sharp neon beams" → Cyberpunk
- "Soft glowing eyes with pastel colors" → Watercolor
- "Blocky 8-bit laser eyes" → Pixel Art

### Step 2: Extract Style-Specific Prompts

Extract the style-specific instructions from each trait:

**Old Format:**
```
Laser Eyes:
- If cyberpunk: Sharp, angular neon beams
- If watercolor: Soft, flowing streams
- If pixel art: Blocky, 8-bit beams
```

**New Format (Cyberpunk):**
```
Laser Eyes:
Sharp, angular neon beams with electric energy crackling at the edges
```

**New Format (Watercolor):**
```
Laser Eyes:
Soft, flowing streams of glowing red that bleed and blend organically
```

### Step 3: Create Style-Specific Files

For each style, create trait files in the style directory:

1. Copy base structure from `BASE_TRAITS.md`
2. Extract style-specific traits
3. Adapt prompts to style aesthetic
4. Remove style conditionals (no longer needed)

### Step 4: Update References

Update any code or documentation that references the old structure:

**Old (Removed):**
```typescript
import { getEyesTraits } from './prompts/04-eyes-traits';
```

**New:**
```typescript
import { StyleFactory } from './styles';
const factory = StyleFactory.create('cyberpunk');
const traits = factory.getEyesTraits();
```

## Example Migration

### Before (Old Structure - Removed)

The old structure had mixed-style trait files with conditional logic. All traits are now organized by style in separate directories.

### After (New Structure)

**File: `styles/cyberpunk/eyes-traits.md`**

```markdown
**Laser Eyes**
```
Transform the character's eyes into intense, searing red energy beams that burst forth with explosive power, cutting through the air with razor-sharp precision.

Maintain the existing cyberpunk art style of the image.
Preserve the neon lighting aesthetic, chromatic aberration effects, and digital art rendering.

The laser effect should be sharp and angular with neon highlights, electric energy crackling at the edges, and digital glitch effects.

The beams should pulse with life, creating a sense of raw power and intensity.
Only modify the eyes, keep everything else unchanged.
Ultra-rare NFT trait, high visual impact.
```
```

**File: `styles/watercolor/eyes-traits.md`**

```markdown
**Laser Eyes**
```
Transform the character's eyes into soft, flowing streams of glowing red that bleed and blend organically, creating gentle energy flows.

Maintain the existing watercolor painting style of the image.
Preserve soft brush strokes, pastel colors, and artistic rendering.

The laser effect should be soft and organic, with pastel red colors that bleed and flow like watercolor paint, creating gentle streams.

The beams should feel like flowing paint, creating a sense of artistic power.
Only modify the eyes, keep everything else unchanged.
Ultra-rare NFT trait, high visual impact.
```
```

## Trait File Mapping

| Old File | New Location |
|----------|--------------|
| `01-background-traits.md` | `styles/[style]/background-traits.md` |
| `04-eyes-traits.md` | `styles/[style]/eyes-traits.md` |
| `05-mouth-expression-traits.md` | `styles/[style]/expressions-traits.md` |
| `08-clothing-traits.md` | `styles/[style]/clothing-traits.md` |
| `09-accessories-traits.md` | `styles/[style]/accessories-traits.md` |
| `10-special-effects-traits.md` | `styles/[style]/special-effects-traits.md` |

## Code Migration

### Old Code (Removed)

The old code used generic trait getters with style conditionals. All code now uses the factory pattern.

### New Code

```typescript
// New: Factory pattern
import { StyleFactory } from './styles';

function getTraitPrompt(styleId: string, category: string, traitId: string) {
  const factory = StyleFactory.create(styleId);
  return factory.generateTraitPrompt(category, traitId);
}
```

## Benefits of Migration

1. **Cleaner Code**: No style conditionals
2. **Better Organization**: Each style is self-contained
3. **Easier Maintenance**: Update one style without affecting others
4. **Better Documentation**: Style-specific docs
5. **Scalability**: Easy to add new styles

## Migration Complete

The old `prompts/` directory has been removed. All trait documentation now uses the factory pattern structure in `styles/` directories.

## Next Steps

1. Complete migration of all trait files to style directories
2. Update code to use factory pattern
3. Remove old structure (optional, after migration complete)
4. Update documentation references

---

*Last Updated: January 2025*

