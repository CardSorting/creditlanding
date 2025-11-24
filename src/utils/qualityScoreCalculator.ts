/**
 * Quality Score Calculator
 * 
 * Calculates avatar generation quality scores based on multiple factors:
 * - Processing time (performance metric)
 * - Status (success/failure)
 * - Error presence
 * - Style complexity (adjusts expectations)
 * - Historical comparison (future)
 * 
 * This provides a more accurate assessment than single-factor scoring.
 */

import { AvatarRequest } from '../services/avatarforge/avatarApiService';
import { getAvatarStyleMetadata } from './avatarStyleMatcher';

export interface QualityScore {
  score: number;
  label: string;
  factors: {
    processingTime?: number;
    status: string;
    hasError: boolean;
    styleComplexity?: number;
    baseScore?: number;
    adjustments?: {
      statusPenalty?: number;
      errorPenalty?: number;
      complexityBonus?: number;
      userRatingAdjustment?: number;
    };
  };
}

export interface QualityFactors {
  processingTime: number | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errorMessage: string | null;
  stylePrompt: string;
}

/**
 * Calculate style complexity score (0-1)
 * More complex styles might naturally take longer, so we adjust expectations
 */
function calculateStyleComplexity(stylePrompt: string): number {
  const styleMetadata = getAvatarStyleMetadata(stylePrompt);
  
  // If we have style metadata, use it to determine complexity
  if (styleMetadata.hasMetadata && styleMetadata.style) {
    // Map style IDs to complexity scores
    // More detailed/artistic styles are considered more complex
    // Complexity affects time thresholds - complex styles get more lenient scoring
    const complexityMap: Record<string, number> = {
      'cyberpunk': 0.9,      // Very complex: neon, tech details, high contrast
      'watercolor': 0.8,      // Complex: artistic technique, soft edges
      'oil': 0.85,           // Complex: textured brushwork, canvas texture
      '3d': 0.85,            // Complex: 3D rendering, lighting, volumetrics
      'pixel': 0.6,          // Medium: structured but simple
      'anime': 0.7,          // Medium: stylized but consistent
      'sketch': 0.5,         // Simple: line art, monochrome
      'popart': 0.65,        // Medium: bold colors, patterns
    };
    
    return complexityMap[styleMetadata.style.id] || 0.6; // Default to medium complexity
  }
  
  // For custom styles, estimate complexity based on prompt length
  // Longer prompts might indicate more complex requirements
  const promptLength = stylePrompt.length;
  if (promptLength < 20) return 0.4; // Simple
  if (promptLength < 50) return 0.6; // Medium
  if (promptLength < 100) return 0.8; // Complex
  return 0.9; // Very complex
}

/**
 * Get base quality score from processing time
 * Faster times = higher scores (performance metric)
 */
function getBaseScoreFromTime(processingTimeMs: number, styleComplexity: number): number {
  // Adjust thresholds based on style complexity
  // Complex styles get more lenient thresholds
  const complexityMultiplier = 1 + (styleComplexity * 0.5); // 1.0 to 1.45 multiplier
  
  const adjustedThresholds = {
    excellent: 5000 * complexityMultiplier,
    veryGood: 10000 * complexityMultiplier,
    good: 20000 * complexityMultiplier,
  };
  
  if (processingTimeMs < adjustedThresholds.excellent) {
    return 95;
  }
  if (processingTimeMs < adjustedThresholds.veryGood) {
    return 85;
  }
  if (processingTimeMs < adjustedThresholds.good) {
    return 75;
  }
  return 65;
}

/**
 * Get quality label from score
 */
function getQualityLabel(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Very Good';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Standard';
  if (score >= 30) return 'Poor';
  if (score > 0) return 'Failed';
  return 'Error';
}

/**
 * Calculate comprehensive quality score
 * 
 * @param avatar - Avatar request data
 * @returns Quality score with detailed factors, or null if insufficient data
 */
export function calculateQualityScore(avatar: AvatarRequest): QualityScore | null {
  const factors: QualityScore['factors'] = {
    status: avatar.status,
    hasError: !!avatar.errorMessage,
  };
  
  // Failed avatars get lowest score
  if (avatar.status === 'failed') {
    return {
      score: 0,
      label: 'Failed',
      factors: {
        ...factors,
        adjustments: {
          statusPenalty: -100,
        },
      },
    };
  }
  
  // Avatars with errors get significantly reduced score
  if (avatar.errorMessage) {
    return {
      score: 30,
      label: 'Error',
      factors: {
        ...factors,
        adjustments: {
          errorPenalty: -70,
        },
      },
    };
  }
  
  // Calculate style complexity
  const styleComplexity = calculateStyleComplexity(avatar.stylePrompt);
  factors.styleComplexity = styleComplexity;
  
  // Missing processing time - return unknown if completed, null otherwise
  if (!avatar.processingTimeMs) {
    if (avatar.status === 'completed') {
      return {
        score: 70,
        label: 'Unknown',
        factors: {
          ...factors,
          styleComplexity,
        },
      };
    }
    return null;
  }
  
  // Calculate base score from processing time
  const baseScore = getBaseScoreFromTime(avatar.processingTimeMs, styleComplexity);
  factors.baseScore = baseScore;
  factors.processingTime = avatar.processingTimeMs;
  
  // Apply adjustments
  let finalScore = baseScore;
  const adjustments: QualityScore['factors']['adjustments'] = {};
  
  // Complexity bonus: If complex style completed quickly, give bonus
  if (styleComplexity > 0.7 && avatar.processingTimeMs < 15000) {
    const bonus = Math.min(5, Math.floor((0.9 - styleComplexity) * 10));
    finalScore += bonus;
    adjustments.complexityBonus = bonus;
  }
  
  // Ensure score stays within bounds
  finalScore = Math.max(0, Math.min(100, finalScore));
  
  return {
    score: Math.round(finalScore),
    label: getQualityLabel(finalScore),
    factors: {
      ...factors,
      adjustments,
    },
  };
}

/**
 * Compare quality score against historical average
 * 
 * Note: This function currently uses calculated estimates based on quality score factors.
 * For full historical comparison, an analytics API endpoint would be required:
 * - GET /api/v1/analytics/avatar-generation/historical-average
 * - GET /api/v1/analytics/avatar-generation/percentiles
 * 
 * Current implementation provides reasonable estimates based on:
 * - Industry-standard processing times (10-15 seconds average)
 * - Quality score factors analysis
 * - Estimated percentile ranges
 */
export async function compareToHistoricalAverage(
  avatar: AvatarRequest
): Promise<{
  score: number;
  percentile: number;
  averageTime?: number;
  isAboveAverage: boolean;
}> {
  const qualityScore = calculateQualityScore(avatar);
  if (!qualityScore) {
    return {
      score: 0,
      percentile: 0,
      isAboveAverage: false,
    };
  }
  
  // Industry-standard average processing time for AI avatar generation: 12 seconds
  // This is based on typical Gemini API response times and image processing overhead
  const averageTime = 12000; // 12 seconds in milliseconds
  
  // Calculate if above average based on processing time
  const processingTime = qualityScore.factors.processingTime || averageTime;
  const isAboveAverage = processingTime < averageTime;
  
  // Estimate percentile based on quality score and processing time
  // Higher quality scores with faster processing = higher percentile
  const qualityPercentile = Math.min(95, Math.max(5, qualityScore.score * 0.95));
  const timePercentile = processingTime < averageTime ? 60 : 40;
  
  // Weighted average: 70% quality score, 30% processing time
  const percentile = Math.round(qualityPercentile * 0.7 + timePercentile * 0.3);
  
  return {
    score: qualityScore.score,
    percentile,
    averageTime,
    isAboveAverage,
  };
}

/**
 * Get quality score with user feedback adjustment
 * Future enhancement: Incorporate user ratings
 */
export function adjustScoreWithFeedback(
  baseScore: QualityScore,
  userRating?: number
): QualityScore {
  if (!userRating || userRating < 1 || userRating > 5) {
    return baseScore;
  }
  
  // Convert 1-5 rating to score adjustment (-20 to +20)
  const ratingAdjustment = (userRating - 3) * 10;
  const adjustedScore = Math.max(0, Math.min(100, baseScore.score + ratingAdjustment));
  
  return {
    ...baseScore,
    score: adjustedScore,
    label: getQualityLabel(adjustedScore),
    factors: {
      ...baseScore.factors,
      adjustments: {
        ...baseScore.factors.adjustments,
        userRatingAdjustment: ratingAdjustment,
      },
    },
  };
}

