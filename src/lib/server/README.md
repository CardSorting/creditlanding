# Next.js Server Structure

This directory contains the server-side code migrated from the Express server to Next.js conventions.

## Structure

```
lib/server/
├── domains/              # Business domains (DDD)
│   ├── credits/
│   ├── drops/
│   ├── orders/
│   ├── gemini/
│   ├── marketplace/
│   ├── creators/
│   ├── designs/
│   ├── content/
│   ├── knowledge-base/
│   ├── admin/
│   └── health/
├── shared/               # Shared utilities
│   ├── middleware/
│   ├── utils/
│   ├── errors/
│   ├── types/
│   └── validators/
└── infrastructure/       # Infrastructure layer
    ├── database/
    ├── config/
    └── storage/
```

## Integration Status

✅ **Integration Complete**: Server code is fully integrated into the Next.js project.

- All server code is in `src/lib/server/`
- Next.js API routes use `@server` imports to access server code
- Standalone Express server functionality has been removed
- Server initialization happens automatically via Next.js `instrumentation.ts`

## Next.js Conventions

- **API Routes**: Use Next.js route handlers (`route.ts` files)
- **Server Actions**: Use server actions for mutations where appropriate
- **Middleware**: Use Next.js middleware (`middleware.ts`)
- **Error Handling**: Use Next.js error boundaries and API error handlers
- **Type Safety**: Maintain full TypeScript coverage

