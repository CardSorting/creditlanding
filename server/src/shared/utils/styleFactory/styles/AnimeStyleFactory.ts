/**
 * Anime Style Factory
 * Implements trait generation for anime art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';

export class AnimeStyleFactory extends BaseStyleFactory {
  styleId = 'anime';
  styleName = 'Anime';
  promptModifier = 'anime, studio ghibli inspired, vibrant colors, cel shading, large expressive eyes, stylized';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: 'anime-sky',
        name: 'Anime Sky',
        rarity: 'common',
        prompt: 'Add a vibrant anime sky background with Studio Ghibli-inspired clouds and colors.',
        styleSpecificInstructions: 'Use vibrant colors with cel shading. Add expressive, stylized shapes.',
      },
      {
        id: 'anime-city',
        name: 'Anime City',
        rarity: 'common',
        prompt: 'Change background to an anime cityscape with vibrant colors and stylized buildings.',
        styleSpecificInstructions: 'Use cel shading. Add vibrant colors and expressive details.',
      },
      {
        id: 'magical-forest',
        name: 'Magical Forest',
        rarity: 'uncommon',
        prompt: 'Transform background to a magical anime forest with vibrant greens and Studio Ghibli aesthetic.',
        styleSpecificInstructions: 'Use vibrant colors with cel shading. Add expressive, organic shapes.',
      },
      {
        id: 'starry-night',
        name: 'Starry Night',
        rarity: 'rare',
        prompt: 'Create an anime starry night background with vibrant stars and Studio Ghibli atmosphere.',
        styleSpecificInstructions: 'Use high contrast with vibrant colors. Add cel shading and expressive details.',
      },
      {
        id: 'spirit-realm',
        name: 'Spirit Realm',
        rarity: 'epic',
        prompt: 'Generate a magical anime spirit realm background with vibrant colors and ethereal atmosphere.',
        styleSpecificInstructions: 'Use iridescent colors with cel shading. Add depth with expressive effects.',
      },
    ];
  }
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'normal-eyes',
        name: 'Normal Eyes',
        rarity: 'common',
        prompt: 'Edit the character\'s eyes to be normal, standard anime-style eyes with large, expressive proportions and vibrant colors.',
        styleSpecificInstructions: 'Large, expressive features with anime-style highlights. NFT profile picture style.',
      },
      {
        id: 'vibrant-blue-eyes',
        name: 'Vibrant Blue Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to vibrant anime blue (#3498DB) with large, expressive design and cel shading highlights.',
        styleSpecificInstructions: 'The eyes should be large and expressive with anime-style highlights and sparkles.',
      },
      {
        id: 'vibrant-green-eyes',
        name: 'Vibrant Green Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to bright anime green (#2ECC71) with stylized, expressive design.',
        styleSpecificInstructions: 'The eyes should be large and expressive with anime-style highlights.',
      },
      {
        id: 'sparkle-eyes',
        name: 'Sparkle Eyes',
        rarity: 'rare',
        prompt: 'Add anime sparkle effects to the eyes with vibrant highlights and Studio Ghibli aesthetic.',
        styleSpecificInstructions: 'Use vibrant colors with cel shading. Add expressive sparkle effects.',
      },
      {
        id: 'magical-glow',
        name: 'Magical Glow',
        rarity: 'epic',
        prompt: 'Create magical glowing anime eyes with vibrant colors, cel shading, and ethereal effects.',
        styleSpecificInstructions: 'Use iridescent colors with expressive highlights. Add depth with cel shading.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'happy-smile',
        name: 'Happy Smile',
        rarity: 'common',
        prompt: 'Set expression to a happy anime smile with vibrant features and Studio Ghibli aesthetic.',
        styleSpecificInstructions: 'Maintain large, expressive features. Use vibrant colors with cel shading.',
      },
      {
        id: 'determined',
        name: 'Determined',
        rarity: 'uncommon',
        prompt: 'Create a determined anime expression with intense eyes and vibrant features.',
        styleSpecificInstructions: 'Use high contrast with vibrant colors. Add expressive details.',
      },
      {
        id: 'mysterious',
        name: 'Mysterious',
        rarity: 'rare',
        prompt: 'Transform expression to mysterious with anime shadows and Studio Ghibli atmosphere.',
        styleSpecificInstructions: 'Use dramatic cel shading. Add depth with vibrant accents.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: 'anime-uniform',
        name: 'Anime Uniform',
        rarity: 'common',
        prompt: 'Add an anime school uniform with vibrant colors and cel shading.',
        styleSpecificInstructions: 'Use vibrant colors with cel shading. Add expressive, stylized details.',
      },
      {
        id: 'magical-dress',
        name: 'Magical Dress',
        rarity: 'rare',
        prompt: 'Create a magical anime dress with vibrant colors, cel shading, and Studio Ghibli aesthetic.',
        styleSpecificInstructions: 'Use iridescent colors. Add expressive details with cel shading.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: 'anime-hairpin',
        name: 'Anime Hairpin',
        rarity: 'uncommon',
        prompt: 'Add an anime hairpin with vibrant colors and stylized design.',
        styleSpecificInstructions: 'Use vibrant colors with cel shading. Add expressive details.',
      },
      {
        id: 'magical-jewelry',
        name: 'Magical Jewelry',
        rarity: 'rare',
        prompt: 'Add magical anime jewelry with vibrant colors, cel shading, and Studio Ghibli aesthetic.',
        styleSpecificInstructions: 'Use iridescent colors. Add expressive sparkle effects.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: 'anime-sparkles',
        name: 'Anime Sparkles',
        rarity: 'rare',
        prompt: 'Add anime sparkle effects around the character with vibrant colors and Studio Ghibli aesthetic.',
        styleSpecificInstructions: 'Use vibrant colors with cel shading. Add expressive sparkle patterns.',
      },
      {
        id: 'magical-aura',
        name: 'Magical Aura',
        rarity: 'epic',
        prompt: 'Create a magical anime aura with vibrant colors, cel shading, and ethereal effects.',
        styleSpecificInstructions: 'Use iridescent colors. Add depth with expressive cel shading.',
      },
      {
        id: 'spirit-energy',
        name: 'Spirit Energy',
        rarity: 'legendary',
        prompt: 'Generate powerful anime spirit energy effects with vibrant colors, cel shading, and Studio Ghibli atmosphere.',
        styleSpecificInstructions: 'Combine multiple anime effects: sparkles, aura, energy. Use high contrast and vibrant colors.',
      },
    ];
  }
}

