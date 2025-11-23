/**
 * Pop Art Style Factory
 * Implements trait generation for pop art style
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

export class PopArtStyleFactory extends BaseStyleFactory {
  styleId = 'pop-art';
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        'Pop Background',
        'common',
        styleName,
        styleModifier,
        'Use high contrast with halftone patterns. Add bold outlines and comic book dots.'
      ),
      createBackgroundTrait(
        'Warhol Style',
        'common',
        styleName,
        styleModifier,
        'Maintain high contrast. Add bold graphic design with vibrant colors.'
      ),
      createBackgroundTrait(
        'Comic Background',
        'uncommon',
        styleName,
        styleModifier,
        'Use comic book dots. Add high contrast with graphic design.'
      ),
      createBackgroundTrait(
        'Halftone Background',
        'rare',
        styleName,
        styleModifier,
        'Use halftone patterns. Add high contrast with vibrant colors.'
      ),
      createBackgroundTrait(
        'Masterpiece Pop',
        'epic',
        styleName,
        styleModifier,
        'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast and vibrant colors.'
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
          prompt: 'Edit the character\'s eyes to be normal, standard eyes with bold outlines, high contrast, and pop art graphic design.',
          styleSpecificInstructions: 'Bold, graphic features with high contrast. NFT profile picture style.' 
        }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Bold, graphic closed eyelids with pop art style. NFT collection aesthetic.' }
      ),
      createColoredEyesTrait(
        'Bold Blue',
        '#0000FF',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have bold, graphic appearance with high contrast highlights. Vibrant, bold, graphic appearance.'
      ),
      createColoredEyesTrait(
        'Bold Red',
        '#FF0000',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have bold, graphic appearance with vibrant contrast. Bold, vibrant, graphic appearance.'
      ),
      createSpecialEffectTrait(
        'Halftone Eyes',
        'rare',
        styleName,
        styleModifier,
        'Use halftone patterns. Add high contrast with graphic design.'
      ),
      createSpecialEffectTrait(
        'Masterpiece Eyes',
        'epic',
        styleName,
        styleModifier,
        'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast.'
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
          name: 'Bold Smile',
          styleSpecificInstructions: 'Maintain bold outlines with vibrant colors on the face.' 
        }
      ),
      createSpecialEffectTrait(
        'Graphic Expression',
        'uncommon',
        styleName,
        styleModifier,
        'Use halftone patterns. Add depth with bold outlines.'
      ),
      createSpecialEffectTrait(
        'Warhol Expression',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast with halftone patterns. Add bold graphic details.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        'Pop Outfit',
        'common',
        styleName,
        styleModifier,
        'Use high contrast with halftone patterns. Add bold graphic details.'
      ),
      createClothingTrait(
        'Warhol Garment',
        'rare',
        styleName,
        styleModifier,
        'Combine multiple pop art effects. Use high contrast with bold outlines.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        'Pop Accessories',
        'uncommon',
        styleName,
        styleModifier,
        'Use high contrast. Add halftone patterns and comic book dots.'
      ),
      createAccessoryTrait(
        'Masterpiece Accessories',
        'epic',
        styleName,
        styleModifier,
        'Combine multiple pop art effects. Use high contrast with graphic design.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        'Halftone Effect',
        'rare',
        styleName,
        styleModifier,
        'Use halftone patterns. Add high contrast with graphic design.'
      ),
      createGlowEffectTrait(
        'Comic Dots',
        'epic',
        styleName,
        styleModifier,
        'Use comic book dots. Add high contrast with graphic design.'
      ),
      createSpecialEffectTrait(
        'Warhol Masterpiece',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast and vibrant colors.'
      ),
    ];
  }
}
