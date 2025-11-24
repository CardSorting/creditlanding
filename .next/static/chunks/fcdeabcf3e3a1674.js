(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,233525,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"warnOnce",{enumerable:!0,get:function(){return a}});let a=e=>{}},818581,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"useMergedRef",{enumerable:!0,get:function(){return s}});let a=e.r(271645);function s(e,t){let r=(0,a.useRef)(null),s=(0,a.useRef)(null);return(0,a.useCallback)(a=>{if(null===a){let e=r.current;e&&(r.current=null,e());let t=s.current;t&&(s.current=null,t())}else e&&(r.current=i(e,a)),t&&(s.current=i(t,a))},[e,t])}function i(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let r=e(t);return"function"==typeof r?r:()=>e(null)}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},998183,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={assign:function(){return o},searchParamsToUrlQuery:function(){return i},urlQueryToSearchParams:function(){return l}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});function i(e){let t={};for(let[r,a]of e.entries()){let e=t[r];void 0===e?t[r]=a:Array.isArray(e)?e.push(a):t[r]=[e,a]}return t}function n(e){return"string"==typeof e?e:("number"!=typeof e||isNaN(e))&&"boolean"!=typeof e?"":String(e)}function l(e){let t=new URLSearchParams;for(let[r,a]of Object.entries(e))if(Array.isArray(a))for(let e of a)t.append(r,n(e));else t.set(r,n(a));return t}function o(e,...t){for(let r of t){for(let t of r.keys())e.delete(t);for(let[t,a]of r.entries())e.append(t,a)}return e}},195057,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={formatUrl:function(){return l},formatWithValidation:function(){return d},urlObjectKeys:function(){return o}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=e.r(151836)._(e.r(998183)),n=/https?|ftp|gopher|file/;function l(e){let{auth:t,hostname:r}=e,a=e.protocol||"",s=e.pathname||"",l=e.hash||"",o=e.query||"",d=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?d=t+e.host:r&&(d=t+(~r.indexOf(":")?`[${r}]`:r),e.port&&(d+=":"+e.port)),o&&"object"==typeof o&&(o=String(i.urlQueryToSearchParams(o)));let c=e.search||o&&`?${o}`||"";return a&&!a.endsWith(":")&&(a+=":"),e.slashes||(!a||n.test(a))&&!1!==d?(d="//"+(d||""),s&&"/"!==s[0]&&(s="/"+s)):d||(d=""),l&&"#"!==l[0]&&(l="#"+l),c&&"?"!==c[0]&&(c="?"+c),s=s.replace(/[?#]/g,encodeURIComponent),c=c.replace("#","%23"),`${a}${d}${s}${c}${l}`}let o=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function d(e){return l(e)}},718967,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={DecodeError:function(){return x},MiddlewareNotFoundError:function(){return w},MissingStaticPage:function(){return v},NormalizeError:function(){return b},PageNotFoundError:function(){return y},SP:function(){return f},ST:function(){return g},WEB_VITALS:function(){return i},execOnce:function(){return n},getDisplayName:function(){return u},getLocationOrigin:function(){return d},getURL:function(){return c},isAbsoluteUrl:function(){return o},isResSent:function(){return m},loadGetInitialProps:function(){return h},normalizeRepeatedSlashes:function(){return p},stringifyError:function(){return j}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=["CLS","FCP","FID","INP","LCP","TTFB"];function n(e){let t,r=!1;return(...a)=>(r||(r=!0,t=e(...a)),t)}let l=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,o=e=>l.test(e);function d(){let{protocol:e,hostname:t,port:r}=window.location;return`${e}//${t}${r?":"+r:""}`}function c(){let{href:e}=window.location,t=d();return e.substring(t.length)}function u(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function m(e){return e.finished||e.headersSent}function p(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function h(e,t){let r=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await h(t.Component,t.ctx)}:{};let a=await e.getInitialProps(t);if(r&&m(r))return a;if(!a)throw Object.defineProperty(Error(`"${u(e)}.getInitialProps()" should resolve to an object. But found "${a}" instead.`),"__NEXT_ERROR_CODE",{value:"E394",enumerable:!1,configurable:!0});return a}let f="undefined"!=typeof performance,g=f&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class x extends Error{}class b extends Error{}class y extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class v extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class w extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function j(e){return JSON.stringify({message:e.message,stack:e.stack})}},573668,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"isLocalURL",{enumerable:!0,get:function(){return i}});let a=e.r(718967),s=e.r(652817);function i(e){if(!(0,a.isAbsoluteUrl)(e))return!0;try{let t=(0,a.getLocationOrigin)(),r=new URL(e,t);return r.origin===t&&(0,s.hasBasePath)(r.pathname)}catch(e){return!1}}},284508,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"errorOnce",{enumerable:!0,get:function(){return a}});let a=e=>{}},522016,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={default:function(){return x},useLinkStatus:function(){return y}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=e.r(151836),n=e.r(843476),l=i._(e.r(271645)),o=e.r(195057),d=e.r(8372),c=e.r(818581),u=e.r(718967),m=e.r(405550);e.r(233525);let p=e.r(91949),h=e.r(573668),f=e.r(509396);function g(e){return"string"==typeof e?e:(0,o.formatUrl)(e)}function x(t){var r;let a,s,i,[o,x]=(0,l.useOptimistic)(p.IDLE_LINK_STATUS),y=(0,l.useRef)(null),{href:v,as:w,children:j,prefetch:k=null,passHref:N,replace:C,shallow:S,scroll:P,onClick:A,onMouseEnter:T,onTouchStart:E,legacyBehavior:L=!1,onNavigate:M,ref:_,unstable_dynamicOnHover:D,...R}=t;a=j,L&&("string"==typeof a||"number"==typeof a)&&(a=(0,n.jsx)("a",{children:a}));let U=l.default.useContext(d.AppRouterContext),I=!1!==k,$=!1!==k?null===(r=k)||"auto"===r?f.FetchStrategy.PPR:f.FetchStrategy.Full:f.FetchStrategy.PPR,{href:O,as:F}=l.default.useMemo(()=>{let e=g(v);return{href:e,as:w?g(w):e}},[v,w]);if(L){if(a?.$$typeof===Symbol.for("react.lazy"))throw Object.defineProperty(Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag."),"__NEXT_ERROR_CODE",{value:"E863",enumerable:!1,configurable:!0});s=l.default.Children.only(a)}let Z=L?s&&"object"==typeof s&&s.ref:_,B=l.default.useCallback(e=>(null!==U&&(y.current=(0,p.mountLinkInstance)(e,O,U,$,I,x)),()=>{y.current&&((0,p.unmountLinkForCurrentNavigation)(y.current),y.current=null),(0,p.unmountPrefetchableInstance)(e)}),[I,O,U,$,x]),G={ref:(0,c.useMergedRef)(B,Z),onClick(t){L||"function"!=typeof A||A(t),L&&s.props&&"function"==typeof s.props.onClick&&s.props.onClick(t),!U||t.defaultPrevented||function(t,r,a,s,i,n,o){if("undefined"!=typeof window){let d,{nodeName:c}=t.currentTarget;if("A"===c.toUpperCase()&&((d=t.currentTarget.getAttribute("target"))&&"_self"!==d||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,h.isLocalURL)(r)){i&&(t.preventDefault(),location.replace(r));return}if(t.preventDefault(),o){let e=!1;if(o({preventDefault:()=>{e=!0}}),e)return}let{dispatchNavigateAction:u}=e.r(699781);l.default.startTransition(()=>{u(a||r,i?"replace":"push",n??!0,s.current)})}}(t,O,F,y,C,P,M)},onMouseEnter(e){L||"function"!=typeof T||T(e),L&&s.props&&"function"==typeof s.props.onMouseEnter&&s.props.onMouseEnter(e),U&&I&&(0,p.onNavigationIntent)(e.currentTarget,!0===D)},onTouchStart:function(e){L||"function"!=typeof E||E(e),L&&s.props&&"function"==typeof s.props.onTouchStart&&s.props.onTouchStart(e),U&&I&&(0,p.onNavigationIntent)(e.currentTarget,!0===D)}};return(0,u.isAbsoluteUrl)(F)?G.href=F:L&&!N&&("a"!==s.type||"href"in s.props)||(G.href=(0,m.addBasePath)(F)),i=L?l.default.cloneElement(s,G):(0,n.jsx)("a",{...R,...G,children:a}),(0,n.jsx)(b.Provider,{value:o,children:i})}e.r(284508);let b=(0,l.createContext)(p.IDLE_LINK_STATUS),y=()=>(0,l.useContext)(b);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},761911,e=>{"use strict";let t=(0,e.i(475254).default)("users",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["path",{d:"M16 3.128a4 4 0 0 1 0 7.744",key:"16gr8j"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}]]);e.s(["Users",()=>t],761911)},39312,e=>{"use strict";let t=(0,e.i(475254).default)("zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);e.s(["Zap",()=>t],39312)},283086,e=>{"use strict";let t=(0,e.i(475254).default)("sparkles",[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",key:"1s2grr"}],["path",{d:"M20 2v4",key:"1rf3ol"}],["path",{d:"M22 4h-4",key:"gwowj6"}],["circle",{cx:"4",cy:"20",r:"2",key:"6kqj1y"}]]);e.s(["Sparkles",()=>t],283086)},643531,e=>{"use strict";let t=(0,e.i(475254).default)("check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);e.s(["Check",()=>t],643531)},25652,e=>{"use strict";let t=(0,e.i(475254).default)("trending-up",[["path",{d:"M16 7h6v6",key:"box55l"}],["path",{d:"m22 7-8.5 8.5-5-5L2 17",key:"1t1m79"}]]);e.s(["TrendingUp",()=>t],25652)},575822,e=>{"use strict";let t=(0,e.i(475254).default)("coins",[["circle",{cx:"8",cy:"8",r:"6",key:"3yglwk"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18",key:"t5s6rm"}],["path",{d:"M7 6h1v4",key:"1obek4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82",key:"1rbuyh"}]]);e.s(["Coins",()=>t],575822)},662031,e=>{"use strict";let t=(0,e.i(475254).default)("share-2",[["circle",{cx:"18",cy:"5",r:"3",key:"gq8acd"}],["circle",{cx:"6",cy:"12",r:"3",key:"w7nqdw"}],["circle",{cx:"18",cy:"19",r:"3",key:"1xt0gg"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49",key:"47mynk"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49",key:"1n3mei"}]]);e.s(["Share2",()=>t],662031)},130079,e=>{"use strict";var t=e.i(818279);let r=[{id:"1",title:"Design specs for flawless decals",slug:"design-specs-flawless-decals",description:"Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.",content:`# Design Specs for Flawless Decals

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
- Follow issuer guidelines`,category:"getting-started",tags:["templates","design","getting-started","compatibility"],author:"GALX Team",createdAt:"2024-01-09T00:00:00Z",updatedAt:"2024-01-15T00:00:00Z",lastModified:"2024-01-15T00:00:00Z",viewCount:1100,featured:!1,published:!0,readingTime:4,relatedArticles:["1","5"]}],a=[{id:"getting-started",name:"Getting Started",description:"Set up your account, secure access, and publish your first drop with confidence.",icon:"rocket",color:"#6366f1",articleCount:2,order:1},{id:"design-quality",name:"Design & Quality",description:"Everything you need for studio-grade prints and fewer reworks.",icon:"sparkles",color:"#8b5cf6",articleCount:2,order:2},{id:"earnings",name:"Marketplace & Royalties",description:"Sell, remix, and get paid without managing fulfillment.",icon:"coins",color:"#ec4899",articleCount:1,order:3},{id:"fulfillment",name:"Shipping & Fulfillment",description:"Production, packaging, and delivery expectations by region.",icon:"truck",color:"#f59e0b",articleCount:1,order:4},{id:"support",name:"Troubleshooting",description:"Diagnose issues quickly and keep your drops on schedule.",icon:"bug",color:"#ef4444",articleCount:1,order:5}];function s(e){if(!e)return!1;let t=e.message?.toLowerCase()||"",r=String(e).toLowerCase();return t.includes("failed to fetch")||t.includes("network error")||t.includes("networkerror")||t.includes("connection")||r.includes("failed to fetch")||r.includes("network error")||e instanceof TypeError}let i=async(e,r)=>{let a=new URLSearchParams;e&&a.append("category",e),void 0!==r&&a.append("featured",r.toString());let s=a.toString(),i=`/api/knowledge-base/articles${s?`?${s}`:""}`;return(await (0,t.apiGet)(i,{skipAuth:!0})).data||[]},n=async()=>{try{return(await (0,t.apiGet)("/api/knowledge-base/categories",{skipAuth:!0})).data||[]}catch(e){if(console.warn("Failed to fetch categories from API, using fallback data:",e),s(e))return a;return[]}},l=async(e,a=20)=>{if(!e.trim())return[];try{return(await (0,t.apiGet)(`/api/knowledge-base/search?q=${encodeURIComponent(e)}&limit=${a}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to search articles from API, using fallback search:",t),s(t)){let t=e.toLowerCase().split(/\s+/),s=[];for(let e of r){if(!e.published)continue;let r=0,a=[];for(let s of t){if(e.title.toLowerCase().includes(s)&&(r+=10,a.push(e.title)),e.description.toLowerCase().includes(s)){r+=5;let t=e.description.match(RegExp(`.{0,50}${s}.{0,50}`,"i"));t&&a.push(t[0])}e.tags.some(e=>e.toLowerCase().includes(s))&&(r+=3),e.category.toLowerCase().includes(s)&&(r+=1)}r>0&&s.push({article:e,relevance:r,highlights:[...new Set(a)].slice(0,3)})}return s.sort((e,t)=>t.relevance-e.relevance),s.slice(0,a)}return[]}},o=async(e=4)=>{try{return(await (0,t.apiGet)(`/api/knowledge-base/articles/popular?limit=${e}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to fetch popular articles from API, using fallback data:",t),s(t))return r.filter(e=>e.published).sort((e,t)=>t.viewCount-e.viewCount).slice(0,e);return[]}};e.s(["getArticles",0,i,"getCategories",0,n,"getPopularArticles",0,o,"searchArticles",0,l],130079)},726829,e=>{"use strict";var t=e.i(267927),r=e.i(130079),a=e.i(818279);async function s(){try{let e=await (0,t.fetchLiveDrops)({limit:10,offset:0});if(!e||0===e.length)return[];let r=[];for(let t of e.slice(0,5))try{let e=await (0,a.apiGet)(`/api/v1/drops/${t.id}/tokens?limit=10&offset=0`,{skipAuth:!0});if(e?.tokens&&e.tokens.length>0){let t=e.tokens.slice(0,10);r.push(...t.map(e=>({tokenId:e.id})))}}catch(e){continue}return r.slice(0,50)}catch(e){return console.warn("Error generating static params for drop tokens:",e),[]}}async function i(){try{try{let e=await (0,a.apiGet)("/api/v1/avatar-marketplace/listings?featured=true&limit=50",{skipAuth:!0});return(e?.data||[]).filter(e=>e.id||e.avatarId).slice(0,50).map(e=>({id:e.id||e.avatarId}))}catch(e){return console.warn("No public avatar endpoint available for static generation, using dynamic rendering only"),[]}}catch(e){return console.warn("Error generating static params for avatars:",e),[]}}async function n(){try{let e=await (0,t.fetchLiveDrops)({limit:50,offset:0});if(!e||0===e.length)return[];let r=new Set;for(let t of e)t.seller_id&&r.add(t.seller_id);return Array.from(r).slice(0,20).map(e=>({sellerId:e}))}catch(e){return console.warn("Error generating static params for sellers:",e),[]}}async function l(){try{let e=await (0,r.getArticles)(void 0,void 0);if(!e||0===e.length)return[];return e.filter(e=>!1!==e.published).map(e=>({id:e.id}))}catch(e){return console.warn("Error generating static params for articles:",e),[]}}function o(e,t=100){return e.slice(0,t)}e.s(["generateArticleParams",()=>l,"generateAvatarParams",()=>i,"generateDropTokenParams",()=>s,"generateSellerParams",()=>n,"limitStaticParams",()=>o])},87316,e=>{"use strict";let t=(0,e.i(475254).default)("calendar",[["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M16 2v4",key:"4m81vk"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2",key:"1hopcy"}],["path",{d:"M3 10h18",key:"8toen8"}]]);e.s(["Calendar",()=>t],87316)},19410,e=>{"use strict";function t(e,t){if(!e||0===e.length)return null;if(t){let r=e.find(e=>e.variant_type===t);if(r)return r.image_data_url}let r=e.find(e=>"alpha"===e.variant_type);return r?r.image_data_url:e[0]?.image_data_url||null}function r(e,t){if(!e||0===e.length)return[];let r=[...e];return r.sort((e,r)=>{if(t){if(e.variant_type===t)return -1;if(r.variant_type===t)return 1}return"alpha"===e.variant_type?-1:"alpha"===r.variant_type?1:"beta"===e.variant_type?-1:+("beta"===r.variant_type)}),r}e.s(["getPrimaryDropImage",()=>t,"getSortedDropDesigns",()=>r])},778917,e=>{"use strict";let t=(0,e.i(475254).default)("external-link",[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]);e.s(["ExternalLink",()=>t],778917)},503116,e=>{"use strict";let t=(0,e.i(475254).default)("clock",[["path",{d:"M12 6v6l4 2",key:"mmk7yg"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);e.s(["Clock",()=>t],503116)},618566,(e,t,r)=>{t.exports=e.r(976562)},475254,e=>{"use strict";var t=e.i(271645);let r=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,r)=>r?r.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)},a=(...e)=>e.filter((e,t,r)=>!!e&&""!==e.trim()&&r.indexOf(e)===t).join(" ").trim();var s={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let i=(0,t.forwardRef)(({color:e="currentColor",size:r=24,strokeWidth:i=2,absoluteStrokeWidth:n,className:l="",children:o,iconNode:d,...c},u)=>(0,t.createElement)("svg",{ref:u,...s,width:r,height:r,stroke:e,strokeWidth:n?24*Number(i)/Number(r):i,className:a("lucide",l),...!o&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0})(c)&&{"aria-hidden":"true"},...c},[...d.map(([e,r])=>(0,t.createElement)(e,r)),...Array.isArray(o)?o:[o]])),n=(e,s)=>{let n=(0,t.forwardRef)(({className:n,...l},o)=>(0,t.createElement)(i,{ref:o,iconNode:s,className:a(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,n),...l}));return n.displayName=r(e),n};e.s(["default",()=>n],475254)},871689,e=>{"use strict";let t=(0,e.i(475254).default)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);e.s(["ArrowLeft",()=>t],871689)},174886,e=>{"use strict";let t=(0,e.i(475254).default)("copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);e.s(["Copy",()=>t],174886)},669054,e=>{"use strict";var t=e.i(843476),r=e.i(271645),a=e.i(503116),s=e.i(39312);function i({dropStartTime:e,dropEndTime:i,dropStatus:n,timeUntilStart:l,timeUntilEnd:o,className:d=""}){let[c,u]=(0,r.useState)("upcoming"===n?l||null:"live"===n&&o||null);if((0,r.useEffect)(()=>{if(null===c||c<=0)return;let e=setInterval(()=>{u(e=>null===e||e<=1e3?0:e-1e3)},1e3);return()=>clearInterval(e)},[c]),!e||"ended"===n)return null;let m=e=>{if(null===e||e<=0)return"00:00:00";let t=Math.floor(e/1e3),r=Math.floor(t/86400),a=Math.floor(t%86400/3600),s=Math.floor(t%3600/60),i=t%60;return r>0?`${r}d ${a.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}:${i.toString().padStart(2,"0")}`:`${a.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}:${i.toString().padStart(2,"0")}`};return(0,t.jsx)("div",{className:`flex items-center gap-2 ${d}`,children:"live"===n?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(s.Zap,{className:"h-4 w-4 text-amber-400 animate-pulse"}),(0,t.jsx)("span",{className:"text-sm font-bold text-amber-400",children:"LIVE NOW"}),null!=o&&o>0&&(0,t.jsxs)("span",{className:"text-xs text-slate-400",children:["Ends in ",m(o)]})]}):"upcoming"===n?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(a.Clock,{className:"h-4 w-4 text-indigo-400"}),(0,t.jsx)("span",{className:"text-sm font-semibold text-indigo-300",children:"Drops in"}),(0,t.jsx)("span",{className:"text-sm font-bold text-indigo-200 font-mono",children:m(c??null)})]}):null})}e.s(["DropCountdown",()=>i])},210614,e=>{"use strict";var t=e.i(843476);function r(){return(0,t.jsxs)("div",{className:"overflow-hidden rounded-2xl bg-slate-900/70 ring-1 ring-white/10 animate-pulse",children:[(0,t.jsx)("div",{className:"h-48 bg-slate-800"}),(0,t.jsxs)("div",{className:"p-4 space-y-3",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsx)("div",{className:"h-6 w-24 rounded-full bg-slate-800"}),(0,t.jsx)("div",{className:"h-4 w-16 rounded-full bg-slate-800"})]}),(0,t.jsx)("div",{className:"h-6 w-3/4 rounded bg-slate-800"}),(0,t.jsxs)("div",{className:"space-y-2",children:[(0,t.jsx)("div",{className:"h-4 w-full rounded bg-slate-800"}),(0,t.jsx)("div",{className:"h-4 w-5/6 rounded bg-slate-800"})]}),(0,t.jsxs)("div",{className:"flex gap-2",children:[(0,t.jsx)("div",{className:"h-6 w-16 rounded-full bg-slate-800"}),(0,t.jsx)("div",{className:"h-6 w-20 rounded-full bg-slate-800"})]}),(0,t.jsx)("div",{className:"h-10 w-full rounded-xl bg-slate-800"})]})]})}e.s(["ListingSkeleton",()=>r])},141185,e=>{"use strict";var t=e.i(271645),r=e.i(987510);function a(e){let a=(0,r.useMarketplace)();return{purchaseTarget:a.purchaseTarget,purchaseListing:(0,t.useCallback)(async t=>{try{await a.purchaseListing({listingId:t}),e?.()}catch(e){throw e}},[a.purchaseListing,e])}}e.s(["usePurchaseCardListing",()=>a])},544381,742029,e=>{"use strict";var t=e.i(141185);e.s([],544381),e.s(["usePurchaseListing",()=>t.usePurchaseCardListing],742029)},929578,e=>{"use strict";var t=e.i(843476),r=e.i(271645),a=e.i(618566),s=e.i(522016),i=e.i(557951),n=e.i(63350),l=e.i(267927);e.i(544381);var o=e.i(742029),d=e.i(669054),c=e.i(39312),u=e.i(761911),m=e.i(575822),p=e.i(25652),h=e.i(19410);function f({listing:e,onPurchase:a,disabled:s}){let[i,n]=(0,r.useState)(!1),l=e.dropInfo,o=e.drop_traits?.find(e=>"_primary_variant"===e.trait_type)?.value,f=(0,h.getPrimaryDropImage)(e.designs,o),g=l?.stockLimit?Math.round((l.stockAvailable||0)/l.stockLimit*100):100;return l&&l.isDrop?(0,t.jsxs)("div",{className:"group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 ring-2 ring-white/10 hover:ring-amber-400/50 transition-all duration-500",children:[(0,t.jsx)("div",{className:"absolute inset-0 bg-gradient-to-br from-amber-500/10 via-fuchsia-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"}),l.isLive&&(0,t.jsx)("div",{className:"absolute inset-0 bg-amber-500/20 animate-pulse blur-3xl"}),(0,t.jsxs)("div",{className:"relative grid lg:grid-cols-2 gap-0",children:[(0,t.jsxs)("div",{className:"relative h-64 lg:h-auto overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900",children:[f&&!i?(0,t.jsx)("img",{src:f,alt:e.title,className:"h-full w-full object-cover transition-transform duration-700 group-hover:scale-110",onError:()=>n(!0)}):(0,t.jsx)("div",{className:"flex h-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20",children:(0,t.jsx)(c.Zap,{className:"h-16 w-16 text-amber-400/50"})}),(0,t.jsx)("div",{className:"absolute top-4 left-4 flex flex-col gap-2",children:l.isLive?(0,t.jsxs)("div",{className:"inline-flex items-center gap-2 rounded-full bg-amber-500/90 backdrop-blur-md px-4 py-2 text-sm font-bold text-white shadow-lg shadow-amber-500/50 animate-pulse",children:[(0,t.jsx)(c.Zap,{className:"h-4 w-4"}),"LIVE NOW"]}):"upcoming"===l.dropStatus?(0,t.jsxs)("div",{className:"inline-flex items-center gap-2 rounded-full bg-indigo-500/90 backdrop-blur-md px-4 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-500/50",children:[(0,t.jsx)(c.Zap,{className:"h-4 w-4"}),"UPCOMING"]}):null}),null!==l.stockLimit&&void 0!==l.stockLimit&&(0,t.jsxs)("div",{className:"absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-4",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-2",children:[(0,t.jsx)("span",{className:"text-xs font-semibold text-white uppercase tracking-wide",children:"Limited Edition"}),(0,t.jsxs)("span",{className:"text-sm font-bold text-amber-300",children:[l.stockAvailable||0," / ",l.stockLimit]})]}),(0,t.jsx)("div",{className:"h-2 bg-white/10 rounded-full overflow-hidden",children:(0,t.jsx)("div",{className:`h-full transition-all duration-500 ${g>50?"bg-gradient-to-r from-emerald-400 to-emerald-500":g>25?"bg-gradient-to-r from-amber-400 to-amber-500":"bg-gradient-to-r from-red-400 to-red-500"}`,style:{width:`${g}%`}})})]})]}),(0,t.jsxs)("div",{className:"p-8 lg:p-10 flex flex-col justify-between",children:[(0,t.jsxs)("div",{className:"space-y-6",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("h2",{className:"text-3xl lg:text-4xl font-bold text-white mb-3 leading-tight",children:e.title}),l.dropTeaser&&"upcoming"===l.dropStatus&&(0,t.jsx)("p",{className:"text-lg text-indigo-200 font-medium leading-relaxed",children:l.dropTeaser}),e.description&&"live"===l.dropStatus&&(0,t.jsx)("p",{className:"text-slate-300 leading-relaxed line-clamp-3",children:e.description})]}),(0,t.jsx)("div",{className:"rounded-2xl bg-slate-800/80 backdrop-blur-sm border border-white/10 p-6",children:(0,t.jsx)(d.DropCountdown,{dropStartTime:l.dropStartTime||void 0,dropEndTime:l.dropEndTime||void 0,dropStatus:l.dropStatus||void 0,timeUntilStart:l.timeUntilStart||void 0,timeUntilEnd:l.timeUntilEnd||void 0,className:"justify-center text-lg"})}),(0,t.jsxs)("div",{className:"grid grid-cols-3 gap-4",children:[(0,t.jsxs)("div",{className:"rounded-xl bg-white/5 p-4 border border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-slate-400 mb-1",children:[(0,t.jsx)(m.Coins,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-xs font-semibold uppercase",children:"Price"})]}),(0,t.jsx)("div",{className:"text-xl font-bold text-white",children:e.price_credits}),(0,t.jsx)("div",{className:"text-xs text-slate-500",children:"credits"})]}),(0,t.jsxs)("div",{className:"rounded-xl bg-white/5 p-4 border border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-slate-400 mb-1",children:[(0,t.jsx)(u.Users,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-xs font-semibold uppercase",children:"Sales"})]}),(0,t.jsx)("div",{className:"text-xl font-bold text-white",children:e.total_sales}),(0,t.jsx)("div",{className:"text-xs text-slate-500",children:"purchased"})]}),(0,t.jsxs)("div",{className:"rounded-xl bg-white/5 p-4 border border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-slate-400 mb-1",children:[(0,t.jsx)(p.TrendingUp,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-xs font-semibold uppercase",children:"Stock"})]}),(0,t.jsx)("div",{className:"text-xl font-bold text-white",children:null!==l.stockAvailable?l.stockAvailable:"∞"}),(0,t.jsx)("div",{className:"text-xs text-slate-500",children:"remaining"})]})]})]}),(0,t.jsx)("button",{onClick:()=>a(e.id),disabled:s||!l.canPurchase,className:`mt-8 w-full rounded-xl px-6 py-4 text-lg font-bold text-white transition-all duration-300 ${l.isLive&&l.canPurchase?"bg-gradient-to-r from-amber-500 via-fuchsia-500 to-indigo-500 hover:from-amber-600 hover:via-fuchsia-600 hover:to-indigo-600 shadow-lg shadow-amber-500/50 hover:shadow-xl hover:shadow-amber-500/60 hover:scale-105":"bg-slate-700/50 text-slate-400 cursor-not-allowed"}`,children:l.isLive&&l.canPurchase?(0,t.jsxs)("span",{className:"flex items-center justify-center gap-2",children:[(0,t.jsx)(c.Zap,{className:"h-5 w-5"}),"Purchase Now - ",e.price_credits," Credits"]}):"upcoming"===l.dropStatus?"Drop Not Started Yet":"ended"===l.dropStatus?"Drop Ended":"Unavailable"})]})]})]}):null}function g({listing:e,onPurchase:a,disabled:s,walletBalance:i}){let[n,l]=(0,r.useState)(!1),o=e.dropInfo,p=e.drop_traits?.find(e=>"_primary_variant"===e.trait_type)?.value,f=(0,h.getPrimaryDropImage)(e.designs,p),g=o?.stockLimit?Math.round((o.stockAvailable||0)/o.stockLimit*100):100;return o&&o.isDrop?(0,t.jsxs)("div",{className:"group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 ring-2 ring-white/10 hover:ring-amber-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/20",children:[o.isLive&&(0,t.jsx)("div",{className:"absolute inset-0 bg-gradient-to-br from-amber-500/5 via-fuchsia-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"}),(0,t.jsxs)("div",{className:"relative h-48 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900",children:[f&&!n?(0,t.jsx)("img",{src:f,alt:e.title,className:"h-full w-full object-cover transition-transform duration-500 group-hover:scale-110",onError:()=>l(!0)}):(0,t.jsx)("div",{className:"flex h-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20",children:(0,t.jsx)(c.Zap,{className:"h-12 w-12 text-amber-400/50"})}),(0,t.jsx)("div",{className:"absolute top-3 left-3",children:o.isLive?(0,t.jsxs)("div",{className:"inline-flex items-center gap-1.5 rounded-full bg-amber-500/90 backdrop-blur-md px-3 py-1 text-xs font-bold text-white shadow-lg shadow-amber-500/50 animate-pulse",children:[(0,t.jsx)(c.Zap,{className:"h-3 w-3"}),"LIVE"]}):"upcoming"===o.dropStatus?(0,t.jsxs)("div",{className:"inline-flex items-center gap-1.5 rounded-full bg-indigo-500/90 backdrop-blur-md px-3 py-1 text-xs font-bold text-white shadow-lg shadow-indigo-500/50",children:[(0,t.jsx)(c.Zap,{className:"h-3 w-3"}),"UPCOMING"]}):null}),null!==o.stockLimit&&void 0!==o.stockLimit&&(0,t.jsxs)("div",{className:"absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-1.5",children:[(0,t.jsx)("span",{className:"text-xs font-semibold text-white",children:"Stock"}),(0,t.jsxs)("span",{className:"text-xs font-bold text-amber-300",children:[o.stockAvailable||0,"/",o.stockLimit]})]}),(0,t.jsx)("div",{className:"h-1.5 bg-white/10 rounded-full overflow-hidden",children:(0,t.jsx)("div",{className:`h-full transition-all duration-500 ${g>50?"bg-gradient-to-r from-emerald-400 to-emerald-500":g>25?"bg-gradient-to-r from-amber-400 to-amber-500":"bg-gradient-to-r from-red-400 to-red-500"}`,style:{width:`${g}%`}})})]})]}),(0,t.jsxs)("div",{className:"p-5 space-y-4",children:[(0,t.jsx)("h3",{className:"text-xl font-bold text-white line-clamp-2 leading-tight",children:e.title}),o.dropTeaser&&"upcoming"===o.dropStatus?(0,t.jsx)("p",{className:"text-sm text-indigo-200 font-medium line-clamp-2",children:o.dropTeaser}):e.description?(0,t.jsx)("p",{className:"text-sm text-slate-400 line-clamp-2",children:e.description}):null,(0,t.jsx)("div",{className:"rounded-xl bg-slate-800/60 backdrop-blur-sm border border-white/10 p-3",children:(0,t.jsx)(d.DropCountdown,{dropStartTime:o.dropStartTime||void 0,dropEndTime:o.dropEndTime||void 0,dropStatus:o.dropStatus||void 0,timeUntilStart:o.timeUntilStart||void 0,timeUntilEnd:o.timeUntilEnd||void 0,className:"text-sm"})}),(0,t.jsxs)("div",{className:"flex items-center justify-between pt-2 border-t border-white/5",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)(m.Coins,{className:"h-4 w-4 text-amber-400"}),(0,t.jsx)("span",{className:"text-lg font-bold text-white",children:e.price_credits}),(0,t.jsx)("span",{className:"text-sm text-slate-400",children:"credits"})]}),(0,t.jsxs)("div",{className:"flex items-center gap-1 text-slate-400",children:[(0,t.jsx)(u.Users,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-sm",children:e.total_sales})]})]}),(0,t.jsx)("button",{onClick:()=>a(e.id),disabled:s||!o.canPurchase,className:`w-full rounded-xl px-4 py-3 text-sm font-bold transition-all duration-300 ${o.isLive&&o.canPurchase?"bg-gradient-to-r from-amber-500 to-fuchsia-500 text-white hover:from-amber-600 hover:to-fuchsia-600 shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 hover:scale-105":"bg-slate-700/50 text-slate-400 cursor-not-allowed"}`,children:o.isLive&&o.canPurchase?(0,t.jsxs)("span",{className:"flex items-center justify-center gap-2",children:[(0,t.jsx)(c.Zap,{className:"h-4 w-4"}),"Buy Now"]}):"upcoming"===o.dropStatus?"Not Started":"ended"===o.dropStatus?"Ended":"Unavailable"})]})]}):null}var x=e.i(210614),b=e.i(503116),y=e.i(662031),v=e.i(174886),w=e.i(643531),j=e.i(87316),k=e.i(283086),N=e.i(871689),C=e.i(778917);let S=({sellerId:e}={})=>{let d=e||new URLSearchParams(window.location.search).get("sellerId")||"",u=(0,a.useRouter)(),{user:m}=(0,i.useAuth)(),{balance:h,refreshWallet:S}=(0,n.useWallet)(),[P,A]=(0,r.useState)([]),[T,E]=(0,r.useState)(!0),[L,M]=(0,r.useState)("all"),[_,D]=(0,r.useState)(!1),R=(0,o.usePurchaseListing)(async()=>{await U(),await S()}),U=(0,r.useCallback)(async()=>{if(d){E(!0);try{let e=await (0,l.fetchSellerDrops)(d,{status:"all"===L?void 0:L});A(e)}catch(e){console.error("Failed to load seller drops:",e)}finally{E(!1)}}},[d,L]);(0,r.useEffect)(()=>{U()},[U]);let I=(0,r.useCallback)(async e=>{try{await R.purchaseListing(e)}catch(e){console.error("Purchase failed:",e),alert(e?.message||"Purchase failed")}},[R]),$=(0,r.useCallback)(async()=>{let e=window.location.href;if(navigator.share)try{await navigator.share({title:`${d}'s Limited Drops`,text:`Check out exclusive limited drops from ${d}`,url:e})}catch(e){}else await navigator.clipboard.writeText(e),D(!0),setTimeout(()=>D(!1),2e3)},[d]),O=(0,r.useCallback)(async()=>{await navigator.clipboard.writeText(window.location.href),D(!0),setTimeout(()=>D(!1),2e3)},[]),F=P.filter(e=>"upcoming"===(e.dropInfo?.dropStatus||e.drop_status)),Z=P.filter(e=>"live"===(e.dropInfo?.dropStatus||e.drop_status)),B=P.filter(e=>"ended"===(e.dropInfo?.dropStatus||e.drop_status)),G="all"===L?P:"upcoming"===L?F:"live"===L?Z:B,z=d===m?.id,q=P[0]?.seller_handle||d||"Seller";return(0,t.jsxs)("div",{className:"min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white",children:[(0,t.jsxs)("div",{className:"relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-slate-900/95 via-slate-950/95 to-slate-900/95 backdrop-blur-xl",children:[(0,t.jsxs)("div",{className:"absolute inset-0 overflow-hidden",children:[(0,t.jsx)("div",{className:"absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl animate-pulse"}),(0,t.jsx)("div",{className:"absolute top-20 right-20 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl animate-pulse",style:{animationDelay:"1s"}})]}),(0,t.jsxs)("div",{className:"relative mx-auto max-w-7xl px-6 py-12 lg:py-16",children:[(0,t.jsxs)("button",{onClick:()=>u.back(),className:"mb-6 inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors",children:[(0,t.jsx)(N.ArrowLeft,{className:"h-4 w-4"}),"Back"]}),(0,t.jsxs)("div",{className:"flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6",children:[(0,t.jsxs)("div",{className:"space-y-4 flex-1",children:[(0,t.jsxs)("div",{className:"inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-4 py-2 text-sm font-semibold text-amber-200 ring-1 ring-amber-400/30",children:[(0,t.jsx)(k.Sparkles,{className:"h-4 w-4"}),"Seller Drop Collection"]}),(0,t.jsxs)("h1",{className:"text-5xl lg:text-6xl font-bold text-white leading-tight",children:[(0,t.jsx)("span",{className:"text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-fuchsia-400 to-indigo-400",children:q}),(0,t.jsx)("br",{}),(0,t.jsx)("span",{className:"text-3xl lg:text-4xl text-slate-300",children:"Limited Drops"})]}),(0,t.jsxs)("p",{className:"text-xl text-slate-300 max-w-2xl leading-relaxed",children:["Exclusive limited-edition drops from ",q,". Each drop is unique - like NFT mints, only one release per design set. Get them before they're gone."]}),(0,t.jsxs)("div",{className:"flex flex-wrap gap-6 pt-4",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)(c.Zap,{className:"h-5 w-5 text-amber-400"}),(0,t.jsx)("span",{className:"text-lg font-bold text-white",children:Z.length}),(0,t.jsx)("span",{className:"text-slate-400",children:"Live"})]}),(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)(b.Clock,{className:"h-5 w-5 text-indigo-400"}),(0,t.jsx)("span",{className:"text-lg font-bold text-white",children:F.length}),(0,t.jsx)("span",{className:"text-slate-400",children:"Upcoming"})]}),(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsx)(p.TrendingUp,{className:"h-5 w-5 text-fuchsia-400"}),(0,t.jsx)("span",{className:"text-lg font-bold text-white",children:P.length}),(0,t.jsx)("span",{className:"text-slate-400",children:"Total Drops"})]})]})]}),(0,t.jsxs)("div",{className:"flex flex-col gap-3",children:[(0,t.jsxs)("button",{onClick:$,className:"inline-flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 transition-all hover:scale-105",children:[(0,t.jsx)(y.Share2,{className:"h-4 w-4"}),"Share Page"]}),(0,t.jsx)("button",{onClick:O,className:"inline-flex items-center gap-2 rounded-xl bg-white/5 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 transition-all",children:_?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(w.Check,{className:"h-4 w-4 text-emerald-400"}),"Copied!"]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(v.Copy,{className:"h-4 w-4"}),"Copy Link"]})}),z&&(0,t.jsxs)(s.default,{href:"/seller",className:"inline-flex items-center gap-2 rounded-xl bg-indigo-500/20 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-indigo-200 ring-1 ring-indigo-400/30 hover:bg-indigo-500/30 transition-all",children:[(0,t.jsx)(C.ExternalLink,{className:"h-4 w-4"}),"Manage Drops"]})]})]}),(0,t.jsx)("div",{className:"mt-8 flex gap-3 border-b border-white/10",children:["all","live","upcoming","ended"].map(e=>{let r="all"===e?P.length:"live"===e?Z.length:"upcoming"===e?F.length:B.length;return(0,t.jsxs)("button",{onClick:()=>M(e),className:`relative flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all capitalize ${L===e?"live"===e?"text-amber-300":"upcoming"===e?"text-indigo-300":"ended"===e?"text-slate-400":"text-white":"text-slate-400 hover:text-slate-300"}`,children:[L===e&&(0,t.jsx)("span",{className:`absolute bottom-0 left-0 right-0 h-0.5 ${"live"===e?"bg-gradient-to-r from-amber-400 to-fuchsia-400":"upcoming"===e?"bg-gradient-to-r from-indigo-400 to-blue-400":"ended"===e?"bg-slate-500":"bg-gradient-to-r from-white to-slate-400"}`}),"live"===e&&(0,t.jsx)(c.Zap,{className:"h-5 w-5"}),"upcoming"===e&&(0,t.jsx)(b.Clock,{className:"h-5 w-5"}),"ended"===e&&(0,t.jsx)(j.Calendar,{className:"h-5 w-5"}),"all"===e&&(0,t.jsx)(p.TrendingUp,{className:"h-5 w-5"}),e,r>0&&(0,t.jsx)("span",{className:`ml-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${L===e?"live"===e?"bg-amber-500/30 text-amber-200 ring-1 ring-amber-400/50":"upcoming"===e?"bg-indigo-500/30 text-indigo-200 ring-1 ring-indigo-400/50":"ended"===e?"bg-slate-500/30 text-slate-200 ring-1 ring-slate-400/50":"bg-white/20 text-white ring-1 ring-white/30":"bg-slate-700/50 text-slate-400"}`,children:r})]},e)})})]})]}),(0,t.jsx)("div",{className:"mx-auto max-w-7xl px-6 py-12",children:T?(0,t.jsx)("div",{className:"grid gap-6 md:grid-cols-2 lg:grid-cols-3",children:[...Array(6)].map((e,r)=>(0,t.jsx)(x.ListingSkeleton,{},r))}):G.length>0?(0,t.jsxs)(t.Fragment,{children:["all"===L&&Z.length>0&&(0,t.jsxs)("div",{className:"mb-12",children:[(0,t.jsxs)("div",{className:"mb-6 flex items-center gap-3",children:[(0,t.jsx)("div",{className:"h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"}),(0,t.jsxs)("h2",{className:"text-2xl font-bold text-white flex items-center gap-2",children:[(0,t.jsx)(c.Zap,{className:"h-6 w-6 text-amber-400"}),"Featured Live Drop"]}),(0,t.jsx)("div",{className:"h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"})]}),(0,t.jsx)(f,{listing:Z[0],onPurchase:I,disabled:Z[0]?.seller_id===m?.id||!!Z[0]?.purchased||(Z[0]?.stock_available??null)!==null&&(Z[0]?.stock_available??0)<=0||h<(Z[0]?.price_credits??0),walletBalance:h})]}),"all"===L&&Z.length>1||"all"!==L&&G.length>0?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("div",{className:"mb-6 flex items-center gap-3",children:[(0,t.jsx)("div",{className:"h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"}),(0,t.jsx)("h2",{className:"text-xl font-bold text-white",children:"all"===L?"All Drops":`${L.charAt(0).toUpperCase()+L.slice(1)} Drops`}),(0,t.jsx)("div",{className:"h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"})]}),(0,t.jsx)("div",{className:"grid gap-6 md:grid-cols-2 lg:grid-cols-3",children:("all"===L?Z.slice(1).concat(F,B):G).map(e=>{let r=e.seller_id===m?.id,a=e.purchased,s=null!==e.stock_available&&void 0!==e.stock_available&&e.stock_available<=0,i=e.is_drop&&e.dropInfo&&!e.dropInfo.canPurchase,n=r||!!a||s||i||h<e.price_credits;return(0,t.jsx)(g,{listing:e,onPurchase:I,disabled:n,walletBalance:h},e.id)})})]}):null]}):(0,t.jsx)("div",{className:"mt-16 rounded-3xl border border-dashed border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/30 p-16 text-center backdrop-blur-xl",children:(0,t.jsxs)("div",{className:"mx-auto max-w-md",children:[(0,t.jsxs)("div",{className:"relative mx-auto mb-8 h-32 w-32",children:[(0,t.jsx)("div",{className:"absolute inset-0 rounded-full bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20 animate-pulse blur-xl"}),(0,t.jsx)("div",{className:"absolute inset-4 rounded-full bg-gradient-to-br from-indigo-500/20 to-blue-500/20 animate-pulse blur-lg",style:{animationDelay:"0.5s"}}),(0,t.jsx)("div",{className:"absolute inset-0 flex items-center justify-center",children:(0,t.jsx)(k.Sparkles,{className:"h-16 w-16 text-slate-500/50"})})]}),(0,t.jsxs)("h4",{className:"text-2xl font-bold text-white mb-3",children:["No ","all"===L?"":L," drops"]}),(0,t.jsx)("p",{className:"text-lg text-slate-400 leading-relaxed",children:"all"===L?`${q} hasn't created any drops yet.`:`${q} doesn't have any ${L} drops at the moment.`})]})})})]})};async function P({params:e}){let{sellerId:t}=e instanceof Promise?await e:e;return{title:`Seller ${t} Drops | GALX`,description:`View drops by seller ${t}`,robots:{index:!0,follow:!0}}}var A=e.i(726829);async function T(){let e=await (0,A.generateSellerParams)();return(0,A.limitStaticParams)(e,20)}let E="auto";function L({params:e}){let{sellerId:a}=e instanceof Promise?(0,r.use)(e):e;return(0,t.jsx)(S,{sellerId:a})}e.s(["default",()=>L,"dynamic",0,E,"dynamicParams",0,!0,"revalidate",0,300],163947),e.i(163947),e.s(["default",()=>L,"dynamic",0,E,"dynamicParams",0,!0,"generateMetadata",()=>P,"generateStaticParams",()=>T,"revalidate",0,300],929578)}]);