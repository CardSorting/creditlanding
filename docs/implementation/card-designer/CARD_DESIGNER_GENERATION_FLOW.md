# Card Designer Generation Flow

## 📋 Document Metadata

| Property | Value |
|----------|-------|
| **Type** | Technical Documentation |
| **Audience** | Frontend Developers, QA Engineers |
| **Reading Time** | ~15 minutes |
| **Last Updated** | January 2025 |
| **Status** | Complete |
| **Related Docs** | [Card Designer API Reference](./CARD_DESIGNER_API.md) |

---

## Overview

The Card Designer is a React component that enables users to create custom card designs by uploading an overlay image and generating two variants using AI-powered image editing. This document details the improved generation flow with robust error handling, progress tracking, and guaranteed resolution.

---

## Architecture

### Component Structure

```
CardDesigner
├── State Management
│   ├── Step tracking (1: Upload, 2: Generate, 3: Result)
│   ├── Template loading (base templates t1, t2)
│   ├── Overlay image state
│   ├── Generated variants (v1, v2)
│   └── Generation status (isGenerating, progress, error)
│
├── Polling System
│   ├── Dual job polling (job1, job2)
│   ├── Progress tracking per job
│   ├── Timeout management
│   └── Cleanup on unmount
│
└── Resolution Logic
    ├── Success handling (both complete)
    ├── Error handling (both fail)
    ├── Partial success (one succeeds, one fails)
    └── Global timeout (4 minutes max)
```

---

## Generation Flow

### Step 1: Upload Overlay Image

1. User uploads an image via `FileUploader` component
2. Image is converted to base64
3. Component transitions to Step 2 (Preview & Generate)
4. Base templates (t1, t2) are loaded from remote URLs

**Key Points:**
- Templates are loaded asynchronously on component mount
- Template loading state is tracked separately from generation state
- User cannot proceed to generation until templates are loaded

### Step 2: Queue Generation Jobs

When user clicks "Generate Variants":

1. **Validation**
   - Checks that both base templates are loaded
   - Validates overlay image is present

2. **Queue Both Jobs**
   ```typescript
   const [jobId1, jobId2] = await Promise.all([
     queueImageGeneration(baseTemplates.t1, overlayImage, DEFAULT_PROMPT),
     queueImageGeneration(baseTemplates.t2, overlayImage, VARIANT_PROMPT)
   ]);
   ```

3. **Initialize Polling State**
   - Reset all polling refs
   - Set `isActive = true`
   - Initialize progress tracking for both jobs
   - Record start time for timeout calculations

4. **Set Global Timeout**
   - 4-minute maximum timeout ensures operation always resolves
   - Forces resolution if both jobs are stuck

### Step 3: Poll Job Status

Both jobs are polled independently:

**Polling Configuration:**
- **Interval**: 2 seconds between polls
- **Max Attempts**: 60 attempts (2 minutes per job)
- **Timeout**: Individual job timeout handled by backend (2 minutes)

**Progress Tracking:**
- Each job contributes 50% to total progress
- Weighted calculation:
  - Completed job: 50% contribution
  - In-progress job: `progress * 0.5` contribution
- Progress capped at 99% until both complete

**Status Updates:**
- `pending`: 10% progress estimate
- `processing`: 50% progress estimate
- `completed`: 100% progress (50% contribution to total)
- `failed`: Marks job as failed, triggers error handling

### Step 4: Resolution Logic

The `checkComplete()` function handles all resolution scenarios:

#### Scenario 1: Both Succeed ✅
- **Condition**: `result1 && result2`
- **Action**: 
  - Set both variants in state
  - Set progress to 100%
  - Save designs (if authenticated)
  - Trigger flash animation
  - Transition to Step 3 (Results)
- **Resolution**: Immediate

#### Scenario 2: Both Fail ❌
- **Condition**: `error1 && error2`
- **Action**:
  - Set error message
  - Stop generation
  - Clear all timeouts
- **Resolution**: Immediate

#### Scenario 3: One Succeeds, One Fails ⚠️
- **Condition**: `(result1 && error2) || (result2 && error1)`
- **Action**:
  - Set available variant(s) in state
  - Set progress to 100%
  - Show partial success message
  - Save available design(s)
  - Transition to Step 3
- **Resolution**: Immediate

#### Scenario 4: One Fails, Waiting for Other ⏳
- **Condition**: `(error1 || error2) && !result1 && !result2`
- **Action**:
  - Set 30-second timeout to wait for other job
  - If other job completes within timeout: Show partial success
  - If timeout expires: Show error or partial success based on final state
- **Resolution**: Within 30 seconds or when other job completes

#### Scenario 5: Global Timeout ⏰
- **Condition**: 4 minutes elapsed since start
- **Action**:
  - Force resolution with best available result
  - If at least one succeeded: Show partial success
  - If both failed: Show error
  - If both pending: Show timeout error
- **Resolution**: After 4 minutes maximum

---

## Key Improvements

### 1. Guaranteed Resolution

**Problem**: Previous implementation could hang indefinitely if jobs didn't complete.

**Solution**: 
- Global 4-minute timeout ensures operation always resolves
- Multiple timeout layers (per-job, partial, global)
- Proper cleanup on all exit paths

### 2. Progress Accuracy

**Problem**: Progress calculation didn't accurately reflect dual-job status.

**Solution**:
- Weighted progress calculation (50% per job)
- Real-time progress updates from job status
- Accurate representation of completion state

### 3. Race Condition Prevention

**Problem**: Concurrent state updates could cause duplicate resolutions.

**Solution**:
- `checkCompleteLock` prevents concurrent `checkComplete()` calls
- `hasResolved` flag prevents duplicate state updates
- Proper cleanup prevents updates after unmount

### 4. Memory Leak Prevention

**Problem**: Timeouts could continue after component unmount.

**Solution**:
- All timeouts stored in refs array
- Cleanup on unmount via `useEffect` cleanup function
- Cleanup on reset via `handleReset()`
- Active state checking before all state updates

### 5. Error Handling

**Problem**: Partial failures weren't handled gracefully.

**Solution**:
- Handles all failure scenarios (both fail, one fails, timeout)
- Shows appropriate error messages
- Allows partial success when one job completes
- Saves available designs even on partial failure

---

## State Management

### Polling Refs

```typescript
pollingRefs = {
  timeouts: ReturnType<typeof setTimeout>[],  // All active timeouts
  isActive: boolean,                            // Whether polling is active
  completed: { job1: boolean, job2: boolean }, // Completion status per job
  progress: { job1: number, job2: number },     // Progress per job (0-100)
  partialTimeout: ReturnType<typeof setTimeout> | null, // Partial failure timeout
  globalTimeout: ReturnType<typeof setTimeout> | null, // Global timeout
  startTime: number | null,                     // Start timestamp
  checkCompleteLock: boolean                    // Prevents concurrent checks
}
```

### Component State

```typescript
step: 1 | 2 | 3                    // Current step
baseTemplates: { t1: string, t2: string }  // Base template images
overlayImage: string | null         // User-uploaded overlay
generatedVariants: { v1: string, v2: string }  // Generated results
isGenerating: boolean              // Generation in progress
progress: number                    // Overall progress (0-100)
error: string | null                // Error message
isTemplateLoading: boolean         // Template loading state
showFlash: boolean                  // Flash animation trigger
```

---

## API Integration

### Endpoints Used

1. **Queue Generation**
   - `POST /api/v1/gemini/generate-image-queue`
   - Returns: `{ jobId: string, status: string, message: string }`

2. **Get Job Status**
   - `GET /api/v1/gemini/job/:jobId/status`
   - Returns: `{ jobId, status, progress, result: { imageDataUrl }, error }`

### Service Functions

```typescript
// Queue a generation job
queueImageGeneration(
  baseImageBase64: string,
  overlayImageBase64: string | null,
  prompt: string
): Promise<string> // Returns jobId

// Get job status
getJobStatus(jobId: string): Promise<JobStatusResponse>
```

---

## Error Scenarios

### Network Errors
- **Handling**: Retry up to `maxAttempts` (60)
- **User Message**: "Failed to check job status. Please try again."

### Job Timeout
- **Handling**: Individual job timeout after 60 attempts (2 minutes)
- **User Message**: "Job timed out. Please try again."

### Global Timeout
- **Handling**: Force resolution after 4 minutes
- **User Message**: "Image generation timed out. Please try again." or partial success message

### Partial Failure
- **Handling**: Show available result with warning message
- **User Message**: "One variant failed to generate, but the other completed successfully."

### Both Jobs Fail
- **Handling**: Show error, allow retry
- **User Message**: "Both image generations failed. Please try again."

---

## Performance Considerations

### Polling Efficiency
- 2-second interval balances responsiveness with server load
- Maximum 60 attempts prevents infinite polling
- Early exit when job completes or fails

### Memory Management
- All timeouts tracked in refs array
- Cleanup on unmount prevents memory leaks
- No state updates after component unmount

### User Experience
- Real-time progress updates
- Smooth transitions between steps
- Flash animation on completion
- Clear error messages

---

## Testing Recommendations

### Unit Tests
- Test `checkComplete()` with all scenarios
- Test progress calculation accuracy
- Test timeout handling
- Test cleanup on unmount

### Integration Tests
- Test full generation flow
- Test error scenarios
- Test partial success scenarios
- Test global timeout

### E2E Tests
- Test user flow from upload to result
- Test error recovery
- Test concurrent generation attempts
- Test component unmount during generation

---

## Troubleshooting

### Issue: Generation hangs indefinitely
**Solution**: Check global timeout is set (4 minutes). Verify polling refs are properly initialized.

### Issue: Progress stuck at certain percentage
**Solution**: Verify progress calculation logic. Check that both jobs are updating progress correctly.

### Issue: Memory leak after multiple generations
**Solution**: Verify cleanup function in `useEffect` is clearing all timeouts. Check that `handleReset()` properly cleans up.

### Issue: Duplicate state updates
**Solution**: Verify `checkCompleteLock` and `hasResolved` flags are working correctly. Check for race conditions in `checkComplete()`.

---

## Related Documentation

- [Card Designer API Reference](./CARD_DESIGNER_API.md)
- [Gemini Service Documentation](../server/gemini/README.md)
- [Queue System Documentation](../../queue-system/README.md)
- [Frontend Services](../../../src/services/gemini.ts)

---

## Changelog

### January 2025 - Flow Improvements
- ✅ Added global timeout (4 minutes) for guaranteed resolution
- ✅ Improved progress calculation with weighted contributions
- ✅ Added concurrency protection with `checkCompleteLock`
- ✅ Enhanced error handling for all failure scenarios
- ✅ Improved memory management with proper cleanup
- ✅ Fixed race conditions in state updates
- ✅ Added partial success handling

---

## Future Improvements

- [ ] Add retry mechanism for failed jobs
- [ ] Implement exponential backoff for polling
- [ ] Add job cancellation support
- [ ] Improve progress granularity with backend updates
- [ ] Add analytics tracking for generation success rates

