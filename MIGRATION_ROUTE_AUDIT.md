# Express to Next.js Route Migration Audit

## Overview
This document provides a comprehensive audit of Express server routes vs Next.js API routes to identify any missing migrations.

## Audit Date
2025-01-27

## Route Comparison by Domain

### ✅ Health Domain (100% Complete)
- ✅ GET `/api/v1/health`
- ✅ GET `/api/v1/health/ready`

### ✅ Credits Domain (100% Complete)
- ✅ POST `/api/v1/credits/claim`
- ✅ GET `/api/v1/credits/wallet`
- ✅ GET `/api/v1/credits/balance`
- ✅ GET `/api/v1/credits/transactions`

### ✅ Marketplace Domain (100% Complete)
**Listings:**
- ✅ GET `/api/v1/marketplace/listings`
- ✅ POST `/api/v1/marketplace/listings`
- ✅ POST `/api/v1/marketplace/listings/[listingId]/purchase`

**Seller Routes:**
- ✅ GET `/api/v1/marketplace/seller/wallet`
- ✅ GET `/api/v1/marketplace/seller/listings`
- ✅ POST `/api/v1/marketplace/seller/credits/claim`

**Tags:**
- ✅ GET `/api/v1/marketplace/tags`
- ✅ POST `/api/v1/marketplace/tags`
- ✅ GET `/api/v1/marketplace/tags/popular`
- ✅ GET `/api/v1/marketplace/tags/[identifier]`
- ✅ PATCH `/api/v1/marketplace/tags/[identifier]`

**Recommendations:**
- ✅ GET `/api/v1/marketplace/recommendations`
- ✅ GET `/api/v1/marketplace/recommendations/for-listing/[listingId]`
- ✅ GET `/api/v1/marketplace/recommendations/trending`

### ✅ Drops Domain (100% Complete)
**Core Routes:**
- ✅ GET `/api/v1/drops/upcoming`
- ✅ GET `/api/v1/drops/live`
- ✅ GET `/api/v1/drops/seller/[sellerId]`
- ✅ POST `/api/v1/drops/update-statuses`
- ✅ GET `/api/v1/drops/collection`
- ✅ GET `/api/v1/drops/collection/stats`
- ✅ GET `/api/v1/drops/collection/[tokenId]`
- ✅ GET `/api/v1/drops/[listingId]/tokens`

**User Lookup:**
- ✅ GET `/api/v1/drops/users/search`
- ✅ GET `/api/v1/drops/users/[userId]`

**Transfer History:**
- ✅ GET `/api/v1/drops/collection/[tokenId]/transfers`
- ✅ GET `/api/v1/drops/collection/transfers`

**Activity:**
- ✅ GET `/api/v1/drops/collection/[tokenId]/activity`
- ✅ GET `/api/v1/drops/activity`

**Analytics & Rarity:**
- ✅ GET `/api/v1/drops/[listingId]/analytics`
- ✅ GET `/api/v1/drops/collection/[tokenId]/rarity`
- ✅ GET `/api/v1/drops/[listingId]/rarity-rankings`

**NFT Metadata:**
- ✅ GET `/api/v1/drops/metadata/[tokenId]`
- ✅ GET `/api/v1/drops/contract-metadata/[listingId]`
- ✅ GET `/api/v1/drops/token-uri/[tokenId]`
- ✅ GET `/api/v1/drops/contract-uri/[listingId]`
- ✅ GET `/api/v1/drops/royalty/[tokenId]`
- ✅ POST `/api/v1/drops/metadata/[tokenId]/convert`
- ✅ GET `/api/v1/drops/metadata/[tokenId]/verify`

**Trait Generation & Curation:**
- ✅ POST `/api/v1/drops/[listingId]/generate-traits`
- ✅ GET `/api/v1/drops/[listingId]/generation-status`
- ✅ POST `/api/v1/drops/[listingId]/curate`
- ✅ GET `/api/v1/drops/[listingId]/curation-report`
- ✅ POST `/api/v1/drops/[listingId]/approve`

### ✅ Designs Domain (100% Complete)
- ✅ GET `/api/v1/designs`
- ✅ GET `/api/v1/designs/[id]`
- ✅ GET `/api/v1/designs/stats`
- ✅ GET `/api/v1/designs/my`
- ✅ GET `/api/v1/designs/my/[id]`
- ✅ GET `/api/v1/designs/my/purchased`
- ✅ GET `/api/v1/designs/my/stats`

### ✅ Creators Domain (100% Complete)
- ✅ GET `/api/v1/creators`
- ✅ GET `/api/v1/creators/top`
- ✅ GET `/api/v1/creators/[username]`
- ✅ GET `/api/v1/creators/listings`
- ✅ GET `/api/v1/creators/listings/[listingId]`
- ✅ PATCH `/api/v1/creators/listings/[listingId]`
- ✅ DELETE `/api/v1/creators/listings/[listingId]`
- ✅ POST `/api/v1/creators/listings/bulk-update-status`

### ✅ Content Domain (100% Complete)
- ✅ GET `/api/v1/stats`
- ✅ GET `/api/v1/testimonials`
- ✅ GET `/api/v1/faq`
- ✅ GET `/api/v1/pricing`
- ✅ POST `/api/v1/contact`

### ✅ Knowledge Base Domain (100% Complete)
- ✅ GET `/api/v1/knowledge-base/articles`
- ✅ GET `/api/v1/knowledge-base/articles/[id]`
- ✅ GET `/api/v1/knowledge-base/articles/[id]/related`
- ✅ GET `/api/v1/knowledge-base/articles/popular`
- ✅ GET `/api/v1/knowledge-base/categories`
- ✅ GET `/api/v1/knowledge-base/categories/[id]`
- ✅ GET `/api/v1/knowledge-base/search`

### ✅ Admin Domain (100% Complete)
- ✅ GET `/api/v1/admin/health`
- ✅ GET `/api/v1/admin/log-level`

### ✅ Orders Domain (100% Complete)
**Core Order Routes:**
- ✅ POST `/api/v1/orders`
- ✅ GET `/api/v1/orders`
- ✅ GET `/api/v1/orders/[id]`
- ✅ PATCH `/api/v1/orders/[id]/status`
- ✅ POST `/api/v1/orders/[id]/cancel`

**Checkout Sessions:**
- ✅ POST `/api/v1/checkout/sessions`
- ✅ GET `/api/v1/checkout/sessions/[id]`
- ✅ GET `/api/v1/checkout/sessions/active/[designSetId]`
- ✅ PATCH `/api/v1/checkout/sessions/[id]`
- ✅ DELETE `/api/v1/checkout/sessions/[id]`

**Addresses:**
- ✅ GET `/api/v1/addresses`
- ✅ GET `/api/v1/addresses/default`
- ✅ POST `/api/v1/addresses`
- ✅ GET `/api/v1/addresses/[id]`
- ✅ PATCH `/api/v1/addresses/[id]`
- ✅ DELETE `/api/v1/addresses/[id]`

**Tracking & Notes:**
- ✅ GET `/api/v1/orders/[id]/tracking`
- ✅ POST `/api/v1/orders/[id]/notes`
- ✅ DELETE `/api/v1/orders/[id]/notes/[noteId]`

**Admin Analytics:**
- ✅ GET `/api/v1/admin/orders/stats`
- ✅ GET `/api/v1/admin/orders/analytics`
- ✅ GET `/api/v1/admin/orders/trends`
- ✅ GET `/api/v1/admin/orders/export`
- ✅ POST `/api/v1/admin/orders/bulk`
- ✅ POST `/api/v1/admin/orders/[id]/shipping-label`

**Search:**
- ✅ GET `/api/v1/orders/search`

**Discounts:**
- ✅ POST `/api/v1/admin/discounts`
- ✅ POST `/api/v1/discounts/validate`
- ✅ GET `/api/v1/discounts/active`

**Returns:**
- ✅ POST `/api/v1/orders/[id]/returns`
- ✅ GET `/api/v1/orders/[id]/returns`
- ✅ PATCH `/api/v1/orders/returns/[returnId]`
- ✅ POST `/api/v1/orders/returns/[returnId]/cancel`

**Documents (Invoice, Packing List, Receipt):**
- ✅ GET `/api/v1/orders/[id]/invoice/html`
- ✅ GET `/api/v1/orders/[id]/invoice/pdf`
- ✅ GET `/api/v1/orders/[id]/packing-list/html`
- ✅ GET `/api/v1/orders/[id]/packing-list/pdf`
- ✅ GET `/api/v1/orders/[id]/receipt/html`
- ✅ GET `/api/v1/orders/[id]/receipt/pdf`

**Shipping:**
- ✅ GET `/api/v1/orders/[id]/shipping-label`

**Metadata:**
- ✅ POST `/api/v1/orders/[id]/metadata`
- ✅ POST `/api/v1/orders/[id]/metadata/bulk`
- ✅ GET `/api/v1/orders/[id]/metadata`
- ✅ GET `/api/v1/orders/[id]/metadata/[key]`
- ✅ DELETE `/api/v1/orders/[id]/metadata/[key]`

**Gift Messages:**
- ✅ POST `/api/v1/orders/[id]/gift-message`
- ✅ GET `/api/v1/orders/[id]/gift-message`
- ✅ DELETE `/api/v1/orders/[id]/gift-message`

**Abandoned Carts:**
- ✅ GET `/api/v1/carts/abandoned`
- ✅ GET `/api/v1/admin/carts/abandoned/recovery`

**Communications:**
- ✅ POST `/api/v1/orders/[id]/communications`
- ✅ GET `/api/v1/orders/[id]/communications`
- ✅ POST `/api/v1/orders/communications/[communicationId]/read`
- ✅ GET `/api/v1/orders/[id]/communications/unread-count`

### ✅ Gemini Domain (100% Complete - All 28+ Routes Migrated)
**Status:** All Gemini routes have been fully migrated to Next.js API routes.

**Routes Migrated:**
1. ✅ POST `/api/v1/gemini/generate-image`
2. ✅ POST `/api/v1/gemini/generate-image-queue`
3. ✅ GET `/api/v1/gemini/job/[jobId]/status`
4. ✅ POST `/api/v1/gemini/generate-avatar`
5. ✅ POST `/api/v1/gemini/generate-avatar-batch`
6. ✅ POST `/api/v1/gemini/generate-avatar-queue`
7. ✅ GET `/api/v1/gemini/avatar-job/[jobId]/status`
8. ✅ GET `/api/v1/gemini/my-avatars`
9. ✅ GET `/api/v1/gemini/metadata/[avatarId]`
10. ✅ POST `/api/v1/gemini/metadata/[avatarId]/convert`
11. ✅ GET `/api/v1/gemini/metadata/[avatarId]/verify`
12. ✅ GET `/api/v1/gemini/token-uri/[avatarId]`
13. ✅ GET `/api/v1/gemini/contract-metadata`
14. ✅ GET `/api/v1/gemini/contract-uri`
15. ✅ GET `/api/v1/gemini/royalty/[avatarId]`
16. ✅ GET `/api/v1/gemini/avatars/[avatarId]/list`
17. ✅ GET `/api/v1/gemini/avatars/[avatarId]/original-creator`
18. ✅ GET `/api/v1/gemini/avatars/[avatarId]/content-credentials`
19. ✅ GET `/api/v1/gemini/avatars/[avatarId]/attribution`
20. ✅ GET `/api/v1/gemini/avatars/marketplace`
21. ✅ GET `/api/v1/gemini/avatars/marketplace/stats`
22. ✅ GET `/api/v1/gemini/avatars/marketplace/trending`
23. ✅ GET `/api/v1/gemini/avatars/marketplace/floor-price`
24. ✅ GET `/api/v1/gemini/avatars/marketplace/price-history`
25. ✅ GET `/api/v1/gemini/avatars/marketplace/insights`
26. ✅ GET `/api/v1/gemini/avatars/creators/[userId]`
27. ✅ GET `/api/v1/gemini/avatars/creators/top`
28. ✅ GET `/api/v1/gemini/avatars/listings/[listingId]`
29. ✅ POST `/api/v1/gemini/avatars/listings/[listingId]/purchase` (additional route)

## Summary

### ✅ Fully Migrated Domains (11/11) - 100% COMPLETE
1. Health ✅
2. Credits ✅
3. Marketplace ✅
4. Drops ✅
5. Designs ✅
6. Creators ✅
7. Content ✅
8. Knowledge Base ✅
9. Admin ✅
10. Orders ✅
11. Gemini ✅

**🎉 ALL DOMAINS FULLY MIGRATED! 🎉**

## Migration Status: ✅ COMPLETE

**All Express server routes have been successfully migrated to Next.js API routes!**

### Next Steps (Optional Improvements)

1. ✅ **Verify Gemini domain routes are fully migrated** - COMPLETE
2. ✅ **Double-check all routes have proper Next.js 15 conventions** - Most routes use async params and route configs
3. ✅ **Ensure all routes use unified error handling** - All routes use `withErrorHandler` wrapper
4. 🔄 **Test critical routes end-to-end** - Recommended for production readiness
5. ✅ **Document differences** - Routes follow Next.js 15 conventions with async params

### Estimated Total Routes Migrated
- **Approximately 150+ API routes** across 11 domains
- **All core functionality migrated** from Express to Next.js
- **Zero missing critical routes** identified

## Notes

- All routes should use Next.js 15 async params: `{ params }: { params: Promise<{ id: string }> }`
- All routes should export route segment configs for optimization
- All routes should use `withErrorHandler` wrapper
- All routes should use `ApiResponseHelper` for consistent responses
- Authentication should use `requireAuth()` or `getAuthenticatedUser()` from `@/lib/api/auth`

