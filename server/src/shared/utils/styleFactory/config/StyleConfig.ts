/**
 * Style Configuration
 * Centralized configuration for all art styles
 * Single source of truth for style metadata
 */

import { RarityTier } from '../types';

export interface StyleMetadata {
  id: string;
  name: string;
  displayName: string;
  description: string;
  promptModifier: string;
  characteristics: string[];
  colorPalette: string[];
  renderingTechnique: string;
}

export interface TraitCategoryConfig {
  id: string;
  name: string;
  description: string;
  order: number; // Order for applying traits
}

export interface RarityTierConfig {
  tier: RarityTier;
  minPercentage: number;
  maxPercentage: number;
  defaultPercentage: number;
  description: string;
}

/**
 * Centralized style configuration registry
 * Single source of truth for all style metadata
 */
export const STYLE_CONFIG: Record<string, StyleMetadata> = {
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    displayName: 'Cyberpunk',
    description: 'Sharp, angular, neon, digital aesthetic with futuristic tech elements',
    promptModifier: 'cyberpunk, neon, digital art, futuristic, sharp angular features, chromatic aberration',
    characteristics: ['Sharp edges', 'Neon lighting', 'Digital artifacts', 'High contrast', 'Tech aesthetic'],
    colorPalette: ['Neon blue', 'Neon pink', 'Neon green', 'Electric purple', 'Dark backgrounds'],
    renderingTechnique: 'Digital art with chromatic aberration and neon glow effects',
  },
  watercolor: {
    id: 'watercolor',
    name: 'Watercolor',
    displayName: 'Watercolor',
    description: 'Soft, flowing, organic aesthetic with pastel colors and artistic texture',
    promptModifier: 'watercolor painting, soft brush strokes, pastel colors, organic color bleeds, artistic texture',
    characteristics: ['Soft edges', 'Color bleeds', 'Pastel tones', 'Organic shapes', 'Artistic texture'],
    colorPalette: ['Pastel blue', 'Pastel pink', 'Pastel purple', 'Soft greens', 'Warm tones'],
    renderingTechnique: 'Watercolor painting with soft brush strokes and organic color bleeds',
  },
  'pixel-art': {
    id: 'pixel-art',
    name: 'Pixel Art',
    displayName: 'Pixel Art',
    description: 'Blocky, 8-bit, retro game aesthetic with limited color palette',
    promptModifier: 'pixel art, 8-bit, retro game style, blocky pixels, limited color palette, sharp edges',
    characteristics: ['Blocky pixels', 'Limited colors', 'Retro aesthetic', 'Sharp edges', 'Dithering'],
    colorPalette: ['Primary colors', 'High contrast', 'Limited palette (16-32 colors)', 'Retro tones'],
    renderingTechnique: '8-bit pixel art with dithering and limited color palette',
  },
  anime: {
    id: 'anime',
    name: 'Anime',
    displayName: 'Anime',
    description: 'Stylized, vibrant aesthetic inspired by Studio Ghibli with cel shading',
    promptModifier: 'anime, studio ghibli inspired, vibrant colors, cel shading, large expressive eyes, stylized',
    characteristics: ['Large eyes', 'Vibrant colors', 'Cel shading', 'Expressive features', 'Stylized proportions'],
    colorPalette: ['Vibrant blues', 'Bright greens', 'Rich purples', 'Warm tones', 'High saturation'],
    renderingTechnique: 'Anime style with cel shading and Studio Ghibli-inspired aesthetics',
  },
  'oil-painting': {
    id: 'oil-painting',
    name: 'Oil Painting',
    displayName: 'Oil Painting',
    description: 'Textured, dramatic classical aesthetic with chiaroscuro lighting',
    promptModifier: 'classic oil painting, textured brushwork, canvas texture, impasto, rembrandt lighting, chiaroscuro, museum quality',
    characteristics: ['Textured brushwork', 'Chiaroscuro', 'Canvas texture', 'Impasto', 'Museum quality'],
    colorPalette: ['Rich blues', 'Warm browns', 'Classical tones', 'Dramatic shadows', 'High contrast'],
    renderingTechnique: 'Classical oil painting with textured brushwork and dramatic lighting',
  },
  '3d-render': {
    id: '3d-render',
    name: '3D Render',
    displayName: '3D Render',
    description: 'Volumetric, soft lighting aesthetic with Pixar-like 3D rendering',
    promptModifier: '3d render, pixar style, soft lighting, volumetric lighting, cute, stylized, 3d rendered',
    characteristics: ['Volumetric lighting', 'Soft shadows', '3D depth', 'Cute aesthetic', 'Pixar-like'],
    colorPalette: ['Soft blues', 'Warm tones', 'Vibrant colors', 'Soft pastels', 'High saturation'],
    renderingTechnique: '3D rendered with volumetric lighting and soft shadows',
  },
  'pencil-sketch': {
    id: 'pencil-sketch',
    name: 'Pencil Sketch',
    displayName: 'Pencil Sketch',
    description: 'Monochrome, hand-drawn aesthetic with graphite texture and sketchbook feel',
    promptModifier: 'pencil sketch, graphite, charcoal, rough lines, shading, monochrome, hand drawn, sketchbook',
    characteristics: ['Graphite texture', 'Charcoal shading', 'Rough lines', 'Monochrome', 'Hand-drawn'],
    colorPalette: ['Grayscale', 'Black and white', 'Graphite tones', 'Charcoal shades'],
    renderingTechnique: 'Hand-drawn pencil sketch with graphite texture and charcoal shading',
  },
  'pop-art': {
    id: 'pop-art',
    name: 'Pop Art',
    displayName: 'Pop Art',
    description: 'Bold, graphic aesthetic with high contrast and Andy Warhol-inspired design',
    promptModifier: 'pop art, andy warhol aesthetic, comic book dots, bold outlines, vibrant contrasting colors, halftone pattern, graphic design',
    characteristics: ['Bold outlines', 'High contrast', 'Halftone patterns', 'Comic book dots', 'Graphic design'],
    colorPalette: ['Vibrant primaries', 'High contrast', 'Bold colors', 'Graphic tones'],
    renderingTechnique: 'Pop art with bold outlines, halftone patterns, and high contrast',
  },
};

/**
 * Trait category configuration
 * Defines the order and metadata for trait categories
 */
export const TRAIT_CATEGORIES: TraitCategoryConfig[] = [
  {
    id: 'background',
    name: 'Background',
    description: 'Background variations and environments',
    order: 1,
  },
  {
    id: 'eyes',
    name: 'Eyes',
    description: 'Eye variations and effects',
    order: 2,
  },
  {
    id: 'expression',
    name: 'Expression',
    description: 'Facial expressions and emotions',
    order: 3,
  },
  {
    id: 'clothing',
    name: 'Clothing',
    description: 'Outfits and apparel',
    order: 4,
  },
  {
    id: 'accessories',
    name: 'Accessories',
    description: 'Jewelry and additional items',
    order: 5,
  },
  {
    id: 'specialEffects',
    name: 'Special Effects',
    description: 'Auras, glows, and special effects',
    order: 6,
  },
];

/**
 * Rarity tier configuration
 * Centralized rarity distribution settings
 */
export const RARITY_TIERS: RarityTierConfig[] = [
  {
    tier: 'common',
    minPercentage: 0.50,
    maxPercentage: 0.60,
    defaultPercentage: 0.55,
    description: 'Most common traits, appearing in 50-60% of collection',
  },
  {
    tier: 'uncommon',
    minPercentage: 0.20,
    maxPercentage: 0.30,
    defaultPercentage: 0.25,
    description: 'Uncommon traits, appearing in 20-30% of collection',
  },
  {
    tier: 'rare',
    minPercentage: 0.05,
    maxPercentage: 0.15,
    defaultPercentage: 0.15,
    description: 'Rare traits, appearing in 5-15% of collection',
  },
  {
    tier: 'epic',
    minPercentage: 0.01,
    maxPercentage: 0.05,
    defaultPercentage: 0.04,
    description: 'Epic traits, appearing in 1-5% of collection',
  },
  {
    tier: 'legendary',
    minPercentage: 0.001,
    maxPercentage: 0.01,
    defaultPercentage: 0.01,
    description: 'Legendary traits, appearing in less than 1% of collection',
  },
];

/**
 * Default rarity distribution
 */
export const DEFAULT_RARITY_DISTRIBUTION = {
  common: RARITY_TIERS.find(t => t.tier === 'common')!.defaultPercentage,
  uncommon: RARITY_TIERS.find(t => t.tier === 'uncommon')!.defaultPercentage,
  rare: RARITY_TIERS.find(t => t.tier === 'rare')!.defaultPercentage,
  epic: RARITY_TIERS.find(t => t.tier === 'epic')!.defaultPercentage,
  legendary: RARITY_TIERS.find(t => t.tier === 'legendary')!.defaultPercentage,
};

/**
 * Get style metadata
 */
export function getStyleMetadata(styleId: string): StyleMetadata {
  const metadata = STYLE_CONFIG[styleId];
  if (!metadata) {
    throw new Error(`Style metadata not found: ${styleId}. Available styles: ${Object.keys(STYLE_CONFIG).join(', ')}`);
  }
  return metadata;
}

/**
 * Get all available style IDs
 */
export function getAvailableStyleIds(): string[] {
  return Object.keys(STYLE_CONFIG);
}

/**
 * Get trait category by ID
 */
export function getTraitCategory(categoryId: string): TraitCategoryConfig {
  const category = TRAIT_CATEGORIES.find(c => c.id === categoryId);
  if (!category) {
    throw new Error(`Trait category not found: ${categoryId}`);
  }
  return category;
}

/**
 * Get trait categories in application order
 */
export function getTraitCategoriesInOrder(): TraitCategoryConfig[] {
  return [...TRAIT_CATEGORIES].sort((a, b) => a.order - b.order);
}

