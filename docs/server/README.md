# GAL-X Backend API

Enterprise-grade Express.js backend server for the GAL-X landing page, built with industry-standard practices and methodologies.

## 🏗️ Architecture

The backend follows a clean, layered architecture:

```
server/
├── src/
│   ├── config/          # Configuration management
│   ├── controllers/     # Request handlers
│   ├── middleware/       # Express middleware
│   ├── routes/          # Route definitions
│   ├── services/        # Business logic
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── validators/      # Request validation schemas
├── data/                # Mock data
└── dist/                # Compiled output
```

## ✨ Features

### Core Features
- ✅ **RESTful API** with consistent response format
- ✅ **Type Safety** with TypeScript
- ✅ **Request Validation** using Zod
- ✅ **Error Handling** with custom error classes
- ✅ **Logging** with Winston (structured logging)
- ✅ **Security** with Helmet, CORS, and rate limiting
- ✅ **Request Tracing** with unique request IDs
- ✅ **Compression** for response optimization
- ✅ **Graceful Shutdown** handling

### Industry Standards
- **Separation of Concerns**: Controllers, Services, and Data layers
- **Error Handling**: Centralized error handling with custom error classes
- **Validation**: Schema-based request validation
- **Logging**: Structured logging with different levels
- **Security**: Multiple security layers (Helmet, rate limiting, CORS)
- **Configuration**: Environment-based configuration management
- **Type Safety**: Full TypeScript coverage

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (copy from `.env.example`):
```bash
cp server/.env.example server/.env
```

3. Update environment variables as needed.

### Running the Server

#### Development Mode (with hot reload)
```bash
npm run server:dev
```

#### Production Build
```bash
npm run server:build
npm run server:start
```

The server will start on `http://localhost:3000` by default.

## 📡 API Endpoints

### Core
- `GET /` - API information
- `GET /api` - API documentation
- `GET /api/health` - Health check endpoint
- `GET /api/health?deep=true` - Health + Neon DB connectivity check (runs `SELECT 1`)
- `GET /api/admin/health` - Admin-only diagnostics (RBAC)
- `GET /api/admin/log-level` - Admin-only observability setting snapshot (RBAC)

### Statistics
- `GET /api/stats` - Platform-wide statistics
- `GET /api/designs/stats` - Gallery statistics

### Creators
- `GET /api/creators` - Get creators list (pagination, filtering, sorting)
  - Query params: `page`, `limit`, `verified`, `sort`, `search`
- `GET /api/creators/top` - Get top creators
  - Query params: `limit` (default: 4)
- `GET /api/creators/:username` - Get creator profile with designs

### Designs
- `GET /api/designs` - Get designs list (pagination, filtering, sorting)
  - Query params: `page`, `limit`, `category`, `featured`, `trending`, `creator`, `sort`, `search`
- `GET /api/designs/:id` - Get design details with related designs
- `GET /api/designs/stats` - Get gallery statistics

### Content
- `GET /api/testimonials` - Get testimonials
  - Query params: `limit`, `verified`
- `GET /api/faq` - Get FAQ items
- `GET /api/pricing` - Get pricing plans

### Contact
- `POST /api/contact` - Submit contact form
  - Body: `{ name, email, subject?, message }`

### Health & Observability
- `/api/health` now returns liveness plus runtime diagnostics (uptime, memory, CPU usage, environment, version) for monitoring systems.
- Add `?deep=true` to include Neon database connectivity (if `DATABASE_URL` is set). Deep checks mark status as `degraded` on DB errors.
- Admin-only diagnostics available at `/api/admin/health` (requires role header).

## 📝 API Response Format

All responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error message",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "details": { ... }
}
```

## 🔒 Security Features

- **Helmet**: Sets various HTTP headers for security
- **CORS**: Configurable Cross-Origin Resource Sharing
- **Rate Limiting**: Prevents abuse (100 requests per 15 minutes by default)
- **Input Validation**: All inputs validated using Zod schemas
- **Error Sanitization**: Sensitive error details hidden in production
- **Hardening**: Request body content-type enforcement, query normalization (prevent param pollution), version headers, `x-powered-by` disabled
- **RBAC**: Header-driven roles (`admin`, `creator`) with protected admin diagnostics (creator is the default role on signup)
- **Media Storage**: Optional Backblaze B2 integration for persisting generated images

## 📊 Logging

The application uses Winston for structured logging:

- **Development**: Colored console output with timestamps
- **Production**: JSON format logs written to files
- **Log Levels**: `error`, `warn`, `info`, `debug`

Logs are written to:
- Console (all environments)
- `logs/error.log` (errors only, production)
- `logs/combined.log` (all logs, production)

## 🛠️ Configuration

Configuration is managed through environment variables. See `.env.example` for all available options:

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production/test)
- `CORS_ORIGIN`: Allowed CORS origins
- `RATE_LIMIT_MAX`: Maximum requests per window
- `LOG_LEVEL`: Logging level (debug/info/warn/error)
- `LOG_FORMAT`: Log format (simple/json)

Configuration is validated at boot using Zod so the server fails fast on missing or invalid values.

### Neon Auth (React beta)
If you're using Neon Auth for the React frontend, set:

```
VITE_STACK_PROJECT_ID=YOUR_NEON_AUTH_PROJECT_ID
VITE_STACK_PUBLISHABLE_CLIENT_KEY=YOUR_NEON_AUTH_PUBLISHABLE_KEY
STACK_SECRET_SERVER_KEY=YOUR_NEON_AUTH_SECRET_KEY
DATABASE_URL=YOUR_NEON_CONNECTION_STRING?sslmode=require&sslaccept=strict
```

When those values are present, the backend exposes them in `config.neonAuth` for downstream integration (e.g., validating auth tokens or connecting to the Neon-managed Postgres). The server still runs without them; they're optional but recommended to enable auth-aware features.

### Neon Database (Postgres on Neon)
- `DATABASE_URL` should point at your Neon Postgres instance (owner or role with needed privileges).
- The backend uses `pg` pooling (`src/services/neonDatabase.ts`) when a `DATABASE_URL` is present; otherwise DB features are disabled.
- Use `GET /api/health?deep=true` to verify connectivity without impacting normal liveness checks.

### Backblaze B2 (image storage)
Provide Backblaze credentials to store generated images off-Datastore and return CDN-friendly URLs:
```
B2_KEY_ID=YOUR_KEY_ID
B2_APPLICATION_KEY=YOUR_APPLICATION_KEY
B2_BUCKET_ID=YOUR_BUCKET_ID
B2_BUCKET_NAME=YOUR_BUCKET_NAME
# Optional: override download URL (e.g., CDN/custom domain)
# B2_DOWNLOAD_URL=https://cdn.example.com
```

## 🔐 Authentication & RBAC (header-based placeholder)
- Expected headers (from verified frontend/auth layer):
  - `x-user-id`: user identifier
  - `x-user-role`: `admin` | `creator` (creator is the default role on signup)
  - `x-user-email` (optional)
  - `Authorization: Bearer <token>` (preferred; verified using `STACK_SECRET_SERVER_KEY` when provided)
- Admin-only routes (e.g., `/api/admin/health`) require `x-user-role: admin` and `x-user-id` to be present.
- If an auth token is provided and `STACK_SECRET_SERVER_KEY` is configured, the backend verifies the token and derives the user context/role from claims (`sub`, `role`, `email`). Header-based context is only used as a fallback.
- If no headers or token are supplied, requests are treated as anonymous (allowed for public routes, blocked for protected routes).

## 🧪 Error Handling

The application uses custom error classes for better error handling:

- `BadRequestError` (400)
- `UnauthorizedError` (401)
- `ForbiddenError` (403)
- `NotFoundError` (404)
- `ConflictError` (409)
- `ValidationError` (422)
- `InternalServerError` (500)

All errors are automatically logged and formatted consistently.

## 📦 Dependencies

### Production
- `express` - Web framework
- `cors` - CORS middleware
- `helmet` - Security headers
- `compression` - Response compression
- `express-rate-limit` - Rate limiting
- `winston` - Logging
- `zod` - Schema validation
- `uuid` - Unique ID generation
- `dotenv` - Environment variables

## 🏃 Development

### Project Structure
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic and data operations
- **Middleware**: Request processing (logging, validation, etc.)
- **Validators**: Zod schemas for request validation
- **Utils**: Shared utilities (errors, responses, pagination)

### Adding New Endpoints

1. Create a validator in `src/validators/`
2. Create a service method in `src/services/`
3. Create a controller method in `src/controllers/`
4. Add route in `src/routes/api.ts`

### Code Style
- TypeScript strict mode enabled
- ESLint for code quality
- Consistent error handling
- Async/await for async operations

## 🚢 Production Considerations

- Set `NODE_ENV=production`
- Configure proper CORS origins
- Set up log rotation
- Configure rate limiting appropriately
- Use reverse proxy (nginx) for SSL termination
- Set up monitoring and alerting
- Configure database connection (when implemented)

## 📚 Additional Resources

- See `BACKEND_REQUIREMENTS.md` for detailed API requirements
- See `data/mockData.ts` for data models

## 🔄 Migration from Old Structure

The backend has been restructured from a flat structure to a layered architecture. Key changes:

- Routes moved to `src/routes/`
- Business logic extracted to `src/services/`
- Controllers separated from routes
- Middleware organized in `src/middleware/`
- Types centralized in `src/types/`
- Configuration managed in `src/config/`

All existing endpoints remain functional with improved error handling and validation.
