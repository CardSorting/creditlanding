/**
 * 3D Render Style Factory
 * Implements trait generation for 3D render art style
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

export class ThreeDRenderStyleFactory extends BaseStyleFactory {
  styleId = '3d-render';
  
  getBackgroundTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createBackgroundTrait(
        '3D Sky',
        'common',
        styleName,
        styleModifier,
        'Use volumetric lighting. Add soft shadows and cute, stylized appearance.'
      ),
      createBackgroundTrait(
        '3D Room',
        'common',
        styleName,
        styleModifier,
        'Maintain volumetric lighting. Add depth with soft shadows.'
      ),
      createBackgroundTrait(
        '3D Nature',
        'uncommon',
        styleName,
        styleModifier,
        'Use volumetric effects. Add depth with soft shadows and stylized shapes.'
      ),
      createBackgroundTrait(
        '3D Fantasy',
        'rare',
        styleName,
        styleModifier,
        'Use soft lighting with volumetric effects. Add depth with cute, stylized details.'
      ),
      createBackgroundTrait(
        '3D Void',
        'epic',
        styleName,
        styleModifier,
        'Use volumetric effects with soft lighting. Add depth with 3D rendered details.'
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
          prompt: 'Edit the character\'s eyes to be normal, standard 3D rendered eyes with Pixar-like proportions and soft lighting.',
          styleSpecificInstructions: '3D rendered, volumetric features with soft lighting. NFT profile picture style.' 
        }
      ),
      createTraitFromTemplate(
        COMMON_TRAIT_TEMPLATES.eyes.closed,
        styleName,
        styleModifier,
        { styleSpecificInstructions: '3D rendered closed eyelids with volumetric softness. NFT collection aesthetic.' }
      ),
      createColoredEyesTrait(
        '3D Blue',
        '#3498DB',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should be 3D rendered with volumetric depth and soft highlights. Vibrant, 3D rendered appearance.'
      ),
      createColoredEyesTrait(
        '3D Green',
        '#2ECC71',
        'uncommon',
        styleName,
        styleModifier,
        'The eyes should be 3D rendered with volumetric softness and cute highlights. Bright, 3D rendered appearance.'
      ),
      createSpecialEffectTrait(
        'Sparkle 3D',
        'rare',
        styleName,
        styleModifier,
        'Use soft lighting with volumetric effects. Add cute, stylized sparkles.'
      ),
      createGlowEffectTrait(
        'Glow 3D',
        'epic',
        styleName,
        styleModifier,
        'Use volumetric effects with soft lighting. Add depth with 3D rendered glow.'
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
          name: 'Cute Smile',
          styleSpecificInstructions: 'Maintain soft, volumetric features. Use cute, stylized appearance.' 
        }
      ),
      createSpecialEffectTrait(
        'Happy',
        'uncommon',
        styleName,
        styleModifier,
        'Use volumetric lighting. Add depth with soft shadows.'
      ),
      createSpecialEffectTrait(
        'Mysterious',
        'rare',
        styleName,
        styleModifier,
        'Use soft lighting with volumetric effects. Add depth with 3D rendered details.'
      ),
    ];
  }
  
  getClothingTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createClothingTrait(
        '3D Outfit',
        'common',
        styleName,
        styleModifier,
        'Use volumetric lighting. Add depth with soft shadows and cute, stylized appearance.'
      ),
      createClothingTrait(
        '3D Armor',
        'rare',
        styleName,
        styleModifier,
        'Use soft lighting with volumetric effects. Add depth with 3D rendered details.'
      ),
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createAccessoryTrait(
        '3D Glasses',
        'uncommon',
        styleName,
        styleModifier,
        'Use volumetric lighting. Add cute, stylized appearance.'
      ),
      createAccessoryTrait(
        '3D Accessories',
        'rare',
        styleName,
        styleModifier,
        'Use soft lighting with volumetric effects. Add depth with 3D rendered details.'
      ),
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    const styleName = this.styleName;
    const styleModifier = this.promptModifier;
    
    return [
      createGlowEffectTrait(
        '3D Particles',
        'rare',
        styleName,
        styleModifier,
        'Use volumetric effects with soft lighting. Add cute, stylized particles.'
      ),
      createGlowEffectTrait(
        '3D Aura',
        'epic',
        styleName,
        styleModifier,
        'Use volumetric effects. Add depth with soft lighting and 3D rendered details.'
      ),
      createSpecialEffectTrait(
        '3D Magic',
        'legendary',
        styleName,
        styleModifier,
        'Combine multiple 3D effects: particles, aura, lighting. Use soft lighting and volumetric depth.'
      ),
    ];
  }
}
