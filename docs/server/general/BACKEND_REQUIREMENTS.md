# Backend API Requirements for GAL-X

Based on analysis of the frontend code, this document outlines all required backend functionality.

## Data Models

### Creator Model
```typescript
{
  username: string;           // e.g., "@lina"
  fullName: string;            // e.g., "Lina Evans"
  avatar: string;              // e.g., "LE" (initials)
  bio: string;                 // Creator biography
  totalEarnings: number;       // Total earnings in cents/dollars
  totalDesigns: number;       // Number of designs created
  totalSales: number;          // Total number of decals sold
  joinedDate: string;          // ISO date string (YYYY-MM)
  specialty: string;           // e.g., "Premium Holographic"
  verified?: boolean;          // Verification badge
}
```

### SkinDesign Model
```typescript
{
  id: string;                  // Unique design ID
  name: string;                // Design name
  creator: string;             // Creator username
  creatorAvatar?: string;      // Creator avatar initials
  creatorFullName?: string;    // Creator full name
  creatorEarnings?: number;   // Creator earnings from this design
  mood: string;                // Design mood/theme
  colors: string[];            // Array of hex colors
  likes: number;               // Number of likes
  sales?: number;              // Number of sales
  remixes?: number;            // Number of remixes
  featured?: boolean;          // Featured badge
  trending?: boolean;          // Trending badge
  price?: number;              // Price in dollars
  category?: string;           // e.g., "Premium", "Nature", "Tech"
  description?: string;        // Design description
  createdAt?: string;          // ISO date string
  updatedAt?: string;          // ISO date string
}
```

### Testimonial Model
```typescript
{
  name: string;
  role: string;
  company: string;             // Username
  avatar: string;
  earnings: string;            // Formatted earnings
  text: string;
  rating: number;              // 1-5
  verified: boolean;
}
```

## Required API Endpoints

### 1. Gallery & Designs

#### GET /api/designs
Get paginated list of designs with filtering and sorting.

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 10) - Items per page
- `category` (string, optional) - Filter by category
- `featured` (boolean, optional) - Filter featured designs
- `trending` (boolean, optional) - Filter trending designs
- `creator` (string, optional) - Filter by creator username
- `sort` (string, optional) - Sort by: "popular", "recent", "price", "sales"
- `search` (string, optional) - Search by name/description

**Response:**
```json
{
  "data": [SkinDesign],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  },
  "stats": {
    "totalDesigns": 100,
    "totalSales": 50000,
    "totalRemixes": 2000,
    "totalEarnings": 1500000
  }
}
```

#### GET /api/designs/:id
Get single design details.

**Response:**
```json
{
  "data": SkinDesign,
  "related": [SkinDesign]  // Related designs
}
```

#### POST /api/designs/:id/like
Like/unlike a design (requires authentication).

**Response:**
```json
{
  "liked": true,
  "likes": 1234
}
```

#### POST /api/designs/:id/favorite
Add/remove from favorites (requires authentication).

**Response:**
```json
{
  "favorited": true
}
```

#### GET /api/designs/stats
Get gallery statistics.

**Response:**
```json
{
  "totalDesigns": 48000,
  "totalSales": 500000,
  "totalRemixes": 15000,
  "totalEarnings": 2400000,
  "vinylTypes": 12
}
```

### 2. Creators

#### GET /api/creators
Get list of creators with pagination.

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `verified` (boolean, optional) - Filter verified creators
- `sort` (string, optional) - Sort by: "earnings", "designs", "sales", "recent"
- `search` (string, optional) - Search by username/name

**Response:**
```json
{
  "data": [Creator],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 12000,
    "totalPages": 1200
  }
}
```

#### GET /api/creators/:username
Get single creator profile with their designs.

**Response:**
```json
{
  "data": Creator,
  "designs": [SkinDesign],
  "stats": {
    "totalDesigns": 47,
    "totalSales": 12400,
    "totalEarnings": 124500,
    "averagePrice": 29.50
  }
}
```

#### GET /api/creators/top
Get top creators (for showcase section).

**Query Parameters:**
- `limit` (number, default: 4)

**Response:**
```json
{
  "data": [Creator]
}
```

### 3. Authentication & User Management

#### POST /api/auth/signin
Sign in user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "username": "@username",
    "email": "user@example.com",
    "role": "creator" | "admin"
  }
}
```

#### POST /api/auth/signup
Sign up new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "username": "username",
  "fullName": "Full Name"
}
```

#### POST /api/auth/signout
Sign out user (requires authentication).

#### GET /api/auth/me
Get current user profile (requires authentication).

### 4. User Actions

#### POST /api/users/favorites
Get user's favorite designs (requires authentication).

#### POST /api/users/designs
Get user's designs (requires authentication).

#### GET /api/users/stats
Get user statistics (requires authentication).

**Response:**
```json
{
  "totalDesigns": 10,
  "totalSales": 500,
  "totalEarnings": 15000,
  "favorites": 25
}
```

### 5. Pricing & Subscriptions

#### GET /api/pricing
Get pricing plans.

**Response:**
```json
{
  "plans": [
    {
      "id": "creator",
      "name": "Creator",
      "price": 0,
      "features": ["Unlimited designs", "Basic templates", "70% royalty rate"],
      "royaltyRate": 0.70
    },
    {
      "id": "pro",
      "name": "Pro",
      "price": 29,
      "features": ["Everything in Creator", "Premium templates", "85% royalty rate"],
      "royaltyRate": 0.85
    },
    {
      "id": "studio",
      "name": "Studio",
      "price": null,
      "custom": true,
      "features": ["Everything in Pro", "White-label options", "90% royalty rate"],
      "royaltyRate": 0.90
    }
  ]
}
```

#### POST /api/subscriptions
Create subscription (requires authentication).

**Request Body:**
```json
{
  "planId": "pro",
  "paymentMethod": "stripe_token"
}
```

#### GET /api/subscriptions/me
Get user's current subscription (requires authentication).

### 6. Testimonials

#### GET /api/testimonials
Get testimonials.

**Query Parameters:**
- `limit` (number, default: 10)
- `verified` (boolean, optional) - Filter verified testimonials

**Response:**
```json
{
  "data": [Testimonial]
}
```

### 7. FAQ

#### GET /api/faq
Get FAQ items.

**Response:**
```json
{
  "data": [
    {
      "id": "1",
      "question": "How long does it take to receive my cards?",
      "answer": "Standard shipping takes 5-7 business days...",
      "category": "shipping"
    }
  ]
}
```

### 8. Contact & Support

#### POST /api/contact
Submit contact form.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Support Request",
  "message": "Message content"
}
```

#### POST /api/contact/sales
Contact sales team (for Enterprise plan).

**Request Body:**
```json
{
  "name": "Company Name",
  "email": "contact@company.com",
  "company": "Company Name",
  "message": "Interested in Enterprise plan"
}
```

### 9. Analytics & Stats

#### GET /api/stats
Get platform-wide statistics.

**Response:**
```json
{
  "activeCreators": 12000,
  "totalDesigns": 48000,
  "totalSales": 500000,
  "totalEarnings": 2400000,
  "satisfactionRate": 98,
  "vinylTypes": 12
}
```

## Additional Features to Consider

### Design Management (for authenticated creators)
- `POST /api/designs` - Create new design
- `PUT /api/designs/:id` - Update design
- `DELETE /api/designs/:id` - Delete design
- `POST /api/designs/:id/publish` - Publish design to gallery
- `POST /api/designs/:id/remix` - Create remix of design

### Remix System
- `GET /api/designs/:id/remixes` - Get remixes of a design
- `POST /api/designs/:id/remix` - Create remix

### Search
- `GET /api/search` - Global search across designs, creators, etc.

### Notifications
- `GET /api/notifications` - Get user notifications
- `POST /api/notifications/:id/read` - Mark notification as read

## Authentication Requirements

Most endpoints require JWT-based authentication. Include token in Authorization header:
```
Authorization: Bearer <token>
```

## Error Responses

All endpoints should return consistent error format:
```json
{
  "error": "Error code",
  "message": "Human-readable error message",
  "details": {} // Optional additional details
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Pagination

All list endpoints should support pagination with consistent format:
```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## Implementation Priority

### Phase 1 (MVP - Static Data)
1. ✅ GET /api/designs - Return mock data
2. ✅ GET /api/creators - Return mock data
3. ✅ GET /api/stats - Return calculated stats
4. GET /api/designs/:id - Single design
5. GET /api/creators/:username - Single creator

### Phase 2 (User Features)
1. Authentication endpoints
2. User favorites
3. Like functionality
4. User designs management

### Phase 3 (Advanced Features)
1. Design creation/editing
2. Remix system
3. Search functionality
4. Notifications
5. Subscription management

### Phase 4 (Production Ready)
1. Payment integration
2. Email notifications
3. File uploads (design images)
4. Analytics tracking
5. Rate limiting
6. Caching

