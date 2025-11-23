/**
 * Oil Painting Style Factory
 * Implements trait generation for oil painting art style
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

export class OilPaintingStyleFactory extends BaseStyleFactory {
  styleId = 'oil-painting';
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        'Classical Sky',
        'common',
        styleName,
        styleModifier,
        'Use rich colors with canvas texture. Add chiaroscuro lighting and impasto effects.'
      ),
      createBackgroundTrait(
        'Studio Backdrop',
        'common',
        styleName,
        styleModifier,
        'Maintain museum quality aesthetic. Use dramatic lighting with rich textures.'
      ),
      createBackgroundTrait(
        'Baroque Interior',
        'uncommon',
        styleName,
        styleModifier,
        'Use dramatic chiaroscuro. Add textured brushwork and canvas texture.'
      ),
      createBackgroundTrait(
        'Dramatic Landscape',
        'rare',
        styleName,
        styleModifier,
        'Use rich colors with impasto effects. Add depth with chiaroscuro.'
      ),
      createBackgroundTrait(
        'Masterpiece Background',
        'epic',
        styleName,
        styleModifier,
        'Use layered brushwork with impasto. Add depth with chiaroscuro and canvas texture.'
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
          prompt: 'Edit the character\'s eyes to be normal, standard eyes with realistic proportions, textured brushwork, and classical painting aesthetic.',
          styleSpecificInstructions: 'Textured, dramatic features with classical painting highlights. NFT profile picture style.' 
        }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Textured closed eyelids with rembrandt lighting. NFT collection aesthetic.' }
      ),
      createColoredEyesTrait(
        'Classical Blue',
        '#1E3A8A',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have textured, painterly appearance with classical highlights. Rich, classical appearance.'
      ),
      createColoredEyesTrait(
        'Warm Brown',
        '#8B4513',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have rich, textured appearance with dramatic lighting. Warm, classical appearance.'
      ),
      createSpecialEffectTrait(
        'Dramatic Gaze',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast with textured brushwork. Add depth with rembrandt lighting.'
      ),
      createSpecialEffectTrait(
        'Masterpiece Eyes',
        'epic',
        styleName,
        styleModifier,
        'Use layered brushwork with canvas texture. Add depth with chiaroscuro.'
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
        { 
          name: 'Noble Expression',
          styleSpecificInstructions: 'Maintain textured features with rembrandt lighting on the face.' 
        }
      ),
      createSpecialEffectTrait(
        'Contemplative',
        'uncommon',
        styleName,
        styleModifier,
        'Use chiaroscuro lighting. Add depth with textured brushwork.'
      ),
      createSpecialEffectTrait(
        'Dramatic',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast with impasto effects. Add depth with chiaroscuro.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        'Classical Robe',
        'common',
        styleName,
        styleModifier,
        'Use canvas texture. Add depth with chiaroscuro lighting.'
      ),
      createClothingTrait(
        'Baroque Garment',
        'rare',
        styleName,
        styleModifier,
        'Use layered brushwork. Add depth with dramatic lighting.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        'Classical Jewelry',
        'uncommon',
        styleName,
        styleModifier,
        'Use rich textures with rembrandt lighting. Add depth with chiaroscuro.'
      ),
      createAccessoryTrait(
        'Masterpiece Crown',
        'epic',
        styleName,
        styleModifier,
        'Use layered brushwork. Add depth with dramatic lighting.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        'Dramatic Lighting',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast with textured brushwork. Add depth with rembrandt lighting.'
      ),
      createGlowEffectTrait(
        'Canvas Texture',
        'epic',
        styleName,
        styleModifier,
        'Use layered brushwork. Add depth with textured effects.'
      ),
      createSpecialEffectTrait(
        'Masterpiece Glow',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple oil painting effects: texture, lighting, impasto. Use high contrast and dramatic lighting.'
      ),
    ];
  }
}
