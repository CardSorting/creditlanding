/**
 * Oil Painting Style Factory
 * Implements trait generation for oil painting art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';

export class OilPaintingStyleFactory extends BaseStyleFactory {
  styleId = 'oil-painting';
  
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);

    const traitSet = builder
      // Backgrounds
      .withBackground('Classical Sky', 'common', 'Use rich colors with canvas texture. Add chiaroscuro lighting and impasto effects.')
      .withBackground('Studio Backdrop', 'common', 'Maintain museum quality aesthetic. Use dramatic lighting with rich textures.')
      .withBackground('Baroque Interior', 'uncommon', 'Use dramatic chiaroscuro. Add textured brushwork and canvas texture.')
      .withBackground('Dramatic Landscape', 'rare', 'Use rich colors with impasto effects. Add depth with chiaroscuro.')
      .withBackground('Masterpiece Background', 'epic', 'Use layered brushwork with impasto. Add depth with chiaroscuro and canvas texture.')
      
      // Eyes
      .withCommonEyes({
        normal: 'Textured, dramatic features with classical painting highlights. NFT profile picture style.',
        closed: 'Textured closed eyelids with rembrandt lighting. NFT collection aesthetic.',
      })
      .withColoredEyes('Classical Blue', '#1E3A8A', 'uncommon', 'The eyes should have textured, painterly appearance with classical highlights. Rich, classical appearance.')
      .withColoredEyes('Warm Brown', '#8B4513', 'uncommon', 'The eyes should have rich, textured appearance with dramatic lighting. Warm, classical appearance.')
      .withSpecialEffect('Dramatic Gaze', 'rare', 'Use high contrast with textured brushwork. Add depth with rembrandt lighting.')
      .withSpecialEffect('Masterpiece Eyes', 'epic', 'Use layered brushwork with canvas texture. Add depth with chiaroscuro.')
      
      // Expressions
      .withCommonExpressions({
        neutral: { name: 'Noble Expression', instructions: 'Maintain textured features with rembrandt lighting on the face.' },
      })
      .withSpecialEffect('Contemplative', 'uncommon', 'Use chiaroscuro lighting. Add depth with textured brushwork.')
      .withSpecialEffect('Dramatic', 'rare', 'Use high contrast with impasto effects. Add depth with chiaroscuro.')
      
      // Clothing
      .withClothingItem('Classical Robe', 'common', 'Use canvas texture. Add depth with chiaroscuro lighting.')
      .withClothingItem('Baroque Garment', 'rare', 'Use layered brushwork. Add depth with dramatic lighting.')
      
      // Accessories
      .withAccessory('Classical Jewelry', 'uncommon', 'Use rich textures with rembrandt lighting. Add depth with chiaroscuro.')
      .withAccessory('Masterpiece Crown', 'epic', 'Use layered brushwork. Add depth with dramatic lighting.')
      
      // Special Effects
      .withGlowEffect('Dramatic Lighting', 'rare', 'Use high contrast with textured brushwork. Add depth with rembrandt lighting.')
      .withGlowEffect('Canvas Texture', 'epic', 'Use layered brushwork. Add depth with textured effects.')
      .withSpecialEffect('Masterpiece Glow', 'legendary', 'Combine multiple oil painting effects: texture, lighting, impasto. Use high contrast and dramatic lighting.')
      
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
