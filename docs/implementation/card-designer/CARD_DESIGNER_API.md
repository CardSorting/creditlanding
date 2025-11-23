# Card Designer API Reference

## 📋 Document Metadata

| Property | Value |
|----------|-------|
| **Type** | API Reference |
| **Audience** | Backend Developers, Frontend Developers |
| **Reading Time** | ~10 minutes |
| **Last Updated** | January 2025 |
| **Status** | Complete |

---

## Overview

API endpoints and services used by the Card Designer component for image generation.

---

## Endpoints

### Queue Image Generation

**Endpoint**: `POST /api/v1/gemini/generate-image-queue`

**Description**: Queues a card design image generation job. Returns job ID immediately for polling.

**Request Body**:
```typescript
{
  baseImageBase64: string;      // Base template image (base64 data URL)
  overlayImageBase64: string | null;  // Overlay design image (base64 data URL)
  prompt: string;                // Generation prompt/instructions
}
```

**Response** (202 Accepted):
```typescript
{
  success: true,
  data: {
    jobId: string;               // Unique job identifier
    status: "pending";           // Initial status
    message: "Image generation queued";
  },
  message: "Image generation queued"
}
```

**Error Responses**:
- `400 Bad Request`: Missing required fields or invalid data
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

**Rate Limiting**: 10 requests per 15 minutes per user

---

### Get Job Status

**Endpoint**: `GET /api/v1/gemini/job/:jobId/status`

**Description**: Retrieves the current status and result of a queued image generation job.

**Path Parameters**:
- `jobId` (string, required): The job identifier returned from queue endpoint

**Response** (200 OK):
```typescript
{
  success: true,
  data: {
    jobId: string;
    status: "pending" | "processing" | "completed" | "failed";
    progress: number;            // 0-100
    createdAt: string;            // ISO 8601 timestamp
    startedAt?: string;           // ISO 8601 timestamp
    completedAt?: string;         // ISO 8601 timestamp
    error?: string;               // Error message if failed
    result?: {
      imageDataUrl?: string;      // Base64 data URL of generated image
    };
  },
  message: "Job status retrieved"
}
```

**Status Values**:
- `pending`: Job is queued, waiting to be processed
- `processing`: Job is currently being processed
- `completed`: Job completed successfully, result available
- `failed`: Job failed, error message available

**Error Responses**:
- `404 Not Found`: Job not found
- `500 Internal Server Error`: Server error

---

## Frontend Service

### `queueImageGeneration`

Queues an image generation job.

**Signature**:
```typescript
queueImageGeneration(
  baseImageBase64: string,
  overlayImageBase64: string | null,
  prompt: string
): Promise<string>
```

**Parameters**:
- `baseImageBase64` (string): Base template image as base64 data URL
- `overlayImageBase64` (string | null): Overlay design image as base64 data URL
- `prompt` (string): Generation instructions/prompt

**Returns**: Promise resolving to job ID string

**Throws**:
- `Error`: If queueing fails or no job ID received

**Example**:
```typescript
const jobId = await queueImageGeneration(
  baseTemplate,
  overlayImage,
  "Place the second image on top of the first image..."
);
```

---

### `getJobStatus`

Retrieves the status of a queued job.

**Signature**:
```typescript
getJobStatus(jobId: string): Promise<JobStatusResponse>
```

**Parameters**:
- `jobId` (string): Job identifier from `queueImageGeneration`

**Returns**: Promise resolving to `JobStatusResponse`

**Type Definition**:
```typescript
interface JobStatusResponse {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
  result?: {
    imageDataUrl?: string;
  };
}
```

**Throws**:
- `Error`: If status check fails

**Example**:
```typescript
const status = await getJobStatus(jobId);
if (status.status === 'completed' && status.result?.imageDataUrl) {
  // Use status.result.imageDataUrl
}
```

---

## Backend Implementation

### Job Queue

Jobs are processed using the in-memory queue system:

- **Queue Name**: `card-design`
- **Job Type**: `card-design`
- **Processor**: `CardDesignJobProcessor`
- **Max Attempts**: 3
- **Retry Delay**: 10 seconds
- **Timeout**: 120 seconds (2 minutes)

### Job Data Structure

```typescript
interface CardDesignJobData {
  baseImageBase64: string;
  overlayImageBase64: string | null;
  prompt: string;
  userId?: string;
}
```

### Job Result Structure

```typescript
interface CardDesignJobResult {
  imageDataUrl: string;  // Base64 data URL
}
```

---

## Prompts

### Default Prompt (Variant Alpha)

```
Place the second image on top of the first image. The second image must be completely opaque and cover the underlying area of the first image. It is crucial that the second image retains its own original colors and background exactly, without being affected, tinted, or blended by the color of the first image.
```

**Use Case**: Creates a simple overlay variant where the design is placed on top of the template.

### Variant Prompt (Variant Beta)

```
Realistically apply the second image (the design) onto the main object or surface in the first image (the stock photo). The design must conform to the object's perspective, geometry, and lighting to appear as if it is physically printed on the item. Create a high-quality, photorealistic product mockup.
```

**Use Case**: Creates a realistic mockup variant where the design is applied to the card template with proper perspective and lighting.

---

## Error Handling

### Client-Side Errors

**Network Errors**:
- Retry up to 60 times (2 minutes)
- Show user-friendly error message
- Allow user to retry generation

**Timeout Errors**:
- Individual job: 2 minutes max
- Global timeout: 4 minutes max
- Force resolution with best available result

**Partial Failures**:
- Show available result(s)
- Display warning message
- Save available designs

### Server-Side Errors

**Job Processing Errors**:
- Automatic retry (up to 3 attempts)
- Exponential backoff between retries
- Move to dead letter queue if all retries fail

**API Errors**:
- Rate limiting: 429 status code
- Validation errors: 400 status code
- Server errors: 500 status code

---

## Rate Limiting

**Limit**: 10 requests per 15 minutes per user

**Headers**:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Timestamp when limit resets

**Response** (429 Too Many Requests):
```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "message": "Too many requests. Please try again later.",
  "retryAfter": 900  // seconds
}
```

---

## Performance

### Expected Processing Times

- **Queue Time**: < 1 second
- **Processing Time**: 10-60 seconds (varies by image complexity)
- **Total Time**: 15-120 seconds per job

### Polling Recommendations

- **Interval**: 2 seconds
- **Max Duration**: 2 minutes per job
- **Global Timeout**: 4 minutes total

---

## Security

### Input Validation

- **Image Size**: Maximum 10MB per request
- **Image Format**: PNG, JPG, GIF (validated)
- **Base64 Encoding**: Validated format
- **Prompt Length**: Maximum 1000 characters
- **Prompt Sanitization**: XSS prevention

### Authentication

- Optional authentication (user ID tracked if available)
- Rate limiting per user/IP
- Request validation and sanitization

---

## Monitoring

### Metrics to Track

- Job queue length
- Average processing time
- Success/failure rates
- Timeout rates
- Rate limit hits

### Logging

- Job creation (with metadata)
- Job completion (with duration)
- Job failures (with error details)
- Timeout events

---

## Related Documentation

- [Card Designer Generation Flow](./CARD_DESIGNER_GENERATION_FLOW.md)
- [Gemini Service Documentation](../../server/gemini/README.md)
- [Queue System Documentation](../../queue-system/README.md)

---

## Changelog

### January 2025
- ✅ Added comprehensive API documentation
- ✅ Documented error handling and retry logic
- ✅ Added performance and security considerations

