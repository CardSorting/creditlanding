/**
 * Watercolor Style Factory
 * Implements trait generation for watercolor art style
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

export class WatercolorStyleFactory extends BaseStyleFactory {
  styleId = 'watercolor';
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        'Pastel Sky',
        'common',
        styleName,
        styleModifier,
        'Use soft pastels (blues, pinks, purples). Add organic color bleeds and artistic brush strokes.'
      ),
      createBackgroundTrait(
        'Garden Scene',
        'common',
        styleName,
        styleModifier,
        'Maintain soft, flowing edges. Use organic shapes with gentle color bleeds.'
      ),
      createBackgroundTrait(
        'Ocean Waves',
        'uncommon',
        styleName,
        styleModifier,
        'Use flowing brush strokes. Add organic color bleeds and artistic texture.'
      ),
      createBackgroundTrait(
        'Sunset Glow',
        'rare',
        styleName,
        styleModifier,
        'Use warm oranges, pinks, and purples. Add soft glowing effects with organic bleeds.'
      ),
      createBackgroundTrait(
        'Dreamy Clouds',
        'epic',
        styleName,
        styleModifier,
        'Use iridescent pastels. Add depth with layered brush strokes and organic shapes.'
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
        { styleSpecificInstructions: 'Soft, flowing features with gentle edges. NFT profile picture style.' }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Gentle closed eyelids with watercolor softness. NFT collection aesthetic.' }
      ),
      createColoredEyesTrait(
        'Soft Blue',
        '#87CEEB',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have soft, flowing edges with gentle color bleeds, creating a sense of artistic beauty. Organic, pastel appearance.'
      ),
      createColoredEyesTrait(
        'Soft Pink',
        '#FFB6C1',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have soft, organic shapes with pastel color bleeds, creating a sense of gentle beauty. Soft, dreamy appearance.'
      ),
      createSpecialEffectTrait(
        'Watercolor Sparkle',
        'rare',
        styleName,
        styleModifier,
        'Use soft brush strokes for sparkles. Add organic color bleeds around highlights.'
      ),
      createGlowEffectTrait(
        'Dreamy Glow',
        'epic',
        styleName,
        styleModifier,
        'Use iridescent pastels with soft color bleeds. Add depth with layered brush strokes.'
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
          name: 'Gentle Smile',
          styleSpecificInstructions: 'Maintain soft features with gentle pastel lighting on the face.' 
        }
      ),
      createSpecialEffectTrait(
        'Dreamy',
        'uncommon',
        styleName,
        styleModifier,
        'Use soft, flowing edges. Add gentle color bleeds around features.'
      ),
      createSpecialEffectTrait(
        'Serene',
        'rare',
        styleName,
        styleModifier,
        'Use dramatic soft lighting with pastel accents. Add depth with organic shapes.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        'Flowing Dress',
        'common',
        styleName,
        styleModifier,
        'Use soft brush strokes. Add organic color bleeds and artistic texture.'
      ),
      createClothingTrait(
        'Pastel Scarf',
        'uncommon',
        styleName,
        styleModifier,
        'Use flowing brush strokes. Add organic shapes with pastel colors.'
      ),
      createClothingTrait(
        'Artistic Jacket',
        'rare',
        styleName,
        styleModifier,
        'Use layered brush strokes. Add depth with organic color bleeds.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        'Flower Crown',
        'uncommon',
        styleName,
        styleModifier,
        'Use soft, flowing edges. Add gentle color bleeds between flowers.'
      ),
      createAccessoryTrait(
        'Pastel Jewelry',
        'rare',
        styleName,
        styleModifier,
        'Use soft brush strokes. Add organic color bleeds around jewelry.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        'Pastel Aura',
        'rare',
        styleName,
        styleModifier,
        'Use soft pastels with organic color bleeds. Add depth with layered brush strokes.'
      ),
      createGlowEffectTrait(
        'Color Bleed',
        'epic',
        styleName,
        styleModifier,
        'Use organic shapes with flowing colors. Add depth with layered effects.'
      ),
      createSpecialEffectTrait(
        'Ethereal Glow',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple watercolor effects: color bleeds, brush strokes, organic shapes. Use high contrast with soft lighting.'
      ),
    ];
  }
}
