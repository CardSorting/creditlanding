/**
 * Pixel Art Style Factory
 * Implements trait generation for pixel art style
 * Uses centralized configuration and helper functions to reduce boilerplate
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import {
  createColoredEyesTrait,
  createGlowEffectTrait,
  createClothingTrait,
  createBackgroundTrait,
  createAccessoryTrait,
  createSpecialEffectTrait,
} from '../helpers/TraitHelpers';
import { createTraitFromTemplate, COMMON_TRAIT_TEMPLATES } from '../templates/TraitTemplates';

export class PixelArtStyleFactory extends BaseStyleFactory {
  styleId = 'pixel-art';
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        'Pixel Sky',
        'common',
        styleName,
        styleModifier,
        'Use limited color palette (16-32 colors). Maintain sharp, blocky pixels.'
      ),
      createBackgroundTrait(
        'Retro City',
        'common',
        styleName,
        styleModifier,
        'Use sharp, angular pixels. Maintain retro game character appearance.'
      ),
      createBackgroundTrait(
        'Pixel Forest',
        'uncommon',
        styleName,
        styleModifier,
        'Use limited color palette. Add dithering effects for depth.'
      ),
      createBackgroundTrait(
        'Cyber Grid',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast colors. Add pixelated glow effects.'
      ),
      createBackgroundTrait(
        'Void Space',
        'epic',
        styleName,
        styleModifier,
        'Use dark base with bright pixel accents. Add depth with pixelated effects.'
      ),
    ];
  }
  
  getEyesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.normal,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Blocky, pixelated features with retro game style. NFT profile picture style.' }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Pixelated closed eyelids with retro game style. NFT collection aesthetic.' }
      ),
      createColoredEyesTrait(
        'Pixel Blue',
        '#0000FF',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have sharp, blocky pixels with retro game-style appearance. Blocky, pixelated irises.'
      ),
      createColoredEyesTrait(
        'Pixel Red',
        '#FF0000',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have blocky, pixelated appearance matching retro game aesthetic. Vibrant, pixelated appearance.'
      ),
      createSpecialEffectTrait(
        'Glowing Pixels',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast pixels. Add pixelated glow effects.'
      ),
      createSpecialEffectTrait(
        'Neon Pixels',
        'epic',
        styleName,
        styleModifier,
        'Use vibrant pixels with high contrast. Add pixelated neon glow.'
      ),
    ];
  }
  
  getExpressionTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.expression.smile,
        styleName,
        styleModifier,
        { 
          name: 'Pixel Smile',
          styleSpecificInstructions: 'Maintain sharp, blocky pixels. Use limited color palette.' 
        }
      ),
      createSpecialEffectTrait(
        'Determined',
        'uncommon',
        styleName,
        styleModifier,
        'Use sharp pixels. Add high contrast for definition.'
      ),
      createSpecialEffectTrait(
        'Mysterious',
        'rare',
        styleName,
        styleModifier,
        'Use dark pixels with bright accents. Add depth with dithering.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        'Pixel Jacket',
        'common',
        styleName,
        styleModifier,
        'Use sharp, angular pixels. Maintain retro game character appearance.'
      ),
      createClothingTrait(
        'Retro Armor',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast pixels. Add dithering for depth.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        'Pixel Glasses',
        'uncommon',
        styleName,
        styleModifier,
        'Use sharp pixels. Add high contrast for definition.'
      ),
      createAccessoryTrait(
        'Retro Cap',
        'rare',
        styleName,
        styleModifier,
        'Use limited color palette. Maintain sharp, angular pixels.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        'Pixel Particles',
        'rare',
        styleName,
        styleModifier,
        'Use blocky pixels with high contrast. Add retro game-style effects.'
      ),
      createGlowEffectTrait(
        'Glitch Pixels',
        'epic',
        styleName,
        styleModifier,
        'Use high contrast pixels. Add pixelated glitch patterns.'
      ),
      createSpecialEffectTrait(
        'Void Pixels',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple pixel effects: glitch, particles, distortion. Use high contrast and dramatic lighting.'
      ),
    ];
  }
}
