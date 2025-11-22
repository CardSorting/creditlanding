# Avatar Forge - Separation of Concerns Implementation

## Overview

This document describes the implementation of separation of concerns for the Avatar Forge feature, which includes:
1. Separation of landing page from the creation flow
2. Backend processing for avatar generation
3. Clean API service layer

## Architecture Changes

### 1. Page Separation

#### Before
- Single `AvatarForge` page with internal state management
- Landing step was part of the same component
- No browser history/URL separation

#### After
- **`AvatarForgeLanding` page** (`/`) - Marketing and landing experience
- **`AvatarForge` page** (`/avatarforge/create`) - Creation flow (Upload → Styles → Processing → Results)
- Clear navigation between pages using React Router
- Better SEO, analytics tracking, and user experience

### 2. Backend Processing

#### Before
- Frontend directly called Google Gemini API
- API key exposed in frontend environment
- No rate limiting or request validation
- Processing logic mixed with UI

#### After
- **Backend API endpoints** handle all Gemini API calls
- API key secured on server-side
- Proper rate limiting (10 requests per 15 minutes)
- Request validation and error handling
- Processing logic separated from UI

## File Structure

```
Frontend:
├── src/pages/
│   ├── AvatarForgeLanding.tsx      # Landing page (marketing)
│   └── AvatarForge.tsx              # Creation flow
├── src/services/avatarforge/
│   ├── avatarApiService.ts          # NEW: Backend API service
│   └── geminiService.ts             # LEGACY: Direct Gemini calls (deprecated)

Backend:
└── server/src/domains/gemini/
    ├── controllers/
    │   ├── geminiController.ts      # General image generation
    │   └── avatarController.ts      # NEW: Avatar-specific generation
    ├── services/
    │   ├── geminiService.ts         # Core Gemini integration
    │   └── avatarService.ts         # NEW: Avatar business logic
    └── routes/
        └── index.ts                 # API routes configuration
```

## API Endpoints

### Generate Single Avatar
```
POST /api/v1/gemini/generate-avatar

Request:
{
  "imageBase64": "data:image/png;base64,...",
  "stylePrompt": "Cyberpunk style with neon colors"
}

Response:
{
  "success": true,
  "data": {
    "imageUrl": "data:image/png;base64,...",
    "metadata": {
      "generatedAt": "2024-01-01T00:00:00.000Z",
      "processingTimeMs": 2500,
      "style": "Cyberpunk style with neon colors"
    }
  },
  "message": "Avatar generated successfully"
}
```

### Generate Avatar Batch
```
POST /api/v1/gemini/generate-avatar-batch

Request:
{
  "imageBase64": "data:image/png;base64,...",
  "stylePrompts": [
    "Cyberpunk style",
    "Anime style",
    "Oil painting style"
  ]
}

Response:
{
  "success": true,
  "data": {
    "results": [
      {
        "styleId": "style-0",
        "imageUrl": "data:image/png;base64,...",
        "status": "success"
      },
      ...
    ],
    "metadata": {
      "generatedAt": "2024-01-01T00:00:00.000Z",
      "processingTimeMs": 7500,
      "totalStyles": 3,
      "successfulGenerations": 3,
      "failedGenerations": 0
    }
  },
  "message": "Avatar batch generation completed: 3/3 successful"
}
```

## Environment Variables

### Frontend
```env
# API base URL for backend services
VITE_API_BASE_URL=http://localhost:3001
```

### Backend
```env
# Gemini API configuration (already exists)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_ENABLED=true
```

## Rate Limiting

The backend implements rate limiting to prevent abuse:
- **10 requests per 15 minutes** per IP address
- **10MB maximum request size** (for image data)
- **60 second timeout** per generation request

## Security Features

1. **API Key Protection**: Gemini API key is only on the server
2. **Input Validation**: All requests are validated using Zod schemas
3. **Image Size Limits**: Maximum 10MB per image (decoded)
4. **Prompt Sanitization**: Removes potentially dangerous patterns
5. **Rate Limiting**: Prevents API abuse
6. **Error Handling**: Comprehensive error messages without exposing internals

## Usage Examples

### Frontend Service Usage

```typescript
import { generateAvatar } from '../services/avatarforge/avatarApiService';

// Generate a single avatar
try {
  const imageUrl = await generateAvatar(
    imageBase64,
    "Cyberpunk style with neon highlights"
  );
  console.log('Generated avatar:', imageUrl);
} catch (error) {
  console.error('Failed to generate avatar:', error);
}
```

### Backend Service Usage

```typescript
import { AvatarService } from '../domains/gemini/services/avatarService';

// Generate avatar in controller/service
const imageUrl = await AvatarService.generateAvatar(
  imageBase64,
  stylePrompt
);
```

## Migration Guide

### For Developers

**Legacy Code Removed**: The old `geminiService.ts` that directly called the Gemini API has been removed from the frontend. All avatar generation now goes through the backend API.

**Use the new service:**
```typescript
import { generateAvatar } from '../services/avatarforge/avatarApiService';

// Generate a single avatar
const imageUrl = await generateAvatar(imageBase64, stylePrompt);
```

## Testing

### Manual Testing

1. **Start the backend server:**
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Start the frontend:**
   ```bash
   npm install
   npm run dev
   ```

3. **Test the flow:**
   - Navigate to `/` (landing page)
   - Click "Get Started" or "Create Your Avatar Now"
   - Upload an image
   - Select styles
   - Wait for generation
   - View results

### API Testing

Use cURL or Postman to test the API endpoints:

```bash
curl -X POST http://localhost:3001/api/v1/gemini/generate-avatar \
  -H "Content-Type: application/json" \
  -d '{
    "imageBase64": "data:image/png;base64,...",
    "stylePrompt": "Cyberpunk style"
  }'
```

## Benefits

### 1. Separation of Concerns
- ✅ Landing page and creation flow are distinct
- ✅ UI logic separated from business logic
- ✅ Backend handles processing, frontend handles presentation

### 2. Security
- ✅ API keys protected on server-side
- ✅ Rate limiting prevents abuse
- ✅ Input validation and sanitization

### 3. Scalability
- ✅ Backend can be scaled independently
- ✅ Caching can be added at API layer
- ✅ Queue system can be integrated for batch processing

### 4. Maintainability
- ✅ Clear file structure
- ✅ Single responsibility per module
- ✅ Easy to test and debug

### 5. User Experience
- ✅ Proper routing with browser history
- ✅ Shareable URLs
- ✅ Better error handling and feedback

## Future Enhancements

1. **Caching**: Add Redis caching for frequently requested styles
2. **Queue System**: Use Bull/BullMQ for background processing
3. **WebSocket Updates**: Real-time progress updates during generation
4. **Image Optimization**: Compress images before sending to API
5. **Batch Optimization**: Parallel processing with concurrency limits
6. **Analytics**: Track generation success rates and popular styles

## Troubleshooting

### Issue: "Gemini API is not configured"
**Solution**: Ensure `GEMINI_API_KEY` is set in backend environment variables

### Issue: "Failed to connect to backend"
**Solution**: 
- Check that backend server is running
- Verify `VITE_API_BASE_URL` is correctly set
- Check CORS configuration in backend

### Issue: "Rate limit exceeded"
**Solution**: Wait 15 minutes or increase rate limits in backend configuration

### Issue: "Request entity too large"
**Solution**: Reduce image size before uploading (recommended < 5MB)

## Conclusion

This implementation successfully separates concerns across the Avatar Forge feature:
- **Frontend**: Focuses on user interface and experience
- **Backend**: Handles business logic, API integration, and security
- **API Layer**: Provides clean interface between frontend and backend

The architecture is now more maintainable, secure, and scalable.

