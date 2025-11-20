# GAL-X Backend API

Express.js backend server for the GAL-X landing page.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory (copy from `.env.example`):
```bash
PORT=3000
NODE_ENV=development
```

## Running the Server

### Development Mode (with hot reload)
```bash
npm run server:dev
```

### Production Build
```bash
npm run server:build
npm run server:start
```

## API Endpoints

### Core
- `GET /` - API information
- `GET /api` - API documentation with available endpoints
- `GET /api/health` - Health check

### Statistics
- `GET /api/stats` - Platform-wide statistics
- `GET /api/designs/stats` - Gallery statistics

### Creators
- `GET /api/creators` - Get creators list (supports pagination, filtering, sorting)
  - Query params: `page`, `limit`, `verified`, `sort`, `search`
- `GET /api/creators/top` - Get top creators (for showcase)
  - Query params: `limit` (default: 4)
- `GET /api/creators/:username` - Get single creator profile with designs

### Designs
- `GET /api/designs` - Get designs list with filtering and pagination
  - Query params: `page`, `limit`, `category`, `featured`, `trending`, `creator`, `sort`, `search`
- `GET /api/designs/:id` - Get single design details with related designs
- `GET /api/designs/stats` - Get gallery statistics

### Content
- `GET /api/testimonials` - Get testimonials
  - Query params: `limit`, `verified`
- `GET /api/faq` - Get FAQ items
- `GET /api/pricing` - Get pricing plans

### Contact
- `POST /api/contact` - Submit contact form
  - Body: `{ name, email, subject?, message }`

## Example Requests

### Get paginated designs
```bash
GET /api/designs?page=1&limit=12&category=Premium&sort=popular
```

### Get top creators
```bash
GET /api/creators/top?limit=4
```

### Search designs
```bash
GET /api/designs?search=neon&sort=recent
```

### Get creator profile
```bash
GET /api/creators/@lina
```

## Project Structure

```
server/
├── index.ts              # Main server file
├── routes/
│   └── api.ts            # API routes
├── data/
│   └── mockData.ts       # Mock data matching frontend structure
├── tsconfig.json         # TypeScript configuration
└── README.md             # This file
```

## Data Models

The API uses mock data that matches the frontend structure. See `BACKEND_REQUIREMENTS.md` for detailed data models and future implementation plans.

### Current Implementation Status

✅ **Implemented (Phase 1 - MVP)**
- Gallery & Designs endpoints with filtering, sorting, pagination
- Creators endpoints with search and sorting
- Statistics endpoints
- Testimonials, FAQ, and Pricing endpoints
- Contact form endpoint

🚧 **Planned (Phase 2)**
- Authentication & user management
- Like/favorite functionality
- User designs management

🚧 **Planned (Phase 3)**
- Design creation/editing
- Remix system
- Search functionality
- Notifications

🚧 **Planned (Phase 4)**
- Payment integration
- File uploads
- Email notifications
- Analytics tracking

## Development

The server runs on `http://localhost:3000` by default. You can change the port in the `.env` file.

