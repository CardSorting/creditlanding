/**
 * Trait Helper Functions
 * Reusable functions to reduce boilerplate in style factories
 * DRY principle: Common patterns extracted to helpers
 */

import { Trait, RarityTier } from '../types';
import { createTraitFromTemplate } from '../templates/TraitTemplates';

/**
 * Create a colored eyes trait with style-specific customization
 */
export function createColoredEyesTrait(
  colorName: string,
  colorHex: string,
  rarity: RarityTier,
  styleName: string,
  styleModifier: string,
  styleSpecificDetails: string
): Trait {
  return {
    id: `${colorName.toLowerCase().replace(/\s+/g, '-')}-eyes`,
    name: `${colorName} Eyes`,
    rarity,
    prompt: `Transform the character's eyes to ${colorName.toLowerCase()} (${colorHex}) with vibrant appearance.`,
    styleSpecificInstructions: `Maintain the existing ${styleName} art style. ${styleSpecificDetails}`,
  };
}

/**
 * Create a glow/aura effect trait
 */
export function createGlowEffectTrait(
  effectName: string,
  rarity: RarityTier,
  styleName: string,
  styleModifier: string,
  effectDescription: string
): Trait {
  return {
    id: `${effectName.toLowerCase().replace(/\s+/g, '-')}-glow`,
    name: `${effectName} Glow`,
    rarity,
    prompt: `Add a ${effectName.toLowerCase()} glow effect surrounding the character.`,
    styleSpecificInstructions: `Maintain the existing ${styleName} art style. ${effectDescription}`,
  };
}

/**
 * Create a clothing/outfit trait
 */
export function createClothingTrait(
  itemName: string,
  rarity: RarityTier,
  styleName: string,
  styleModifier: string,
  itemDescription: string
): Trait {
  return {
    id: `${itemName.toLowerCase().replace(/\s+/g, '-')}`,
    name: itemName,
    rarity,
    prompt: `Add ${itemName.toLowerCase()} with ${styleName.toLowerCase()} aesthetic.`,
    styleSpecificInstructions: `Maintain the existing ${styleName} art style. ${itemDescription}`,
  };
}

/**
 * Create a background trait
 */
export function createBackgroundTrait(
  backgroundName: string,
  rarity: RarityTier,
  styleName: string,
  styleModifier: string,
  backgroundDescription: string
): Trait {
  return {
    id: `${backgroundName.toLowerCase().replace(/\s+/g, '-')}`,
    name: backgroundName,
    rarity,
    prompt: `Change background to ${backgroundName.toLowerCase()} with ${styleName.toLowerCase()} aesthetic.`,
    styleSpecificInstructions: `Maintain the existing ${styleName} art style. ${backgroundDescription}`,
  };
}

/**
 * Create an accessory trait
 */
export function createAccessoryTrait(
  accessoryName: string,
  rarity: RarityTier,
  styleName: string,
  styleModifier: string,
  accessoryDescription: string
): Trait {
  return {
    id: `${accessoryName.toLowerCase().replace(/\s+/g, '-')}`,
    name: accessoryName,
    rarity,
    prompt: `Add ${accessoryName.toLowerCase()} with ${styleName.toLowerCase()} aesthetic.`,
    styleSpecificInstructions: `Maintain the existing ${styleName} art style. ${accessoryDescription}`,
  };
}

/**
 * Create a special effect trait
 */
export function createSpecialEffectTrait(
  effectName: string,
  rarity: RarityTier,
  styleName: string,
  styleModifier: string,
  effectDescription: string
): Trait {
  return {
    id: `${effectName.toLowerCase().replace(/\s+/g, '-')}`,
    name: effectName,
    rarity,
    prompt: `Add ${effectName.toLowerCase()} effect with ${styleName.toLowerCase()} aesthetic.`,
    styleSpecificInstructions: `Maintain the existing ${styleName} art style. ${effectDescription}`,
  };
}

/**
 * Create multiple traits of the same category with variations
 */
export function createTraitVariations(
  baseName: string,
  variations: Array<{
    suffix: string;
    rarity: RarityTier;
    description: string;
  }>,
  styleName: string,
  styleModifier: string,
  category: 'eyes' | 'expression' | 'clothing' | 'accessories' | 'specialEffects'
): Trait[] {
  return variations.map(variation => {
    const fullName = `${baseName} ${variation.suffix}`;
    const id = `${baseName.toLowerCase().replace(/\s+/g, '-')}-${variation.suffix.toLowerCase().replace(/\s+/g, '-')}`;
    
    return {
      id,
      name: fullName,
      rarity: variation.rarity,
      prompt: `Add ${fullName.toLowerCase()} with ${styleName.toLowerCase()} aesthetic.`,
      styleSpecificInstructions: `Maintain the existing ${styleName} art style. ${variation.description}`,
    };
  });
}

