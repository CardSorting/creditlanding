# Git Best Practices & Build Artifact Prevention

This document outlines best practices for preventing build artifacts and large files from being committed to the repository.

## 🚫 Never Commit These

### Build Artifacts
- `.next/` - Next.js build output
- `dist/` - Compiled distribution files
- `out/` - Next.js static export output
- `build/` - Generic build directory
- `*.tsbuildinfo` - TypeScript incremental build info
- `.cache/` - Build cache directories
- `.turbo/` - Turborepo cache

### Dependencies & Generated Files
- `node_modules/` - NPM dependencies
- `prisma/generated/` - Prisma generated client
- `/src/generated/prisma` - Generated Prisma files

### Environment & Secrets
- `.env*` files (any environment file)
- API keys, tokens, passwords
- Private certificates

### Large Files
- Files over 10MB should use Git LFS or external storage
- Binary assets that change frequently
- Database dumps

## ✅ Pre-Commit Hook

A pre-commit hook automatically checks for:
- Large files (>10MB)
- Build artifacts
- Environment files

The hook will **prevent commits** if any of these are detected.

### Running Checks Manually

```bash
npm run git:check-artifacts
```

This will scan the repository for any build artifacts accidentally tracked in git.

## 🛠️ Tools & Scripts

### Pre-Commit Hook
Location: `.git/hooks/pre-commit`

Automatically runs before each commit to check for:
1. Large files (>10MB)
2. Build artifacts (`.next`, `dist`, etc.)
3. Environment files (`.env*`)

### Build Artifact Checker
Location: `scripts/check-build-artifacts.sh`

Manually check for build artifacts in git:
```bash
./scripts/check-build-artifacts.sh
# or
npm run git:check-artifacts
```

## 🔧 Fixing Issues

### If Build Artifacts Are Already Committed

1. **Remove from git tracking (but keep files locally):**
   ```bash
   git rm -r --cached .next
   git rm -r --cached dist
   ```

2. **Ensure `.gitignore` includes the patterns:**
   ```bash
   # Check .gitignore
   cat .gitignore | grep -E "\.next|dist|build"
   ```

3. **Commit the removal:**
   ```bash
   git add .gitignore
   git commit -m "chore: remove build artifacts from git"
   ```

### If Large Files Are Committed

For files already in git history:

1. **Remove from current commit (before push):**
   ```bash
   git reset HEAD~1  # Undo last commit (keeps changes)
   git reset HEAD <large-file>  # Unstage the file
   git commit -m "your message"  # Recommit without the file
   ```

2. **Remove from git history (after push):**
   - Use `git filter-branch` or BFG Repo-Cleaner
   - **Warning:** This rewrites history and requires force push

## 📋 .gitignore Patterns

Key patterns in `.gitignore`:

```
# Build outputs
.next
dist
out
build
*.tsbuildinfo

# Dependencies
node_modules

# Environment
.env*

# Cache
.cache
.turbo
```

## 🔍 Verification

### Check What's Tracked
```bash
# List all tracked files
git ls-files

# Check for specific patterns
git ls-files | grep -E "\.next|dist|build"

# Check file sizes
git ls-files | xargs ls -lh | awk '$5 ~ /M/ {print $5, $9}'
```

### Before Committing
Always run:
```bash
git status
git diff --cached --name-only
```

Look for:
- Build directories
- Environment files
- Large files

## 🚀 CI/CD Integration

Consider adding checks in CI/CD:

```yaml
# Example GitHub Actions
- name: Check for build artifacts
  run: npm run git:check-artifacts
```

## 📚 Additional Resources

- [Git Best Practices](https://git-scm.com/book)
- [Git LFS for Large Files](https://git-lfs.github.com/)
- [BFG Repo-Cleaner](https://rtyley.github.io/bfg-repo-cleaner/)

## ⚠️ Emergency: If You Already Pushed

If build artifacts were already pushed:

1. **Option 1: Quick Fix (Recommended)**
   ```bash
   # Remove from tracking
   git rm -r --cached .next dist
   # Add to .gitignore (if not already)
   echo ".next" >> .gitignore
   echo "dist" >> .gitignore
   # Commit fix
   git add .gitignore
   git commit -m "chore: remove build artifacts"
   git push
   ```

2. **Option 2: Clean History (For sensitive data)**
   - Use `git filter-repo` or BFG
   - Coordinate with team (requires force push)

## ✅ Checklist Before Committing

- [ ] Run `npm run git:check-artifacts`
- [ ] Check `git status` for unexpected files
- [ ] Verify no `.env*` files
- [ ] Verify no build directories (`.next`, `dist`)
- [ ] Check file sizes (`git ls-files | xargs ls -lh`)
- [ ] Pre-commit hook passes automatically

---

**Remember:** When in doubt, exclude it! It's better to accidentally ignore something than to commit build artifacts.

