/**
 * 3D Render Style Factory
 * Implements trait generation for 3D render art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';

export class ThreeDRenderStyleFactory extends BaseStyleFactory {
  styleId = '3d-render';
  styleName = '3D Render';
  promptModifier = '3d render, pixar style, soft lighting, volumetric lighting, cute, stylized, 3d rendered';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: '3d-sky',
        name: '3D Sky',
        rarity: 'common',
        prompt: 'Add a 3D rendered sky background with soft lighting and Pixar-style aesthetic.',
        styleSpecificInstructions: 'Use volumetric lighting. Add soft shadows and cute, stylized appearance.',
      },
      {
        id: '3d-room',
        name: '3D Room',
        rarity: 'common',
        prompt: 'Change background to a 3D rendered room with soft lighting and Pixar-style design.',
        styleSpecificInstructions: 'Maintain volumetric lighting. Add depth with soft shadows.',
      },
      {
        id: '3d-nature',
        name: '3D Nature',
        rarity: 'uncommon',
        prompt: 'Transform background to 3D rendered nature scene with soft lighting and cute aesthetic.',
        styleSpecificInstructions: 'Use volumetric effects. Add depth with soft shadows and stylized shapes.',
      },
      {
        id: '3d-fantasy',
        name: '3D Fantasy',
        rarity: 'rare',
        prompt: 'Create a 3D rendered fantasy background with volumetric lighting and Pixar-style atmosphere.',
        styleSpecificInstructions: 'Use soft lighting with volumetric effects. Add depth with cute, stylized details.',
      },
      {
        id: '3d-void',
        name: '3D Void',
        rarity: 'epic',
        prompt: 'Generate a 3D rendered void space with volumetric lighting, soft shadows, and ethereal atmosphere.',
        styleSpecificInstructions: 'Use volumetric effects with soft lighting. Add depth with 3D rendered details.',
      },
    ];
  }
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'normal-eyes',
        name: 'Normal Eyes',
        rarity: 'common',
        prompt: 'Edit the character\'s eyes to be normal, standard 3D rendered eyes with Pixar-like proportions and soft lighting.',
        styleSpecificInstructions: '3D rendered, volumetric features with soft lighting. NFT profile picture style.',
      },
      {
        id: '3d-blue-eyes',
        name: '3D Blue Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to vibrant 3D rendered blue (#3498DB) with volumetric lighting and soft shadows.',
        styleSpecificInstructions: 'The eyes should be 3D rendered with volumetric depth and soft highlights.',
      },
      {
        id: '3d-green-eyes',
        name: '3D Green Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to bright 3D rendered green (#2ECC71) with volumetric lighting and cute, stylized design.',
        styleSpecificInstructions: 'The eyes should be 3D rendered with volumetric softness and cute highlights.',
      },
      {
        id: 'sparkle-3d',
        name: 'Sparkle 3D',
        rarity: 'rare',
        prompt: 'Add 3D rendered sparkle effects to the eyes with volumetric lighting and Pixar-style aesthetic.',
        styleSpecificInstructions: 'Use soft lighting with volumetric effects. Add cute, stylized sparkles.',
      },
      {
        id: 'glow-3d',
        name: 'Glow 3D',
        rarity: 'epic',
        prompt: 'Create glowing 3D rendered eyes with volumetric lighting, soft shadows, and ethereal effects.',
        styleSpecificInstructions: 'Use volumetric effects with soft lighting. Add depth with 3D rendered glow.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'cute-smile',
        name: 'Cute Smile',
        rarity: 'common',
        prompt: 'Set expression to a cute, friendly smile with 3D rendered features and Pixar-style aesthetic.',
        styleSpecificInstructions: 'Maintain soft, volumetric features. Use cute, stylized appearance.',
      },
      {
        id: 'happy',
        name: 'Happy',
        rarity: 'uncommon',
        prompt: 'Create a happy 3D rendered expression with soft lighting and cute aesthetic.',
        styleSpecificInstructions: 'Use volumetric lighting. Add depth with soft shadows.',
      },
      {
        id: 'mysterious',
        name: 'Mysterious',
        rarity: 'rare',
        prompt: 'Transform expression to mysterious with 3D rendered shadows and soft lighting.',
        styleSpecificInstructions: 'Use soft lighting with volumetric effects. Add depth with 3D rendered details.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: '3d-outfit',
        name: '3D Outfit',
        rarity: 'common',
        prompt: 'Add a 3D rendered outfit with soft lighting and Pixar-style design.',
        styleSpecificInstructions: 'Use volumetric lighting. Add depth with soft shadows and cute, stylized appearance.',
      },
      {
        id: '3d-armor',
        name: '3D Armor',
        rarity: 'rare',
        prompt: 'Create 3D rendered armor with volumetric lighting, soft shadows, and cute aesthetic.',
        styleSpecificInstructions: 'Use soft lighting with volumetric effects. Add depth with 3D rendered details.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: '3d-glasses',
        name: '3D Glasses',
        rarity: 'uncommon',
        prompt: 'Add 3D rendered glasses with soft lighting and Pixar-style design.',
        styleSpecificInstructions: 'Use volumetric lighting. Add cute, stylized appearance.',
      },
      {
        id: '3d-accessories',
        name: '3D Accessories',
        rarity: 'rare',
        prompt: 'Add 3D rendered accessories with volumetric lighting, soft shadows, and cute aesthetic.',
        styleSpecificInstructions: 'Use soft lighting with volumetric effects. Add depth with 3D rendered details.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: '3d-particles',
        name: '3D Particles',
        rarity: 'rare',
        prompt: 'Add 3D rendered particle effects around the character with volumetric lighting and soft shadows.',
        styleSpecificInstructions: 'Use volumetric effects with soft lighting. Add cute, stylized particles.',
      },
      {
        id: '3d-aura',
        name: '3D Aura',
        rarity: 'epic',
        prompt: 'Create a 3D rendered aura with volumetric lighting, soft shadows, and ethereal effects.',
        styleSpecificInstructions: 'Use volumetric effects. Add depth with soft lighting and 3D rendered details.',
      },
      {
        id: '3d-magic',
        name: '3D Magic',
        rarity: 'legendary',
        prompt: 'Generate powerful 3D rendered magic effects with volumetric lighting, soft shadows, and Pixar-style atmosphere.',
        styleSpecificInstructions: 'Combine multiple 3D effects: particles, aura, lighting. Use soft lighting and volumetric depth.',
      },
    ];
  }
}

