/**
 * Pixel Art Style Factory
 * Implements trait generation for pixel art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';

export class PixelArtStyleFactory extends BaseStyleFactory {
  styleId = 'pixel-art';
  styleName = 'Pixel Art';
  promptModifier = 'pixel art, 8-bit, retro game style, blocky pixels, limited color palette, sharp edges';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: 'pixel-sky',
        name: 'Pixel Sky',
        rarity: 'common',
        prompt: 'Add a pixelated sky background with blocky clouds and 8-bit color palette.',
        styleSpecificInstructions: 'Use limited color palette (16-32 colors). Maintain sharp, blocky pixels.',
      },
      {
        id: 'retro-city',
        name: 'Retro City',
        rarity: 'common',
        prompt: 'Change background to a pixelated retro cityscape with blocky buildings and 8-bit aesthetic.',
        styleSpecificInstructions: 'Use sharp, angular pixels. Maintain retro game character appearance.',
      },
      {
        id: 'pixel-forest',
        name: 'Pixel Forest',
        rarity: 'uncommon',
        prompt: 'Transform background to pixelated forest with blocky trees and retro game style.',
        styleSpecificInstructions: 'Use limited color palette. Add dithering effects for depth.',
      },
      {
        id: 'cyber-grid',
        name: 'Cyber Grid',
        rarity: 'rare',
        prompt: 'Create a pixelated cyber grid background with neon pixels and retro aesthetic.',
        styleSpecificInstructions: 'Use high contrast colors. Add pixelated glow effects.',
      },
      {
        id: 'void-space',
        name: 'Void Space',
        rarity: 'epic',
        prompt: 'Generate a pixelated void space background with floating pixels and retro game atmosphere.',
        styleSpecificInstructions: 'Use dark base with bright pixel accents. Add depth with pixelated effects.',
      },
    ];
  }
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'normal-eyes',
        name: 'Normal Eyes',
        rarity: 'common',
        prompt: 'Edit the character\'s eyes to be normal, standard eyes with pixelated, blocky design and limited color palette.',
        styleSpecificInstructions: 'Blocky, pixelated features with retro game style. NFT profile picture style.',
      },
      {
        id: 'pixel-blue-eyes',
        name: 'Pixel Blue Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to pixelated blue (#0000FF) with blocky, 8-bit design.',
        styleSpecificInstructions: 'The eyes should have sharp, blocky pixels with retro game-style appearance.',
      },
      {
        id: 'pixel-red-eyes',
        name: 'Pixel Red Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to pixelated red (#FF0000) with 8-bit blocky design.',
        styleSpecificInstructions: 'The eyes should have blocky, pixelated appearance matching retro game aesthetic.',
      },
      {
        id: 'glowing-pixels',
        name: 'Glowing Pixels',
        rarity: 'rare',
        prompt: 'Add glowing pixel effects to the eyes with bright colors and retro game aesthetic.',
        styleSpecificInstructions: 'Use high contrast pixels. Add pixelated glow effects.',
      },
      {
        id: 'neon-pixels',
        name: 'Neon Pixels',
        rarity: 'epic',
        prompt: 'Create neon pixel eyes with bright colors, blocky design, and retro cyber aesthetic.',
        styleSpecificInstructions: 'Use vibrant pixels with high contrast. Add pixelated neon glow.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'pixel-smile',
        name: 'Pixel Smile',
        rarity: 'common',
        prompt: 'Set expression to a pixelated smile with blocky features and retro game style.',
        styleSpecificInstructions: 'Maintain sharp, blocky pixels. Use limited color palette.',
      },
      {
        id: 'determined',
        name: 'Determined',
        rarity: 'uncommon',
        prompt: 'Create a determined pixelated expression with blocky features and retro aesthetic.',
        styleSpecificInstructions: 'Use sharp pixels. Add high contrast for definition.',
      },
      {
        id: 'mysterious',
        name: 'Mysterious',
        rarity: 'rare',
        prompt: 'Transform expression to mysterious with pixelated shadows and retro game atmosphere.',
        styleSpecificInstructions: 'Use dark pixels with bright accents. Add depth with dithering.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: 'pixel-jacket',
        name: 'Pixel Jacket',
        rarity: 'common',
        prompt: 'Add a pixelated jacket with blocky design and limited color palette.',
        styleSpecificInstructions: 'Use sharp, angular pixels. Maintain retro game character appearance.',
      },
      {
        id: 'retro-armor',
        name: 'Retro Armor',
        rarity: 'rare',
        prompt: 'Create pixelated retro armor with blocky design and 8-bit aesthetic.',
        styleSpecificInstructions: 'Use high contrast pixels. Add dithering for depth.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: 'pixel-glasses',
        name: 'Pixel Glasses',
        rarity: 'uncommon',
        prompt: 'Add pixelated glasses with blocky design and retro game style.',
        styleSpecificInstructions: 'Use sharp pixels. Add high contrast for definition.',
      },
      {
        id: 'retro-cap',
        name: 'Retro Cap',
        rarity: 'rare',
        prompt: 'Add a pixelated retro cap with blocky design and 8-bit aesthetic.',
        styleSpecificInstructions: 'Use limited color palette. Maintain sharp, angular pixels.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: 'pixel-particles',
        name: 'Pixel Particles',
        rarity: 'rare',
        prompt: 'Add pixelated particle effects around the character with blocky pixels and retro aesthetic.',
        styleSpecificInstructions: 'Use blocky pixels with high contrast. Add retro game-style effects.',
      },
      {
        id: 'glitch-pixels',
        name: 'Glitch Pixels',
        rarity: 'epic',
        prompt: 'Create pixelated glitch effects with blocky pixels, color shifts, and retro cyber aesthetic.',
        styleSpecificInstructions: 'Use high contrast pixels. Add pixelated glitch patterns.',
      },
      {
        id: 'void-pixels',
        name: 'Void Pixels',
        rarity: 'legendary',
        prompt: 'Generate a powerful pixelated void effect with blocky pixels, reality distortion, and retro game atmosphere.',
        styleSpecificInstructions: 'Combine multiple pixel effects: glitch, particles, distortion. Use high contrast and dramatic lighting.',
      },
    ];
  }
}

