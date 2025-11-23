/**
 * Cyberpunk Style Factory
 * Implements trait generation for cyberpunk art style
 * Uses centralized configuration and helper functions to reduce boilerplate
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait, RarityTier } from '../types';
import {
  createColoredEyesTrait,
  createGlowEffectTrait,
  createClothingTrait,
  createBackgroundTrait,
  createAccessoryTrait,
  createSpecialEffectTrait,
} from '../helpers/TraitHelpers';
import { createTraitFromTemplate, COMMON_TRAIT_TEMPLATES } from '../templates/TraitTemplates';

export class CyberpunkStyleFactory extends BaseStyleFactory {
  // Style ID - must match config
  styleId = 'cyberpunk';
  
  // styleName and promptModifier are inherited from BaseStyleFactory
  // which reads from centralized StyleConfig
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        'Neon City',
        'common',
        styleName,
        styleModifier,
        'Use neon blues, pinks, and purples. Add digital artifacts and chromatic aberration effects.'
      ),
      createBackgroundTrait(
        'Dark Alley',
        'common',
        styleName,
        styleModifier,
        'Maintain high contrast with neon highlights. Add volumetric fog and rain effects.'
      ),
      createBackgroundTrait(
        'Cyber Space',
        'uncommon',
        styleName,
        styleModifier,
        'Use electric blues and greens. Add glitch effects and digital artifacts.'
      ),
      createBackgroundTrait(
        'Neon Wasteland',
        'rare',
        styleName,
        styleModifier,
        'Combine desaturated colors with vibrant neon accents. Add dust particles and atmospheric haze.'
      ),
      createBackgroundTrait(
        'Holographic Void',
        'epic',
        styleName,
        styleModifier,
        'Use iridescent colors and energy effects. Add depth with volumetric lighting.'
      ),
    ];
  }
  
  getEyesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      // Common traits from templates
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.normal,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Sharp, angular features with subtle neon highlights. NFT profile picture style.' }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Gentle closed eyelids with cyberpunk lighting. NFT collection aesthetic.' }
      ),
      // Colored eyes using helper
      createColoredEyesTrait(
        'Neon Blue',
        '#00FFFF',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should pulse with electric energy, creating a sense of technological power. Sharp, angular irises with neon highlights.'
      ),
      createColoredEyesTrait(
        'Neon Pink',
        '#FF1493',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should crackle with electric energy, matching the cyberpunk neon aesthetic. Vibrant, electric appearance.'
      ),
      createSpecialEffectTrait(
        'Laser Eyes',
        'rare',
        styleName,
        styleModifier,
        'Add particle effects and energy trails. Use high contrast with the background.'
      ),
      createSpecialEffectTrait(
        'Holographic Eyes',
        'epic',
        styleName,
        styleModifier,
        'Use iridescent colors and animated data patterns. Add depth with volumetric effects.'
      ),
    ];
  }
  
  getExpressionTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.expression.neutral,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Maintain sharp features with subtle neon lighting on the face.' }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.expression.smile,
        styleName,
        styleModifier,
        { 
          name: 'Confident Smile',
          styleSpecificInstructions: 'Add subtle glow effects around the smile. Maintain futuristic aesthetic.' 
        }
      ),
      createSpecialEffectTrait(
        'Determined',
        'uncommon',
        styleName,
        styleModifier,
        'Add energy effects around the eyes. Use high contrast lighting.'
      ),
      createSpecialEffectTrait(
        'Mysterious',
        'rare',
        styleName,
        styleModifier,
        'Use dramatic lighting with neon accents. Add depth with shadows.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        'Tech Jacket',
        'common',
        styleName,
        styleModifier,
        'Use dark base colors with neon highlights. Add tech details and patterns.'
      ),
      createClothingTrait(
        'Holographic Armor',
        'rare',
        styleName,
        styleModifier,
        'Use iridescent materials with energy glows. Add depth with volumetric effects.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        'Neon Glasses',
        'uncommon',
        styleName,
        styleModifier,
        'Use vibrant neon colors. Add HUD-like display elements.'
      ),
      createAccessoryTrait(
        'Cyber Implant',
        'rare',
        styleName,
        styleModifier,
        'Use metallic materials with neon accents. Add energy glow effects.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        'Neon Aura',
        'rare',
        styleName,
        styleModifier,
        'Use vibrant neon colors with particle effects. Add depth with volumetric lighting.'
      ),
      createGlowEffectTrait(
        'Data Stream',
        'epic',
        styleName,
        styleModifier,
        'Use electric blues and greens. Add animated data patterns and glitch effects.'
      ),
      createSpecialEffectTrait(
        'Cyber Void',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple effects: energy, particles, distortion. Use high contrast and dramatic lighting.'
      ),
    ];
  }
}
