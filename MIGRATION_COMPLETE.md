# Next.js Migration - Complete Status

## ✅ Completed Migrations

### Core Infrastructure
- [x] Next.js configuration (`next.config.js`, `tsconfig.json`)
- [x] App Router structure (`src/app/`)
- [x] Root layout with providers
- [x] All route pages created
- [x] Context providers updated (client components)
- [x] ProtectedRoute component updated for Next.js
- [x] Environment variables updated
- [x] Stack Auth configuration updated
- [x] Tailwind config updated

### Components Migrated
- [x] AdminLayout & AdminSidebar
- [x] Footer
- [x] Breadcrumbs
- [x] NavigationHeader (avatarforge)
- [x] RecentlyViewedArticles
- [x] AvatarMarketplaceCard
- [x] CreatorHighlight
- [x] AvatarProvenance
- [x] CartSidebar
- [x] MarketplaceHeader
- [x] DesignSetCard
- [x] MarketplaceListings
- [x] CreateListingForm
- [x] MarketInsights
- [x] AvatarCard
- [x] DropCollectionCard
- [x] SellerDropPromo

### Navigation Updates
- [x] All `Link` components migrated from `react-router-dom` to `next/link`
- [x] All `useNavigate` hooks migrated to `useRouter` from `next/navigation`
- [x] Router compatibility utility created (`src/utils/router.ts`)

## ⚠️ Remaining Work

### Pages Needing Updates
The following pages still use `react-router-dom` hooks and need to be updated:

1. **Pages using `useParams`:**
   - `TokenDetail.tsx` - ✅ Partially updated (needs navigate calls)
   - `AvatarDetail.tsx` - Needs params props + navigate updates
   - `ArticleDetail.tsx` - Needs params props + Link updates
   - `SellerDrops.tsx` - Needs params props + navigate/Link updates
   - `OrderDecal.tsx` - Needs params props + navigate updates
   - `OrderTracking.tsx` - Needs params props + navigate updates
   - `AdminOrderDetail.tsx` - Needs params props + navigate updates
   - `OrderConfirmation.tsx` - Needs params props + navigate updates

2. **Pages using `useNavigate`:**
   - `LandingPageMinimal.tsx`
   - `Checkout.tsx`
   - `Cart.tsx`
   - `AvatarMarketplace.tsx`
   - `Marketplace.tsx`
   - `SecondaryMarketplace.tsx`
   - `Credits.tsx`
   - `SellerDashboard.tsx`
   - `Drops.tsx`
   - `CardDesigner.tsx`
   - `AvatarForge.tsx`
   - `DropsCreate.tsx`
   - `DropCollection.tsx`
   - `PersonalGallery.tsx`
   - `AvatarForgeLanding.tsx`
   - `Support.tsx`
   - `SignUpPage.tsx`
   - `SignInPage.tsx`
   - `SignUp.tsx`
   - `SignIn.tsx`
   - `OrderHistory.tsx`
   - `AdminDashboard.tsx`
   - `AdminOrders.tsx`
   - `AdminSettings.tsx`
   - `AdminUsers.tsx`
   - `AdminReports.tsx`
   - `AdminAnalytics.tsx`

3. **Pages using `useSearchParams`:**
   - `AvatarMarketplace.tsx`
   - `Marketplace.tsx`
   - `PersonalGallery.tsx`

4. **Pages using `Link`:**
   - `Terms.tsx`
   - `Privacy.tsx`
   - `SignUpPage.tsx`
   - `SignInPage.tsx`

### Route Files Needing Updates
Update route files to pass params to page components:
- `src/app/drops/collection/[tokenId]/page.tsx` - ✅ Updated
- `src/app/gallery/avatar/[id]/page.tsx` - Needs update
- `src/app/support/article/[id]/page.tsx` - Needs update
- `src/app/drops/seller/[sellerId]/page.tsx` - Needs update
- `src/app/order/[setId]/page.tsx` - Needs update
- `src/app/orders/[orderId]/confirmation/page.tsx` - Needs update
- `src/app/orders/[orderId]/tracking/page.tsx` - Needs update
- `src/app/admin/orders/[orderId]/page.tsx` - Needs update

### Remaining import.meta.env References
- `src/main.tsx` - Dev-only HMR (can be removed or updated)
- `src/services/wallet/securityAdvanced.ts` - Update to process.env
- `src/services/drops/config.ts` - Update to process.env
- `src/utils/hmrConnectionHandler.ts` - Dev-only (can be removed or updated)

## Migration Pattern

### For Pages with useParams:
```typescript
// Before
import { useParams } from 'react-router-dom';
export default function MyPage() {
  const { id } = useParams<{ id: string }>();
  // ...
}

// After
'use client';
interface MyPageProps {
  id?: string;
}
export default function MyPage({ id: idProp }: MyPageProps = {}) {
  const id = idProp || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('id') : null) || '';
  // ...
}
```

### For Route Files:
```typescript
// Update to pass params
export default function MyPageRoute({ params }: { params: { id: string } }) {
  return <MyPage id={params.id} />;
}
```

### For useNavigate:
```typescript
// Before
import { useNavigate } from 'react-router-dom';
const navigate = useNavigate();
navigate('/path');

// After
'use client';
import { useRouter } from 'next/navigation';
const router = useRouter();
router.push('/path');
```

### For useSearchParams:
```typescript
// Before
import { useSearchParams } from 'react-router-dom';
const [searchParams] = useSearchParams();
const value = searchParams.get('key');

// After
'use client';
import { useSearchParams } from 'next/navigation';
const searchParams = useSearchParams();
const value = searchParams.get('key');
```

## Next Steps

1. **Batch update remaining pages** using the patterns above
2. **Update route files** to pass params to page components
3. **Test all routes** to ensure navigation works correctly
4. **Update environment variables** in remaining files
5. **Remove unused Vite files** (vite.config.ts, index.html in root)

## Notes

- Server directory (`server/`) remains completely isolated - no changes needed
- All components are now client components where needed (`'use client'`)
- Router compatibility utility available at `src/utils/router.ts` for gradual migration
- Environment variables support both `NEXT_PUBLIC_*` and `VITE_*` prefixes for compatibility

