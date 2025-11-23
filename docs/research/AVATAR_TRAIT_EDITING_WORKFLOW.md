# Avatar Trait Editing Workflow with Nano Banana Pro

## Overview

This document explains how to use **Nano Banana Pro** (via Replicate API) to edit existing styled avatar images by adding traits. The avatar system first creates a styled avatar, then you use Nano Banana Pro to edit that image.

## Workflow

### Step 1: Avatar System Creates Styled Avatar

1. User uploads an image
2. Avatar system applies an art style (cyberpunk, watercolor, pixel art, etc.)
3. Result: **Styled avatar image** with the art style already applied

**Example:**
- Input: User's photo
- Style: Cyberpunk
- Output: Cyberpunk-styled avatar image

### Step 2: Edit Styled Avatar to Add Traits

1. Take the styled avatar image
2. Use trait prompts with **editing/inpainting tools**
3. Add traits while **preserving the existing art style**
4. Result: Styled avatar with new traits

**Example:**
- Input: Cyberpunk-styled avatar (from Step 1)
- Trait: Add laser eyes
- Output: Cyberpunk-styled avatar with laser eyes

## Key Principles

### 1. Style Preservation

**Critical:** The avatar already has an art style. You must preserve it.

**Always include in prompts:**
```
Maintain the existing art style of the image.
Preserve the original artistic rendering technique, color palette, and visual aesthetic.
Only modify/add the specified trait, keep everything else unchanged.
```

### 2. Selective Editing

- Use **inpainting/masking** to edit specific regions
- Don't regenerate the entire image
- Only modify the area where you're adding the trait

### 3. Style Matching

New traits should match the existing aesthetic:
- **Cyberpunk avatar** → Sharp, neon, high-tech traits
- **Watercolor avatar** → Soft, pastel, artistic traits
- **Pixel art avatar** → Blocky, retro, limited palette traits

## Editing Methods

### Method 1: Inpainting (Recommended)

**Best for:** Precise trait additions

**Process:**
1. Open styled avatar in editing tool
2. **Mask the region** where you want to add/modify trait
3. Use trait prompt with style preservation
4. Tool edits only the masked area
5. Result: Trait added, style preserved

**Example - Adding Glasses with Nano Banana Pro:**
```typescript
const output = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: `Add sunglasses to the character's face.
Maintain the existing art style of the image.
Preserve the original artistic rendering technique.
Only add the sunglasses, keep everything else unchanged.`,
    image: "https://cdn.example.com/styled-avatar.png",
    mask: "https://cdn.example.com/eye-region-mask.png",
    aspect_ratio: "1:1",
    output_format: "png"
  }
});
```

### Method 2: Full Image Edit

**Best for:** Simple additions that don't require masking

**Process:**
1. Open styled avatar in editing tool
2. Use trait prompt with style preservation
3. Specify "only modify [specific area]"
4. Tool edits entire image but focuses on specified area
5. Result: Trait added, style preserved

**Example - Changing Background with Nano Banana Pro:**
```typescript
const output = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: `Change the background to solid blue.
Maintain the existing art style of the image.
Preserve the original artistic rendering technique.
Only change the background, keep the character unchanged.`,
    image: "https://cdn.example.com/styled-avatar.png",
    // No mask = full image edit
    aspect_ratio: "1:1",
    output_format: "png"
  }
});
```

## Trait Application Order

Apply traits in this order (back to front):

1. **Background** (if changing)
2. **Fur/Skin/Base Color** (if modifying)
3. **Clothing**
4. **Accessories**
5. **Eyes**
6. **Mouth/Expression**
7. **Eyewear**
8. **Headwear**
9. **Special Effects**

## Example Workflows

### Example 1: Adding Multiple Traits to Cyberpunk Avatar

**Starting Point:** Cyberpunk-styled avatar (already created by avatar system)

**Goal:** Add laser eyes, neon background, and tech visor

**Step 1: Change Background**
```typescript
const step1 = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: `Change background to neon cityscape with glowing signs.
Maintain the existing cyberpunk art style.
Preserve neon lighting aesthetic and digital art rendering.
Only change the background, keep character unchanged.`,
    image: styledAvatarUrl,
    aspect_ratio: "1:1",
  }
});
```

**Step 2: Add Laser Eyes**
```typescript
const step2 = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: `Add laser eyes effect with glowing red beams.
Maintain the existing cyberpunk art style.
Preserve neon lighting and digital art aesthetic.
The laser effect should be sharp and neon-like, matching cyberpunk style.
Only modify the eyes, keep everything else unchanged.`,
    image: step1.url(),
    mask: "https://cdn.example.com/masks/eyes.png",
    aspect_ratio: "1:1",
  }
});
```

**Step 3: Add Tech Visor**
```typescript
const step3 = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: `Add a high-tech visor covering the eyes.
Maintain the existing cyberpunk art style.
Preserve neon lighting and digital art rendering.
The visor should have futuristic, tech aesthetic matching cyberpunk style.
Only add the visor, keep everything else unchanged.`,
    image: step2.url(),
    mask: "https://cdn.example.com/masks/head.png",
    aspect_ratio: "1:1",
  }
});
```

**Result:** Cyberpunk avatar with neon background, laser eyes, and tech visor

### Example 2: Adding Traits to Watercolor Avatar

**Starting Point:** Watercolor-styled avatar (already created by avatar system)

**Goal:** Add soft glow effect and pastel background

**Step 1: Change Background**
```
Mask: Background region
Prompt: "Change background to soft pastel gradient with color bleeds. 
Maintain the existing watercolor painting style. 
Preserve soft brush strokes and artistic rendering. 
Only change the background, keep character unchanged."
```

**Step 2: Add Soft Glow**
```
Mask: Character outline
Prompt: "Add a soft glow effect around the character. 
Maintain the existing watercolor painting style. 
Preserve soft brush strokes and pastel colors. 
The glow should be soft and organic, matching watercolor aesthetic. 
Only add the glow effect, keep everything else unchanged."
```

**Result:** Watercolor avatar with pastel background and soft glow

## Style-Specific Considerations

### Cyberpunk Style
- Traits should be sharp, high-tech, neon
- Effects should be digital, futuristic
- Colors: Neon, high contrast

### Watercolor Style
- Traits should be soft, organic, artistic
- Effects should blend naturally
- Colors: Pastel, soft gradients

### Pixel Art Style
- Traits should be blocky, pixelated
- Effects should match 8-bit aesthetic
- Colors: Limited palette

### Anime Style
- Traits should be vibrant, expressive
- Effects should be stylized
- Colors: Bold, saturated

### Oil Painting Style
- Traits should have textured appearance
- Effects should match canvas texture
- Colors: Rich, classical

### 3D Render Style
- Traits should be 3D rendered
- Effects should have volumetric lighting
- Colors: Soft, lit

### Pencil Sketch Style
- Traits should be monochrome
- Effects should match sketch aesthetic
- Colors: Black and white only

### Pop Art Style
- Traits should be bold, graphic
- Effects should match comic book aesthetic
- Colors: High contrast, vibrant

## Tool: Nano Banana Pro

### Why Nano Banana Pro

Nano Banana Pro is the recommended tool for trait editing because:

1. **Masked Editing**: Precise region-based editing
2. **Style Preservation**: Automatically maintains existing art style
3. **Advanced Reasoning**: Understands context and relationships
4. **Professional Quality**: Studio-grade results up to 4K
5. **Consistent Results**: Reliable trait application

### Setup

```bash
npm install replicate
export REPLICATE_API_TOKEN=your_token_here
```

### Basic Usage

```typescript
import Replicate from "replicate";

const replicate = new Replicate();

const output = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: "Your trait editing prompt",
    image: "https://your-styled-avatar-url.com/image.png",
    mask: "https://your-mask-url.com/mask.png", // Optional
    aspect_ratio: "1:1",
    output_format: "png"
  }
});

const editedImageUrl = output.url();
```

### Masking Techniques

**For Eyes:**
- Mask the eye region precisely
- Include some surrounding area for blending
- Keep mask tight to avoid affecting other features

**For Clothing:**
- Mask the clothing area
- Include body outline
- May need multiple masks for complex clothing

**For Background:**
- Mask everything except character
- Include character outline for edge blending
- Keep mask away from character details

**For Accessories:**
- Mask the specific area (head, neck, etc.)
- Include attachment points
- Small, precise masks work best

## Common Challenges

### Challenge 1: Style Drift

**Problem:** Editing changes the art style

**Solution:**
- Always include style preservation instructions
- Use inpainting instead of full image edit
- Test on small region first

### Challenge 2: Trait Doesn't Match Style

**Problem:** New trait looks out of place

**Solution:**
- Specify how trait should match style
- Example: "Laser eyes with soft glow for watercolor style"
- Adjust trait description for each style

### Challenge 3: Multiple Edits

**Problem:** Each edit slightly changes the style

**Solution:**
- Apply traits in one session if possible
- Use consistent style preservation prompts
- Save intermediate versions

## Best Practices

1. **Always preserve style** - Include style preservation in every prompt
2. **Use inpainting** - More precise than full image edits
3. **Test first** - Try on a small region before full application
4. **Document changes** - Keep track of which traits work with which styles
5. **Batch similar edits** - Apply multiple traits in one session
6. **Save versions** - Keep original and intermediate versions
7. **Style matching** - Ensure traits match the existing aesthetic

## Prompt Template

Use this template for all trait edits:

```
[Action: Add/Modify/Change] [Trait Description]

Maintain the existing art style of the image.
Preserve the original artistic rendering technique, color palette, and visual aesthetic.

[Style-specific instruction: How trait should match the style]

Only modify/add the specified trait, keep everything else unchanged.

[Technical specifications: Size, format, etc.]
```

**Example:**
```
Add sunglasses to the character's face.

Maintain the existing art style of the image.
Preserve the original artistic rendering technique, color palette, and visual aesthetic.

If cyberpunk style: sharp, high-tech sunglasses with neon accents.
If watercolor style: soft, artistic sunglasses with pastel colors.

Only add the sunglasses, keep everything else unchanged.

NFT profile picture style, square format.
```

---

*Last Updated: January 2025*

