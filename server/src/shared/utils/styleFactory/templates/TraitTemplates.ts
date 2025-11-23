/**
 * Trait Templates
 * Reusable trait templates to reduce boilerplate
 * DRY principle: Define once, reuse everywhere
 */

import { Trait, RarityTier } from '../types';

export interface TraitTemplate {
  id: string;
  name: string;
  rarity: RarityTier;
  basePrompt: string;
  styleInstructions?: (styleName: string, styleModifier: string) => string;
}

/**
 * Common trait templates that can be reused across styles
 */
export const COMMON_TRAIT_TEMPLATES = {
  eyes: {
    normal: {
      id: 'normal-eyes',
      name: 'Normal Eyes',
      rarity: 'common' as RarityTier,
      basePrompt: 'Edit the character\'s eyes to be normal, standard eyes with realistic proportions, clear pupils, and natural appearance.',
      styleInstructions: (styleName: string, styleModifier: string) => 
        `Maintain the existing ${styleName} art style of the image. Preserve the original artistic rendering technique, color palette, and visual aesthetic. Only modify the eyes, keep everything else unchanged.`,
    },
    closed: {
      id: 'closed-eyes',
      name: 'Closed Eyes',
      rarity: 'common' as RarityTier,
      basePrompt: 'Change eyes to closed, peaceful expression.',
      styleInstructions: (styleName: string) => 
        `Maintain the existing ${styleName} art style. Preserve artistic rendering and aesthetic.`,
    },
  },
  expression: {
    neutral: {
      id: 'neutral',
      name: 'Neutral',
      rarity: 'common' as RarityTier,
      basePrompt: 'Set expression to neutral, calm, and composed.',
      styleInstructions: (styleName: string) => 
        `Maintain the existing ${styleName} art style with subtle aesthetic.`,
    },
    smile: {
      id: 'smile',
      name: 'Smile',
      rarity: 'common' as RarityTier,
      basePrompt: 'Change expression to a friendly smile.',
      styleInstructions: (styleName: string) => 
        `Maintain the existing ${styleName} art style with expressive features.`,
    },
  },
};

/**
 * Create a trait from a template with style-specific customization
 */
export function createTraitFromTemplate(
  template: TraitTemplate,
  styleName: string,
  styleModifier: string,
  customizations?: {
    name?: string;
    prompt?: string;
    styleSpecificInstructions?: string;
    frequency?: number;
  }
): Trait {
  const styleInstructions = template.styleInstructions
    ? template.styleInstructions(styleName, styleModifier)
    : `Maintain the existing ${styleName} art style. Preserve the original artistic rendering technique, color palette, and visual aesthetic.`;

  return {
    id: template.id,
    name: customizations?.name || template.name,
    rarity: template.rarity,
    prompt: customizations?.prompt || template.basePrompt,
    styleSpecificInstructions: customizations?.styleSpecificInstructions || styleInstructions,
    frequency: customizations?.frequency || 1,
  };
}

/**
 * Create multiple traits from templates
 */
export function createTraitsFromTemplates(
  templates: TraitTemplate[],
  styleName: string,
  styleModifier: string
): Trait[] {
  return templates.map(template => 
    createTraitFromTemplate(template, styleName, styleModifier)
  );
}

