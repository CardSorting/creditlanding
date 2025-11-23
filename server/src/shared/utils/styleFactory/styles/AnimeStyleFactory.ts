/**
 * Anime Style Factory
 * Implements trait generation for anime art style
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

export class AnimeStyleFactory extends BaseStyleFactory {
  styleId = 'anime';
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        'Anime Sky',
        'common',
        styleName,
        styleModifier,
        'Use vibrant colors with cel shading. Add expressive, stylized shapes.'
      ),
      createBackgroundTrait(
        'Anime City',
        'common',
        styleName,
        styleModifier,
        'Use cel shading. Add vibrant colors and expressive details.'
      ),
      createBackgroundTrait(
        'Magical Forest',
        'uncommon',
        styleName,
        styleModifier,
        'Use vibrant colors with cel shading. Add expressive, organic shapes.'
      ),
      createBackgroundTrait(
        'Starry Night',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast with vibrant colors. Add cel shading and expressive details.'
      ),
      createBackgroundTrait(
        'Spirit Realm',
        'epic',
        styleName,
        styleModifier,
        'Use iridescent colors with cel shading. Add depth with expressive effects.'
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
        { 
          prompt: 'Edit the character\'s eyes to be normal, standard anime-style eyes with large, expressive proportions and vibrant colors.',
          styleSpecificInstructions: 'Large, expressive features with anime-style highlights. NFT profile picture style.' 
        }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Gentle closed eyelids with anime softness. NFT collection aesthetic.' }
      ),
      createColoredEyesTrait(
        'Vibrant Blue',
        '#3498DB',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should be large and expressive with anime-style highlights and sparkles. Vibrant, expressive appearance.'
      ),
      createColoredEyesTrait(
        'Vibrant Green',
        '#2ECC71',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should be large and expressive with anime-style highlights. Bright, stylized appearance.'
      ),
      createSpecialEffectTrait(
        'Sparkle Eyes',
        'rare',
        styleName,
        styleModifier,
        'Use vibrant colors with cel shading. Add expressive sparkle effects.'
      ),
      createGlowEffectTrait(
        'Magical Glow',
        'epic',
        styleName,
        styleModifier,
        'Use iridescent colors with expressive highlights. Add depth with cel shading.'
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
          name: 'Happy Smile',
          styleSpecificInstructions: 'Maintain large, expressive features. Use vibrant colors with cel shading.' 
        }
      ),
      createSpecialEffectTrait(
        'Determined',
        'uncommon',
        styleName,
        styleModifier,
        'Use high contrast with vibrant colors. Add expressive details.'
      ),
      createSpecialEffectTrait(
        'Mysterious',
        'rare',
        styleName,
        styleModifier,
        'Use dramatic cel shading. Add depth with vibrant accents.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        'Anime Uniform',
        'common',
        styleName,
        styleModifier,
        'Use vibrant colors with cel shading. Add expressive, stylized details.'
      ),
      createClothingTrait(
        'Magical Dress',
        'rare',
        styleName,
        styleModifier,
        'Use iridescent colors. Add expressive details with cel shading.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        'Anime Hairpin',
        'uncommon',
        styleName,
        styleModifier,
        'Use vibrant colors with cel shading. Add expressive details.'
      ),
      createAccessoryTrait(
        'Magical Jewelry',
        'rare',
        styleName,
        styleModifier,
        'Use iridescent colors. Add expressive sparkle effects.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        'Anime Sparkles',
        'rare',
        styleName,
        styleModifier,
        'Use vibrant colors with cel shading. Add expressive sparkle patterns.'
      ),
      createGlowEffectTrait(
        'Magical Aura',
        'epic',
        styleName,
        styleModifier,
        'Use iridescent colors. Add depth with expressive cel shading.'
      ),
      createSpecialEffectTrait(
        'Spirit Energy',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple anime effects: sparkles, aura, energy. Use high contrast and vibrant colors.'
      ),
    ];
  }
}
