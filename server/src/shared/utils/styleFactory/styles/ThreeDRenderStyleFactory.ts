/**
 * 3D Render Style Factory
 * Implements trait generation for 3D render art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';

export class ThreeDRenderStyleFactory extends BaseStyleFactory {
  styleId = '3d-render';
  
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);

    const traitSet = builder
      // Backgrounds
      .withBackground('3D Sky', 'common', 'Use volumetric lighting. Add soft shadows and cute, stylized appearance.')
      .withBackground('3D Room', 'common', 'Maintain volumetric lighting. Add depth with soft shadows.')
      .withBackground('3D Nature', 'uncommon', 'Use volumetric effects. Add depth with soft shadows and stylized shapes.')
      .withBackground('3D Fantasy', 'rare', 'Use soft lighting with volumetric effects. Add depth with cute, stylized details.')
      .withBackground('3D Void', 'epic', 'Use volumetric effects with soft lighting. Add depth with 3D rendered details.')
      
      // Eyes
      .withCommonEyes({
        normal: '3D rendered, volumetric features with soft lighting. NFT profile picture style.',
        closed: '3D rendered closed eyelids with volumetric softness. NFT collection aesthetic.',
      })
      .withColoredEyes('3D Blue', '#3498DB', 'uncommon', 'The eyes should be 3D rendered with volumetric depth and soft highlights. Vibrant, 3D rendered appearance.')
      .withColoredEyes('3D Green', '#2ECC71', 'uncommon', 'The eyes should be 3D rendered with volumetric softness and cute highlights. Bright, 3D rendered appearance.')
      .withSpecialEffect('Sparkle 3D', 'rare', 'Use soft lighting with volumetric effects. Add cute, stylized sparkles.')
      .withGlowEffect('Glow 3D', 'epic', 'Use volumetric effects with soft lighting. Add depth with 3D rendered glow.')
      
      // Expressions
      .withCommonExpressions({
        smile: { name: 'Cute Smile', instructions: 'Maintain soft, volumetric features. Use cute, stylized appearance.' },
      })
      .withSpecialEffect('Happy', 'uncommon', 'Use volumetric lighting. Add depth with soft shadows.')
      .withSpecialEffect('Mysterious', 'rare', 'Use soft lighting with volumetric effects. Add depth with 3D rendered details.')
      
      // Clothing
      .withClothingItem('3D Outfit', 'common', 'Use volumetric lighting. Add depth with soft shadows and cute, stylized appearance.')
      .withClothingItem('3D Armor', 'rare', 'Use soft lighting with volumetric effects. Add depth with 3D rendered details.')
      
      // Accessories
      .withAccessory('3D Glasses', 'uncommon', 'Use volumetric lighting. Add cute, stylized appearance.')
      .withAccessory('3D Accessories', 'rare', 'Use soft lighting with volumetric effects. Add depth with 3D rendered details.')
      
      // Special Effects
      .withGlowEffect('3D Particles', 'rare', 'Use volumetric effects with soft lighting. Add cute, stylized particles.')
      .withGlowEffect('3D Aura', 'epic', 'Use volumetric effects. Add depth with soft lighting and 3D rendered details.')
      .withSpecialEffect('3D Magic', 'legendary', 'Combine multiple 3D effects: particles, aura, lighting. Use soft lighting and volumetric depth.')
      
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
