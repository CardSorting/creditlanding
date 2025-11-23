/**
 * Pencil Sketch Style Factory
 * Implements trait generation for pencil sketch art style
 * Uses centralized configuration and helper functions to reduce boilerplate
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import {
  createGlowEffectTrait,
  createClothingTrait,
  createBackgroundTrait,
  createAccessoryTrait,
  createSpecialEffectTrait,
} from '../helpers/TraitHelpers';
import { createTraitFromTemplate, COMMON_TRAIT_TEMPLATES } from '../templates/TraitTemplates';

export class PencilSketchStyleFactory extends BaseStyleFactory {
  styleId = 'pencil-sketch';
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        'Sketch Background',
        'common',
        styleName,
        styleModifier,
        'Use rough lines with charcoal shading. Maintain sketchbook appearance.'
      ),
      createBackgroundTrait(
        'Textured Paper',
        'common',
        styleName,
        styleModifier,
        'Maintain monochrome. Add rough lines and sketchbook texture.'
      ),
      createBackgroundTrait(
        'Cross-Hatched',
        'uncommon',
        styleName,
        styleModifier,
        'Use rough lines with charcoal shading. Add depth with cross-hatching.'
      ),
      createBackgroundTrait(
        'Dramatic Shading',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast shading. Add depth with graphite texture.'
      ),
      createBackgroundTrait(
        'Master Sketch',
        'epic',
        styleName,
        styleModifier,
        'Use layered graphite with charcoal depth. Add dramatic contrast with rough lines.'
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
          prompt: 'Edit the character\'s eyes to be normal, standard eyes with hand-drawn proportions, graphite texture, and sketchbook aesthetic.',
          styleSpecificInstructions: 'Hand-drawn, sketchy features with graphite texture. NFT profile picture style.' 
        }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: 'Hand-drawn closed eyelids with graphite texture. NFT collection aesthetic.' }
      ),
      createSpecialEffectTrait(
        'Dark Shaded Eyes',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have rich, textured shading with charcoal depth. Dark, dramatic, hand-drawn appearance.'
      ),
      createSpecialEffectTrait(
        'Light Shaded Eyes',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should have soft, textured shading with graphite highlights. Light, gentle, hand-drawn appearance.'
      ),
      createSpecialEffectTrait(
        'Cross-Hatched Eyes',
        'rare',
        styleName,
        styleModifier,
        'Use rough lines with charcoal shading. Add depth with cross-hatching.'
      ),
      createSpecialEffectTrait(
        'Master Eyes',
        'epic',
        styleName,
        styleModifier,
        'Use layered graphite with charcoal depth. Add dramatic contrast with rough lines.'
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
          name: 'Sketch Smile',
          styleSpecificInstructions: 'Maintain rough lines with charcoal shading on the face.' 
        }
      ),
      createSpecialEffectTrait(
        'Contemplative',
        'uncommon',
        styleName,
        styleModifier,
        'Use charcoal shading. Add depth with rough lines.'
      ),
      createSpecialEffectTrait(
        'Dramatic',
        'rare',
        styleName,
        styleModifier,
        'Use high contrast shading. Add depth with graphite texture.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        'Sketch Clothing',
        'common',
        styleName,
        styleModifier,
        'Use rough lines with charcoal shading. Maintain monochrome appearance.'
      ),
      createClothingTrait(
        'Textured Outfit',
        'rare',
        styleName,
        styleModifier,
        'Use layered graphite. Add depth with dramatic shading.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        'Sketch Accessories',
        'uncommon',
        styleName,
        styleModifier,
        'Use rough lines with charcoal shading. Add depth with cross-hatching.'
      ),
      createAccessoryTrait(
        'Master Accessories',
        'epic',
        styleName,
        styleModifier,
        'Use layered graphite with charcoal depth. Add dramatic contrast.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        'Sketch Lines',
        'rare',
        styleName,
        styleModifier,
        'Use rough lines with charcoal shading. Add depth with cross-hatching.'
      ),
      createGlowEffectTrait(
        'Texture Overlay',
        'epic',
        styleName,
        styleModifier,
        'Use layered graphite. Add depth with dramatic shading and rough lines.'
      ),
      createSpecialEffectTrait(
        'Master Sketch Effect',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple sketch effects: shading, cross-hatching, texture. Use high contrast and dramatic graphite depth.'
      ),
    ];
  }
}
