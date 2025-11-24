module.exports=[918622,(e,t,r)=>{t.exports=e.x("next/dist/compiled/next-server/app-page-turbo.runtime.prod.js",()=>require("next/dist/compiled/next-server/app-page-turbo.runtime.prod.js"))},556704,(e,t,r)=>{t.exports=e.x("next/dist/server/app-render/work-async-storage.external.js",()=>require("next/dist/server/app-render/work-async-storage.external.js"))},832319,(e,t,r)=>{t.exports=e.x("next/dist/server/app-render/work-unit-async-storage.external.js",()=>require("next/dist/server/app-render/work-unit-async-storage.external.js"))},324725,(e,t,r)=>{t.exports=e.x("next/dist/server/app-render/after-task-async-storage.external.js",()=>require("next/dist/server/app-render/after-task-async-storage.external.js"))},193695,(e,t,r)=>{t.exports=e.x("next/dist/shared/lib/no-fallback-error.external.js",()=>require("next/dist/shared/lib/no-fallback-error.external.js"))},963224,e=>{"use strict";var t=e.i(89171);class r{static success(e,r,s=200){let i={success:!0,data:e,message:r,timestamp:new Date().toISOString()};return t.NextResponse.json(i,{status:s})}static error(e,r,s=500,i){let a={success:!1,error:e,message:r,timestamp:new Date().toISOString(),...void 0!==i?{details:i}:{}};return t.NextResponse.json(a,{status:s})}static created(e,t){return this.success(e,t,201)}static noContent(){return new t.NextResponse(null,{status:204})}static notFound(e="Resource not found",t="NOT_FOUND"){return this.error(t,e,404)}static badRequest(e="Bad request",t="BAD_REQUEST",r){return this.error(t,e,400,r)}static unauthorized(e="Authentication required",t="UNAUTHORIZED"){return this.error(t,e,401)}static forbidden(e="Insufficient permissions",t="FORBIDDEN"){return this.error(t,e,403)}}e.s(["ApiResponseHelper",()=>r])},861933,e=>{"use strict";var t=e.i(963224);class r extends Error{message;statusCode;code;isOperational;details;constructor(e,t=500,r="APP_ERROR",s=!0,i){super(e),this.message=e,this.statusCode=t,this.code=r,this.isOperational=s,this.details=i,this.name="AppError",Error.captureStackTrace(this,this.constructor)}}class s extends r{constructor(e="Bad request",t){super(e,400,"BAD_REQUEST",!0,t)}}class i extends r{constructor(e="Authentication required"){super(e,401,"UNAUTHORIZED",!0)}}class a extends r{constructor(e="Insufficient permissions"){super(e,403,"FORBIDDEN",!0)}}class o extends r{constructor(e="Resource not found"){super(e,404,"NOT_FOUND",!0)}}function n(e){return async(s,...i)=>{try{return await e(s,...i)}catch(e){if(e instanceof r)return t.ApiResponseHelper.error(e.code,e.message,e.statusCode,e.details);return console.error("API route error:",e),t.ApiResponseHelper.error("INTERNAL_SERVER_ERROR","An unexpected error occurred",500)}}}e.s(["BadRequestError",()=>s,"ForbiddenError",()=>a,"NotFoundError",()=>o,"UnauthorizedError",()=>i,"withErrorHandler",()=>n])},799214,e=>{"use strict";var t=e.i(322632),r=e.i(861933);function s(e,s){try{return s.parse(e)}catch(e){if(e instanceof t.z.ZodError){let t={};throw e.errors.forEach(e=>{let r=e.path.join(".");t[r]||(t[r]=[]),t[r].push(e.message)}),new r.BadRequestError("Validation failed",t)}throw e}}function i(e){let{searchParams:t}=e.nextUrl,r={};for(let[e,s]of t.entries())if(r[e]){let t=r[e];r[e]=Array.isArray(t)?[...t,s]:[t,s]}else r[e]=s;return r}e.s(["parseQueryParams",()=>i,"validateRequest",()=>s])},242280,e=>{"use strict";let t=[{id:"1",title:"Design specs for flawless decals",slug:"design-specs-flawless-decals",description:"Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.",content:`# Design Specs for Flawless Decals

## Canvas Dimensions

All card designs must follow these exact specifications:

- **Standard Size**: 85.6mm x 53.98mm (credit card dimensions)
- **Bleed Area**: Add 3mm on all sides (total: 91.6mm x 59.98mm)
- **Safe Zone**: Keep all important text/elements 3mm inside the card edges

## DPI Requirements

- **Minimum**: 300 DPI for print quality
- **Recommended**: 600 DPI for premium finishes
- **Maximum**: 1200 DPI (larger files will be compressed)

## Color Profiles

- **Required**: sRGB color space
- **Avoid**: CMYK or Pantone colors (will be rejected)
- **File Format**: PNG, JPG, or SVG

## Safe Zones by Issuer

### Visa
- Chip window: 12mm x 9mm (top left)
- Card number: Bottom 15mm
- Logo area: Top right 20mm x 15mm

### Mastercard
- Chip window: 12mm x 9mm (top left)
- Card number: Bottom 15mm
- Logo area: Top right 18mm x 12mm

### American Express
- Chip window: 12mm x 9mm (top left)
- Card number: Bottom 15mm
- Logo area: Top right 22mm x 18mm

## Common Mistakes to Avoid

1. **Mag-stripe conflicts**: Never place designs over the magnetic stripe area
2. **Low resolution**: Always export at 300+ DPI
3. **Wrong color space**: Always use sRGB, never CMYK
4. **Text too close to edges**: Keep text 3mm from all edges

## Validation Checklist

Before submitting your design:
- [ ] Canvas size is exactly 85.6mm x 53.98mm
- [ ] 3mm bleed added on all sides
- [ ] 300+ DPI resolution
- [ ] sRGB color profile
- [ ] No elements in mag-stripe area
- [ ] Text 3mm from edges`,category:"design-quality",tags:["design","quality","specs","templates"],author:"GAL-X Team",createdAt:"2024-01-15T00:00:00Z",updatedAt:"2024-01-20T00:00:00Z",lastModified:"2024-01-20T00:00:00Z",viewCount:1240,featured:!0,published:!0,readingTime:5,relatedArticles:["2","3"]},{id:"2",title:"Shipping timelines and order tracking",slug:"shipping-timelines-order-tracking",description:"Production windows, regional delivery estimates, tracking links, and free reprints for defects.",content:`# Shipping Timelines and Order Tracking

## Production Timeline

- **Standard Production**: 1-2 business days
- **Rush Production**: Same day (available for Pro/Studio plans)
- **Quality Control**: Included in production time

## Shipping Estimates by Region

### United States
- **Standard**: 5-7 business days
- **Express**: 2-3 business days
- **Overnight**: Next business day (available)

### Europe & UK
- **Standard**: 6-9 business days
- **Express**: 3-5 business days

### Rest of World
- **Standard**: 10-14 business days
- **Express**: 5-7 business days

## Order Tracking

Once your order ships, you'll receive:
1. **Email notification** with tracking number
2. **SMS updates** (if enabled)
3. **Dashboard updates** in your account

## Tracking Your Order

1. Go to your account dashboard
2. Click "Orders" in the sidebar
3. Find your order and click "Track"
4. You'll see real-time updates from our shipping partners

## Free Reprints

We offer free reprints for:
- **Defects**: Manufacturing errors, misprints, or quality issues
- **Lost Packages**: If tracking shows no movement for 7+ days
- **Damaged in Transit**: Photos required for verification

## Expedited Replacements

For urgent situations:
- Contact support within 24 hours of delivery
- Provide photos/documentation
- Expedited replacement ships within 1 business day

## International Shipping Notes

- **Customs**: All international orders may be subject to customs fees
- **Duties**: Paid by recipient (we'll notify you)
- **Delays**: Customs can add 2-5 business days`,category:"fulfillment",tags:["shipping","tracking","fulfillment","delivery"],author:"GAL-X Team",createdAt:"2024-01-10T00:00:00Z",updatedAt:"2024-01-18T00:00:00Z",lastModified:"2024-01-18T00:00:00Z",viewCount:890,featured:!0,published:!0,readingTime:3,relatedArticles:["1","4"]},{id:"3",title:"Royalties, credits, and payout cadence",slug:"royalties-credits-payout-cadence",description:"How credit balances work, marketplace fees, royalty tiers, and weekly payouts to creators.",content:`# Royalties, Credits, and Payout Cadence

## Credit System Overview

Credits are the currency used in the GAL-X marketplace:
- **1 Credit = $0.01 USD** (100 credits = $1.00)
- Credits can be purchased or earned
- Credits are used to purchase designs from the marketplace

## Starting Balance

- **New Accounts**: Start with 250 free credits
- **Daily Claim**: 200 credits per day (24-hour cooldown)
- **Weekly Cap**: Maximum 1,200 credits per week from daily claims

## Marketplace Pricing

- **Minimum Price**: 10 credits per design
- **Maximum Price**: 100,000 credits per design
- **One Active Listing**: Only one active listing per design set

## Royalty Tiers

### Creator Plan (Free)
- **Royalty Rate**: 70%
- **Example**: Sell for 100 credits → You earn 70 credits

### Pro Plan ($29/month)
- **Royalty Rate**: 85%
- **Example**: Sell for 100 credits → You earn 85 credits

### Studio Plan (Custom)
- **Royalty Rate**: 90%
- **Volume Discounts**: Available for high-volume creators

## Payout Schedule

- **Frequency**: Weekly payouts every Monday
- **Processing**: 1-2 business days to process
- **Minimum**: No minimum payout threshold
- **Method**: Credits added to your wallet automatically

## Earning Credits

1. **Sell Designs**: Earn royalties on every sale
2. **Daily Claims**: Claim 200 credits daily
3. **Purchases**: Buy credits directly
4. **Referrals**: Earn credits for referring creators

## Spending Credits

- **Marketplace**: Purchase designs from other creators
- **Remixes**: Buy designs to remix and resell
- **Premium Features**: Unlock advanced tools (Pro/Studio)

## Wallet Management

- **View Balance**: Check your Credits page
- **Transaction History**: See all credits earned/spent
- **Negative Balances**: Blocked (must maintain positive balance)

## Tax Information

- **1099 Forms**: Provided for US creators earning $600+
- **International**: Tax forms vary by country
- **Records**: All transactions are logged for tax purposes`,category:"earnings",tags:["royalties","credits","payouts","earnings","marketplace"],author:"GAL-X Team",createdAt:"2024-01-12T00:00:00Z",updatedAt:"2024-01-19T00:00:00Z",lastModified:"2024-01-19T00:00:00Z",viewCount:1560,featured:!0,published:!0,readingTime:5,relatedArticles:["1","2"]},{id:"4",title:"Troubleshooting failed uploads",slug:"troubleshooting-failed-uploads",description:"Common validation errors (size, mag-stripe conflicts, color profiles) and how to fix them fast.",content:`# Troubleshooting Failed Uploads

## Common Validation Errors

### File Size Issues

**Error**: "File size exceeds 5MB limit"
**Solution**:
- Compress images before uploading
- Use PNG compression tools
- Reduce DPI if over 1200 (300-600 is optimal)
- Convert to SVG for vector graphics

### Resolution Problems

**Error**: "Resolution below 300 DPI"
**Solution**:
- Export at 300+ DPI from your design tool
- Check actual DPI, not just dimensions
- Use "Export for Print" settings
- Avoid upscaling low-res images

### Color Profile Errors

**Error**: "Invalid color profile (CMYK detected)"
**Solution**:
- Convert to sRGB color space
- Use "Export for Web" settings
- Check color profile in image editor
- Re-export with sRGB profile

### Mag-Stripe Conflicts

**Error**: "Design overlaps magnetic stripe area"
**Solution**:
- Keep designs away from bottom 15mm
- Use our template guides
- Preview before uploading
- Check safe zones in designer

### Canvas Size Mismatch

**Error**: "Canvas size must be 85.6mm x 53.98mm"
**Solution**:
- Use exact dimensions: 85.6mm x 53.98mm
- Add 3mm bleed (91.6mm x 59.98mm total)
- Check units (mm, not pixels)
- Use our template files

## Quick Fix Checklist

1. **File Format**: PNG, JPG, or SVG only
2. **Size**: Under 5MB
3. **Resolution**: 300+ DPI
4. **Color**: sRGB profile
5. **Dimensions**: 85.6mm x 53.98mm
6. **Safe Zones**: No elements in restricted areas

## Still Having Issues?

- **Clear Cache**: Clear browser cache and cookies
- **Try Different Browser**: Chrome/Firefox recommended
- **Check Internet**: Ensure stable connection
- **Contact Support**: We're here to help!

## Prevention Tips

- Use our design templates
- Preview before uploading
- Validate in designer tool
- Test with sample upload first`,category:"support",tags:["troubleshooting","uploads","validation","errors"],author:"GAL-X Team",createdAt:"2024-01-14T00:00:00Z",updatedAt:"2024-01-17T00:00:00Z",lastModified:"2024-01-17T00:00:00Z",viewCount:980,featured:!1,published:!0,readingTime:4,relatedArticles:["1","2"]},{id:"5",title:"Account creation and security setup",slug:"account-creation-security-setup",description:"Account creation, email verification, and optional 2FA setup for secure access.",content:`# Account Creation and Security Setup

## Creating Your Account

1. **Sign Up**: Click "Sign Up" on the homepage
2. **Email Verification**: Check your email for verification link
3. **Complete Profile**: Add username and profile details
4. **Start Creating**: Access the designer immediately

## Email Verification

- **Check Spam**: Verification emails sometimes go to spam
- **Resend**: Click "Resend verification" if needed
- **Expires**: Links expire after 24 hours
- **Required**: Must verify before publishing designs

## Two-Factor Authentication (2FA)

### Why Enable 2FA?
- Extra security layer
- Protects your earnings
- Prevents unauthorized access
- Required for Pro/Studio plans

### How to Enable
1. Go to Account Settings
2. Click "Security"
3. Enable "Two-Factor Authentication"
4. Scan QR code with authenticator app
5. Enter verification code

### Recommended Apps
- Google Authenticator
- Authy
- Microsoft Authenticator
- 1Password

## Password Security

- **Strong Passwords**: Use 12+ characters with mix of letters, numbers, symbols
- **Unique Password**: Don't reuse passwords from other sites
- **Password Manager**: Use a password manager for security
- **Regular Updates**: Change password every 90 days

## Account Recovery

If you lose access:
1. Click "Forgot Password"
2. Enter your email
3. Check email for reset link
4. Create new password
5. Contact support if issues persist

## Security Best Practices

- Enable 2FA
- Use strong passwords
- Don't share your account
- Log out on shared devices
- Monitor account activity`,category:"getting-started",tags:["account","security","2FA","getting-started"],author:"GAL-X Team",createdAt:"2024-01-08T00:00:00Z",updatedAt:"2024-01-16T00:00:00Z",lastModified:"2024-01-16T00:00:00Z",viewCount:720,featured:!1,published:!0,readingTime:3,relatedArticles:["6"]},{id:"6",title:"Using issuer-safe templates",slug:"using-issuer-safe-templates",description:"Use the provided issuer-safe templates (85.6mm x 53.98mm with 3mm bleed) to avoid mag-stripe conflicts.",content:`# Using Issuer-Safe Templates

## Template Overview

Our templates ensure your designs work with all major card issuers:
- **Visa**: Full compatibility
- **Mastercard**: Full compatibility
- **American Express**: Full compatibility
- **Discover**: Full compatibility

## Template Dimensions

- **Card Size**: 85.6mm x 53.98mm
- **Bleed**: 3mm on all sides
- **Total Canvas**: 91.6mm x 59.98mm
- **Safe Zone**: 3mm inside all edges

## Downloading Templates

1. Go to Designer
2. Click "Templates" in sidebar
3. Select your preferred template
4. Download or use directly

## Template Features

- **Pre-configured**: Correct dimensions and bleed
- **Safe Zones**: Marked areas to avoid
- **Chip Windows**: Pre-marked chip locations
- **Card Number Areas**: Highlighted zones
- **Logo Areas**: Reserved spaces

## Using Templates

1. **Open Template**: Import into your design tool
2. **Design**: Create within safe zones
3. **Preview**: Check preview before exporting
4. **Export**: Use template export settings
5. **Upload**: Submit to GAL-X

## Mag-Stripe Safety

The magnetic stripe runs along the bottom of the card:
- **Avoid**: Bottom 15mm of card
- **Keep Clear**: No designs in this area
- **Templates**: Automatically exclude this zone

## Best Practices

- Always use our templates
- Keep designs in safe zones
- Preview before uploading
- Test with sample card first
- Follow issuer guidelines`,category:"getting-started",tags:["templates","design","getting-started","compatibility"],author:"GAL-X Team",createdAt:"2024-01-09T00:00:00Z",updatedAt:"2024-01-15T00:00:00Z",lastModified:"2024-01-15T00:00:00Z",viewCount:1100,featured:!1,published:!0,readingTime:4,relatedArticles:["1","5"]}],r=[{id:"getting-started",name:"Getting Started",description:"Set up your account, secure access, and publish your first drop with confidence.",icon:"rocket",color:"#6366f1",articleCount:2,order:1},{id:"design-quality",name:"Design & Quality",description:"Everything you need for studio-grade prints and fewer reworks.",icon:"sparkles",color:"#8b5cf6",articleCount:2,order:2},{id:"earnings",name:"Marketplace & Royalties",description:"Sell, remix, and get paid without managing fulfillment.",icon:"coins",color:"#ec4899",articleCount:1,order:3},{id:"fulfillment",name:"Shipping & Fulfillment",description:"Production, packaging, and delivery expectations by region.",icon:"truck",color:"#f59e0b",articleCount:1,order:4},{id:"support",name:"Troubleshooting",description:"Diagnose issues quickly and keep your drops on schedule.",icon:"bug",color:"#ef4444",articleCount:1,order:5}];class s{static getAllArticles(e,r){let s=t.filter(e=>e.published);return e&&(s=s.filter(t=>t.category===e)),void 0!==r&&(s=s.filter(e=>e.featured===r)),s.sort((e,t)=>e.featured&&!t.featured?-1:!e.featured&&t.featured?1:new Date(t.updatedAt).getTime()-new Date(e.updatedAt).getTime())}static getArticleById(e){let r=t.find(t=>t.id===e||t.slug===e);return r&&r.published?(r.viewCount++,r):null}static getRelatedArticles(e,r=3){let s=t.find(t=>t.id===e);if(!s)return[];let i=s.relatedArticles||[],a=t.filter(t=>i.includes(t.id)&&t.published&&t.id!==e).slice(0,r);if(a.length<r){let o=t.filter(t=>t.category===s.category&&t.published&&t.id!==e&&!i.includes(t.id)).slice(0,r-a.length);a.push(...o)}return a}static getCategories(){return r.sort((e,t)=>e.order-t.order)}static getCategoryById(e){return r.find(t=>t.id===e)||null}static searchArticles(e,r=20){if(!e.trim())return[];let s=e.toLowerCase().split(/\s+/),i=[];for(let e of t){if(!e.published)continue;[e.title,e.description,e.content,...e.tags,e.category].join(" ").toLowerCase();let t=0,r=[];for(let i of s){if(e.title.toLowerCase().includes(i)&&(t+=10,r.push(e.title)),e.description.toLowerCase().includes(i)){t+=5;let s=e.description.match(RegExp(`.{0,50}${i}.{0,50}`,"i"));s&&r.push(s[0])}let s=e.content.match(RegExp(`.{0,100}${i}.{0,100}`,"gi"));s&&(t+=2,r.push(...s.slice(0,2))),e.tags.some(e=>e.toLowerCase().includes(i))&&(t+=3),e.category.toLowerCase().includes(i)&&(t+=1)}t>0&&i.push({article:e,relevance:t,highlights:[...new Set(r)].slice(0,3)})}return i.sort((e,t)=>t.relevance-e.relevance),i.slice(0,r)}static getPopularArticles(e=4){return t.filter(e=>e.published).sort((e,t)=>t.viewCount-e.viewCount).slice(0,e)}}e.s(["KnowledgeBaseService",()=>s])},190489,e=>{"use strict";var t=e.i(747909),r=e.i(174017),s=e.i(996250),i=e.i(759756),a=e.i(561916),o=e.i(114444),n=e.i(837092),l=e.i(869741),d=e.i(316795),c=e.i(487718),u=e.i(995169),p=e.i(47587),m=e.i(666012),g=e.i(570101),f=e.i(626937),h=e.i(10372),y=e.i(193695);e.i(52474);var w=e.i(600220),v=e.i(963224),C=e.i(861933),x=e.i(799214),R=e.i(242280);let b=(0,C.withErrorHandler)(async(e,{params:t})=>{let{id:r}=await t,s=(0,x.parseQueryParams)(e),i=s.limit?parseInt(s.limit,10):3,a=R.KnowledgeBaseService.getRelatedArticles(r,i);return v.ApiResponseHelper.success({data:a,count:a.length},"Related articles retrieved successfully")});e.s(["GET",0,b,"dynamic",0,"force-dynamic","runtime",0,"nodejs"],729806);var A=e.i(729806);let E=new t.AppRouteRouteModule({definition:{kind:r.RouteKind.APP_ROUTE,page:"/api/v1/knowledge-base/articles/[id]/related/route",pathname:"/api/v1/knowledge-base/articles/[id]/related",filename:"route",bundlePath:""},distDir:".next",relativeProjectDir:"",resolvedPagePath:"[project]/src/app/api/v1/knowledge-base/articles/[id]/related/route.ts",nextConfigOutput:"standalone",userland:A}),{workAsyncStorage:S,workUnitAsyncStorage:T,serverHooks:P}=E;function k(){return(0,s.patchFetch)({workAsyncStorage:S,workUnitAsyncStorage:T})}async function D(e,t,s){E.isDev&&(0,i.addRequestMeta)(e,"devRequestTimingInternalsEnd",process.hrtime.bigint());let v="/api/v1/knowledge-base/articles/[id]/related/route";v=v.replace(/\/index$/,"")||"/";let C=await E.prepare(e,t,{srcPage:v,multiZoneDraftMode:!1});if(!C)return t.statusCode=400,t.end("Bad Request"),null==s.waitUntil||s.waitUntil.call(s,Promise.resolve()),null;let{buildId:x,params:R,nextConfig:b,parsedUrl:A,isDraftMode:S,prerenderManifest:T,routerServerContext:P,isOnDemandRevalidate:k,revalidateOnlyGenerated:D,resolvedPathname:M,clientReferenceManifest:I,serverActionsManifest:U}=C,N=(0,l.normalizeAppPath)(v),F=!!(T.dynamicRoutes[N]||T.routes[M]),O=async()=>((null==P?void 0:P.render404)?await P.render404(e,t,A,!1):t.end("This page could not be found"),null);if(F&&!S){let e=!!T.routes[M],t=T.dynamicRoutes[N];if(t&&!1===t.fallback&&!e){if(b.experimental.adapterPath)return await O();throw new y.NoFallbackError}}let B=null;!F||E.isDev||S||(B="/index"===(B=M)?"/":B);let q=!0===E.isDev||!F,G=F&&!q;U&&I&&(0,o.setReferenceManifestsSingleton)({page:v,clientReferenceManifest:I,serverActionsManifest:U,serverModuleMap:(0,n.createServerModuleMap)({serverActionsManifest:U})});let H=e.method||"GET",L=(0,a.getTracer)(),Z=L.getActiveScopeSpan(),_={params:R,prerenderManifest:T,renderOpts:{experimental:{authInterrupts:!!b.experimental.authInterrupts},cacheComponents:!!b.cacheComponents,supportsDynamicResponse:q,incrementalCache:(0,i.getRequestMeta)(e,"incrementalCache"),cacheLifeProfiles:b.cacheLife,waitUntil:s.waitUntil,onClose:e=>{t.on("close",e)},onAfterTaskError:void 0,onInstrumentationRequestError:(t,r,s)=>E.onRequestError(e,t,s,P)},sharedContext:{buildId:x}},j=new d.NodeNextRequest(e),z=new d.NodeNextResponse(t),K=c.NextRequestAdapter.fromNodeNextRequest(j,(0,c.signalFromNodeResponse)(t));try{let o=async e=>E.handle(K,_).finally(()=>{if(!e)return;e.setAttributes({"http.status_code":t.statusCode,"next.rsc":!1});let r=L.getRootSpanAttributes();if(!r)return;if(r.get("next.span_type")!==u.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${r.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let s=r.get("next.route");if(s){let t=`${H} ${s}`;e.setAttributes({"next.route":s,"http.route":s,"next.span_name":t}),e.updateName(t)}else e.updateName(`${H} ${v}`)}),n=!!(0,i.getRequestMeta)(e,"minimalMode"),l=async i=>{var a,l;let d=async({previousCacheEntry:r})=>{try{if(!n&&k&&D&&!r)return t.statusCode=404,t.setHeader("x-nextjs-cache","REVALIDATED"),t.end("This page could not be found"),null;let a=await o(i);e.fetchMetrics=_.renderOpts.fetchMetrics;let l=_.renderOpts.pendingWaitUntil;l&&s.waitUntil&&(s.waitUntil(l),l=void 0);let d=_.renderOpts.collectedTags;if(!F)return await (0,m.sendResponse)(j,z,a,_.renderOpts.pendingWaitUntil),null;{let e=await a.blob(),t=(0,g.toNodeOutgoingHttpHeaders)(a.headers);d&&(t[h.NEXT_CACHE_TAGS_HEADER]=d),!t["content-type"]&&e.type&&(t["content-type"]=e.type);let r=void 0!==_.renderOpts.collectedRevalidate&&!(_.renderOpts.collectedRevalidate>=h.INFINITE_CACHE)&&_.renderOpts.collectedRevalidate,s=void 0===_.renderOpts.collectedExpire||_.renderOpts.collectedExpire>=h.INFINITE_CACHE?void 0:_.renderOpts.collectedExpire;return{value:{kind:w.CachedRouteKind.APP_ROUTE,status:a.status,body:Buffer.from(await e.arrayBuffer()),headers:t},cacheControl:{revalidate:r,expire:s}}}}catch(t){throw(null==r?void 0:r.isStale)&&await E.onRequestError(e,t,{routerKind:"App Router",routePath:v,routeType:"route",revalidateReason:(0,p.getRevalidateReason)({isStaticGeneration:G,isOnDemandRevalidate:k})},P),t}},c=await E.handleResponse({req:e,nextConfig:b,cacheKey:B,routeKind:r.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:T,isRoutePPREnabled:!1,isOnDemandRevalidate:k,revalidateOnlyGenerated:D,responseGenerator:d,waitUntil:s.waitUntil,isMinimalMode:n});if(!F)return null;if((null==c||null==(a=c.value)?void 0:a.kind)!==w.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==c||null==(l=c.value)?void 0:l.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});n||t.setHeader("x-nextjs-cache",k?"REVALIDATED":c.isMiss?"MISS":c.isStale?"STALE":"HIT"),S&&t.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let u=(0,g.fromNodeOutgoingHttpHeaders)(c.value.headers);return n&&F||u.delete(h.NEXT_CACHE_TAGS_HEADER),!c.cacheControl||t.getHeader("Cache-Control")||u.get("Cache-Control")||u.set("Cache-Control",(0,f.getCacheControlHeader)(c.cacheControl)),await (0,m.sendResponse)(j,z,new Response(c.value.body,{headers:u,status:c.value.status||200})),null};Z?await l(Z):await L.withPropagatedContext(e.headers,()=>L.trace(u.BaseServerSpan.handleRequest,{spanName:`${H} ${v}`,kind:a.SpanKind.SERVER,attributes:{"http.method":H,"http.target":e.url}},l))}catch(t){if(t instanceof y.NoFallbackError||await E.onRequestError(e,t,{routerKind:"App Router",routePath:N,routeType:"route",revalidateReason:(0,p.getRevalidateReason)({isStaticGeneration:G,isOnDemandRevalidate:k})}),F)throw t;return await (0,m.sendResponse)(j,z,new Response(null,{status:500})),null}}e.s(["handler",()=>D,"patchFetch",()=>k,"routeModule",()=>E,"serverHooks",()=>P,"workAsyncStorage",()=>S,"workUnitAsyncStorage",()=>T],190489)}];

//# sourceMappingURL=%5Broot-of-the-server%5D__456e8f28._.js.map