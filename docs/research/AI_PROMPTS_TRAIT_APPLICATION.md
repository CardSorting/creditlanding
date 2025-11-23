# AI Prompts for NFT Trait Application with Nano Banana Pro

## Overview

This document provides a structured system of AI prompts for **editing existing styled avatar images** using **Nano Banana Pro** (Google DeepMind's image editing model). The avatar system first applies an art style to create a styled avatar, then you use Nano Banana Pro to edit that styled image by adding specific traits.

## Nano Banana Pro

Nano Banana Pro is built on Gemini 3 Pro and offers:
- **Masked editing**: Edit specific parts of an image while keeping everything else intact
- **Advanced reasoning**: Understands context and spatial relationships
- **Style preservation**: Maintains artistic style during edits
- **Professional control**: Adjust lighting, color grading, depth of field
- **High resolution**: Up to 4K output
- **Multiple aspect ratios**: Flexible composition options

## Purpose

These prompts are designed to:
- **Edit existing styled avatar images** (not generate new ones)
- Apply specific traits to already-styled avatars using inpainting/editing
- **Preserve the existing art style** while adding trait diversity
- Enable systematic trait application for generative NFT collections
- Work with image editing tools (inpainting, outpainting, region editing)
- Maintain visual coherence with the original styled avatar

## Integration with Avatar System

This prompt system is designed to work seamlessly with the avatar system's art styles. The system supports the following art styles:

### Core Art Styles (from `ART_STYLES` constant)

1. **Cyberpunk** - Neon lights, futuristic tech, high contrast
   - Prompt Modifier: `cyberpunk style, neon lighting, futuristic city background, high tech visor, chromatic aberration, detailed, digital art`

2. **Watercolor** - Soft edges, pastel colors, artistic flow
   - Prompt Modifier: `watercolor painting style, soft brush strokes, pastel colors, artistic, dreamy, wet on wet technique, white background`

3. **Pixel Art** - Retro 8-bit gaming aesthetic
   - Prompt Modifier: `pixel art style, 8-bit, retro game character, limited color palette, blocky, sharp edges`

4. **Anime** - Japanese animation style, expressive eyes
   - Prompt Modifier: `anime style, studio ghibli inspired, vibrant colors, detailed eyes, cel shading, expressive`

5. **Oil Painting** - Classic textured canvas look
   - Prompt Modifier: `classic oil painting style, textured brushwork, canvas texture, impasto, fine art, museum quality, rembrandt lighting`

6. **3D Render** - Pixar-like 3D character design
   - Prompt Modifier: `3d render style, pixar style, cgsociety, octane render, soft lighting, cute, stylized, volumetric lighting`

7. **Pencil Sketch** - Black and white hand-drawn look
   - Prompt Modifier: `pencil sketch style, graphite, charcoal, rough lines, shading, monochrome, hand drawn, sketchbook`

8. **Pop Art** - Andy Warhol style, bold colors
   - Prompt Modifier: `pop art style, andy warhol, comic book dots, bold outlines, vibrant contrasting colors, halftone pattern`

### Additional Styles (from Landing Page)
- Studio Ghibli, Minimal Vector, Fashion Editorial, Vaporwave, Comic Ink, Fantasy Light

### How to Apply Traits to Styled Avatars

**Important:** The avatar already has the art style applied. Your job is to **preserve that style** while adding traits.

**Format:**
```
[Trait Prompt]
Maintain the existing art style of the image.
Preserve the original artistic rendering technique, color palette, and visual aesthetic.
Only modify/add the specified trait, keep everything else unchanged.
```

**Example - Adding Background to Cyberpunk Avatar:**
```
Apply a solid blue background (#4A90E2) behind the character.
Maintain the existing cyberpunk art style of the image.
Preserve the neon lighting aesthetic, chromatic aberration effects, and digital art rendering.
Only change the background color, keep all other elements unchanged.
Clean, flat color background. Maintain character in foreground. NFT profile picture style.
```

**Example - Adding Glasses to Watercolor Avatar:**
```
Add sunglasses to the character's face.
Maintain the existing watercolor painting style of the image.
Preserve the soft brush strokes, pastel colors, and artistic rendering technique.
Only add the sunglasses, keep all other elements unchanged.
The sunglasses should match the watercolor aesthetic with soft edges.
```

**Key Principles:**
1. **Preserve Style**: Always instruct to maintain the existing art style
2. **Selective Editing**: Only modify the specific trait area
3. **Style Consistency**: New traits should match the existing aesthetic
4. **No Style Override**: Don't include the art style modifier (it's already applied)

## Tool: Nano Banana Pro via Replicate API

This system uses **Nano Banana Pro** exclusively via the Replicate API. Nano Banana Pro is ideal for trait editing because:

- **Masked editing**: Precise region-based editing
- **Style preservation**: Maintains existing art style automatically
- **Advanced reasoning**: Understands context and relationships
- **Professional quality**: Studio-grade results
- **Consistent results**: Reliable trait application

### Setup

```bash
# Install Replicate client
npm install replicate

# Set API token
export REPLICATE_API_TOKEN=<your-token-here>
```

### Basic Usage

```javascript
import Replicate from "replicate";
const replicate = new Replicate();

const output = await replicate.run("google/nano-banana-pro", {
  input: {
    prompt: "Your trait editing prompt here",
    image: "https://your-styled-avatar-url.com/image.png",
    mask: "https://your-mask-url.com/mask.png", // Optional: for masked editing
    aspect_ratio: "1:1",
    output_format: "png"
  }
});
```

## How to Use This System

### Workflow Overview

1. **Avatar System Creates Styled Avatar**
   - User uploads image
   - System applies art style (cyberpunk, watercolor, etc.)
   - Result: Styled avatar image

2. **Apply Traits via Editing**
   - Use these prompts to edit the styled avatar
   - Add traits using inpainting/editing tools
   - Preserve the existing art style

### Step 1: Start with Styled Avatar
You should already have a styled avatar image from the avatar system. This image has the art style already applied.

### Step 2: Trait Application Order
Apply traits in the following recommended order (back to front):
1. Background (if changing)
2. Fur/Skin/Base Color (if modifying)
3. Clothing
4. Accessories
5. Eyes
6. Mouth/Expression
7. Eyewear
8. Headwear
9. Special Effects

### Step 3: Editing Method Selection

**Option A: Inpainting (Recommended)**
- Mask the area where you want to add/modify a trait
- Use the trait prompt to edit that specific region
- Preserves surrounding areas

**Option B: Full Image Edit**
- Edit the entire image with trait addition
- Include "maintain existing art style" in prompt
- Less precise but faster

### Step 4: Prompt Selection
- Choose the appropriate trait category file
- Select a specific trait prompt based on your rarity distribution
- **Add style preservation instruction** (see below)
- Apply the prompt to your image using editing tool

### Step 5: Style Preservation

**Critical:** Always include style preservation in your prompts:

```
[Your trait prompt]
Maintain the existing art style of the image. 
Do not change the overall artistic style, only add/modify the specified trait.
Preserve the original color palette and rendering technique.
```

## Prompt Structure

Each prompt follows this structure:
```
[Action] [Trait Description] [Style/Quality] [Context] [Technical Specifications]
```

**Components:**
- **Action**: What to do (add, apply, modify, generate)
- **Trait Description**: Specific trait details
- **Style/Quality**: Art style and quality level
- **Context**: Character/collection context
- **Technical Specs**: Size, format, technical requirements

## Trait Category Files

Traits are organized by art style using a factory pattern with separation of concerns. Each style has its own directory with style-specific trait files:

**Style Directories:**
- [Cyberpunk Style](./styles/cyberpunk/) - Sharp, angular, neon, digital
- [Watercolor Style](./styles/watercolor/) - Soft, flowing, organic, pastel
- [Pixel Art Style](./styles/pixel-art/) - Blocky, 8-bit, retro
- [Anime Style](./styles/anime/) - Stylized, vibrant, expressive
- [Oil Painting Style](./styles/oil-painting/) - Textured, dramatic, classical
- [3D Render Style](./styles/3d-render/) - Volumetric, soft lighting
- [Pencil Sketch Style](./styles/pencil-sketch/) - Monochrome, hand-drawn
- [Pop Art Style](./styles/pop-art/) - Bold, graphic, high contrast

**See [Style Documentation](./styles/README.md) for details.**

Each style directory contains:
- `background-traits.md` - Background variations
- `eyes-traits.md` - Eye variations and effects
- `expressions-traits.md` - Facial expressions
- `clothing-traits.md` - Outfits and apparel
- `accessories-traits.md` - Jewelry and additional items
- `special-effects-traits.md` - Auras, glows, and effects

## Prompt Customization

### Variables to Replace

When using prompts, replace these variables:
- `[CHARACTER_TYPE]` - Your character type (ape, cat, human, etc.)
- `[ART_STYLE]` - Your collection's art style
- `[COLOR_SCHEME]` - Your collection's color palette
- `[SIZE]` - Image dimensions (e.g., 1000x1000, 2048x2048)

### Style Consistency

Maintain consistency by:
- Using the same art style keywords across all prompts
- Keeping color palette consistent
- Maintaining character proportions
- Using consistent lighting and shading

## Best Practices

### 1. Prompt Engineering
- Be specific and descriptive
- Include style references
- Specify visual details
- Use consistent terminology

### 2. Quality Control
- Test each prompt type before full generation
- Review outputs for consistency
- Adjust prompts based on results
- Document successful variations

### 3. Rarity Implementation
- Use different prompt complexity for rarity tiers
- Common traits: Simple, straightforward prompts
- Rare traits: More detailed, special effect prompts
- Legendary traits: Complex, unique combination prompts

### 4. Batch Processing
- Create prompt templates
- Use variables for batch generation
- Maintain prompt logs
- Track which prompts produce best results

## Example Workflow

**Starting Point:** Styled avatar image from avatar system (e.g., cyberpunk-styled avatar)

```
1. Start with styled avatar: Cyberpunk-styled avatar (already created by avatar system)

2. Edit background: Use prompt from 01-background-traits.md
   "Change background to solid blue. 
   Maintain the existing cyberpunk art style. 
   Preserve the original artistic rendering technique. 
   Only change the background, keep character unchanged."

3. Edit fur color: Use prompt from 03-fur-skin-color-traits.md
   "Change the fur color to golden yellow. 
   Maintain the existing cyberpunk art style. 
   Preserve neon lighting and digital art aesthetic. 
   Only modify the fur color, keep everything else unchanged."

4. Edit clothing: Use prompt from 08-clothing-traits.md
   "Add a red hoodie to the character. 
   Maintain the existing cyberpunk art style. 
   Preserve the original artistic rendering technique. 
   The hoodie should match the cyberpunk aesthetic. 
   Only add the clothing, keep everything else unchanged."

5. Edit eyes: Use prompt from 04-eyes-traits.md
   "Add laser eyes effect with glowing red beams. 
   Maintain the existing cyberpunk art style. 
   Preserve neon lighting aesthetic. 
   The laser effect should be sharp and neon-like. 
   Only modify the eyes, keep everything else unchanged."

6. Edit special effects: Use prompt from 10-special-effects-traits.md
   "Add a golden aura glow around the character. 
   Maintain the existing cyberpunk art style. 
   Preserve the original artistic rendering technique. 
   The aura should match the cyberpunk neon aesthetic. 
   Only add the effect, keep everything else unchanged."
```

**Result:** Cyberpunk-styled avatar with blue background, golden fur, red hoodie, laser eyes, and golden aura

## Technical Considerations

### Image Formats
- **Input**: PNG with transparency (preferred)
- **Output**: PNG, 1000x1000px minimum
- **Layers**: Maintain layer structure when possible

### Resolution
- **Profile Picture**: 400x400px to 1000x1000px
- **Full Display**: 2000x2000px to 4000x4000px
- **Generation**: Start high, scale down if needed

### Consistency
- Use same seed values when possible
- Maintain aspect ratios
- Keep character positioning consistent
- Preserve art style across all traits

## Prompt Optimization Tips

1. **Specificity**: More specific prompts = better results
2. **Style Keywords**: Include art style in every prompt
3. **Negative Prompts**: Use to exclude unwanted elements
4. **Iteration**: Refine prompts through testing
5. **Documentation**: Keep track of what works

## Troubleshooting

### Common Issues

**Inconsistent Results:**
- Use more specific style keywords
- Include reference to base character
- Specify exact positioning

**Trait Overlap:**
- Apply traits in correct order
- Use layer masking when possible
- Specify exclusion of conflicting traits

**Quality Variations:**
- Use consistent quality keywords
- Maintain resolution standards
- Test prompts before batch use

## Next Steps

1. Review each trait category prompt file
2. Customize prompts for your collection
3. Test prompts on sample images
4. Create prompt templates for batch processing
5. Document successful prompt variations
6. Build your trait application workflow

---

## File Structure

```
docs/research/
├── AI_PROMPTS_TRAIT_APPLICATION.md (this file)
└── styles/
    ├── README.md
    ├── STYLE_FACTORY_PATTERN.md
    ├── STYLE_FACTORY_IMPLEMENTATION.md
    ├── BASE_TRAITS.md
    ├── MIGRATION_GUIDE.md
    └── [style-name]/
        ├── README.md
        ├── background-traits.md
        ├── eyes-traits.md
        ├── expressions-traits.md
        ├── clothing-traits.md
        ├── accessories-traits.md
        └── special-effects-traits.md
```

---

*Last Updated: January 2025*

