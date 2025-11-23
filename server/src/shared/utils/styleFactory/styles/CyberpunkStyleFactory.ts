/**
 * Cyberpunk Style Factory
 * Implements trait generation for cyberpunk art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait, RarityTier } from '../types';

export class CyberpunkStyleFactory extends BaseStyleFactory {
  styleId = 'cyberpunk';
  styleName = 'Cyberpunk';
  promptModifier = 'cyberpunk, neon, digital art, futuristic, sharp angular features, chromatic aberration';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: 'neon-city',
        name: 'Neon City',
        rarity: 'common',
        prompt: 'Add a vibrant neon cityscape background with towering skyscrapers, neon signs, and cyberpunk urban atmosphere.',
        styleSpecificInstructions: 'Use neon blues, pinks, and purples. Add digital artifacts and chromatic aberration effects.',
      },
      {
        id: 'dark-alley',
        name: 'Dark Alley',
        rarity: 'common',
        prompt: 'Change background to a dark cyberpunk alley with neon signs, rain-slicked streets, and atmospheric lighting.',
        styleSpecificInstructions: 'Maintain high contrast with neon highlights. Add volumetric fog and rain effects.',
      },
      {
        id: 'cyber-space',
        name: 'Cyber Space',
        rarity: 'uncommon',
        prompt: 'Transform background to a digital cyberspace environment with data streams, holographic grids, and virtual reality aesthetic.',
        styleSpecificInstructions: 'Use electric blues and greens. Add glitch effects and digital artifacts.',
      },
      {
        id: 'neon-wasteland',
        name: 'Neon Wasteland',
        rarity: 'rare',
        prompt: 'Create a post-apocalyptic neon wasteland background with abandoned tech, glowing debris, and dystopian atmosphere.',
        styleSpecificInstructions: 'Combine desaturated colors with vibrant neon accents. Add dust particles and atmospheric haze.',
      },
      {
        id: 'holographic-void',
        name: 'Holographic Void',
        rarity: 'epic',
        prompt: 'Generate a holographic void background with floating data fragments, energy waves, and otherworldly cyberpunk aesthetic.',
        styleSpecificInstructions: 'Use iridescent colors and energy effects. Add depth with volumetric lighting.',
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
        styleSpecificInstructions: 'Sharp, angular features with subtle neon highlights. NFT profile picture style.',
      },
      {
        id: 'neon-blue-eyes',
        name: 'Neon Blue Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to vibrant neon blue (#00FFFF) with electric glow and digital artifacts.',
        styleSpecificInstructions: 'The eyes should pulse with electric energy, creating a sense of technological power.',
      },
      {
        id: 'neon-pink-eyes',
        name: 'Neon Pink Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to electric neon pink (#FF1493) with glowing intensity and digital effects.',
        styleSpecificInstructions: 'The eyes should crackle with electric energy, matching the cyberpunk neon aesthetic.',
      },
      {
        id: 'laser-eyes',
        name: 'Laser Eyes',
        rarity: 'rare',
        prompt: 'Transform eyes to emit bright laser beams with intense energy glow, creating a powerful cyberpunk effect.',
        styleSpecificInstructions: 'Add particle effects and energy trails. Use high contrast with the background.',
      },
      {
        id: 'holographic-eyes',
        name: 'Holographic Eyes',
        rarity: 'epic',
        prompt: 'Create holographic eyes with data stream effects, digital patterns, and otherworldly cyberpunk appearance.',
        styleSpecificInstructions: 'Use iridescent colors and animated data patterns. Add depth with volumetric effects.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'neutral',
        name: 'Neutral',
        rarity: 'common',
        prompt: 'Set expression to neutral, calm, and composed with subtle cyberpunk aesthetic.',
        styleSpecificInstructions: 'Maintain sharp features with subtle neon lighting on the face.',
      },
      {
        id: 'confident-smile',
        name: 'Confident Smile',
        rarity: 'common',
        prompt: 'Change expression to a confident smile with cyberpunk attitude and neon-lit features.',
        styleSpecificInstructions: 'Add subtle glow effects around the smile. Maintain futuristic aesthetic.',
      },
      {
        id: 'determined',
        name: 'Determined',
        rarity: 'uncommon',
        prompt: 'Create a determined, focused expression with intense eyes and cyberpunk intensity.',
        styleSpecificInstructions: 'Add energy effects around the eyes. Use high contrast lighting.',
      },
      {
        id: 'mysterious',
        name: 'Mysterious',
        rarity: 'rare',
        prompt: 'Transform expression to mysterious and enigmatic with shadowy cyberpunk atmosphere.',
        styleSpecificInstructions: 'Use dramatic lighting with neon accents. Add depth with shadows.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: 'tech-jacket',
        name: 'Tech Jacket',
        rarity: 'common',
        prompt: 'Add a futuristic tech jacket with neon accents, digital patterns, and cyberpunk aesthetic.',
        styleSpecificInstructions: 'Use dark base colors with neon highlights. Add tech details and patterns.',
      },
      {
        id: 'holographic-armor',
        name: 'Holographic Armor',
        rarity: 'rare',
        prompt: 'Create holographic armor pieces with energy effects, digital patterns, and advanced cyberpunk design.',
        styleSpecificInstructions: 'Use iridescent materials with energy glows. Add depth with volumetric effects.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: 'neon-glasses',
        name: 'Neon Glasses',
        rarity: 'uncommon',
        prompt: 'Add futuristic neon glasses with glowing frames and digital display effects.',
        styleSpecificInstructions: 'Use vibrant neon colors. Add HUD-like display elements.',
      },
      {
        id: 'cyber-implant',
        name: 'Cyber Implant',
        rarity: 'rare',
        prompt: 'Add visible cybernetic implants with neon wiring, tech details, and futuristic aesthetic.',
        styleSpecificInstructions: 'Use metallic materials with neon accents. Add energy glow effects.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: 'neon-aura',
        name: 'Neon Aura',
        rarity: 'rare',
        prompt: 'Add a neon energy aura surrounding the character with electric particles and energy waves.',
        styleSpecificInstructions: 'Use vibrant neon colors with particle effects. Add depth with volumetric lighting.',
      },
      {
        id: 'data-stream',
        name: 'Data Stream',
        rarity: 'epic',
        prompt: 'Create flowing data streams around the character with holographic effects and digital particles.',
        styleSpecificInstructions: 'Use electric blues and greens. Add animated data patterns and glitch effects.',
      },
      {
        id: 'cyber-void',
        name: 'Cyber Void',
        rarity: 'legendary',
        prompt: 'Generate a powerful cyber void effect with reality distortion, energy waves, and otherworldly presence.',
        styleSpecificInstructions: 'Combine multiple effects: energy, particles, distortion. Use high contrast and dramatic lighting.',
      },
    ];
  }
}

