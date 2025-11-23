# Card Designer Documentation

Comprehensive documentation for the Card Designer feature, including generation flow, API reference, and implementation details.

## 📁 Documentation Files

### [Generation Flow](./CARD_DESIGNER_GENERATION_FLOW.md)
Complete technical documentation of the card designer generation flow, including:
- Architecture and component structure
- Step-by-step generation process
- Polling and progress tracking
- Resolution logic for all scenarios
- Error handling and timeout management
- State management and cleanup
- Performance considerations
- Troubleshooting guide

### [API Reference](./CARD_DESIGNER_API.md)
API documentation for card designer endpoints and services:
- Queue image generation endpoint
- Get job status endpoint
- Frontend service functions
- Backend implementation details
- Prompts and job data structures
- Error handling and rate limiting
- Security and performance considerations

## 🎯 Quick Start

### For Frontend Developers

1. **Understanding the Flow**
   - Read [Generation Flow](./CARD_DESIGNER_GENERATION_FLOW.md) for complete flow documentation
   - Review component structure and state management
   - Understand polling and resolution logic

2. **Using the API**
   - See [API Reference](./CARD_DESIGNER_API.md) for endpoint details
   - Review frontend service functions
   - Understand error handling patterns

3. **Key Features**
   - Dual job generation (two variants)
   - Real-time progress tracking
   - Robust error handling
   - Guaranteed resolution (4-minute timeout)
   - Partial success handling

### For Backend Developers

1. **API Endpoints**
   - Review [API Reference](./CARD_DESIGNER_API.md) for endpoint specifications
   - Understand job queue structure
   - Review error handling and retry logic

2. **Job Processing**
   - Card design jobs use `CardDesignJobProcessor`
   - Jobs processed via in-memory queue
   - 2-minute timeout per job
   - 3 retry attempts with exponential backoff

## 🔑 Key Concepts

### Generation Flow

The card designer generates two variants simultaneously:
1. **Variant Alpha**: Simple overlay (default prompt)
2. **Variant Beta**: Realistic mockup (variant prompt)

Both jobs are queued and polled independently, with progress tracked separately.

### Resolution Scenarios

The system handles five resolution scenarios:
1. ✅ Both succeed → Show both results
2. ❌ Both fail → Show error message
3. ⚠️ One succeeds, one fails → Show partial success
4. ⏳ One fails, waiting for other → Wait up to 30 seconds
5. ⏰ Global timeout → Force resolution after 4 minutes

### Progress Tracking

- Each job contributes 50% to total progress
- Weighted calculation: completed job = 50%, in-progress = progress × 0.5
- Progress capped at 99% until both complete
- Real-time updates every 2 seconds

## 📊 Architecture

```
CardDesigner Component
├── State Management
│   ├── Step tracking
│   ├── Template loading
│   ├── Generation status
│   └── Results storage
│
├── Polling System
│   ├── Dual job polling
│   ├── Progress tracking
│   └── Timeout management
│
└── Resolution Logic
    ├── Success handling
    ├── Error handling
    └── Partial success handling
```

## 🔧 Implementation Details

### Polling Configuration

- **Interval**: 2 seconds
- **Max Attempts**: 60 per job (2 minutes)
- **Global Timeout**: 4 minutes total
- **Partial Timeout**: 30 seconds for waiting jobs

### State Management

- Uses React refs for polling state (prevents memory leaks)
- Proper cleanup on unmount
- Concurrency protection with locks
- No state updates after unmount

### Error Handling

- Network errors: Retry up to 60 times
- Job timeout: Individual 2-minute timeout
- Global timeout: 4-minute maximum
- Partial failures: Show available results

## 🚀 Recent Improvements

### January 2025

- ✅ **Guaranteed Resolution**: Added 4-minute global timeout
- ✅ **Progress Accuracy**: Weighted progress calculation (50% per job)
- ✅ **Race Condition Prevention**: Added `checkCompleteLock` mechanism
- ✅ **Memory Leak Prevention**: Proper cleanup of all timeouts
- ✅ **Enhanced Error Handling**: Handles all failure scenarios gracefully
- ✅ **Partial Success**: Shows available results even on partial failure

## 📚 Related Documentation

- [Implementation Documentation](../README.md) - General implementation docs
- [Gemini Service](../../server/gemini/README.md) - Backend Gemini integration
- [Queue System](../../queue-system/README.md) - Job queue system
- [Frontend Services](../../../src/services/gemini.ts) - Frontend API services

## 🐛 Troubleshooting

### Common Issues

**Generation hangs indefinitely**
- Check global timeout is set (4 minutes)
- Verify polling refs are properly initialized

**Progress stuck at certain percentage**
- Verify progress calculation logic
- Check that both jobs are updating progress

**Memory leak after multiple generations**
- Verify cleanup function in `useEffect`
- Check that `handleReset()` properly cleans up

**Duplicate state updates**
- Verify `checkCompleteLock` and `hasResolved` flags
- Check for race conditions in `checkComplete()`

See [Generation Flow](./CARD_DESIGNER_GENERATION_FLOW.md#troubleshooting) for detailed troubleshooting guide.

## 📝 Contributing

When updating card designer documentation:
1. Update relevant sections in both files
2. Update changelog with date and changes
3. Keep examples and code snippets current
4. Update related documentation links

---

**Last Updated**: January 2025  
**Status**: Complete ✅

