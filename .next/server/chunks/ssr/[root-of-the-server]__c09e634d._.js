module.exports=[556704,(a,b,c)=>{b.exports=a.x("next/dist/server/app-render/work-async-storage.external.js",()=>require("next/dist/server/app-render/work-async-storage.external.js"))},832319,(a,b,c)=>{b.exports=a.x("next/dist/server/app-render/work-unit-async-storage.external.js",()=>require("next/dist/server/app-render/work-unit-async-storage.external.js"))},120635,(a,b,c)=>{b.exports=a.x("next/dist/server/app-render/action-async-storage.external.js",()=>require("next/dist/server/app-render/action-async-storage.external.js"))},909270,(a,b,c)=>{"use strict";b.exports=a.r(342602).vendored.contexts.AppRouterContext},736313,(a,b,c)=>{"use strict";b.exports=a.r(342602).vendored.contexts.HooksClientContext},818341,(a,b,c)=>{"use strict";b.exports=a.r(342602).vendored.contexts.ServerInsertedHtml},738783,(a,b,c)=>{"use strict";b.exports=a.r(342602).vendored["react-ssr"].ReactServerDOMTurbopackClient},808591,(a,b,c)=>{"use strict";Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"useMergedRef",{enumerable:!0,get:function(){return e}});let d=a.r(572131);function e(a,b){let c=(0,d.useRef)(null),e=(0,d.useRef)(null);return(0,d.useCallback)(d=>{if(null===d){let a=c.current;a&&(c.current=null,a());let b=e.current;b&&(e.current=null,b())}else a&&(c.current=f(a,d)),b&&(e.current=f(b,d))},[a,b])}function f(a,b){if("function"!=typeof a)return a.current=b,()=>{a.current=null};{let c=a(b);return"function"==typeof c?c:()=>a(null)}}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},192434,(a,b,c)=>{"use strict";Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"warnOnce",{enumerable:!0,get:function(){return d}});let d=a=>{}},133463,(a,b,c)=>{"use strict";function d(a){if("function"!=typeof WeakMap)return null;var b=new WeakMap,c=new WeakMap;return(d=function(a){return a?c:b})(a)}c._=function(a,b){if(!b&&a&&a.__esModule)return a;if(null===a||"object"!=typeof a&&"function"!=typeof a)return{default:a};var c=d(b);if(c&&c.has(a))return c.get(a);var e={__proto__:null},f=Object.defineProperty&&Object.getOwnPropertyDescriptor;for(var g in a)if("default"!==g&&Object.prototype.hasOwnProperty.call(a,g)){var h=f?Object.getOwnPropertyDescriptor(a,g):null;h&&(h.get||h.set)?Object.defineProperty(e,g,h):e[g]=a[g]}return e.default=a,c&&c.set(a,e),e}},739118,(a,b,c)=>{"use strict";Object.defineProperty(c,"__esModule",{value:!0});var d={DEFAULT_SEGMENT_KEY:function(){return l},PAGE_SEGMENT_KEY:function(){return k},addSearchParamsIfPageSegment:function(){return i},computeSelectedLayoutSegment:function(){return j},getSegmentValue:function(){return f},getSelectedLayoutSegmentPath:function(){return function a(b,c,d=!0,e=[]){let g;if(d)g=b[1][c];else{let a=b[1];g=a.children??Object.values(a)[0]}if(!g)return e;let h=f(g[0]);return!h||h.startsWith(k)?e:(e.push(h),a(g,c,!1,e))}},isGroupSegment:function(){return g},isParallelRouteSegment:function(){return h}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});function f(a){return Array.isArray(a)?a[1]:a}function g(a){return"("===a[0]&&a.endsWith(")")}function h(a){return a.startsWith("@")&&"@children"!==a}function i(a,b){if(a.includes(k)){let a=JSON.stringify(b);return"{}"!==a?k+"?"+a:k}return a}function j(a,b){if(!a||0===a.length)return null;let c="children"===b?a[0]:a[a.length-1];return c===l?null:c}let k="__PAGE__",l="__DEFAULT__"},554427,(a,b,c)=>{"use strict";function d(){let a,b,c=new Promise((c,d)=>{a=c,b=d});return{resolve:a,reject:b,promise:c}}Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"createPromiseWithResolvers",{enumerable:!0,get:function(){return d}})},170106,a=>{"use strict";var b=a.i(572131);let c=a=>{let b=a.replace(/^([A-Z])|[\s-_]+(\w)/g,(a,b,c)=>c?c.toUpperCase():b.toLowerCase());return b.charAt(0).toUpperCase()+b.slice(1)},d=(...a)=>a.filter((a,b,c)=>!!a&&""!==a.trim()&&c.indexOf(a)===b).join(" ").trim();var e={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let f=(0,b.forwardRef)(({color:a="currentColor",size:c=24,strokeWidth:f=2,absoluteStrokeWidth:g,className:h="",children:i,iconNode:j,...k},l)=>(0,b.createElement)("svg",{ref:l,...e,width:c,height:c,stroke:a,strokeWidth:g?24*Number(f)/Number(c):f,className:d("lucide",h),...!i&&!(a=>{for(let b in a)if(b.startsWith("aria-")||"role"===b||"title"===b)return!0})(k)&&{"aria-hidden":"true"},...k},[...j.map(([a,c])=>(0,b.createElement)(a,c)),...Array.isArray(i)?i:[i]])),g=(a,e)=>{let g=(0,b.forwardRef)(({className:g,...h},i)=>(0,b.createElement)(f,{ref:i,iconNode:e,className:d(`lucide-${c(a).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${a}`,g),...h}));return g.displayName=c(a),g};a.s(["default",()=>g],170106)},400210,a=>{"use strict";let b=(0,a.i(170106).default)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);a.s(["ArrowLeft",()=>b],400210)},669520,a=>{"use strict";let b=(0,a.i(170106).default)("refresh-cw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);a.s(["RefreshCw",()=>b],669520)},641710,a=>{"use strict";let b=(0,a.i(170106).default)("clock",[["path",{d:"M12 6v6l4 2",key:"mmk7yg"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);a.s(["Clock",()=>b],641710)},633508,a=>{"use strict";let b=(0,a.i(170106).default)("x",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);a.s(["X",()=>b],633508)},596221,a=>{"use strict";let b=(0,a.i(170106).default)("loader-circle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]);a.s(["Loader2",()=>b],596221)},587532,a=>{"use strict";let b=(0,a.i(170106).default)("search",[["path",{d:"m21 21-4.34-4.34",key:"14j7rj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}]]);a.s(["Search",()=>b],587532)},808406,a=>{"use strict";let b=(0,a.i(170106).default)("sparkles",[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",key:"1s2grr"}],["path",{d:"M20 2v4",key:"1rf3ol"}],["path",{d:"M22 4h-4",key:"gwowj6"}],["circle",{cx:"4",cy:"20",r:"2",key:"6kqj1y"}]]);a.s(["Sparkles",()=>b],808406)},872089,a=>{"use strict";let b=(0,a.i(170106).default)("coins",[["circle",{cx:"8",cy:"8",r:"6",key:"3yglwk"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18",key:"t5s6rm"}],["path",{d:"M7 6h1v4",key:"1obek4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82",key:"1rbuyh"}]]);a.s(["Coins",()=>b],872089)},457175,382099,a=>{"use strict";var b=a.i(187924),c=a.i(572131);function d(a={}){let{threshold:b=.1,rootMargin:e="50px",triggerOnce:f=!0}=a,[g,h]=(0,c.useState)(!1),i=(0,c.useRef)(null);return(0,c.useEffect)(()=>{let a=i.current;if(!a||g&&f)return;let c=new IntersectionObserver(([b])=>{b.isIntersecting?(h(!0),f&&c.unobserve(a)):f||h(!1)},{threshold:b,rootMargin:e});return c.observe(a),()=>{c.disconnect()}},[b,e,f,g]),[i,g]}a.s(["useIntersectionObserver",()=>d],382099);let e=(0,c.lazy)(()=>a.A(690427).then(a=>({default:a.Footer})));function f({children:a,showFooter:f=!0,footerVariant:g="full",className:h=""}){let[i,j]=d({threshold:.1,rootMargin:"200px",triggerOnce:!0});return(0,b.jsxs)("div",{className:`flex flex-col min-h-screen ${h}`,children:[(0,b.jsx)("main",{className:"flex-grow flex flex-col",children:a}),f&&(0,b.jsx)("div",{ref:i,className:"mt-auto shrink-0",children:j&&(0,b.jsx)(c.Suspense,{fallback:(0,b.jsx)("footer",{className:"border-t border-[rgba(255,255,255,0.12)] bg-[#030510]/50 backdrop-blur-xl w-full relative z-10",children:(0,b.jsx)("div",{className:"max-w-7xl mx-auto px-4 sm:px-6 py-6",children:(0,b.jsxs)("div",{className:"text-sm text-[#9fb3c9] text-center",children:["© ",new Date().getFullYear()," GALX. All rights reserved."]})})}),children:(0,b.jsx)(e,{full:"full"===g,className:"mt-auto shrink-0"})})})]})}a.s(["PageLayout",()=>f],457175)},369012,a=>{"use strict";let b=(0,a.i(170106).default)("funnel",[["path",{d:"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",key:"sc7q7i"}]]);a.s(["Filter",()=>b],369012)},410227,a=>{"use strict";let b=(0,a.i(170106).default)("truck",[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2",key:"wrbu53"}],["path",{d:"M15 18H9",key:"1lyqi6"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",key:"lysw3i"}],["circle",{cx:"17",cy:"18",r:"2",key:"332jqn"}],["circle",{cx:"7",cy:"18",r:"2",key:"19iecd"}]]);a.s(["Truck",()=>b],410227)},152409,a=>{"use strict";var b=a.i(254708);let c=[{id:"1",title:"Design specs for flawless decals",slug:"design-specs-flawless-decals",description:"Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.",content:`# Design Specs for Flawless Decals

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
- [ ] Text 3mm from edges`,category:"design-quality",tags:["design","quality","specs","templates"],author:"GALX Team",createdAt:"2024-01-15T00:00:00Z",updatedAt:"2024-01-20T00:00:00Z",lastModified:"2024-01-20T00:00:00Z",viewCount:1240,featured:!0,published:!0,readingTime:5,relatedArticles:["2","3"]},{id:"2",title:"Shipping timelines and order tracking",slug:"shipping-timelines-order-tracking",description:"Production windows, regional delivery estimates, tracking links, and free reprints for defects.",content:`# Shipping Timelines and Order Tracking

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
- **Delays**: Customs can add 2-5 business days`,category:"fulfillment",tags:["shipping","tracking","fulfillment","delivery"],author:"GALX Team",createdAt:"2024-01-10T00:00:00Z",updatedAt:"2024-01-18T00:00:00Z",lastModified:"2024-01-18T00:00:00Z",viewCount:890,featured:!0,published:!0,readingTime:3,relatedArticles:["1","4"]},{id:"3",title:"Royalties, credits, and payout cadence",slug:"royalties-credits-payout-cadence",description:"How credit balances work, marketplace fees, royalty tiers, and weekly payouts to creators.",content:`# Royalties, Credits, and Payout Cadence

## Credit System Overview

Credits are the currency used in the GALX marketplace:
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
- **Records**: All transactions are logged for tax purposes`,category:"earnings",tags:["royalties","credits","payouts","earnings","marketplace"],author:"GALX Team",createdAt:"2024-01-12T00:00:00Z",updatedAt:"2024-01-19T00:00:00Z",lastModified:"2024-01-19T00:00:00Z",viewCount:1560,featured:!0,published:!0,readingTime:5,relatedArticles:["1","2"]},{id:"4",title:"Troubleshooting failed uploads",slug:"troubleshooting-failed-uploads",description:"Common validation errors (size, mag-stripe conflicts, color profiles) and how to fix them fast.",content:`# Troubleshooting Failed Uploads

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
- Test with sample upload first`,category:"support",tags:["troubleshooting","uploads","validation","errors"],author:"GALX Team",createdAt:"2024-01-14T00:00:00Z",updatedAt:"2024-01-17T00:00:00Z",lastModified:"2024-01-17T00:00:00Z",viewCount:980,featured:!1,published:!0,readingTime:4,relatedArticles:["1","2"]},{id:"5",title:"Account creation and security setup",slug:"account-creation-security-setup",description:"Account creation, email verification, and optional 2FA setup for secure access.",content:`# Account Creation and Security Setup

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
- Monitor account activity`,category:"getting-started",tags:["account","security","2FA","getting-started"],author:"GALX Team",createdAt:"2024-01-08T00:00:00Z",updatedAt:"2024-01-16T00:00:00Z",lastModified:"2024-01-16T00:00:00Z",viewCount:720,featured:!1,published:!0,readingTime:3,relatedArticles:["6"]},{id:"6",title:"Using issuer-safe templates",slug:"using-issuer-safe-templates",description:"Use the provided issuer-safe templates (85.6mm x 53.98mm with 3mm bleed) to avoid mag-stripe conflicts.",content:`# Using Issuer-Safe Templates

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
5. **Upload**: Submit to GALX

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
- Follow issuer guidelines`,category:"getting-started",tags:["templates","design","getting-started","compatibility"],author:"GALX Team",createdAt:"2024-01-09T00:00:00Z",updatedAt:"2024-01-15T00:00:00Z",lastModified:"2024-01-15T00:00:00Z",viewCount:1100,featured:!1,published:!0,readingTime:4,relatedArticles:["1","5"]}],d=[{id:"getting-started",name:"Getting Started",description:"Set up your account, secure access, and publish your first drop with confidence.",icon:"rocket",color:"#6366f1",articleCount:2,order:1},{id:"design-quality",name:"Design & Quality",description:"Everything you need for studio-grade prints and fewer reworks.",icon:"sparkles",color:"#8b5cf6",articleCount:2,order:2},{id:"earnings",name:"Marketplace & Royalties",description:"Sell, remix, and get paid without managing fulfillment.",icon:"coins",color:"#ec4899",articleCount:1,order:3},{id:"fulfillment",name:"Shipping & Fulfillment",description:"Production, packaging, and delivery expectations by region.",icon:"truck",color:"#f59e0b",articleCount:1,order:4},{id:"support",name:"Troubleshooting",description:"Diagnose issues quickly and keep your drops on schedule.",icon:"bug",color:"#ef4444",articleCount:1,order:5}];function e(a){if(!a)return!1;let b=a.message?.toLowerCase()||"",c=String(a).toLowerCase();return b.includes("failed to fetch")||b.includes("network error")||b.includes("networkerror")||b.includes("connection")||c.includes("failed to fetch")||c.includes("network error")||a instanceof TypeError}let f=async(a,c)=>{let d=new URLSearchParams;a&&d.append("category",a),void 0!==c&&d.append("featured",c.toString());let e=d.toString(),f=`/api/knowledge-base/articles${e?`?${e}`:""}`;return(await (0,b.apiGet)(f,{skipAuth:!0})).data||[]},g=async()=>{try{return(await (0,b.apiGet)("/api/knowledge-base/categories",{skipAuth:!0})).data||[]}catch(a){if(console.warn("Failed to fetch categories from API, using fallback data:",a),e(a))return d;return[]}},h=async(a,d=20)=>{if(!a.trim())return[];try{return(await (0,b.apiGet)(`/api/knowledge-base/search?q=${encodeURIComponent(a)}&limit=${d}`,{skipAuth:!0})).data||[]}catch(b){if(console.warn("Failed to search articles from API, using fallback search:",b),e(b)){let b=a.toLowerCase().split(/\s+/),e=[];for(let a of c){if(!a.published)continue;let c=0,d=[];for(let e of b){if(a.title.toLowerCase().includes(e)&&(c+=10,d.push(a.title)),a.description.toLowerCase().includes(e)){c+=5;let b=a.description.match(RegExp(`.{0,50}${e}.{0,50}`,"i"));b&&d.push(b[0])}a.tags.some(a=>a.toLowerCase().includes(e))&&(c+=3),a.category.toLowerCase().includes(e)&&(c+=1)}c>0&&e.push({article:a,relevance:c,highlights:[...new Set(d)].slice(0,3)})}return e.sort((a,b)=>b.relevance-a.relevance),e.slice(0,d)}return[]}},i=async(a=4)=>{try{return(await (0,b.apiGet)(`/api/knowledge-base/articles/popular?limit=${a}`,{skipAuth:!0})).data||[]}catch(b){if(console.warn("Failed to fetch popular articles from API, using fallback data:",b),e(b))return c.filter(a=>a.published).sort((a,b)=>b.viewCount-a.viewCount).slice(0,a);return[]}};a.s(["getArticles",0,f,"getCategories",0,g,"getPopularArticles",0,i,"searchArticles",0,h],152409)},523312,a=>{"use strict";let b=(0,a.i(170106).default)("bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);a.s(["Bell",()=>b],523312)},73570,a=>{"use strict";let b=(0,a.i(170106).default)("triangle-alert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);a.s(["AlertTriangle",()=>b],73570)},992258,a=>{"use strict";let b=(0,a.i(170106).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);a.s(["Mail",()=>b],992258)},45222,a=>{"use strict";let b=(0,a.i(170106).default)("message-circle",[["path",{d:"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",key:"1sd12s"}]]);a.s(["MessageCircle",()=>b],45222)},104416,a=>{"use strict";let b=(0,a.i(170106).default)("shield-check",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);a.s(["ShieldCheck",()=>b],104416)},911156,a=>{"use strict";let b=(0,a.i(170106).default)("credit-card",[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2",key:"ynyp8z"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10",key:"1b3vmo"}]]);a.s(["CreditCard",()=>b],911156)},972766,a=>{"use strict";var b=a.i(187924);function c({text:a,query:c,className:d=""}){let e;if(!c.trim())return(0,b.jsx)("span",{className:d,children:a});let f=c.toLowerCase().split(/\s+/).filter(a=>a.length>0);if(0===f.length)return(0,b.jsx)("span",{className:d,children:a});let g=RegExp(`(${f.map(a=>a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")})`,"gi"),h=[],i=0;for(;null!==(e=g.exec(a));)e.index>i&&h.push(a.substring(i,e.index)),h.push((0,b.jsx)("mark",{className:"bg-indigo-500/30 text-indigo-100 rounded px-1 font-medium",children:e[0]},`highlight-${e.index}`)),i=e.index+e[0].length;return i<a.length&&h.push(a.substring(i)),(0,b.jsx)("span",{className:d,children:h.length>0?h:a})}a.s(["SearchHighlight",()=>c])},690427,a=>{a.v(b=>Promise.all(["server/chunks/ssr/src_components_Footer_tsx_f70b12c4._.js"].map(b=>a.l(b))).then(()=>b(356283)))}];

//# sourceMappingURL=%5Broot-of-the-server%5D__c09e634d._.js.map