# Avatar Creator Attribution - Feature Documentation

## Overview

The Avatar Creator Attribution system provides comprehensive creator attribution following industry standards including C2PA, IPTC/EXIF, CRediT taxonomy, and Creative Commons. This system ensures proper credit for original creators and tracks the provenance chain of avatar designs.

## ✅ Implemented Features

### 1. Core Attribution Tracking

**Original Creator Identification**
- Tracks the original creator's user ID for each avatar
- Links derivative avatars to their original designs
- Supports attribution types: `original`, `derivative`, `remix`, `collaboration`

**Database Fields:**
- `originalCreatorId` - User ID of the original creator
- `originalAvatarId` - UUID of the original avatar design
- `attributionType` - Type of attribution relationship

### 2. C2PA Content Credentials

**Industry Standard: Coalition for Content Provenance and Authenticity**

- **Automatic Generation**: Content Credentials are generated automatically when avatars are created
- **Cryptographic Signatures**: Includes verifiable signatures for authenticity
- **Assertions**: Contains creator information, creation timestamp, and tool information
- **Verification**: Can verify Content Credentials integrity

**Implementation:**
```typescript
// Automatically generated on avatar creation
const credential = await ContentCredentialsService.generateContentCredentials(
  avatarId,
  creatorId,
  { inputImageUrl, stylePrompt, outputImageUrl, createdAt }
);
```

**Storage:**
- Stored in database as JSON (`contentCredentials` field)
- Can be exported as C2PA manifest
- Includes claim generator information

### 3. IPTC/EXIF Metadata Embedding

**Image Metadata Standards**

- **Embedded Metadata**: Creator attribution is embedded directly into image files
- **IPTC Fields**: Creator, Copyright, Rights Usage Terms, Source
- **EXIF Fields**: Artist, Copyright
- **Extraction**: Can extract metadata from existing images

**Implementation:**
```typescript
// Embed metadata into image buffer
const imageWithMetadata = await MetadataService.embedMetadataInImage(
  imageBuffer,
  {
    creator: "user-123",
    copyright: "© 2025 Creator Name",
    rightsUsageTerms: "CC-BY-4.0",
    source: "https://example.com/original"
  }
);

// Extract metadata from image
const metadata = await MetadataService.extractMetadataFromImage(imageUrl);
```

**Technical Details:**
- Uses Sharp library (`sharp@0.34.5`) for image processing
- Embeds metadata in both IPTC and EXIF formats
- Preserves image quality while adding metadata
- Works with JPEG, PNG, and other supported formats

### 4. CRediT Contributor Roles

**Standardized Contributor Attribution**

- **Multiple Contributors**: Supports multiple contributors per avatar
- **Role Types**: Creator, Designer, Editor, etc.
- **Contribution Details**: Tracks specific contributions
- **JSON Storage**: Stored as structured JSON array

**Format:**
```json
[
  {
    "userId": "user-123",
    "role": "creator",
    "contribution": "Original design concept"
  },
  {
    "userId": "user-456",
    "role": "designer",
    "contribution": "Style refinement"
  }
]
```

### 5. Provenance Chain Tracking

**Full History Tracking**

- **Chain Building**: Automatically builds provenance chain from original to derivatives
- **Visualization**: Can display full creation history
- **Linkage**: Links each avatar to its predecessor
- **Action Tracking**: Tracks actions (creation, modification, derivative)

**Example Chain:**
```
Original Avatar (user-123, 2025-01-01)
  └─> Derivative Avatar (user-456, 2025-01-15)
      └─> Remix Avatar (user-789, 2025-02-01)
```

### 6. Creative Commons Attribution

**TASL Format Support**

- **Title**: Avatar name/title
- **Author**: Creator name/ID
- **Source**: Link to original
- **License**: License identifier (CC-BY-4.0, etc.)

**Auto-Generation:**
```typescript
const attribution = AttributionService.generateCreativeCommonsAttribution({
  title: "My Avatar",
  creator: "user-123",
  source: "https://example.com/avatar",
  license: "CC-BY-4.0"
});
// Returns: "My Avatar by user-123 is licensed under CC-BY-4.0"
```

### 7. API Endpoints

**RESTful Attribution API**

#### Get Original Creator
```http
GET /api/v1/gemini/avatars/:id/original-creator
```
Returns simplified original creator information.

#### Get Full Attribution
```http
GET /api/v1/gemini/avatars/:id/attribution
```
Returns comprehensive attribution data including:
- Original creator information
- Content Credentials
- Provenance chain
- Contributor roles
- License information

#### Set Attribution
```http
POST /api/v1/gemini/avatars/:id/attribution
Authorization: Bearer <token>
Content-Type: application/json

{
  "originalCreatorId": "user-123",
  "originalAvatarId": "avatar-uuid",
  "attributionType": "derivative",
  "licenseIdentifier": "CC-BY-4.0",
  "copyrightNotice": "© 2025 Creator",
  "contributors": [
    {
      "userId": "user-123",
      "role": "creator",
      "contribution": "Original design"
    }
  ]
}
```

#### Get Content Credentials
```http
GET /api/v1/gemini/avatars/:id/content-credentials
```
Returns C2PA Content Credentials JSON.

### 8. Frontend Integration

**AvatarProvenance Component**

- **Automatic Display**: Shows attribution when available
- **Original Creator Card**: Displays original creator information
- **Link to Original**: Provides link to view original design
- **Beautiful UI**: Matches existing design system
- **Non-Intrusive**: Only shows when attribution exists

**Features:**
- Fetches attribution data automatically
- Displays creator information prominently
- Shows creation date of original
- Links to original avatar page

### 9. Auto-Detection

**Intelligent Attribution Detection**

- **Input Image Analysis**: Analyzes input images for existing attribution
- **Suggestion System**: Suggests attribution based on image metadata
- **Non-Blocking**: Doesn't auto-set attribution (requires manual confirmation)
- **Metadata Extraction**: Extracts IPTC/EXIF metadata from input images

**Process:**
1. When avatar is created, system checks input image for metadata
2. If metadata found, suggests attribution
3. User can accept or modify suggestion
4. Attribution is stored in database

### 10. Database Schema

**Comprehensive Attribution Fields**

All attribution data is stored in the `avatar_forge_requests` table:

```prisma
model AvatarForgeRequest {
  // Core Attribution
  originalCreatorId String?
  originalAvatarId String?
  attributionType String @default("original")
  
  // C2PA
  contentCredentials Json?
  c2paManifestUrl String?
  
  // IPTC/EXIF
  creatorName String?
  copyrightNotice String?
  rightsUsageTerms String?
  sourceUrl String?
  licenseIdentifier String?
  
  // CRediT
  contributorRoles Json?
  
  // Provenance
  provenanceChain Json?
  attributionVerifiedAt DateTime?
  attributionVerificationMethod String?
  
  // Indexes for performance
  @@index([originalCreatorId])
  @@index([originalAvatarId])
  @@index([attributionType])
  @@index([licenseIdentifier])
}
```

## 🔧 Technical Implementation

### Services Architecture

**ContentCredentialsService**
- Generates C2PA-compliant Content Credentials
- Includes cryptographic signatures
- Verifies credential integrity

**MetadataService**
- Stores IPTC/EXIF metadata in database
- Embeds metadata in image files using Sharp
- Extracts metadata from images

**AttributionService**
- Manages attribution logic
- Builds provenance chains
- Generates Creative Commons attribution
- Auto-detects attribution needs

### Integration Points

**AvatarService Integration**
- Automatically generates Content Credentials on avatar creation
- Non-blocking (doesn't fail if attribution fails)
- Logs attribution operations

**Error Handling**
- Graceful degradation if Sharp unavailable
- Metadata still stored in database
- Attribution failures don't block avatar generation

## 📊 Usage Examples

### Setting Attribution for Derivative Avatar

```typescript
import { AttributionService } from './services/attributionService';

await AttributionService.setAttribution(avatarId, {
  originalCreatorId: "user-123",
  originalAvatarId: "original-avatar-uuid",
  attributionType: "derivative",
  licenseIdentifier: "CC-BY-4.0",
  copyrightNotice: "© 2025 Original Creator",
  contributors: [
    {
      userId: "user-123",
      role: "creator",
      contribution: "Original design"
    },
    {
      userId: "current-user-id",
      role: "designer",
      contribution: "Style transformation"
    }
  ]
});
```

### Embedding Metadata in Image

```typescript
import { MetadataService } from './services/metadataService';

// Get image buffer
const imageBuffer = await fetch(imageUrl).then(r => r.arrayBuffer());

// Embed metadata
const imageWithMetadata = await MetadataService.embedMetadataInImage(
  Buffer.from(imageBuffer),
  {
    creator: "user-123",
    copyright: "© 2025 Creator Name",
    rightsUsageTerms: "CC-BY-4.0",
    source: "https://example.com/original"
  }
);

// Upload image with embedded metadata
await uploadImage(imageWithMetadata);
```

### Getting Attribution Information

```typescript
import { AttributionService } from './services/attributionService';

const attribution = await AttributionService.getAttribution(avatarId);

if (attribution) {
  console.log("Is Original:", attribution.isOriginal);
  console.log("Original Creator:", attribution.attribution?.originalCreatorId);
  console.log("Provenance Chain:", attribution.provenanceChain);
  console.log("Content Credentials:", attribution.contentCredentials);
}
```

## 🎯 Best Practices

1. **Always Set Attribution**: When creating derivative works, always set proper attribution
2. **Use Standard Licenses**: Use Creative Commons or standard license identifiers
3. **Include Contributors**: List all contributors using CRediT roles
4. **Verify Metadata**: Check that metadata is properly embedded in images
5. **Respect Original Creators**: Always credit original creators appropriately

## 📚 Standards Compliance

- ✅ **C2PA**: Full Content Credentials implementation
- ✅ **IPTC/EXIF**: Metadata embedding and extraction
- ✅ **Creative Commons**: TASL attribution format
- ✅ **CRediT**: Contributor roles taxonomy
- ✅ **Provenance**: Full chain tracking

## 🔍 Testing

### Test Attribution API

```bash
# Get attribution
curl http://localhost:3000/api/v1/gemini/avatars/{avatarId}/attribution

# Set attribution
curl -X POST http://localhost:3000/api/v1/gemini/avatars/{avatarId}/attribution \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "originalCreatorId": "user-123",
    "attributionType": "derivative",
    "licenseIdentifier": "CC-BY-4.0"
  }'
```

### Verify Metadata Embedding

```typescript
// Extract metadata from image to verify embedding
const metadata = await MetadataService.extractMetadataFromImage(imageUrl);
console.log("Creator:", metadata?.creator);
console.log("Copyright:", metadata?.copyright);
```

## 📝 Notes

- Attribution is **non-blocking** - avatar generation succeeds even if attribution fails
- Content Credentials are generated automatically for all new avatars
- Metadata embedding requires Sharp library (already installed)
- Attribution can be set manually via API or suggested automatically
- All attribution data is stored in database for API access

