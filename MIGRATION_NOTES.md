# Next.js Migration Notes

This project has been migrated from Vite + React Router to Next.js App Router.

## Key Changes

### 1. Directory Structure
- **Old**: `src/App.tsx` with React Router routes
- **New**: `src/app/` directory with Next.js App Router file-based routing

### 2. Routing
- **Old**: React Router (`react-router-dom`) with `<Routes>` and `<Route>`
- **New**: Next.js file-based routing in `src/app/` directory
- Pages are now in `src/app/[route]/page.tsx` format
- Dynamic routes use `[param]` folders (e.g., `[id]/page.tsx`)

### 3. Environment Variables
- **Old**: `import.meta.env.VITE_*`
- **New**: `process.env.NEXT_PUBLIC_*` (or `process.env.VITE_*` for compatibility)
- Update your `.env` files to use `NEXT_PUBLIC_` prefix for client-side variables

### 4. Client Components
- Components using hooks or browser APIs must have `'use client'` directive
- Context providers are now client components
- Pages that use hooks/interactivity should be client components

### 5. Navigation
- **Old**: `useNavigate()` from `react-router-dom`
- **New**: `useRouter()` from `next/navigation`
- **Old**: `<Link>` from `react-router-dom`
- **New**: `<Link>` from `next/link`

A compatibility utility is available at `src/utils/router.ts` for gradual migration.

### 6. Protected Routes
- **Old**: `<ProtectedRoute>` wrapper in React Router
- **New**: `<ProtectedRoute>` wrapper adapted for Next.js (uses `useRouter` and `usePathname`)

### 7. Server Isolation
- The `server/` directory remains completely isolated
- No changes needed to server code
- Server continues to run independently

## Migration Status

### ✅ Completed
- [x] Next.js configuration files
- [x] App Router structure setup
- [x] All route pages migrated
- [x] Context providers updated (client components)
- [x] ProtectedRoute component updated
- [x] Environment variables updated
- [x] Stack Auth configuration updated
- [x] Tailwind config updated

### ⚠️ Remaining Work
- [ ] Update components using `react-router-dom` to use Next.js navigation
  - Many components still import from `react-router-dom`
  - Use `src/utils/router.ts` compatibility layer or migrate directly
- [ ] Update pages that use `useParams()` - Next.js passes params as props
- [ ] Test all routes and navigation flows
- [ ] Update any remaining `import.meta.env` references (mostly in dev-only files)

## Running the Application

```bash
# Install dependencies
npm install

# Development
npm run dev

# Build
npm run build

# Production
npm start
```

## Environment Variables

Update your `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_STACK_PROJECT_ID=your-project-id
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your-key
```

## Notes

- The server (`server/` directory) remains unchanged and isolated
- Vite config files are kept for reference but not used
- Some dev-only files (HMR handler) still reference `import.meta.env` - these can be updated later
- The compatibility router utility (`src/utils/router.ts`) helps with gradual migration

