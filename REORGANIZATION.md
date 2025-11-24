# Root Directory Reorganization

This document summarizes the root directory reorganization completed on 2025-01-27.

## Changes Made

### 1. Created `scripts/` Directory
All shell scripts have been moved to a dedicated `scripts/` directory:
- `start.sh` → `scripts/start.sh`
- `stop.sh` → `scripts/stop.sh`
- `cleanup.sh` → `scripts/cleanup.sh`

**Updated References:**
- `package.json` - All npm scripts now reference `./scripts/` paths
- Scripts themselves updated to use correct relative paths
- Documentation updated in `docs/development/SCRIPTS.md`

### 2. Created `deploy/` Directory
All deployment-related configuration files moved to `deploy/`:
- `Dockerfile.frontend` → `deploy/Dockerfile.frontend`
- `fly.toml` → `deploy/fly.toml`
- `fly-backend.toml` → `deploy/fly-backend.toml`
- `fly.production.toml.example` → `deploy/fly.production.toml.example`
- `nginx.conf` → `deploy/nginx.conf`

**Updated References:**
- Documentation updated in `docs/deployment/FRONTEND_ENV_VARS.md`
- README files created in both `scripts/` and `deploy/` directories

### 3. Legacy Files
- `vite.config.ts` → `docs/legacy-vite.config.ts` (archived, no longer used)
- `prompt.md` → Moved to `docs/` (if it existed)

### 4. Root Directory Structure (After Reorganization)

```
/
├── scripts/              # 🔨 Utility scripts
├── deploy/               # 🚀 Deployment configs
├── docs/                 # 📚 Documentation
├── prisma/               # 🗄️ Database schema
├── src/                  # 💻 Source code
├── .pids/                # Process ID files (gitignored)
├── node_modules/         # Dependencies
├── dist/                 # Build output (gitignored)
│
├── next.config.js        # Next.js configuration
├── tailwind.config.js    # Tailwind CSS configuration
├── postcss.config.js     # PostCSS configuration
├── eslint.config.js      # ESLint configuration
├── tsconfig.json         # TypeScript configuration
├── tsconfig.node.json    # Node.js TypeScript config
├── instrumentation.ts    # Next.js instrumentation
├── next-env.d.ts        # Next.js type definitions
│
├── package.json          # Dependencies & scripts
├── package-lock.json     # Lock file
└── README.md             # Project documentation
```

## Benefits

1. **Clearer Organization**: Related files are grouped together
2. **Easier Navigation**: Easier to find scripts and deployment configs
3. **Cleaner Root**: Root directory only contains essential config files
4. **Better Maintainability**: Clear separation of concerns

## Migration Notes

- All npm scripts continue to work as before
- Script paths in documentation have been updated
- Docker builds should use: `docker build -f deploy/Dockerfile.frontend`
- Fly.io deployments should use: `fly deploy --config deploy/fly.toml`

## Backward Compatibility

All functionality remains the same. Only file locations have changed. The reorganization is transparent to:
- Development workflows (npm scripts unchanged)
- CI/CD pipelines (just update Dockerfile path)
- Documentation (already updated)

