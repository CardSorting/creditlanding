# Drop Scheduling Feature

## Overview

The drop scheduling feature enables sellers to create **scarce sales drops** - limited-edition releases with scheduled start times that create anticipation and urgency among buyers. This feature implements best practices from successful drop strategies used by brands like Supreme, MSCHF, and streetwear retailers.

## Key Features

### 1. Scheduled Releases
- **Drop Start Time**: Sellers can schedule when a drop goes live (minimum 1 hour in advance, maximum 90 days)
- **Drop End Time**: Optional end time for time-limited drops
- **Automatic Status Transitions**: Drops automatically transition from `upcoming` → `live` → `ended`

### 2. Scarcity & Exclusivity
- **Required Stock Limits**: Drops must have a stock limit (1-10,000 units) to create scarcity
- **Real-time Inventory**: Stock is tracked and updated in real-time during purchases
- **Sold Out Detection**: Drops automatically end when stock reaches zero

### 3. Anticipation Building
- **Drop Teasers**: Sellers can add preview text shown before the drop goes live
- **Countdown Timers**: Frontend can display time until drop starts using `timeUntilStart`
- **Upcoming Drops API**: Dedicated endpoint to fetch upcoming drops for display

### 4. Purchase Validation
- **Live Status Check**: Purchases are blocked if drop hasn't started yet
- **Stock Validation**: Purchases are blocked if drop is sold out
- **End Time Enforcement**: Purchases are blocked after drop end time (if set)

## Database Schema

### New Fields in `marketplace_listings`

```sql
is_drop BOOLEAN NOT NULL DEFAULT false
drop_start_time TIMESTAMPTZ(6)  -- Required if is_drop = true
drop_end_time TIMESTAMPTZ(6)    -- Optional
drop_status VARCHAR(20)          -- 'upcoming' | 'live' | 'ended'
drop_teaser TEXT                 -- Preview text shown before drop
```

### Constraints
- If `is_drop = true`, `drop_start_time` must be set
- `drop_end_time` must be after `drop_start_time` (if both set)
- `drop_status` is automatically calculated based on current time and stock

## API Endpoints

### Create a Drop

```http
POST /api/marketplace/listings
Content-Type: application/json
Authorization: Bearer <token>

{
  "designSetId": "uuid",
  "title": "Limited Edition Drop",
  "description": "Exclusive design pack",
  "priceCredits": 500,
  "isDrop": true,
  "dropStartTime": "2025-12-01T12:00:00Z",
  "dropEndTime": "2025-12-01T18:00:00Z",  // Optional
  "stockLimit": 100,  // Required for drops
  "dropTeaser": "Coming soon! Limited to 100 units."
}
```

### Get Upcoming Drops

```http
GET /api/marketplace/drops/upcoming?limit=20&offset=0
```

Returns drops with `drop_status = 'upcoming'`, sorted by start time (soonest first).

### Get Live Drops

```http
GET /api/marketplace/drops/live?limit=20&offset=0
```

Returns drops with `drop_status = 'live'`, sorted by stock availability (lowest first for urgency).

### Update Drop Statuses (Admin)

```http
POST /api/marketplace/drops/update-statuses
```

Manually trigger status updates (also runs automatically every minute).

## Drop Status Lifecycle

```
┌──────────┐
│ upcoming │  ← Drop is scheduled, not yet started
└────┬─────┘
     │ (drop_start_time reached)
     ▼
┌──────────┐
│   live   │  ← Drop is active, purchases allowed
└────┬─────┘
     │ (drop_end_time reached OR stock = 0)
     ▼
┌──────────┐
│  ended   │  ← Drop is finished, no more purchases
└──────────┘
```

## Drop Service Methods

### `DropService.validateDropConfig(config)`
Validates drop configuration:
- Start time must be in the future
- Minimum 1 hour advance notice
- Maximum 90 days advance notice
- Stock limit required (1-10,000)
- End time must be after start time

### `DropService.calculateDropStatus(...)`
Calculates current drop status based on:
- Current time vs drop start/end times
- Stock availability

### `DropService.getDropInfo(listing)`
Returns enriched drop information including:
- `isDrop`: Whether this is a drop
- `dropStatus`: Current status
- `timeUntilStart`: Milliseconds until drop starts (null if started)
- `timeUntilEnd`: Milliseconds until drop ends (null if no end time)
- `isLive`: Whether drop is currently live
- `canPurchase`: Whether purchases are allowed

### `DropService.validateDropPurchase(dropInfo)`
Validates that a drop can be purchased:
- Checks if drop is live
- Checks if stock is available
- Provides user-friendly error messages

## Automatic Status Updates

The drop scheduler runs automatically every 60 seconds to update drop statuses:

```typescript
// Started automatically in server/index.ts
startDropScheduler(60000); // 1 minute interval
```

The scheduler:
1. Finds all active drops (`is_drop = true` and not already `ended`)
2. Calculates current status based on time and stock
3. Updates `drop_status` field if changed
4. Logs updates for monitoring

## Best Practices for Sellers

### Creating Successful Drops

1. **Build Anticipation**
   - Use `dropTeaser` to create buzz before launch
   - Schedule drops at peak engagement times
   - Share countdown timers on social media

2. **Create Scarcity**
   - Set realistic stock limits (not too high)
   - Consider tiered releases (e.g., 50 units at 12pm, 50 more at 2pm)
   - Use exclusive designs or collaborations

3. **Timing Strategy**
   - Schedule drops 1-7 days in advance (builds anticipation)
   - Use consistent drop times (e.g., every Friday at 12pm)
   - Consider time zones of your target audience

4. **Stock Management**
   - Set stock limits that create urgency but aren't impossible to get
   - Monitor stock levels during live drops
   - Consider restocking popular designs

### Example Drop Strategy

```json
{
  "title": "Holiday Collection Drop",
  "isDrop": true,
  "dropStartTime": "2025-12-15T12:00:00Z",
  "dropEndTime": "2025-12-15T18:00:00Z",
  "stockLimit": 250,
  "dropTeaser": "Limited holiday designs dropping Dec 15th at 12pm EST. Only 250 units available!"
}
```

## Frontend Integration

### Displaying Upcoming Drops

```typescript
// Fetch upcoming drops
const response = await fetch('/api/marketplace/drops/upcoming');
const drops = await response.json();

// Display countdown timer
drops.forEach(drop => {
  const timeUntilStart = drop.dropInfo.timeUntilStart;
  if (timeUntilStart) {
    const hours = Math.floor(timeUntilStart / (1000 * 60 * 60));
    const minutes = Math.floor((timeUntilStart % (1000 * 60 * 60)) / (1000 * 60));
    console.log(`${drop.title} drops in ${hours}h ${minutes}m`);
  }
});
```

### Displaying Live Drops

```typescript
// Fetch live drops
const response = await fetch('/api/marketplace/drops/live');
const drops = await response.json();

// Show stock levels
drops.forEach(drop => {
  const stock = drop.dropInfo.stockAvailable;
  const limit = drop.dropInfo.stockLimit;
  const percentRemaining = (stock / limit) * 100;
  console.log(`${drop.title}: ${stock}/${limit} remaining (${percentRemaining}%)`);
});
```

## Migration

To apply the database changes:

```bash
# Run the migration
psql $DATABASE_URL -f prisma/migrations/add_drop_scheduling/migration.sql
```

Or use Prisma:

```bash
npx prisma migrate dev --name add_drop_scheduling
```

## Monitoring

Monitor drop performance:
- Track conversion rates (views → purchases)
- Monitor sell-out times
- Analyze peak purchase times
- Track stock depletion rates

## Future Enhancements

Potential improvements:
- **Waitlist/Notifications**: Allow users to sign up for drop notifications
- **Early Access**: VIP/premium users get early access
- **Raffle System**: Random selection for high-demand drops
- **Multi-tier Drops**: Different stock levels at different times
- **Drop Analytics**: Detailed metrics on drop performance

