/**
 * Watercolor Style Factory
 * Implements trait generation for watercolor art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';

export class WatercolorStyleFactory extends BaseStyleFactory {
  styleId = 'watercolor';
  
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);

    const traitSet = builder
      // Backgrounds
      .withBackground('Pastel Sky', 'common', 'Use soft pastels (blues, pinks, purples). Add organic color bleeds and artistic brush strokes.')
      .withBackground('Garden Scene', 'common', 'Maintain soft, flowing edges. Use organic shapes with gentle color bleeds.')
      .withBackground('Ocean Waves', 'uncommon', 'Use flowing brush strokes. Add organic color bleeds and artistic texture.')
      .withBackground('Sunset Glow', 'rare', 'Use warm oranges, pinks, and purples. Add soft glowing effects with organic bleeds.')
      .withBackground('Dreamy Clouds', 'epic', 'Use iridescent pastels. Add depth with layered brush strokes and organic shapes.')
      
      // Eyes
      .withCommonEyes({
        normal: 'Soft, flowing features with gentle edges. NFT profile picture style.',
        closed: 'Gentle closed eyelids with watercolor softness. NFT collection aesthetic.',
      })
      .withColoredEyes('Soft Blue', '#87CEEB', 'uncommon', 'The eyes should have soft, flowing edges with gentle color bleeds, creating a sense of artistic beauty. Organic, pastel appearance.')
      .withColoredEyes('Soft Pink', '#FFB6C1', 'uncommon', 'The eyes should have soft, organic shapes with pastel color bleeds, creating a sense of gentle beauty. Soft, dreamy appearance.')
      .withSpecialEffect('Watercolor Sparkle', 'rare', 'Use soft brush strokes for sparkles. Add organic color bleeds around highlights.')
      .withGlowEffect('Dreamy Glow', 'epic', 'Use iridescent pastels with soft color bleeds. Add depth with layered brush strokes.')
      
      // Expressions
      .withCommonExpressions({
        smile: { name: 'Gentle Smile', instructions: 'Maintain soft features with gentle pastel lighting on the face.' },
      })
      .withSpecialEffect('Dreamy', 'uncommon', 'Use soft, flowing edges. Add gentle color bleeds around features.')
      .withSpecialEffect('Serene', 'rare', 'Use dramatic soft lighting with pastel accents. Add depth with organic shapes.')
      
      // Clothing
      .withClothingItem('Flowing Dress', 'common', 'Use soft brush strokes. Add organic color bleeds and artistic texture.')
      .withClothingItem('Pastel Scarf', 'uncommon', 'Use flowing brush strokes. Add organic shapes with pastel colors.')
      .withClothingItem('Artistic Jacket', 'rare', 'Use layered brush strokes. Add depth with organic color bleeds.')
      
      // Accessories
      .withAccessory('Flower Crown', 'uncommon', 'Use soft, flowing edges. Add gentle color bleeds between flowers.')
      .withAccessory('Pastel Jewelry', 'rare', 'Use soft brush strokes. Add organic color bleeds around jewelry.')
      
      // Special Effects
      .withGlowEffect('Pastel Aura', 'rare', 'Use soft pastels with organic color bleeds. Add depth with layered brush strokes.')
      .withGlowEffect('Color Bleed', 'epic', 'Use organic shapes with flowing colors. Add depth with layered effects.')
      .withSpecialEffect('Ethereal Glow', 'legendary', 'Combine multiple watercolor effects: color bleeds, brush strokes, organic shapes. Use high contrast with soft lighting.')
      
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
