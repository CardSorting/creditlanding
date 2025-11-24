#!/bin/bash
#
# Script to check for build artifacts accidentally tracked in git
#

set -e

RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 Checking for build artifacts in git...${NC}"
echo ""

# Patterns to check for
BUILD_PATTERNS=(
    ".next"
    "dist"
    "out"
    "build"
    "*.tsbuildinfo"
    ".cache"
    ".turbo"
    "node_modules"
)

FOUND_ARTIFACTS=false

# Check tracked files
for pattern in "${BUILD_PATTERNS[@]}"; do
    # Handle wildcards differently
    if [[ "$pattern" == *"*"* ]]; then
        # For wildcard patterns, find files matching the pattern
        # Convert * to .* for regex
        regex_pattern=$(echo "$pattern" | sed 's/\*/.*/g')
        files=$(git ls-files | grep -E "$regex_pattern" || true)
    else
        # For directory patterns, check if directory exists and is tracked
        files=$(git ls-files | grep -E "^$pattern/" || true)
    fi
    
    if [ -n "$files" ]; then
        if [ "$FOUND_ARTIFACTS" = false ]; then
            echo -e "${RED}❌ Found build artifacts tracked in git:${NC}"
            FOUND_ARTIFACTS=true
        fi
        echo -e "${YELLOW}  Pattern: $pattern${NC}"
        echo "$files" | sed 's/^/    /'
        echo ""
    fi
done

# Check for large files
echo -e "${BLUE}📦 Checking for large files (>5MB)...${NC}"
LARGE_FILES=$(git ls-files | while read file; do
    if [ -f "$file" ]; then
        size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null || echo 0)
        if [ "$size" -gt 5242880 ]; then
            size_mb=$(awk "BEGIN {printf \"%.2f\", $size/1024/1024}")
            echo "$size_mb MB - $file"
        fi
    fi
done)

if [ -n "$LARGE_FILES" ]; then
    echo -e "${YELLOW}⚠️  Large files found:${NC}"
    echo "$LARGE_FILES" | sed 's/^/    /'
    echo ""
fi

# Summary
if [ "$FOUND_ARTIFACTS" = true ]; then
    echo -e "${RED}❌ Build artifacts found!${NC}"
    echo -e "${YELLOW}To fix:${NC}"
    echo -e "  1. Run: git rm -r --cached <pattern>"
    echo -e "  2. Verify .gitignore includes these patterns"
    echo -e "  3. Commit the changes"
    exit 1
else
    echo -e "${GREEN}✅ No build artifacts found in git!${NC}"
    exit 0
fi

