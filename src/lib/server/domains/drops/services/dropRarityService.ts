/**
 * Drop Rarity Service
 * Calculates rarity scores using trait frequency analysis
 */

import { GeneratedAvatar } from './dropTraitGenerationService';
import logger from '../../../shared/utils/logger';

export interface TraitFrequencies {
  [traitType: string]: {
    [traitValue: string]: number;
  };
}

export class DropRarityService {
  /**
   * Calculate rarity scores for all avatars
   */
  static async calculateRarityScores(
    avatars: GeneratedAvatar[]
  ): Promise<GeneratedAvatar[]> {
    if (avatars.length === 0) {
      return avatars;
    }
    
    // Calculate trait frequencies
    const frequencies = this.calculateFrequencies(avatars);
    
    // Calculate scores for each avatar
    const scored = avatars.map(avatar => {
      const score = this.calculateScore(avatar.traits, frequencies, avatars.length);
      return {
        ...avatar,
        rarityScore: score,
      };
    });
    
    // Re-determine rarity based on score percentiles
    const rarityAdjusted = this.adjustRarityByScore(scored);
    
    logger.info(`Calculated rarity scores for ${rarityAdjusted.length} avatars`, {
      minScore: Math.min(...rarityAdjusted.map(a => a.rarityScore || 0)),
      maxScore: Math.max(...rarityAdjusted.map(a => a.rarityScore || 0)),
      avgScore: rarityAdjusted.reduce((sum, a) => sum + (a.rarityScore || 0), 0) / rarityAdjusted.length,
    });
    
    return rarityAdjusted;
  }
  
  /**
   * Calculate trait frequencies across collection
   */
  private static calculateFrequencies(
    avatars: GeneratedAvatar[]
  ): TraitFrequencies {
    const frequencies: TraitFrequencies = {};
    
    for (const avatar of avatars) {
      for (const trait of avatar.traits) {
        if (!frequencies[trait.trait_type]) {
          frequencies[trait.trait_type] = {};
        }
        if (!frequencies[trait.trait_type][trait.value]) {
          frequencies[trait.trait_type][trait.value] = 0;
        }
        frequencies[trait.trait_type][trait.value]++;
      }
    }
    
    return frequencies;
  }
  
  /**
   * Calculate rarity score using trait frequency
   * Formula: Score = Σ(1 / trait_frequency)
   * Higher score = rarer
   */
  private static calculateScore(
    traits: Array<{ trait_type: string; value: string }>,
    frequencies: TraitFrequencies,
    totalTokens: number
  ): number {
    let score = 0;
    
    for (const trait of traits) {
      const frequency = frequencies[trait.trait_type]?.[trait.value] || 1;
      const rarity = frequency / totalTokens;
      
      // Inverse frequency = rarity score
      // Add small epsilon to avoid division by zero
      score += 1 / (rarity + 0.0001);
    }
    
    return score;
  }
  
  /**
   * Adjust rarity tiers based on calculated scores
   * Uses percentile distribution
   */
  private static adjustRarityByScore(
    avatars: GeneratedAvatar[]
  ): GeneratedAvatar[] {
    // Sort by score (descending - higher = rarer)
    const sorted = [...avatars].sort((a, b) => (b.rarityScore || 0) - (a.rarityScore || 0));
    
    const total = sorted.length;
    
    return sorted.map((avatar, index) => {
      const percentile = (index + 1) / total;
      
      let rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
      
      if (percentile <= 0.01) {
        rarity = 'legendary';
      } else if (percentile <= 0.05) {
        rarity = 'epic';
      } else if (percentile <= 0.20) {
        rarity = 'rare';
      } else if (percentile <= 0.50) {
        rarity = 'uncommon';
      } else {
        rarity = 'common';
      }
      
      return {
        ...avatar,
        rarity,
      };
    });
  }
  
  /**
   * Calculate rarity rank (1 = rarest)
   */
  static calculateRank(
    score: number,
    allScores: number[]
  ): number {
    const sorted = [...allScores].sort((a, b) => b - a);
    return sorted.indexOf(score) + 1;
  }
  
  /**
   * Get trait rarities for a token
   */
  static getTraitRarities(
    traits: Array<{ trait_type: string; value: string }>,
    frequencies: TraitFrequencies,
    totalTokens: number
  ): Array<{ trait_type: string; value: string; rarity: number }> {
    return traits.map(trait => {
      const frequency = frequencies[trait.trait_type]?.[trait.value] || 1;
      const rarity = frequency / totalTokens;
      
      return {
        trait_type: trait.trait_type,
        value: trait.value,
        rarity: rarity,
      };
    });
  }
}

