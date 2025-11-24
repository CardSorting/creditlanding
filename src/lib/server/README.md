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

## Migration Strategy

1. **Symlink/Copy**: Initially, we symlink or copy from `server/src/` to maintain compatibility
2. **Gradual Migration**: Migrate routes one domain at a time
3. **Update Imports**: Update imports to use `@/lib/server/` instead of `../../server/src/`
4. **Remove Old Server**: Once complete, remove the Express server

## Next.js Conventions

- **API Routes**: Use Next.js route handlers (`route.ts` files)
- **Server Actions**: Use server actions for mutations where appropriate
- **Middleware**: Use Next.js middleware (`middleware.ts`)
- **Error Handling**: Use Next.js error boundaries and API error handlers
- **Type Safety**: Maintain full TypeScript coverage

