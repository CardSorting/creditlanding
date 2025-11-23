/**
 * Pencil Sketch Style Factory
 * Implements trait generation for pencil sketch art style
 */

import { BaseStyleFactory } from '../BaseStyleFactory';
import { Trait } from '../types';

export class PencilSketchStyleFactory extends BaseStyleFactory {
  styleId = 'pencil-sketch';
  styleName = 'Pencil Sketch';
  promptModifier = 'pencil sketch, graphite, charcoal, rough lines, shading, monochrome, hand drawn, sketchbook';
  
  getBackgroundTraits(): Trait[] {
    return [
      {
        id: 'sketch-background',
        name: 'Sketch Background',
        rarity: 'common',
        prompt: 'Add a hand-drawn sketch background with graphite texture and monochrome aesthetic.',
        styleSpecificInstructions: 'Use rough lines with charcoal shading. Maintain sketchbook appearance.',
      },
      {
        id: 'textured-paper',
        name: 'Textured Paper',
        rarity: 'common',
        prompt: 'Change background to textured sketchbook paper with graphite marks and hand-drawn aesthetic.',
        styleSpecificInstructions: 'Maintain monochrome. Add rough lines and sketchbook texture.',
      },
      {
        id: 'cross-hatched',
        name: 'Cross-Hatched',
        rarity: 'uncommon',
        prompt: 'Transform background to cross-hatched sketch with graphite texture and hand-drawn design.',
        styleSpecificInstructions: 'Use rough lines with charcoal shading. Add depth with cross-hatching.',
      },
      {
        id: 'dramatic-shading',
        name: 'Dramatic Shading',
        rarity: 'rare',
        prompt: 'Create a dramatically shaded sketch background with rich charcoal texture and monochrome aesthetic.',
        styleSpecificInstructions: 'Use high contrast shading. Add depth with graphite texture.',
      },
      {
        id: 'master-sketch',
        name: 'Master Sketch',
        rarity: 'epic',
        prompt: 'Generate a master-level sketch background with rich textures, dramatic shading, and hand-drawn artistry.',
        styleSpecificInstructions: 'Use layered graphite with charcoal depth. Add dramatic contrast with rough lines.',
      },
    ];
  }
  
  getEyesTraits(): Trait[] {
    return [
      {
        id: 'normal-eyes',
        name: 'Normal Eyes',
        rarity: 'common',
        prompt: 'Edit the character\'s eyes to be normal, standard eyes with hand-drawn proportions, graphite texture, and sketchbook aesthetic.',
        styleSpecificInstructions: 'Hand-drawn, sketchy features with graphite texture. NFT profile picture style.',
      },
      {
        id: 'dark-shaded-eyes',
        name: 'Dark Shaded Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to dark, heavily shaded eyes with rich charcoal texture and dramatic graphite shading.',
        styleSpecificInstructions: 'The eyes should have rich, textured shading with charcoal depth.',
      },
      {
        id: 'light-shaded-eyes',
        name: 'Light Shaded Eyes',
        rarity: 'uncommon',
        prompt: 'Transform the character\'s eyes to light, gently shaded eyes with soft graphite texture and subtle shading.',
        styleSpecificInstructions: 'The eyes should have soft, textured shading with graphite highlights.',
      },
      {
        id: 'cross-hatched-eyes',
        name: 'Cross-Hatched Eyes',
        rarity: 'rare',
        prompt: 'Add cross-hatched shading to the eyes with graphite texture and hand-drawn aesthetic.',
        styleSpecificInstructions: 'Use rough lines with charcoal shading. Add depth with cross-hatching.',
      },
      {
        id: 'master-eyes',
        name: 'Master Eyes',
        rarity: 'epic',
        prompt: 'Create master-level sketched eyes with rich textures, dramatic shading, and hand-drawn artistry.',
        styleSpecificInstructions: 'Use layered graphite with charcoal depth. Add dramatic contrast with rough lines.',
      },
    ];
  }
  
  getExpressionTraits(): Trait[] {
    return [
      {
        id: 'sketch-smile',
        name: 'Sketch Smile',
        rarity: 'common',
        prompt: 'Set expression to a hand-drawn smile with graphite texture and sketchbook aesthetic.',
        styleSpecificInstructions: 'Maintain rough lines with charcoal shading on the face.',
      },
      {
        id: 'contemplative',
        name: 'Contemplative',
        rarity: 'uncommon',
        prompt: 'Create a contemplative sketched expression with graphite texture and monochrome aesthetic.',
        styleSpecificInstructions: 'Use charcoal shading. Add depth with rough lines.',
      },
      {
        id: 'dramatic',
        name: 'Dramatic',
        rarity: 'rare',
        prompt: 'Transform expression to dramatic with rich charcoal shading and hand-drawn aesthetic.',
        styleSpecificInstructions: 'Use high contrast shading. Add depth with graphite texture.',
      },
    ];
  }
  
  getClothingTraits(): Trait[] {
    return [
      {
        id: 'sketch-clothing',
        name: 'Sketch Clothing',
        rarity: 'common',
        prompt: 'Add hand-drawn clothing with graphite texture and sketchbook aesthetic.',
        styleSpecificInstructions: 'Use rough lines with charcoal shading. Maintain monochrome appearance.',
      },
      {
        id: 'textured-outfit',
        name: 'Textured Outfit',
        rarity: 'rare',
        prompt: 'Create a textured sketched outfit with rich graphite texture, charcoal shading, and hand-drawn design.',
        styleSpecificInstructions: 'Use layered graphite. Add depth with dramatic shading.',
      },
    ];
  }
  
  getAccessoriesTraits(): Trait[] {
    return [
      {
        id: 'sketch-accessories',
        name: 'Sketch Accessories',
        rarity: 'uncommon',
        prompt: 'Add hand-drawn accessories with graphite texture and monochrome aesthetic.',
        styleSpecificInstructions: 'Use rough lines with charcoal shading. Add depth with cross-hatching.',
      },
      {
        id: 'master-accessories',
        name: 'Master Accessories',
        rarity: 'epic',
        prompt: 'Add master-level sketched accessories with rich textures, dramatic shading, and hand-drawn artistry.',
        styleSpecificInstructions: 'Use layered graphite with charcoal depth. Add dramatic contrast.',
      },
    ];
  }
  
  getSpecialEffectsTraits(): Trait[] {
    return [
      {
        id: 'sketch-lines',
        name: 'Sketch Lines',
        rarity: 'rare',
        prompt: 'Add hand-drawn sketch lines around the character with graphite texture and monochrome aesthetic.',
        styleSpecificInstructions: 'Use rough lines with charcoal shading. Add depth with cross-hatching.',
      },
      {
        id: 'texture-overlay',
        name: 'Texture Overlay',
        rarity: 'epic',
        prompt: 'Create a textured sketch overlay effect with rich graphite texture, charcoal shading, and hand-drawn artistry.',
        styleSpecificInstructions: 'Use layered graphite. Add depth with dramatic shading and rough lines.',
      },
      {
        id: 'master-sketch-effect',
        name: 'Master Sketch Effect',
        rarity: 'legendary',
        prompt: 'Generate a master-level sketch effect with rich textures, dramatic shading, cross-hatching, and hand-drawn artistry.',
        styleSpecificInstructions: 'Combine multiple sketch effects: shading, cross-hatching, texture. Use high contrast and dramatic graphite depth.',
      },
    ];
  }
}

