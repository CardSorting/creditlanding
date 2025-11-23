# Nano Banana Pro Trait Editing System

## Overview

Complete implementation guide for using Nano Banana Pro to edit styled avatars and apply traits. This system uses Nano Banana Pro's masked editing capabilities to add traits while preserving the existing art style.

## Architecture

### Workflow in Drop Creation

```
1. Avatar System → Creates base styled avatar (cyberpunk, watercolor, etc.)
2. User Creates Drop → Purchases drop creation with base avatar
3. Automated Generation → System generates trait combinations
4. Nano Banana Pro → Edits base avatar to add traits (for each token)
5. Result → Collection of unique avatars with traits, style preserved
```

## Nano Banana Pro Capabilities

### Key Features for Trait Editing

1. **Masked Editing**
   - Edit specific regions while preserving the rest
   - Perfect for adding traits to specific areas
   - Maintains style consistency

2. **Advanced Reasoning**
   - Understands context and spatial relationships
   - Preserves existing art style automatically
   - Handles complex trait combinations

3. **Professional Control**
   - Adjust lighting to match existing style
   - Apply color grading that matches palette
   - Modify depth of field for consistency

4. **High Quality**
   - Up to 4K resolution
   - Studio-grade results
   - Consistent output

## Implementation

### Setup

```bash
# Install dependencies
npm install replicate

# Set environment variable
export REPLICATE_API_TOKEN=your_token_here
```

### Basic Trait Editing Function

```typescript
import Replicate from "replicate";

interface TraitEditParams {
  imageUrl: string;           // Styled avatar image URL
  prompt: string;              // Trait editing prompt
  maskUrl?: string;            // Optional: mask for region editing
  aspectRatio?: string;        // Default: "1:1"
  outputFormat?: string;       // Default: "png"
}

export async function editAvatarTrait(params: TraitEditParams): Promise<string> {
  const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
  });

  const input = {
    prompt: params.prompt,
    image: params.imageUrl,
    ...(params.maskUrl && { mask: params.maskUrl }),
    aspect_ratio: params.aspectRatio || "1:1",
    output_format: params.outputFormat || "png",
  };

  const output = await replicate.run("google/nano-banana-pro", { input });
  
  // Output is a file-like object with .url() method
  return output.url();
}
```

## Trait Application Methods

### Method 1: Masked Editing (Recommended)

**Best for:** Precise trait additions (eyes, clothing, accessories)

**Process:**
1. Create mask for the region to edit
2. Use trait prompt with style preservation
3. Nano Banana Pro edits only the masked region
4. Result: Trait added, style preserved

**Example: Adding Laser Eyes**

```typescript
const result = await editAvatarTrait({
  imageUrl: "https://cdn.example.com/cyberpunk-avatar.png",
  maskUrl: "https://cdn.example.com/eye-mask.png", // Mask covering eye region
  prompt: `Add laser eyes effect with glowing red beams shooting from the eyes.
Maintain the existing cyberpunk art style of the image.
Preserve the neon lighting aesthetic and digital art rendering.
The laser effect should be sharp and neon-like, matching the cyberpunk style.
Only modify the eyes, keep everything else unchanged.`,
  aspectRatio: "1:1",
});
```

### Method 2: Full Image Edit with Style Preservation

**Best for:** Background changes, full-body modifications

**Process:**
1. Use trait prompt with strong style preservation instructions
2. Nano Banana Pro edits entire image but focuses on specified area
3. Result: Trait added, style preserved

**Example: Changing Background**

```typescript
const result = await editAvatarTrait({
  imageUrl: "https://cdn.example.com/cyberpunk-avatar.png",
  prompt: `Change the background to a neon cityscape with glowing signs and futuristic architecture.
Maintain the existing cyberpunk art style of the image.
Preserve the neon lighting aesthetic, chromatic aberration effects, and digital art rendering.
Only change the background, keep the character completely unchanged.
The new background should match the cyberpunk aesthetic with dark base and bright neon accents.`,
  aspectRatio: "1:1",
});
```

## Trait Prompt Structure

### Standard Template

```typescript
const traitPrompt = `
[Action: Add/Modify/Change] [Trait Description]

Maintain the existing art style of the image.
Preserve the original artistic rendering technique, color palette, and visual aesthetic.

[Style-specific instruction: How trait should match the style]

Only modify/add the specified trait, keep everything else unchanged.

[Technical specifications: Quality, resolution, etc.]
`;
```

### Style Preservation Instructions

**For Cyberpunk Style:**
```
Maintain the existing cyberpunk art style.
Preserve neon lighting, chromatic aberration, and digital art rendering.
The new trait should match the high-tech, futuristic aesthetic.
```

**For Watercolor Style:**
```
Maintain the existing watercolor painting style.
Preserve soft brush strokes, pastel colors, and artistic rendering.
The new trait should have soft edges and organic appearance.
```

**For Pixel Art Style:**
```
Maintain the existing pixel art style.
Preserve the 8-bit aesthetic, limited color palette, and blocky appearance.
The new trait should be pixelated and match the retro game aesthetic.
```

**For Anime Style:**
```
Maintain the existing anime art style.
Preserve studio ghibli inspired aesthetic, vibrant colors, and cel shading.
The new trait should be expressive and stylized.
```

## Trait Categories Implementation

### 1. Background Traits

```typescript
export async function editBackground(
  imageUrl: string,
  backgroundType: string,
  artStyle: string
): Promise<string> {
  const prompts = {
    cyberpunk: `Change background to ${backgroundType}.
Maintain the existing cyberpunk art style.
Preserve neon lighting and digital art rendering.
Only change the background, keep character unchanged.`,
    
    watercolor: `Change background to ${backgroundType}.
Maintain the existing watercolor painting style.
Preserve soft brush strokes and pastel colors.
Only change the background, keep character unchanged.`,
    // ... other styles
  };

  return editAvatarTrait({
    imageUrl,
    prompt: prompts[artStyle] || prompts.cyberpunk,
  });
}
```

### 2. Eye Traits

```typescript
export async function editEyes(
  imageUrl: string,
  eyeType: string,
  artStyle: string,
  maskUrl?: string
): Promise<string> {
  const prompts = {
    laser: `Add laser eyes effect with glowing red beams.
Maintain the existing ${artStyle} art style.
Preserve the original artistic rendering technique.
The laser effect should match the ${artStyle} aesthetic.
Only modify the eyes, keep everything else unchanged.`,
    
    golden: `Change eyes to solid gold with metallic shine.
Maintain the existing ${artStyle} art style.
Preserve the original artistic rendering technique.
The gold eyes should match the ${artStyle} aesthetic.
Only modify the eyes, keep everything else unchanged.`,
    // ... other eye types
  };

  return editAvatarTrait({
    imageUrl,
    maskUrl, // Mask covering eye region
    prompt: prompts[eyeType] || prompts.laser,
  });
}
```

### 3. Clothing Traits

```typescript
export async function editClothing(
  imageUrl: string,
  clothingType: string,
  artStyle: string,
  maskUrl?: string
): Promise<string> {
  const prompts = {
    hoodie: `Add a ${clothingType} to the character.
Maintain the existing ${artStyle} art style.
Preserve the original artistic rendering technique.
The clothing should match the ${artStyle} aesthetic.
Only add the clothing, keep everything else unchanged.`,
    // ... other clothing types
  };

  return editAvatarTrait({
    imageUrl,
    maskUrl, // Mask covering body/clothing region
    prompt: prompts[clothingType] || prompts.hoodie,
  });
}
```

## Batch Trait Application

### Sequential Editing

```typescript
export async function applyMultipleTraits(
  baseImageUrl: string,
  traits: Array<{
    type: string;
    category: string;
    maskUrl?: string;
  }>,
  artStyle: string
): Promise<string> {
  let currentImageUrl = baseImageUrl;

  for (const trait of traits) {
    const prompt = getTraitPrompt(trait.type, trait.category, artStyle);
    
    currentImageUrl = await editAvatarTrait({
      imageUrl: currentImageUrl,
      maskUrl: trait.maskUrl,
      prompt,
    });
    
    // Optional: Add delay between edits
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return currentImageUrl;
}
```

## Mask Generation

### Creating Masks for Trait Editing

Masks define which regions of the image to edit. You can:

1. **Manual Mask Creation**: Use image editing tools to create masks
2. **Programmatic Masking**: Generate masks based on image analysis
3. **Predefined Masks**: Use standard masks for common regions (eyes, mouth, etc.)

### Mask Regions

```typescript
export const MASK_REGIONS = {
  EYES: 'eye-region-mask.png',
  MOUTH: 'mouth-region-mask.png',
  HEAD: 'head-region-mask.png',
  BODY: 'body-region-mask.png',
  BACKGROUND: 'background-mask.png',
  FULL: null, // No mask = full image edit
};
```

## Error Handling

```typescript
export async function editAvatarTraitSafe(
  params: TraitEditParams,
  retries = 3
): Promise<string | null> {
  for (let i = 0; i < retries; i++) {
    try {
      return await editAvatarTrait(params);
    } catch (error) {
      console.error(`Attempt ${i + 1} failed:`, error);
      if (i === retries - 1) {
        console.error('All retry attempts failed');
        return null;
      }
      // Exponential backoff
      await new Promise(resolve => 
        setTimeout(resolve, Math.pow(2, i) * 1000)
      );
    }
  }
  return null;
}
```

## Best Practices

### 1. Style Preservation

Always include style preservation in prompts:
- "Maintain the existing [art style] art style"
- "Preserve the original artistic rendering technique"
- "Keep everything else unchanged"

### 2. Masked Editing

Use masks for precise edits:
- Eyes, mouth, accessories → Use masks
- Background changes → Can use full image edit
- Clothing → Use body region mask

### 3. Sequential Application

Apply traits in order:
1. Background (if changing)
2. Base color (if modifying)
3. Clothing
4. Accessories
5. Eyes
6. Mouth
7. Eyewear
8. Headwear
9. Special effects

### 4. Quality Control

- Test each trait type before batch processing
- Save intermediate results
- Verify style preservation after each edit
- Keep original styled avatar as backup

## Example: Complete Workflow

```typescript
// Step 1: Get styled avatar from avatar system
const styledAvatarUrl = "https://cdn.example.com/cyberpunk-avatar.png";
const artStyle = "cyberpunk";

// Step 2: Apply multiple traits
const finalAvatar = await applyMultipleTraits(
  styledAvatarUrl,
  [
    {
      type: "neon-cityscape",
      category: "background",
      // No mask = full image edit
    },
    {
      type: "laser-eyes",
      category: "eyes",
      maskUrl: "https://cdn.example.com/masks/eyes.png",
    },
    {
      type: "tech-visor",
      category: "headwear",
      maskUrl: "https://cdn.example.com/masks/head.png",
    },
  ],
  artStyle
);

console.log("Final avatar:", finalAvatar);
```

## Integration with Avatar System

### Service Integration

```typescript
// server/src/domains/gemini/services/avatarTraitService.ts

import { editAvatarTrait } from './nanoBananaProService';
import { prisma } from '../../../infrastructure/database/prisma';

export class AvatarTraitService {
  static async applyTrait(
    avatarId: string,
    traitType: string,
    traitCategory: string,
    maskUrl?: string
  ): Promise<string> {
    // Get styled avatar from database
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
    });

    if (!avatar?.outputImageUrl) {
      throw new Error('Avatar not found or not generated');
    }

    // Determine art style from stylePrompt
    const artStyle = this.extractArtStyle(avatar.stylePrompt);

    // Get trait prompt
    const prompt = this.getTraitPrompt(traitType, traitCategory, artStyle);

    // Apply trait using Nano Banana Pro
    const editedImageUrl = await editAvatarTrait({
      imageUrl: avatar.outputImageUrl,
      maskUrl,
      prompt,
    });

    // Save edited avatar
    await prisma.avatarForgeRequest.update({
      where: { id: avatarId },
      data: {
        outputImageUrl: editedImageUrl,
        // Track trait application
      },
    });

    return editedImageUrl;
  }

  private static extractArtStyle(stylePrompt: string): string {
    // Extract art style from prompt
    // Match against ART_STYLES constant
    // Return style ID (cyberpunk, watercolor, etc.)
  }

  private static getTraitPrompt(
    traitType: string,
    category: string,
    artStyle: string
  ): string {
    // Get prompt from trait prompt files
    // Add style preservation instructions
    // Return complete prompt
  }
}
```

## API Endpoint

```typescript
// server/src/domains/gemini/controllers/avatarTraitController.ts

export class AvatarTraitController {
  static applyTrait = asyncHandler(async (req: Request, res: Response) => {
    const { avatarId, traitType, traitCategory, maskUrl } = req.body;

    const editedImageUrl = await AvatarTraitService.applyTrait(
      avatarId,
      traitType,
      traitCategory,
      maskUrl
    );

    return ApiResponseHelper.success(res, {
      imageUrl: editedImageUrl,
    });
  });
}
```

## Cost Considerations

- Nano Banana Pro pricing via Replicate
- Each trait edit = one API call
- Batch processing = multiple API calls
- Consider caching edited results
- Monitor API usage and costs

## Limitations

- Masked editing may produce artifacts
- Character consistency not perfect every time
- Major lighting changes can affect style
- Verify results after each edit
- May need multiple attempts for complex traits

---

*Last Updated: January 2025*

