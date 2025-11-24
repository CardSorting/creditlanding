# Prisma Migration Scripts

Helper scripts for managing database migrations.

## Scripts

### `fix-migration-order.sh`

Fixes migration order by renaming migrations to ensure proper dependency order.

**Usage:**
```bash
./prisma/scripts/fix-migration-order.sh
```

**What it does:**
- Renames `20251122141017_add_avatar_forge_requests` → `20250119000000_add_avatar_forge_requests`
- Renames `add_avatar_attribution` → `20250119000001_add_avatar_attribution`
- Ensures avatar_forge_requests is created before avatar_marketplace references it

### `verify-schema.sh`

Verifies that the database schema matches the Prisma schema.

**Usage:**
```bash
./prisma/scripts/verify-schema.sh
```

**What it does:**
- Checks that all required tables exist
- Verifies foreign key dependencies
- Reports any missing tables or foreign keys

**Requirements:**
- `DATABASE_URL` must be set in `.env` file or environment
- PostgreSQL `psql` command must be available

**Example output:**
```
🔍 Verifying database schema...

📊 Checking for missing tables...
  ✅ credit_wallets
  ✅ credit_transactions
  ...

🔗 Checking foreign key dependencies...
  ✅ avatar_listings.avatar_id -> avatar_forge_requests.id
  ✅ abandoned_carts.checkout_session_id -> checkout_sessions.id

📋 Summary:
✅ All tables and foreign keys are present!
```

## Environment Variables

Both scripts automatically load environment variables from:
1. `.env` file in project root
2. `.env.local` file in project root (if exists)

Make sure your `.env` file contains:
```bash
DATABASE_URL="postgresql://user:password@host:port/database"
```

## Troubleshooting

### Script can't find DATABASE_URL

Make sure:
1. `.env` file exists in project root
2. `DATABASE_URL` is set in `.env` file
3. Script has execute permissions: `chmod +x prisma/scripts/*.sh`

### psql command not found

Install PostgreSQL client tools:
- macOS: `brew install postgresql`
- Ubuntu/Debian: `sudo apt-get install postgresql-client`
- Or use Docker: `docker run -it postgres psql $DATABASE_URL`

