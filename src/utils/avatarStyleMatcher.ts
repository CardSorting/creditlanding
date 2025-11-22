/**
 * Utility to match avatar style prompts to art style metadata
 * Provides rich metadata for avatar display
 */

import { ART_STYLES } from '../constants/artStyles';
import { ArtStyle } from '../types/avatarforge';

/**
 * Match a style prompt to an art style by checking if the prompt contains
 * key identifiers from the art style's promptModifier
 */
export const matchStyleToArtStyle = (stylePrompt: string): ArtStyle | null => {
  if (!stylePrompt) return null;

  const normalizedPrompt = stylePrompt.toLowerCase();

  // Try exact match first (check if promptModifier is contained in stylePrompt)
  for (const style of ART_STYLES) {
    const keyPhrases = style.promptModifier.toLowerCase().split(',').map((p: string) => p.trim());
    const mainKeywords = keyPhrases[0].split(' ').slice(0, 3); // Get first 3 words
    
    // Check if main keywords appear in the prompt
    const matches = mainKeywords.filter((keyword: string) => 
      normalizedPrompt.includes(keyword)
    );
    
    if (matches.length >= 2) {
      return style;
    }
  }

  // Fallback: keyword-based matching
  const keywordMap: Record<string, string> = {
    'cyberpunk': 'cyberpunk',
    'neon': 'cyberpunk',
    'watercolor': 'watercolor',
    'water color': 'watercolor',
    'pixel': 'pixel',
    '8-bit': 'pixel',
    'anime': 'anime',
    'ghibli': 'anime',
    'oil': 'oil',
    'oil painting': 'oil',
    '3d': '3d',
    'pixar': '3d',
    'sketch': 'sketch',
    'pencil': 'sketch',
    'pop art': 'popart',
    'warhol': 'popart',
  };

  for (const [keyword, styleId] of Object.entries(keywordMap)) {
    if (normalizedPrompt.includes(keyword)) {
      const style = ART_STYLES.find(s => s.id === styleId);
      if (style) return style;
    }
  }

  return null;
};

/**
 * Color mapping for style colors (for use in inline styles)
 */
const styleColorMap: Record<string, string> = {
  'bg-purple-600': 'rgb(147, 51, 234)',
  'bg-pink-400': 'rgb(251, 113, 133)',
  'bg-green-500': 'rgb(34, 197, 94)',
  'bg-blue-500': 'rgb(59, 130, 246)',
  'bg-yellow-700': 'rgb(161, 98, 7)',
  'bg-orange-500': 'rgb(249, 115, 22)',
  'bg-gray-600': 'rgb(75, 85, 99)',
  'bg-red-500': 'rgb(239, 68, 68)',
  'bg-purple-500': 'rgb(168, 85, 247)',
};

/**
 * Get style metadata for an avatar
 */
export const getAvatarStyleMetadata = (stylePrompt: string) => {
  const matchedStyle = matchStyleToArtStyle(stylePrompt);
  const displayColor = matchedStyle?.previewColor || 'bg-purple-500';
  
  return {
    style: matchedStyle,
    hasMetadata: !!matchedStyle,
    displayName: matchedStyle?.name || 'Custom Style',
    displayColor,
    displayColorHex: styleColorMap[displayColor] || 'rgb(168, 85, 247)',
    iconName: matchedStyle?.iconName || 'Sparkles',
    description: matchedStyle?.description || null,
  };
};

