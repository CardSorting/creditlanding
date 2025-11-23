/**
 * Pop Art Style Factory
 * Implements trait generation for pop art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';

export class PopArtStyleFactory extends BaseStyleFactory {
  styleId = 'pop-art';
  styleName = 'Pop Art';
  promptModifier = 'pop art, andy warhol aesthetic, comic book dots, bold outlines, vibrant contrasting colors, halftone pattern, graphic design';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: 'pop-background',
        name: 'Pop Background',
        rarity: 'common',
        prompt: 'Add a vibrant pop art background with bold colors and graphic design.',
        styleSpecificInstructions: 'Use high contrast with halftone patterns. Add bold outlines and comic book dots.',
      },
      {
        id: 'warhol-style',
        name: 'Warhol Style',
        rarity: 'common',
        prompt: 'Change background to Andy Warhol-inspired pop art with vibrant colors and halftone patterns.',
        styleSpecificInstructions: 'Maintain high contrast. Add bold graphic design with vibrant colors.',
      },
      {
        id: 'comic-background',
        name: 'Comic Background',
        rarity: 'uncommon',
        prompt: 'Transform background to comic book-style pop art with bold outlines and vibrant colors.',
        styleSpecificInstructions: 'Use comic book dots. Add high contrast with graphic design.',
      },
      {
        id: 'halftone-background',
        name: 'Halftone Background',
        rarity: 'rare',
        prompt: 'Create a halftone pop art background with bold colors and graphic design aesthetic.',
        styleSpecificInstructions: 'Use halftone patterns. Add high contrast with vibrant colors.',
      },
      {
        id: 'masterpiece-pop',
        name: 'Masterpiece Pop',
        rarity: 'epic',
        prompt: 'Generate a masterpiece pop art background with vibrant colors, halftone patterns, and Andy Warhol aesthetic.',
        styleSpecificInstructions: 'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast and vibrant colors.',
      },
    ];
  }
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'normal-eyes',
        name: 'Normal Eyes',
        rarity: 'common',
        prompt: 'Edit the character\'s eyes to be normal, standard eyes with bold outlines, high contrast, and pop art graphic design.',
        styleSpecificInstructions: 'Bold, graphic features with high contrast. NFT profile picture style.',
      },
      {
        id: 'bold-blue-eyes',
        name: 'Bold Blue Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to vibrant pop art blue (#0000FF) with bold outlines and high contrast design.',
        styleSpecificInstructions: 'The eyes should have bold, graphic appearance with high contrast highlights.',
      },
      {
        id: 'bold-red-eyes',
        name: 'Bold Red Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to vibrant pop art red (#FF0000) with bold outlines and graphic design.',
        styleSpecificInstructions: 'The eyes should have bold, graphic appearance with vibrant contrast.',
      },
      {
        id: 'halftone-eyes',
        name: 'Halftone Eyes',
        rarity: 'rare',
        prompt: 'Add halftone pattern effects to the eyes with bold outlines and pop art aesthetic.',
        styleSpecificInstructions: 'Use halftone patterns. Add high contrast with graphic design.',
      },
      {
        id: 'masterpiece-eyes',
        name: 'Masterpiece Eyes',
        rarity: 'epic',
        prompt: 'Create masterpiece pop art eyes with vibrant colors, halftone patterns, and Andy Warhol aesthetic.',
        styleSpecificInstructions: 'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'bold-smile',
        name: 'Bold Smile',
        rarity: 'common',
        prompt: 'Set expression to a bold, graphic smile with pop art aesthetic and high contrast.',
        styleSpecificInstructions: 'Maintain bold outlines with vibrant colors on the face.',
      },
      {
        id: 'graphic-expression',
        name: 'Graphic Expression',
        rarity: 'uncommon',
        prompt: 'Create a bold graphic expression with pop art features and high contrast design.',
        styleSpecificInstructions: 'Use halftone patterns. Add depth with bold outlines.',
      },
      {
        id: 'warhol-expression',
        name: 'Warhol Expression',
        rarity: 'rare',
        prompt: 'Transform expression to Andy Warhol-inspired pop art with vibrant colors and graphic design.',
        styleSpecificInstructions: 'Use high contrast with halftone patterns. Add bold graphic details.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: 'pop-outfit',
        name: 'Pop Outfit',
        rarity: 'common',
        prompt: 'Add a vibrant pop art outfit with bold outlines and graphic design.',
        styleSpecificInstructions: 'Use high contrast with halftone patterns. Add bold graphic details.',
      },
      {
        id: 'warhol-garment',
        name: 'Warhol Garment',
        rarity: 'rare',
        prompt: 'Create an Andy Warhol-inspired pop art garment with vibrant colors, halftone patterns, and graphic design.',
        styleSpecificInstructions: 'Combine multiple pop art effects. Use high contrast with bold outlines.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: 'pop-accessories',
        name: 'Pop Accessories',
        rarity: 'uncommon',
        prompt: 'Add vibrant pop art accessories with bold outlines and graphic design.',
        styleSpecificInstructions: 'Use high contrast. Add halftone patterns and comic book dots.',
      },
      {
        id: 'masterpiece-accessories',
        name: 'Masterpiece Accessories',
        rarity: 'epic',
        prompt: 'Add masterpiece pop art accessories with vibrant colors, halftone patterns, and Andy Warhol aesthetic.',
        styleSpecificInstructions: 'Combine multiple pop art effects. Use high contrast with graphic design.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: 'halftone-effect',
        name: 'Halftone Effect',
        rarity: 'rare',
        prompt: 'Add halftone pattern effects around the character with bold colors and pop art aesthetic.',
        styleSpecificInstructions: 'Use halftone patterns. Add high contrast with graphic design.',
      },
      {
        id: 'comic-dots',
        name: 'Comic Dots',
        rarity: 'epic',
        prompt: 'Create comic book dot effects with vibrant colors, bold outlines, and pop art aesthetic.',
        styleSpecificInstructions: 'Use comic book dots. Add high contrast with graphic design.',
      },
      {
        id: 'warhol-masterpiece',
        name: 'Warhol Masterpiece',
        rarity: 'legendary',
        prompt: 'Generate a powerful Andy Warhol-inspired pop art effect with vibrant colors, halftone patterns, comic dots, and graphic design.',
        styleSpecificInstructions: 'Combine multiple pop art effects: halftone, comic dots, bold outlines. Use high contrast and vibrant colors.',
      },
    ];
  }
}

