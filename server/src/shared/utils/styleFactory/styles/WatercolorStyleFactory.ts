/**
 * Watercolor Style Factory
 * Implements trait generation for watercolor art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';

export class WatercolorStyleFactory extends BaseStyleFactory {
  styleId = 'watercolor';
  styleName = 'Watercolor';
  promptModifier = 'watercolor painting, soft brush strokes, pastel colors, organic color bleeds, artistic texture';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: 'pastel-sky',
        name: 'Pastel Sky',
        rarity: 'common',
        prompt: 'Add a soft pastel sky background with gentle color bleeds and watercolor texture.',
        styleSpecificInstructions: 'Use soft pastels (blues, pinks, purples). Add organic color bleeds and artistic brush strokes.',
      },
      {
        id: 'garden-scene',
        name: 'Garden Scene',
        rarity: 'common',
        prompt: 'Change background to a watercolor garden scene with flowers, soft edges, and pastel tones.',
        styleSpecificInstructions: 'Maintain soft, flowing edges. Use organic shapes with gentle color bleeds.',
      },
      {
        id: 'ocean-waves',
        name: 'Ocean Waves',
        rarity: 'uncommon',
        prompt: 'Transform background to watercolor ocean waves with flowing blues and greens.',
        styleSpecificInstructions: 'Use flowing brush strokes. Add organic color bleeds and artistic texture.',
      },
      {
        id: 'sunset-glow',
        name: 'Sunset Glow',
        rarity: 'rare',
        prompt: 'Create a watercolor sunset background with warm pastels and glowing color bleeds.',
        styleSpecificInstructions: 'Use warm oranges, pinks, and purples. Add soft glowing effects with organic bleeds.',
      },
      {
        id: 'dreamy-clouds',
        name: 'Dreamy Clouds',
        rarity: 'epic',
        prompt: 'Generate dreamy watercolor clouds with soft pastels and ethereal atmosphere.',
        styleSpecificInstructions: 'Use iridescent pastels. Add depth with layered brush strokes and organic shapes.',
      },
    ];
  }
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'normal-eyes',
        name: 'Normal Eyes',
        rarity: 'common',
        prompt: 'Edit the character\'s eyes to be normal, standard eyes with realistic proportions, clear pupils, and natural appearance.',
        styleSpecificInstructions: 'Soft, flowing features with gentle edges. NFT profile picture style.',
      },
      {
        id: 'soft-blue-eyes',
        name: 'Soft Blue Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to soft pastel blue (#87CEEB) with gentle glow and organic color bleeds.',
        styleSpecificInstructions: 'The eyes should have soft, flowing edges with gentle color bleeds, creating a sense of artistic beauty.',
      },
      {
        id: 'soft-pink-eyes',
        name: 'Soft Pink Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to delicate pastel pink (#FFB6C1) with gentle glow and artistic texture.',
        styleSpecificInstructions: 'The eyes should have soft, organic shapes with pastel color bleeds, creating a sense of gentle beauty.',
      },
      {
        id: 'watercolor-sparkle',
        name: 'Watercolor Sparkle',
        rarity: 'rare',
        prompt: 'Add watercolor sparkle effects to the eyes with pastel highlights and artistic texture.',
        styleSpecificInstructions: 'Use soft brush strokes for sparkles. Add organic color bleeds around highlights.',
      },
      {
        id: 'dreamy-glow',
        name: 'Dreamy Glow',
        rarity: 'epic',
        prompt: 'Create dreamy glowing eyes with watercolor effects, pastel colors, and ethereal atmosphere.',
        styleSpecificInstructions: 'Use iridescent pastels with soft color bleeds. Add depth with layered brush strokes.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'gentle-smile',
        name: 'Gentle Smile',
        rarity: 'common',
        prompt: 'Set expression to a gentle, peaceful smile with soft watercolor aesthetic.',
        styleSpecificInstructions: 'Maintain soft features with gentle pastel lighting on the face.',
      },
      {
        id: 'dreamy',
        name: 'Dreamy',
        rarity: 'uncommon',
        prompt: 'Create a dreamy, ethereal expression with soft watercolor features.',
        styleSpecificInstructions: 'Use soft, flowing edges. Add gentle color bleeds around features.',
      },
      {
        id: 'serene',
        name: 'Serene',
        rarity: 'rare',
        prompt: 'Transform expression to serene and peaceful with watercolor softness.',
        styleSpecificInstructions: 'Use dramatic soft lighting with pastel accents. Add depth with organic shapes.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: 'flowing-dress',
        name: 'Flowing Dress',
        rarity: 'common',
        prompt: 'Add a flowing watercolor dress with soft pastels and organic color bleeds.',
        styleSpecificInstructions: 'Use soft brush strokes. Add organic color bleeds and artistic texture.',
      },
      {
        id: 'pastel-scarf',
        name: 'Pastel Scarf',
        rarity: 'uncommon',
        prompt: 'Add a pastel watercolor scarf with flowing edges and gentle color bleeds.',
        styleSpecificInstructions: 'Use flowing brush strokes. Add organic shapes with pastel colors.',
      },
      {
        id: 'artistic-jacket',
        name: 'Artistic Jacket',
        rarity: 'rare',
        prompt: 'Create a watercolor artistic jacket with pastel tones and organic patterns.',
        styleSpecificInstructions: 'Use layered brush strokes. Add depth with organic color bleeds.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: 'flower-crown',
        name: 'Flower Crown',
        rarity: 'uncommon',
        prompt: 'Add a watercolor flower crown with soft pastels and organic shapes.',
        styleSpecificInstructions: 'Use soft, flowing edges. Add gentle color bleeds between flowers.',
      },
      {
        id: 'pastel-jewelry',
        name: 'Pastel Jewelry',
        rarity: 'rare',
        prompt: 'Add delicate pastel jewelry with watercolor effects and artistic texture.',
        styleSpecificInstructions: 'Use soft brush strokes. Add organic color bleeds around jewelry.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: 'pastel-aura',
        name: 'Pastel Aura',
        rarity: 'rare',
        prompt: 'Add a soft pastel aura surrounding the character with watercolor effects and gentle color bleeds.',
        styleSpecificInstructions: 'Use soft pastels with organic color bleeds. Add depth with layered brush strokes.',
      },
      {
        id: 'color-bleed',
        name: 'Color Bleed',
        rarity: 'epic',
        prompt: 'Create flowing color bleeds around the character with watercolor effects and artistic texture.',
        styleSpecificInstructions: 'Use organic shapes with flowing colors. Add depth with layered effects.',
      },
      {
        id: 'ethereal-glow',
        name: 'Ethereal Glow',
        rarity: 'legendary',
        prompt: 'Generate an ethereal watercolor glow effect with pastel colors, organic shapes, and dreamy atmosphere.',
        styleSpecificInstructions: 'Combine multiple watercolor effects: color bleeds, brush strokes, organic shapes. Use high contrast with soft lighting.',
      },
    ];
  }
}

