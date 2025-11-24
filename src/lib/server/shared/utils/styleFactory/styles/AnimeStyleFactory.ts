/**
 * Anime Style Factory
 * Implements trait generation for anime art style
 * Uses StyleTraitSetBuilder for fluent, DRY trait creation
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';
import { createTraitSetBuilder } from '../builders/StyleTraitSetBuilder';

export class AnimeStyleFactory extends BaseStyleFactory {
  styleId = 'anime';
  
  private traitCache: Record<string, Trait[]> | null = null;

  private buildTraits(): Record<string, Trait[]> {
    if (this.traitCache) {
      return this.traitCache;
    }

    const builder = createTraitSetBuilder(this.styleId);

    const traitSet = builder
      // Backgrounds
      .withBackground('Anime Sky', 'common', 'Use vibrant colors with cel shading. Add expressive, stylized shapes.')
      .withBackground('Anime City', 'common', 'Use cel shading. Add vibrant colors and expressive details.')
      .withBackground('Magical Forest', 'uncommon', 'Use vibrant colors with cel shading. Add expressive, organic shapes.')
      .withBackground('Starry Night', 'rare', 'Use high contrast with vibrant colors. Add cel shading and expressive details.')
      .withBackground('Spirit Realm', 'epic', 'Use iridescent colors with cel shading. Add depth with expressive effects.')
      
      // Eyes
      .withCommonEyes({
        normal: 'Large, expressive features with anime-style highlights. NFT profile picture style.',
      })
      .withColoredEyes('Vibrant Blue', '#3498DB', 'uncommon', 'The eyes should be large and expressive with anime-style highlights and sparkles. Vibrant, expressive appearance.')
      .withColoredEyes('Vibrant Green', '#2ECC71', 'uncommon', 'The eyes should be large and expressive with anime-style highlights. Bright, stylized appearance.')
      .withSpecialEffect('Sparkle Eyes', 'rare', 'Use vibrant colors with cel shading. Add expressive sparkle effects.')
      .withGlowEffect('Magical Glow', 'epic', 'Use iridescent colors with expressive highlights. Add depth with cel shading.')
      
      // Expressions
      .withCommonExpressions({
        smile: { name: 'Happy Smile', instructions: 'Maintain large, expressive features. Use vibrant colors with cel shading.' },
      })
      .withSpecialEffect('Determined', 'uncommon', 'Use high contrast with vibrant colors. Add expressive details.')
      .withSpecialEffect('Mysterious', 'rare', 'Use dramatic cel shading. Add depth with vibrant accents.')
      
      // Clothing
      .withClothingItem('Anime Uniform', 'common', 'Use vibrant colors with cel shading. Add expressive, stylized details.')
      .withClothingItem('Magical Dress', 'rare', 'Use iridescent colors. Add expressive details with cel shading.')
      
      // Accessories
      .withAccessory('Anime Hairpin', 'uncommon', 'Use vibrant colors with cel shading. Add expressive details.')
      .withAccessory('Magical Jewelry', 'rare', 'Use iridescent colors. Add expressive sparkle effects.')
      
      // Special Effects
      .withGlowEffect('Anime Sparkles', 'rare', 'Use vibrant colors with cel shading. Add expressive sparkle patterns.')
      .withGlowEffect('Magical Aura', 'epic', 'Use iridescent colors. Add depth with expressive cel shading.')
      .withSpecialEffect('Spirit Energy', 'legendary', 'Combine multiple anime effects: sparkles, aura, energy. Use high contrast and vibrant colors.')
      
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
