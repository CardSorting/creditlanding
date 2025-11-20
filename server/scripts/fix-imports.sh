#!/bin/bash

# Script to fix import paths in domain files
# This script updates relative imports to use the new shared/infrastructure structure

echo "Fixing import paths in domain files..."

# Find all TypeScript files in domains directory
find server/src/domains -name "*.ts" -type f | while read file; do
    echo "Processing: $file"
    
    # Fix utils imports
    sed -i '' 's|from '\''\.\.\/utils\/errors'\''|from '\''../../../shared/errors'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/utils\/response'\''|from '\''../../../shared/utils/response'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/utils\/logger'\''|from '\''../../../shared/utils/logger'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/utils\/pagination'\''|from '\''../../../shared/utils/pagination'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/utils\/tokenVerifier'\''|from '\''../../../shared/utils/tokenVerifier'\''|g' "$file"
    
    # Fix config imports
    sed -i '' 's|from '\''\.\.\/config'\''|from '\''../../../infrastructure/config'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/\.\.\/config'\''|from '\''../../infrastructure/config'\''|g' "$file"
    
    # Fix middleware imports
    sed -i '' 's|from '\''\.\.\/middleware\/errorHandler'\''|from '\''../../../shared/middleware/errorHandler'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/middleware\/auth'\''|from '\''../../../shared/middleware/auth'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/middleware\/validator'\''|from '\''../../../shared/middleware/validator'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/middleware\/logger'\''|from '\''../../../shared/middleware/logger'\''|g' "$file"
    
    # Fix database imports
    sed -i '' 's|from '\''\.\.\/services\/prisma'\''|from '\''../../../infrastructure/database/prisma'\''|g' "$file"
    sed -i '' 's|from '\''\.\.\/services\/neonDatabase'\''|from '\''../../../infrastructure/database/neonDatabase'\''|g' "$file"
    
    # Fix repository imports
    sed -i '' 's|from '\''\.\.\/repositories'\''|from '\''../../../infrastructure/database/repositories'\''|g' "$file"
    
    # Fix storage imports
    sed -i '' 's|from '\''\.\.\/services\/backblazeService'\''|from '\''../../../infrastructure/storage/backblazeService'\''|g' "$file"
done

echo "Import path fixes complete!"

