# Git Quick Reference - Preventing Build Artifacts

## Quick Checks

### Before Every Commit
```bash
npm run git:check-artifacts  # Check for build artifacts
git status                    # Review what you're committing
```

### If Hook Blocks Your Commit
The pre-commit hook will automatically check for:
- ❌ Large files (>10MB)
- ❌ Build artifacts (`.next`, `dist`, etc.)
- ❌ Environment files (`.env*`)

**Fix:** Remove the problematic files from staging:
```bash
git reset HEAD <file>  # Unstage specific file
# or
git reset              # Unstage everything
```

## Common Issues & Fixes

### Issue: "Build artifacts detected"
```bash
# Remove from git (keeps file locally)
git rm -r --cached .next
git rm -r --cached dist

# Verify .gitignore includes them
grep -E "\.next|dist" .gitignore

# Commit the fix
git add .gitignore
git commit -m "chore: remove build artifacts"
```

### Issue: "Large file detected"
```bash
# Remove from staging
git reset HEAD <large-file>

# Use Git LFS for large files (if needed)
git lfs track "*.psd"
git add .gitattributes
```

### Issue: "Environment file detected"
```bash
# Remove immediately
git reset HEAD .env.local

# Ensure .gitignore has .env*
echo ".env*" >> .gitignore
```

## Scripts Available

```bash
npm run git:check-artifacts  # Check for artifacts in git
npm run cleanup              # Clean build artifacts locally
```

## Full Documentation

See [GIT_BEST_PRACTICES.md](./GIT_BEST_PRACTICES.md) for complete guide.

