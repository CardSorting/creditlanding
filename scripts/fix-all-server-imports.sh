#!/bin/bash
# Fix all server imports - converts /domains/ and /shared/ to @server/domains/ and @server/shared/

echo "Fixing server imports..."

find src/app/api -name "*.ts" -type f | while read file; do
  # Fix /domains/ imports
  perl -i -pe "s|from ['\"]/domains/|from '@server/domains/|g" "$file"
  perl -i -pe 's|from ["\x27]/domains/|from "@server/domains/|g' "$file"
  
  # Fix /shared/ imports  
  perl -i -pe "s|from ['\"]/shared/|from '@server/shared/|g" "$file"
  perl -i -pe 's|from ["\x27]/shared/|from "@server/shared/|g' "$file"
done

echo "Done! Checking results..."
count=$(grep -r "from.*/domains/\|from.*/shared/" src/app/api --include="*.ts" 2>/dev/null | wc -l | tr -d ' ')
echo "Files with broken imports remaining: $count"

