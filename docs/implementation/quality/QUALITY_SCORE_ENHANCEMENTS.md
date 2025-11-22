# Quality Score System Enhancements

## Overview

This document details the enhanced quality scoring system for avatar generation, implementing multi-factor analysis and style-aware adjustments.

## Implementation Status

### ✅ Completed (Short Term)
- Status-based scoring (failed = 0, error = 30)
- Error handling
- Missing data handling (unknown score for completed avatars without time)

### ✅ Completed (Medium Term)
- **Multi-factor scoring**: Processing time + status + errors + style complexity
- **Style-aware adjustments**: Complex styles get more lenient time thresholds
- **Quality factors breakdown**: UI displays contributing factors
- **Enhanced badge colors**: Better visual feedback for different score ranges

### 📋 Planned (Long Term)
- Historical comparison (compare against averages)
- User feedback integration
- ML-based scoring

## Architecture

### New Utility: `qualityScoreCalculator.ts`

**Location**: `src/utils/qualityScoreCalculator.ts`

**Key Functions**:
1. `calculateQualityScore()` - Main scoring function
2. `calculateStyleComplexity()` - Determines style complexity (0-1)
3. `getBaseScoreFromTime()` - Base score from processing time with style adjustments
4. `compareToHistoricalAverage()` - Future: Historical comparison
5. `adjustScoreWithFeedback()` - Future: User feedback integration

### Quality Score Interface

```typescript
interface QualityScore {
  score: number;        // 0-100
  label: string;        // 'Excellent', 'Very Good', etc.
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
      userRatingAdjustment?: number; // Future
    };
  };
}
```

## Scoring Logic

### 1. Status Check (Priority 1)

```typescript
if (status === 'failed') return { score: 0, label: 'Failed' };
if (errorMessage) return { score: 30, label: 'Error' };
```

### 2. Style Complexity Calculation

**Method**: Style ID mapping + prompt length analysis

**Complexity Levels**:
- **Very Complex (0.85-0.9)**: Cyberpunk, Oil Painting, 3D Render
- **Complex (0.7-0.85)**: Watercolor, Anime
- **Medium (0.5-0.7)**: Pixel Art, Pop Art
- **Simple (0.3-0.5)**: Sketch, Minimalist

**Fallback**: Prompt length analysis for custom styles

### 3. Base Score from Processing Time

**Standard Thresholds**:
- < 5s: 95 (Excellent)
- < 10s: 85 (Very Good)
- < 20s: 75 (Good)
- ≥ 20s: 65 (Standard)

**Style-Adjusted Thresholds**:
Complex styles get multiplied thresholds:
- Complexity multiplier: `1 + (complexity * 0.5)`
- Example: 0.9 complexity → 1.45x multiplier
- Excellent threshold: 5s → 7.25s

### 4. Complexity Bonus

If complex style (complexity > 0.7) completed quickly (< 15s):
- Bonus: Up to +5 points
- Formula: `min(5, floor((0.9 - complexity) * 10))`

### 5. Final Score Calculation

```typescript
finalScore = baseScore + complexityBonus
finalScore = clamp(0, 100, finalScore)
```

## Style Complexity Mapping

| Style ID | Complexity | Reason |
|----------|------------|--------|
| cyberpunk | 0.9 | Neon effects, tech details, high contrast |
| oil | 0.85 | Textured brushwork, canvas texture |
| 3d | 0.85 | 3D rendering, lighting, volumetrics |
| watercolor | 0.8 | Artistic technique, soft edges |
| anime | 0.7 | Stylized but consistent |
| popart | 0.65 | Bold colors, patterns |
| pixel | 0.6 | Structured but simple |
| sketch | 0.5 | Simple line art |

## Quality Labels

| Score Range | Label | Color | Badge Style |
|------------|-------|-------|-------------|
| 90-100 | Excellent | Emerald (green) | `bg-emerald-500/20` |
| 80-89 | Very Good | Blue | `bg-blue-500/20` |
| 50-79 | Good/Standard | Slate (gray) | `bg-slate-500/20` |
| 30-49 | Poor/Error | Red | `bg-red-500/20` |
| 1-29 | Failed | Dark Red | `bg-red-500/30` |
| 0 | Failed | Dark Red | `bg-red-500/30` |

## UI Enhancements

### Quality Factors Breakdown

New section in Generation Quality card showing:
- **Processing Time**: Actual time taken
- **Style Complexity**: Simple/Medium/Complex/Very Complex
- **Base Score**: Score before adjustments
- **Adjustments**: Any bonuses or penalties applied

### Visual Improvements

- Enhanced badge colors for all score ranges
- Detailed factor breakdown
- Clear visual hierarchy
- Better error state handling

## Usage Example

```typescript
import { calculateQualityScore } from '../utils/qualityScoreCalculator';

const qualityScore = calculateQualityScore(avatar);

// Returns:
// {
//   score: 88,
//   label: 'Very Good',
//   factors: {
//     processingTime: 8500,
//     status: 'completed',
//     hasError: false,
//     styleComplexity: 0.9,
//     baseScore: 85,
//     adjustments: {
//       complexityBonus: 3
//     }
//   }
// }
```

## Future Enhancements

### Historical Comparison

```typescript
const comparison = await compareToHistoricalAverage(avatar);
// Returns percentile, average time, isAboveAverage
```

**Implementation Plan**:
1. Create analytics service to track processing times
2. Calculate averages by style
3. Compare individual avatar to averages
4. Display percentile ranking

### User Feedback Integration

```typescript
const adjustedScore = adjustScoreWithFeedback(baseScore, userRating);
// userRating: 1-5 stars
// Adjustment: (rating - 3) * 10
```

**Implementation Plan**:
1. Add rating UI to avatar detail page
2. Store ratings in database
3. Adjust quality scores based on ratings
4. Learn from user preferences

### ML-Based Scoring

**Future Vision**:
- Train model on historical data
- Consider multiple factors:
  - Processing time
  - Style complexity
  - User ratings
  - Error rates
  - Image quality metrics
- Predict quality before generation
- Continuous learning from new data

## Testing

### Test Cases

1. **Failed Avatar**: Should return score 0
2. **Error Avatar**: Should return score 30
3. **Fast Simple Style**: Should get high score
4. **Fast Complex Style**: Should get bonus
5. **Slow Complex Style**: Should get lenient scoring
6. **Missing Time**: Should return unknown (70) if completed
7. **Custom Style**: Should estimate complexity from prompt length

### Edge Cases

- Very fast times (< 1s): Should still score high
- Very slow times (> 60s): Should cap at Standard (65)
- Unknown styles: Should default to medium complexity
- Empty prompts: Should handle gracefully

## Performance Considerations

- `useMemo` for quality score calculation
- Complexity calculation is O(1) lookup
- No external API calls (for now)
- Historical comparison will be async (future)

## Migration Notes

### Breaking Changes
- None - backward compatible

### New Dependencies
- None - uses existing utilities

### Database Changes
- None required (for now)
- Future: May need to store user ratings

## Monitoring

### Metrics to Track

1. **Score Distribution**: Histogram of quality scores
2. **Style Performance**: Average scores by style
3. **Complexity Impact**: How complexity affects scores
4. **User Satisfaction**: Correlation with ratings (future)

### Analytics Events

```typescript
// Track quality score calculation
analytics.track('quality_score_calculated', {
  score: qualityScore.score,
  label: qualityScore.label,
  styleComplexity: qualityScore.factors.styleComplexity,
  processingTime: qualityScore.factors.processingTime,
});
```

## Documentation Updates

- ✅ Updated `QUALITY_BADGE_INVESTIGATION.md`
- ✅ Created `QUALITY_SCORE_ENHANCEMENTS.md` (this file)
- ✅ Updated component documentation
- ✅ Added code comments

## Next Steps

1. **Implement Historical Comparison**:
   - Create analytics endpoint
   - Track processing time statistics
   - Implement percentile calculation

2. **Add User Feedback**:
   - Rating UI component
   - Backend API for ratings
   - Score adjustment logic

3. **ML Integration** (Long Term):
   - Data collection pipeline
   - Model training
   - Prediction service

---

**Last Updated**: 2024-01-XX  
**Status**: ✅ Medium-term improvements complete  
**Next Phase**: Historical comparison implementation

