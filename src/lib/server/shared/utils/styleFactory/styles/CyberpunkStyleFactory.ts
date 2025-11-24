/**
 * Cyberpunk Style Factory
 * Implements trait generation for cyberpunk art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';
import { createSpecialEffectTrait } from '../helpers/TraitHelpers';

export class CyberpunkStyleFactory extends BaseStyleFactory {
  styleId = 'cyberpunk';
  
  // Cache trait sets to avoid rebuilding on every call
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);
    const { styleName, styleModifier } = builder.styleInfo;

    // Build all traits using fluent builder API
    const traitSet = builder
      // Backgrounds
      .withBackground('Neon City', 'common', 'Use neon blues, pinks, and purples. Add digital artifacts and chromatic aberration effects.')
      .withBackground('Dark Alley', 'common', 'Maintain high contrast with neon highlights. Add volumetric fog and rain effects.')
      .withBackground('Cyber Space', 'uncommon', 'Use electric blues and greens. Add glitch effects and digital artifacts.')
      .withBackground('Neon Wasteland', 'rare', 'Combine desaturated colors with vibrant neon accents. Add dust particles and atmospheric haze.')
      .withBackground('Holographic Void', 'epic', 'Use iridescent colors and energy effects. Add depth with volumetric lighting.')
      
      // Eyes - common traits with custom instructions
      .withCommonEyes({
        normal: 'Sharp, angular features with subtle neon highlights. NFT profile picture style.',
        closed: 'Gentle closed eyelids with cyberpunk lighting. NFT collection aesthetic.',
      })
      // Colored eyes
      .withColoredEyes('Neon Blue', '#00FFFF', 'uncommon', 'The eyes should pulse with electric energy, creating a sense of technological power. Sharp, angular irises with neon highlights.')
      .withColoredEyes('Neon Pink', '#FF1493', 'uncommon', 'The eyes should crackle with electric energy, matching the cyberpunk neon aesthetic. Vibrant, electric appearance.')
      // Special eye effects
      .withSpecialEffect('Laser Eyes', 'rare', 'Add particle effects and energy trails. Use high contrast with the background.')
      .withSpecialEffect('Holographic Eyes', 'epic', 'Use iridescent colors and animated data patterns. Add depth with volumetric effects.')
      
      // Expressions - common traits with custom instructions
      .withCommonExpressions({
        neutral: 'Maintain sharp features with subtle neon lighting on the face.',
        smile: { name: 'Confident Smile', instructions: 'Add subtle glow effects around the smile. Maintain futuristic aesthetic.' },
      })
      .withSpecialEffect('Determined', 'uncommon', 'Add energy effects around the eyes. Use high contrast lighting.')
      .withSpecialEffect('Mysterious', 'rare', 'Use dramatic lighting with neon accents. Add depth with shadows.')
      
      // Clothing
      .withClothingItem('Tech Jacket', 'common', 'Use dark base colors with neon highlights. Add tech details and patterns.')
      .withClothingItem('Holographic Armor', 'rare', 'Use iridescent materials with energy glows. Add depth with volumetric effects.')
      
      // Accessories
      .withAccessory('Neon Glasses', 'uncommon', 'Use vibrant neon colors. Add HUD-like display elements.')
      .withAccessory('Cyber Implant', 'rare', 'Use metallic materials with neon accents. Add energy glow effects.')
      
      // Special Effects
      .withGlowEffect('Neon Aura', 'rare', 'Use vibrant neon colors with particle effects. Add depth with volumetric lighting.')
      .withGlowEffect('Data Stream', 'epic', 'Use electric blues and greens. Add animated data patterns and glitch effects.')
      .withSpecialEffect('Cyber Void', 'legendary', 'Combine multiple effects: energy, particles, distortion. Use high contrast and dramatic lighting.')
      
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
