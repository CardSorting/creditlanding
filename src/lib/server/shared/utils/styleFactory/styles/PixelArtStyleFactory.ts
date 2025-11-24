/**
 * Pixel Art Style Factory
 * Implements trait generation for pixel art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';

export class PixelArtStyleFactory extends BaseStyleFactory {
  styleId = 'pixel-art';
  
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);

    const traitSet = builder
      // Backgrounds
      .withBackground('Pixel Sky', 'common', 'Use limited color palette (16-32 colors). Maintain sharp, blocky pixels.')
      .withBackground('Retro City', 'common', 'Use sharp, angular pixels. Maintain retro game character appearance.')
      .withBackground('Pixel Forest', 'uncommon', 'Use limited color palette. Add dithering effects for depth.')
      .withBackground('Cyber Grid', 'rare', 'Use high contrast colors. Add pixelated glow effects.')
      .withBackground('Void Space', 'epic', 'Use dark base with bright pixel accents. Add depth with pixelated effects.')
      
      // Eyes
      .withCommonEyes({
        normal: 'Blocky, pixelated features with retro game style. NFT profile picture style.',
        closed: 'Pixelated closed eyelids with retro game style. NFT collection aesthetic.',
      })
      .withColoredEyes('Pixel Blue', '#0000FF', 'uncommon', 'The eyes should have sharp, blocky pixels with retro game-style appearance. Blocky, pixelated irises.')
      .withColoredEyes('Pixel Red', '#FF0000', 'uncommon', 'The eyes should have blocky, pixelated appearance matching retro game aesthetic. Vibrant, pixelated appearance.')
      .withSpecialEffect('Glowing Pixels', 'rare', 'Use high contrast pixels. Add pixelated glow effects.')
      .withSpecialEffect('Neon Pixels', 'epic', 'Use vibrant pixels with high contrast. Add pixelated neon glow.')
      
      // Expressions
      .withCommonExpressions({
        smile: { name: 'Pixel Smile', instructions: 'Maintain sharp, blocky pixels. Use limited color palette.' },
      })
      .withSpecialEffect('Determined', 'uncommon', 'Use sharp pixels. Add high contrast for definition.')
      .withSpecialEffect('Mysterious', 'rare', 'Use dark pixels with bright accents. Add depth with dithering.')
      
      // Clothing
      .withClothingItem('Pixel Jacket', 'common', 'Use sharp, angular pixels. Maintain retro game character appearance.')
      .withClothingItem('Retro Armor', 'rare', 'Use high contrast pixels. Add dithering for depth.')
      
      // Accessories
      .withAccessory('Pixel Glasses', 'uncommon', 'Use sharp pixels. Add high contrast for definition.')
      .withAccessory('Retro Cap', 'rare', 'Use limited color palette. Maintain sharp, angular pixels.')
      
      // Special Effects
      .withGlowEffect('Pixel Particles', 'rare', 'Use blocky pixels with high contrast. Add retro game-style effects.')
      .withGlowEffect('Glitch Pixels', 'epic', 'Use high contrast pixels. Add pixelated glitch patterns.')
      .withSpecialEffect('Void Pixels', 'legendary', 'Combine multiple pixel effects: glitch, particles, distortion. Use high contrast and dramatic lighting.')
      
      .build();

    this.traitCache = traitSet;
    return traitSet;
  }

  getBackgroundTraits(): Trait[] {
    return this.buildTraits().background;
  }

  getEyesTraits(): Trait[] {
    return this.buildTraits().eyes;
  }

  getExpressionTraits(): Trait[] {
    return this.buildTraits().expression;
  }

  getClothingTraits(): Trait[] {
    return this.buildTraits().clothing;
  }

  getAccessoriesTraits(): Trait[] {
    return this.buildTraits().accessories;
  }

  getSpecialEffectsTraits(): Trait[] {
    return this.buildTraits().specialEffects;
  }
}
