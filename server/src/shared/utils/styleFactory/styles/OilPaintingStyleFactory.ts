/**
 * Oil Painting Style Factory
 * Implements trait generation for oil painting art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';

export class OilPaintingStyleFactory extends BaseStyleFactory {
  styleId = 'oil-painting';
  styleName = 'Oil Painting';
  promptModifier = 'classic oil painting, textured brushwork, canvas texture, impasto, rembrandt lighting, chiaroscuro, museum quality';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: 'classical-sky',
        name: 'Classical Sky',
        rarity: 'common',
        prompt: 'Add a classical oil painting sky background with textured brushwork and dramatic lighting.',
        styleSpecificInstructions: 'Use rich colors with canvas texture. Add chiaroscuro lighting and impasto effects.',
      },
      {
        id: 'studio-backdrop',
        name: 'Studio Backdrop',
        rarity: 'common',
        prompt: 'Change background to a classical studio backdrop with textured canvas and rembrandt lighting.',
        styleSpecificInstructions: 'Maintain museum quality aesthetic. Use dramatic lighting with rich textures.',
      },
      {
        id: 'baroque-interior',
        name: 'Baroque Interior',
        rarity: 'uncommon',
        prompt: 'Transform background to a baroque interior with rich textures and classical oil painting aesthetic.',
        styleSpecificInstructions: 'Use dramatic chiaroscuro. Add textured brushwork and canvas texture.',
      },
      {
        id: 'dramatic-landscape',
        name: 'Dramatic Landscape',
        rarity: 'rare',
        prompt: 'Create a dramatic oil painting landscape with textured brushwork and classical lighting.',
        styleSpecificInstructions: 'Use rich colors with impasto effects. Add depth with chiaroscuro.',
      },
      {
        id: 'masterpiece-background',
        name: 'Masterpiece Background',
        rarity: 'epic',
        prompt: 'Generate a masterpiece oil painting background with rich textures, dramatic lighting, and museum quality.',
        styleSpecificInstructions: 'Use layered brushwork with impasto. Add depth with chiaroscuro and canvas texture.',
      },
    ];
  }
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'normal-eyes',
        name: 'Normal Eyes',
        rarity: 'common',
        prompt: 'Edit the character\'s eyes to be normal, standard eyes with realistic proportions, textured brushwork, and classical painting aesthetic.',
        styleSpecificInstructions: 'Textured, dramatic features with classical painting highlights. NFT profile picture style.',
      },
      {
        id: 'classical-blue-eyes',
        name: 'Classical Blue Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to rich, classical blue (#1E3A8A) with textured brushwork and dramatic lighting.',
        styleSpecificInstructions: 'The eyes should have textured, painterly appearance with classical highlights.',
      },
      {
        id: 'warm-brown-eyes',
        name: 'Warm Brown Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to warm, classical brown (#8B4513) with textured brushwork and chiaroscuro.',
        styleSpecificInstructions: 'The eyes should have rich, textured appearance with dramatic lighting.',
      },
      {
        id: 'dramatic-gaze',
        name: 'Dramatic Gaze',
        rarity: 'rare',
        prompt: 'Create a dramatic, intense gaze with rich oil painting textures and chiaroscuro lighting.',
        styleSpecificInstructions: 'Use high contrast with textured brushwork. Add depth with rembrandt lighting.',
      },
      {
        id: 'masterpiece-eyes',
        name: 'Masterpiece Eyes',
        rarity: 'epic',
        prompt: 'Generate masterpiece-quality eyes with rich textures, impasto effects, and classical oil painting aesthetic.',
        styleSpecificInstructions: 'Use layered brushwork with canvas texture. Add depth with chiaroscuro.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'noble-expression',
        name: 'Noble Expression',
        rarity: 'common',
        prompt: 'Set expression to noble and dignified with classical oil painting aesthetic.',
        styleSpecificInstructions: 'Maintain textured features with rembrandt lighting on the face.',
      },
      {
        id: 'contemplative',
        name: 'Contemplative',
        rarity: 'uncommon',
        prompt: 'Create a contemplative expression with dramatic oil painting features.',
        styleSpecificInstructions: 'Use chiaroscuro lighting. Add depth with textured brushwork.',
      },
      {
        id: 'dramatic',
        name: 'Dramatic',
        rarity: 'rare',
        prompt: 'Transform expression to dramatic with rich textures and classical lighting.',
        styleSpecificInstructions: 'Use high contrast with impasto effects. Add depth with chiaroscuro.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: 'classical-robe',
        name: 'Classical Robe',
        rarity: 'common',
        prompt: 'Add a classical oil painting robe with textured brushwork and rich colors.',
        styleSpecificInstructions: 'Use canvas texture. Add depth with chiaroscuro lighting.',
      },
      {
        id: 'baroque-garment',
        name: 'Baroque Garment',
        rarity: 'rare',
        prompt: 'Create a baroque garment with rich textures, impasto effects, and classical aesthetic.',
        styleSpecificInstructions: 'Use layered brushwork. Add depth with dramatic lighting.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: 'classical-jewelry',
        name: 'Classical Jewelry',
        rarity: 'uncommon',
        prompt: 'Add classical jewelry with textured brushwork and oil painting aesthetic.',
        styleSpecificInstructions: 'Use rich textures with rembrandt lighting. Add depth with chiaroscuro.',
      },
      {
        id: 'masterpiece-crown',
        name: 'Masterpiece Crown',
        rarity: 'epic',
        prompt: 'Add a masterpiece-quality crown with rich textures, impasto, and classical oil painting aesthetic.',
        styleSpecificInstructions: 'Use layered brushwork. Add depth with dramatic lighting.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: 'dramatic-lighting',
        name: 'Dramatic Lighting',
        rarity: 'rare',
        prompt: 'Add dramatic chiaroscuro lighting effects with rich textures and classical oil painting aesthetic.',
        styleSpecificInstructions: 'Use high contrast with textured brushwork. Add depth with rembrandt lighting.',
      },
      {
        id: 'canvas-texture',
        name: 'Canvas Texture',
        rarity: 'epic',
        prompt: 'Create visible canvas texture effects with impasto and classical oil painting aesthetic.',
        styleSpecificInstructions: 'Use layered brushwork. Add depth with textured effects.',
      },
      {
        id: 'masterpiece-glow',
        name: 'Masterpiece Glow',
        rarity: 'legendary',
        prompt: 'Generate a masterpiece-quality glow effect with rich textures, impasto, chiaroscuro, and museum-quality aesthetic.',
        styleSpecificInstructions: 'Combine multiple oil painting effects: texture, lighting, impasto. Use high contrast and dramatic lighting.',
      },
    ];
  }
}

