/**
 * Pop Art Style Factory
 * Implements trait generation for pop art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';

export class PopArtStyleFactory extends BaseStyleFactory {
  styleId = 'pop-art';
  
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);

    const traitSet = builder
      // Backgrounds
      .withBackground('Pop Background', 'common', 'Use high contrast with halftone patterns. Add bold outlines and comic book dots.')
      .withBackground('Warhol Style', 'common', 'Maintain high contrast. Add bold graphic design with vibrant colors.')
      .withBackground('Comic Background', 'uncommon', 'Use comic book dots. Add high contrast with graphic design.')
      .withBackground('Halftone Background', 'rare', 'Use halftone patterns. Add high contrast with vibrant colors.')
      .withBackground('Masterpiece Pop', 'epic', 'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast and vibrant colors.')
      
      // Eyes
      .withCommonEyes({
        normal: 'Bold, graphic features with high contrast. NFT profile picture style.',
        closed: 'Bold, graphic closed eyelids with pop art style. NFT collection aesthetic.',
      })
      .withColoredEyes('Bold Blue', '#0000FF', 'uncommon', 'The eyes should have bold, graphic appearance with high contrast highlights. Vibrant, bold, graphic appearance.')
      .withColoredEyes('Bold Red', '#FF0000', 'uncommon', 'The eyes should have bold, graphic appearance with vibrant contrast. Bold, vibrant, graphic appearance.')
      .withSpecialEffect('Halftone Eyes', 'rare', 'Use halftone patterns. Add high contrast with graphic design.')
      .withSpecialEffect('Masterpiece Eyes', 'epic', 'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast.')
      
      // Expressions
      .withCommonExpressions({
        smile: { name: 'Bold Smile', instructions: 'Maintain bold outlines with vibrant colors on the face.' },
      })
      .withSpecialEffect('Graphic Expression', 'uncommon', 'Use halftone patterns. Add depth with bold outlines.')
      .withSpecialEffect('Warhol Expression', 'rare', 'Use high contrast with halftone patterns. Add bold graphic details.')
      
      // Clothing
      .withClothingItem('Pop Outfit', 'common', 'Use high contrast with halftone patterns. Add bold graphic details.')
      .withClothingItem('Warhol Garment', 'rare', 'Combine multiple pop art effects. Use high contrast with bold outlines.')
      
      // Accessories
      .withAccessory('Pop Accessories', 'uncommon', 'Use high contrast. Add halftone patterns and comic book dots.')
      .withAccessory('Masterpiece Accessories', 'epic', 'Combine multiple pop art effects. Use high contrast with graphic design.')
      
      // Special Effects
      .withGlowEffect('Halftone Effect', 'rare', 'Use halftone patterns. Add high contrast with graphic design.')
      .withGlowEffect('Comic Dots', 'epic', 'Use comic book dots. Add high contrast with graphic design.')
      .withSpecialEffect('Warhol Masterpiece', 'legendary', 'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast and vibrant colors.')
      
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
