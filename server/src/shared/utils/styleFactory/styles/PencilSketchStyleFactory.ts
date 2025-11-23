/**
 * Pencil Sketch Style Factory
 * Implements trait generation for pencil sketch art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';

export class PencilSketchStyleFactory extends BaseStyleFactory {
  styleId = 'pencil-sketch';
  
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);

    const traitSet = builder
      // Backgrounds
      .withBackground('Sketch Background', 'common', 'Use rough lines with charcoal shading. Maintain sketchbook appearance.')
      .withBackground('Textured Paper', 'common', 'Maintain monochrome. Add rough lines and sketchbook texture.')
      .withBackground('Cross-Hatched', 'uncommon', 'Use rough lines with charcoal shading. Add depth with cross-hatching.')
      .withBackground('Dramatic Shading', 'rare', 'Use high contrast shading. Add depth with graphite texture.')
      .withBackground('Master Sketch', 'epic', 'Use layered graphite with charcoal depth. Add dramatic contrast with rough lines.')
      
      // Eyes
      .withCommonEyes({
        normal: 'Hand-drawn, sketchy features with graphite texture. NFT profile picture style.',
        closed: 'Hand-drawn closed eyelids with graphite texture. NFT collection aesthetic.',
      })
      .withSpecialEffect('Dark Shaded Eyes', 'uncommon', 'The eyes should have rich, textured shading with charcoal depth. Dark, dramatic, hand-drawn appearance.')
      .withSpecialEffect('Light Shaded Eyes', 'uncommon', 'The eyes should have soft, textured shading with graphite highlights. Light, gentle, hand-drawn appearance.')
      .withSpecialEffect('Cross-Hatched Eyes', 'rare', 'Use rough lines with charcoal shading. Add depth with cross-hatching.')
      .withSpecialEffect('Master Eyes', 'epic', 'Use layered graphite with charcoal depth. Add dramatic contrast with rough lines.')
      
      // Expressions
      .withCommonExpressions({
        smile: { name: 'Sketch Smile', instructions: 'Maintain rough lines with charcoal shading on the face.' },
      })
      .withSpecialEffect('Contemplative', 'uncommon', 'Use charcoal shading. Add depth with rough lines.')
      .withSpecialEffect('Dramatic', 'rare', 'Use high contrast shading. Add depth with graphite texture.')
      
      // Clothing
      .withClothingItem('Sketch Clothing', 'common', 'Use rough lines with charcoal shading. Maintain monochrome appearance.')
      .withClothingItem('Textured Outfit', 'rare', 'Use layered graphite. Add depth with dramatic shading.')
      
      // Accessories
      .withAccessory('Sketch Accessories', 'uncommon', 'Use rough lines with charcoal shading. Add depth with cross-hatching.')
      .withAccessory('Master Accessories', 'epic', 'Use layered graphite with charcoal depth. Add dramatic contrast.')
      
      // Special Effects
      .withGlowEffect('Sketch Lines', 'rare', 'Use rough lines with charcoal shading. Add depth with cross-hatching.')
      .withGlowEffect('Texture Overlay', 'epic', 'Use layered graphite. Add depth with dramatic shading and rough lines.')
      .withSpecialEffect('Master Sketch Effect', 'legendary', 'Combine multiple sketch effects: shading, cross-hatching, texture. Use high contrast and dramatic graphite depth.')
      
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
