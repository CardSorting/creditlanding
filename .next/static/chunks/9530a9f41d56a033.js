(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,233525,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"warnOnce",{enumerable:!0,get:function(){return i}});let i=e=>{}},818581,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"useMergedRef",{enumerable:!0,get:function(){return s}});let i=e.r(271645);function s(e,t){let r=(0,i.useRef)(null),s=(0,i.useRef)(null);return(0,i.useCallback)(i=>{if(null===i){let e=r.current;e&&(r.current=null,e());let t=s.current;t&&(s.current=null,t())}else e&&(r.current=a(e,i)),t&&(s.current=a(t,i))},[e,t])}function a(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let r=e(t);return"function"==typeof r?r:()=>e(null)}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},998183,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={assign:function(){return l},searchParamsToUrlQuery:function(){return a},urlQueryToSearchParams:function(){return o}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});function a(e){let t={};for(let[r,i]of e.entries()){let e=t[r];void 0===e?t[r]=i:Array.isArray(e)?e.push(i):t[r]=[e,i]}return t}function n(e){return"string"==typeof e?e:("number"!=typeof e||isNaN(e))&&"boolean"!=typeof e?"":String(e)}function o(e){let t=new URLSearchParams;for(let[r,i]of Object.entries(e))if(Array.isArray(i))for(let e of i)t.append(r,n(e));else t.set(r,n(i));return t}function l(e,...t){for(let r of t){for(let t of r.keys())e.delete(t);for(let[t,i]of r.entries())e.append(t,i)}return e}},195057,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={formatUrl:function(){return o},formatWithValidation:function(){return d},urlObjectKeys:function(){return l}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});let a=e.r(151836)._(e.r(998183)),n=/https?|ftp|gopher|file/;function o(e){let{auth:t,hostname:r}=e,i=e.protocol||"",s=e.pathname||"",o=e.hash||"",l=e.query||"",d=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?d=t+e.host:r&&(d=t+(~r.indexOf(":")?`[${r}]`:r),e.port&&(d+=":"+e.port)),l&&"object"==typeof l&&(l=String(a.urlQueryToSearchParams(l)));let c=e.search||l&&`?${l}`||"";return i&&!i.endsWith(":")&&(i+=":"),e.slashes||(!i||n.test(i))&&!1!==d?(d="//"+(d||""),s&&"/"!==s[0]&&(s="/"+s)):d||(d=""),o&&"#"!==o[0]&&(o="#"+o),c&&"?"!==c[0]&&(c="?"+c),s=s.replace(/[?#]/g,encodeURIComponent),c=c.replace("#","%23"),`${i}${d}${s}${c}${o}`}let l=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function d(e){return o(e)}},718967,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={DecodeError:function(){return x},MiddlewareNotFoundError:function(){return v},MissingStaticPage:function(){return w},NormalizeError:function(){return b},PageNotFoundError:function(){return y},SP:function(){return g},ST:function(){return f},WEB_VITALS:function(){return a},execOnce:function(){return n},getDisplayName:function(){return u},getLocationOrigin:function(){return d},getURL:function(){return c},isAbsoluteUrl:function(){return l},isResSent:function(){return m},loadGetInitialProps:function(){return p},normalizeRepeatedSlashes:function(){return h},stringifyError:function(){return j}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});let a=["CLS","FCP","FID","INP","LCP","TTFB"];function n(e){let t,r=!1;return(...i)=>(r||(r=!0,t=e(...i)),t)}let o=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,l=e=>o.test(e);function d(){let{protocol:e,hostname:t,port:r}=window.location;return`${e}//${t}${r?":"+r:""}`}function c(){let{href:e}=window.location,t=d();return e.substring(t.length)}function u(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function m(e){return e.finished||e.headersSent}function h(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function p(e,t){let r=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await p(t.Component,t.ctx)}:{};let i=await e.getInitialProps(t);if(r&&m(r))return i;if(!i)throw Object.defineProperty(Error(`"${u(e)}.getInitialProps()" should resolve to an object. But found "${i}" instead.`),"__NEXT_ERROR_CODE",{value:"E394",enumerable:!1,configurable:!0});return i}let g="undefined"!=typeof performance,f=g&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class x extends Error{}class b extends Error{}class y extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class w extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class v extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function j(e){return JSON.stringify({message:e.message,stack:e.stack})}},573668,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"isLocalURL",{enumerable:!0,get:function(){return a}});let i=e.r(718967),s=e.r(652817);function a(e){if(!(0,i.isAbsoluteUrl)(e))return!0;try{let t=(0,i.getLocationOrigin)(),r=new URL(e,t);return r.origin===t&&(0,s.hasBasePath)(r.pathname)}catch(e){return!1}}},284508,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"errorOnce",{enumerable:!0,get:function(){return i}});let i=e=>{}},522016,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={default:function(){return x},useLinkStatus:function(){return y}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});let a=e.r(151836),n=e.r(843476),o=a._(e.r(271645)),l=e.r(195057),d=e.r(8372),c=e.r(818581),u=e.r(718967),m=e.r(405550);e.r(233525);let h=e.r(91949),p=e.r(573668),g=e.r(509396);function f(e){return"string"==typeof e?e:(0,l.formatUrl)(e)}function x(t){var r;let i,s,a,[l,x]=(0,o.useOptimistic)(h.IDLE_LINK_STATUS),y=(0,o.useRef)(null),{href:w,as:v,children:j,prefetch:k=null,passHref:N,replace:C,shallow:S,scroll:A,onClick:P,onMouseEnter:T,onTouchStart:E,legacyBehavior:R=!1,onNavigate:M,ref:I,unstable_dynamicOnHover:L,...O}=t;i=j,R&&("string"==typeof i||"number"==typeof i)&&(i=(0,n.jsx)("a",{children:i}));let $=o.default.useContext(d.AppRouterContext),F=!1!==k,B=!1!==k?null===(r=k)||"auto"===r?g.FetchStrategy.PPR:g.FetchStrategy.Full:g.FetchStrategy.PPR,{href:U,as:D}=o.default.useMemo(()=>{let e=f(w);return{href:e,as:v?f(v):e}},[w,v]);if(R){if(i?.$$typeof===Symbol.for("react.lazy"))throw Object.defineProperty(Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag."),"__NEXT_ERROR_CODE",{value:"E863",enumerable:!1,configurable:!0});s=o.default.Children.only(i)}let _=R?s&&"object"==typeof s&&s.ref:I,z=o.default.useCallback(e=>(null!==$&&(y.current=(0,h.mountLinkInstance)(e,U,$,B,F,x)),()=>{y.current&&((0,h.unmountLinkForCurrentNavigation)(y.current),y.current=null),(0,h.unmountPrefetchableInstance)(e)}),[F,U,$,B,x]),G={ref:(0,c.useMergedRef)(z,_),onClick(t){R||"function"!=typeof P||P(t),R&&s.props&&"function"==typeof s.props.onClick&&s.props.onClick(t),!$||t.defaultPrevented||function(t,r,i,s,a,n,l){if("undefined"!=typeof window){let d,{nodeName:c}=t.currentTarget;if("A"===c.toUpperCase()&&((d=t.currentTarget.getAttribute("target"))&&"_self"!==d||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,p.isLocalURL)(r)){a&&(t.preventDefault(),location.replace(r));return}if(t.preventDefault(),l){let e=!1;if(l({preventDefault:()=>{e=!0}}),e)return}let{dispatchNavigateAction:u}=e.r(699781);o.default.startTransition(()=>{u(i||r,a?"replace":"push",n??!0,s.current)})}}(t,U,D,y,C,A,M)},onMouseEnter(e){R||"function"!=typeof T||T(e),R&&s.props&&"function"==typeof s.props.onMouseEnter&&s.props.onMouseEnter(e),$&&F&&(0,h.onNavigationIntent)(e.currentTarget,!0===L)},onTouchStart:function(e){R||"function"!=typeof E||E(e),R&&s.props&&"function"==typeof s.props.onTouchStart&&s.props.onTouchStart(e),$&&F&&(0,h.onNavigationIntent)(e.currentTarget,!0===L)}};return(0,u.isAbsoluteUrl)(D)?G.href=D:R&&!N&&("a"!==s.type||"href"in s.props)||(G.href=(0,m.addBasePath)(D)),a=R?o.default.cloneElement(s,G):(0,n.jsx)("a",{...O,...G,children:i}),(0,n.jsx)(b.Provider,{value:l,children:a})}e.r(284508);let b=(0,o.createContext)(h.IDLE_LINK_STATUS),y=()=>(0,o.useContext)(b);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},286536,e=>{"use strict";let t=(0,e.i(475254).default)("eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);e.s(["Eye",()=>t],286536)},284614,e=>{"use strict";let t=(0,e.i(475254).default)("user",[["path",{d:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",key:"975kel"}],["circle",{cx:"12",cy:"7",r:"4",key:"17ys0d"}]]);e.s(["User",()=>t],284614)},88081,e=>{"use strict";let t=(0,e.i(475254).default)("hash",[["line",{x1:"4",x2:"20",y1:"9",y2:"9",key:"4lhtct"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15",key:"vyu0kd"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21",key:"1ggp8o"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21",key:"weycgp"}]]);e.s(["Hash",()=>t],88081)},694351,e=>{"use strict";let t=(0,e.i(475254).default)("house",[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",key:"5wwlr5"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",key:"r6nss1"}]]);e.s(["Home",()=>t],694351)},662031,e=>{"use strict";let t=(0,e.i(475254).default)("share-2",[["circle",{cx:"18",cy:"5",r:"3",key:"gq8acd"}],["circle",{cx:"6",cy:"12",r:"3",key:"w7nqdw"}],["circle",{cx:"18",cy:"19",r:"3",key:"1xt0gg"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49",key:"47mynk"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49",key:"1n3mei"}]]);e.s(["Share2",()=>t],662031)},643531,e=>{"use strict";let t=(0,e.i(475254).default)("check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);e.s(["Check",()=>t],643531)},475254,e=>{"use strict";var t=e.i(271645);let r=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,r)=>r?r.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)},i=(...e)=>e.filter((e,t,r)=>!!e&&""!==e.trim()&&r.indexOf(e)===t).join(" ").trim();var s={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let a=(0,t.forwardRef)(({color:e="currentColor",size:r=24,strokeWidth:a=2,absoluteStrokeWidth:n,className:o="",children:l,iconNode:d,...c},u)=>(0,t.createElement)("svg",{ref:u,...s,width:r,height:r,stroke:e,strokeWidth:n?24*Number(a)/Number(r):a,className:i("lucide",o),...!l&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0})(c)&&{"aria-hidden":"true"},...c},[...d.map(([e,r])=>(0,t.createElement)(e,r)),...Array.isArray(l)?l:[l]])),n=(e,s)=>{let n=(0,t.forwardRef)(({className:n,...o},l)=>(0,t.createElement)(a,{ref:l,iconNode:s,className:i(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,n),...o}));return n.displayName=r(e),n};e.s(["default",()=>n],475254)},871689,e=>{"use strict";let t=(0,e.i(475254).default)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);e.s(["ArrowLeft",()=>t],871689)},503116,e=>{"use strict";let t=(0,e.i(475254).default)("clock",[["path",{d:"M12 6v6l4 2",key:"mmk7yg"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);e.s(["Clock",()=>t],503116)},174886,e=>{"use strict";let t=(0,e.i(475254).default)("copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);e.s(["Copy",()=>t],174886)},463059,e=>{"use strict";let t=(0,e.i(475254).default)("chevron-right",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);e.s(["ChevronRight",()=>t],463059)},751975,e=>{"use strict";let t=(0,e.i(475254).default)("tag",[["path",{d:"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",key:"vktsd0"}],["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor",key:"kqv944"}]]);e.s(["Tag",()=>t],751975)},686311,e=>{"use strict";let t=(0,e.i(475254).default)("message-square",[["path",{d:"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",key:"18887p"}]]);e.s(["MessageSquare",()=>t],686311)},303281,e=>{"use strict";let t=(0,e.i(475254).default)("printer",[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]]);e.s(["Printer",()=>t],303281)},94079,130079,787054,571930,92287,e=>{"use strict";var t=e.i(475254);let r=(0,t.default)("book-open-check",[["path",{d:"M12 21V7",key:"gj6g52"}],["path",{d:"m16 12 2 2 4-4",key:"mdajum"}],["path",{d:"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3",key:"8arnkb"}]]);e.s(["BookOpenCheck",()=>r],94079);var i=e.i(818279);let s=[{id:"1",title:"Design specs for flawless decals",slug:"design-specs-flawless-decals",description:"Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.",content:`# Design Specs for Flawless Decals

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
- Follow issuer guidelines`,category:"getting-started",tags:["templates","design","getting-started","compatibility"],author:"GALX Team",createdAt:"2024-01-09T00:00:00Z",updatedAt:"2024-01-15T00:00:00Z",lastModified:"2024-01-15T00:00:00Z",viewCount:1100,featured:!1,published:!0,readingTime:4,relatedArticles:["1","5"]}],a=[{id:"getting-started",name:"Getting Started",description:"Set up your account, secure access, and publish your first drop with confidence.",icon:"rocket",color:"#6366f1",articleCount:2,order:1},{id:"design-quality",name:"Design & Quality",description:"Everything you need for studio-grade prints and fewer reworks.",icon:"sparkles",color:"#8b5cf6",articleCount:2,order:2},{id:"earnings",name:"Marketplace & Royalties",description:"Sell, remix, and get paid without managing fulfillment.",icon:"coins",color:"#ec4899",articleCount:1,order:3},{id:"fulfillment",name:"Shipping & Fulfillment",description:"Production, packaging, and delivery expectations by region.",icon:"truck",color:"#f59e0b",articleCount:1,order:4},{id:"support",name:"Troubleshooting",description:"Diagnose issues quickly and keep your drops on schedule.",icon:"bug",color:"#ef4444",articleCount:1,order:5}];function n(e){if(!e)return!1;let t=e.message?.toLowerCase()||"",r=String(e).toLowerCase();return t.includes("failed to fetch")||t.includes("network error")||t.includes("networkerror")||t.includes("connection")||r.includes("failed to fetch")||r.includes("network error")||e instanceof TypeError}let o=async(e,t)=>{let r=new URLSearchParams;e&&r.append("category",e),void 0!==t&&r.append("featured",t.toString());let s=r.toString(),a=`/api/knowledge-base/articles${s?`?${s}`:""}`;return(await (0,i.apiGet)(a,{skipAuth:!0})).data||[]},l=async e=>{try{return(await (0,i.apiGet)(`/api/knowledge-base/articles/${e}`,{skipAuth:!0})).data||null}catch(t){if(console.warn("Failed to fetch article from API, trying fallback data:",t),n(t)){let t=s.find(t=>t.id===e||t.slug===e);return t&&t.published?t:null}return null}},d=async(e,t=3)=>{try{return(await (0,i.apiGet)(`/api/knowledge-base/articles/${e}/related?limit=${t}`,{skipAuth:!0})).data||[]}catch(r){if(console.warn("Failed to fetch related articles from API, using fallback data:",r),n(r)){let r=s.find(t=>t.id===e);if(r&&r.relatedArticles){let i=s.filter(t=>r.relatedArticles?.includes(t.id)&&t.published&&t.id!==e).slice(0,t);if(i.length<t){let a=s.filter(t=>t.category===r.category&&t.published&&t.id!==e&&!r.relatedArticles?.includes(t.id)).slice(0,t-i.length);i.push(...a)}return i}}return[]}},c=async()=>{try{return(await (0,i.apiGet)("/api/knowledge-base/categories",{skipAuth:!0})).data||[]}catch(e){if(console.warn("Failed to fetch categories from API, using fallback data:",e),n(e))return a;return[]}},u=async(e,t=20)=>{if(!e.trim())return[];try{return(await (0,i.apiGet)(`/api/knowledge-base/search?q=${encodeURIComponent(e)}&limit=${t}`,{skipAuth:!0})).data||[]}catch(r){if(console.warn("Failed to search articles from API, using fallback search:",r),n(r)){let r=e.toLowerCase().split(/\s+/),i=[];for(let e of s){if(!e.published)continue;let t=0,s=[];for(let i of r){if(e.title.toLowerCase().includes(i)&&(t+=10,s.push(e.title)),e.description.toLowerCase().includes(i)){t+=5;let r=e.description.match(RegExp(`.{0,50}${i}.{0,50}`,"i"));r&&s.push(r[0])}e.tags.some(e=>e.toLowerCase().includes(i))&&(t+=3),e.category.toLowerCase().includes(i)&&(t+=1)}t>0&&i.push({article:e,relevance:t,highlights:[...new Set(s)].slice(0,3)})}return i.sort((e,t)=>t.relevance-e.relevance),i.slice(0,t)}return[]}},m=async(e=4)=>{try{return(await (0,i.apiGet)(`/api/knowledge-base/articles/popular?limit=${e}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to fetch popular articles from API, using fallback data:",t),n(t))return s.filter(e=>e.published).sort((e,t)=>t.viewCount-e.viewCount).slice(0,e);return[]}};e.s(["getArticle",0,l,"getArticles",0,o,"getCategories",0,c,"getPopularArticles",0,m,"getRelatedArticles",0,d,"searchArticles",0,u],130079);let h="kb_bookmarks",p="kb_feedback",g="kb_recent_searches",f="kb_reading_progress",x="kb_recently_viewed",b=()=>{try{let e=localStorage.getItem(h);return e?JSON.parse(e):[]}catch{return[]}},y=e=>{let t=b();t.find(t=>t.articleId===e.id)||(t.unshift({articleId:e.id,articleTitle:e.title,articleSlug:e.slug,category:e.category,bookmarkedAt:new Date().toISOString()}),localStorage.setItem(h,JSON.stringify(t)))},w=e=>{let t=b().filter(t=>t.articleId!==e);localStorage.setItem(h,JSON.stringify(t))},v=e=>b().some(t=>t.articleId===e),j=()=>{try{let e=localStorage.getItem(p);return e?JSON.parse(e):[]}catch{return[]}},k=(e=10)=>{try{let t=localStorage.getItem(g);return(t?JSON.parse(t):[]).slice(0,e)}catch{return[]}},N=(e=5)=>{try{let t=localStorage.getItem(x);return(t?JSON.parse(t):[]).slice(0,e)}catch{return[]}};e.s(["addBookmark",0,y,"addRecentSearch",0,e=>{if(!e.trim())return;let t=k(20),r=e.trim().toLowerCase(),i=t.filter(e=>e.toLowerCase()!==r);i.unshift(r),localStorage.setItem(g,JSON.stringify(i.slice(0,20)))},"addRecentlyViewed",0,e=>{try{let t=N(20),r={articleId:e.id,articleTitle:e.title,articleSlug:e.slug,category:e.category,viewedAt:new Date().toISOString()},i=t.filter(t=>t.articleId!==e.id);i.unshift(r),localStorage.setItem(x,JSON.stringify(i.slice(0,20)))}catch{}},"clearRecentSearches",0,()=>{localStorage.removeItem(g)},"clearRecentlyViewed",0,()=>{localStorage.removeItem(x)},"generateSearchSuggestions",0,(e,t,r=5)=>{if(!e.trim())return[];let i=e.toLowerCase(),s=new Set;for(let e of t){if(e.title.toLowerCase().includes(i)){for(let t of e.title.split(/\s+/))if(t.toLowerCase().startsWith(i)&&t.length>i.length&&(s.add(t),s.size>=r))break}if(s.size>=r)break}if(s.size<r)for(let e of t){for(let t of e.tags)if(t.toLowerCase().includes(i)&&!s.has(t)&&(s.add(t),s.size>=r))break;if(s.size>=r)break}return Array.from(s).slice(0,r)},"getArticleFeedback",0,e=>j().find(t=>t.articleId===e)||null,"getBookmarks",0,b,"getFeedback",0,j,"getRecentSearches",0,k,"getRecentlyViewed",0,N,"isBookmarked",0,v,"removeBookmark",0,w,"saveReadingProgress",0,(e,t)=>{try{let r=localStorage.getItem(f),i=r?JSON.parse(r):{};i[e]={progress:Math.min(100,Math.max(0,t)),lastReadAt:new Date().toISOString()},localStorage.setItem(f,JSON.stringify(i))}catch{}},"submitFeedback",0,(e,t,r)=>{let i=j(),s=i.findIndex(t=>t.articleId===e),a={articleId:e,helpful:t,timestamp:new Date().toISOString(),comment:r};s>=0?i[s]=a:i.push(a),localStorage.setItem(p,JSON.stringify(i))}],787054);var C=e.i(843476),S=e.i(271645);let A=(0,t.default)("bookmark",[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z",key:"1fy3hk"}]]);e.s(["Bookmark",()=>A],571930);let P=(0,t.default)("bookmark-check",[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z",key:"169p4p"}],["path",{d:"m9 10 2 2 4-4",key:"1gnqz4"}]]);function T({article:e,className:t="",variant:r="icon"}){let[i,s]=(0,S.useState)(!1);(0,S.useEffect)(()=>{s(v(e.id))},[e.id]);let a=()=>{i?(w(e.id),s(!1)):(y(e),s(!0))};return"button"===r?(0,C.jsx)("button",{onClick:a,className:`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${i?"bg-amber-500/20 text-amber-200 border-2 border-amber-400/40":"bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-white/20"} ${t}`,"aria-label":i?"Remove bookmark":"Bookmark article",children:i?(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)(P,{className:"h-4 w-4"}),(0,C.jsx)("span",{children:"Saved"})]}):(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)(A,{className:"h-4 w-4"}),(0,C.jsx)("span",{children:"Save"})]})}):(0,C.jsx)("button",{onClick:a,className:`p-2 rounded-lg transition ${i?"bg-amber-500/20 text-amber-300 hover:bg-amber-500/30":"bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"} ${t}`,"aria-label":i?"Remove bookmark":"Bookmark article",children:i?(0,C.jsx)(P,{className:"h-5 w-5"}):(0,C.jsx)(A,{className:"h-5 w-5"})})}e.s(["BookmarkButton",()=>T],92287)},246945,e=>{"use strict";var t=e.i(843476),r=e.i(271645),i=e.i(522016),s=e.i(871689),a=e.i(503116),n=e.i(286536),o=e.i(751975),l=e.i(284614),d=e.i(94079),c=e.i(662031),u=e.i(174886),m=e.i(643531),h=e.i(303281),p=e.i(130079);function g({content:e,className:i=""}){let s=(0,r.useMemo)(()=>{let r=e.split("\n"),i=[],s=null,a=[],n=[],o=!1,l="",d=()=>{if(a.length>0){let e="ol"===s?"ol":"ul";i.push((0,t.jsx)(e,{className:`mb-4 space-y-2 ${"ul"===s?"list-disc list-inside":"list-decimal list-inside"} text-slate-300`,children:a},`list-${i.length}`)),a=[],s=null}},c=()=>{if(n.length>0){let e=n.join("\n");i.push((0,t.jsx)(x,{code:e,language:l},`code-${i.length}`)),n=[],o=!1,l=""}};return r.forEach((e,r)=>{if(e.startsWith("```"))return void(o?c():(d(),l=e.substring(3).trim(),o=!0));if(o)return void n.push(e);c();let u=e.trim();if(u.startsWith("# ")){d(),i.push((0,t.jsx)("h1",{id:y(u.substring(2)),className:"text-3xl font-semibold mt-8 mb-4 text-white",style:{scrollMarginTop:"5rem"},children:b(u.substring(2))},`h1-${r}`));return}if(u.startsWith("## ")){d(),i.push((0,t.jsx)("h2",{id:y(u.substring(3)),className:"text-2xl font-semibold mt-6 mb-3 text-white",style:{scrollMarginTop:"5rem"},children:b(u.substring(3))},`h2-${r}`));return}if(u.startsWith("### ")){d(),i.push((0,t.jsx)("h3",{id:y(u.substring(4)),className:"text-xl font-semibold mt-4 mb-2 text-white",style:{scrollMarginTop:"5rem"},children:b(u.substring(4))},`h3-${r}`));return}if(u.startsWith("- ")||u.startsWith("* ")){d(),s||(s="ul"),a.push((0,t.jsx)("li",{className:"ml-4",children:b(u.substring(2))},`li-${r}`));return}if(/^\d+\.\s/.test(u)){d(),s||(s="ol");let e=u.match(/^\d+\.\s(.+)$/);e&&a.push((0,t.jsx)("li",{className:"ml-4",children:b(e[1])},`li-${r}`));return}""===u?d():(d(),i.push((0,t.jsx)("p",{className:"mb-4 text-slate-300 leading-relaxed",children:b(u)},`p-${r}`)))}),d(),c(),i},[e]);return(0,t.jsx)("div",{className:`markdown-content ${i}`,children:s})}function f({code:e}){let[i,s]=(0,r.useState)(!1),[a,n]=(0,r.useState)(!1),o=async t=>{t.stopPropagation();try{await navigator.clipboard.writeText(e),s(!0),setTimeout(()=>s(!1),2e3)}catch(e){console.error("Failed to copy code:",e)}};return(0,t.jsxs)("code",{className:"group relative rounded bg-white/10 px-2 py-1 text-sm text-indigo-300 font-mono inline-block",onMouseEnter:()=>n(!0),onMouseLeave:()=>{n(!1),s(!1)},children:[e,a&&(0,t.jsx)("button",{onClick:o,className:"absolute -top-6 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 text-xs font-medium text-slate-300 hover:text-white transition-all opacity-0 group-hover:opacity-100 pointer-events-auto border border-white/10 shadow-lg backdrop-blur-sm","aria-label":"Copy code",children:i?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(m.Check,{className:"h-3 w-3 text-emerald-400"}),(0,t.jsx)("span",{className:"text-emerald-400",children:"Copied!"})]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(u.Copy,{className:"h-3 w-3"}),(0,t.jsx)("span",{children:"Copy"})]})})]})}function x({code:e,language:i}){let[s,a]=(0,r.useState)(!1),n=async()=>{try{await navigator.clipboard.writeText(e),a(!0),setTimeout(()=>a(!1),2e3)}catch(e){console.error("Failed to copy code:",e)}};return(0,t.jsxs)("div",{className:"group relative mb-4 rounded-lg bg-slate-800/60 border border-white/10 overflow-hidden",children:[i&&(0,t.jsxs)("div",{className:"flex items-center justify-between px-4 py-2 bg-slate-900/60 border-b border-white/10",children:[(0,t.jsx)("span",{className:"text-xs font-semibold text-slate-400 uppercase tracking-wider",children:i}),(0,t.jsx)("button",{onClick:n,className:"flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors","aria-label":"Copy code",children:s?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(m.Check,{className:"h-3.5 w-3.5 text-emerald-400"}),(0,t.jsx)("span",{className:"text-emerald-400",children:"Copied!"})]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(u.Copy,{className:"h-3.5 w-3.5"}),(0,t.jsx)("span",{children:"Copy"})]})})]}),(0,t.jsx)("pre",{className:"p-4 overflow-x-auto",children:(0,t.jsx)("code",{className:"text-sm text-slate-200 font-mono whitespace-pre",children:e})}),!i&&(0,t.jsx)("button",{onClick:n,className:"absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900/80 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm border border-white/10","aria-label":"Copy code",children:s?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(m.Check,{className:"h-3.5 w-3.5 text-emerald-400"}),(0,t.jsx)("span",{className:"text-emerald-400",children:"Copied!"})]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(u.Copy,{className:"h-3.5 w-3.5"}),(0,t.jsx)("span",{children:"Copy"})]})})]})}function b(e){let r=[],i=0,s=0,a=[];return[{regex:/\*\*(.+?)\*\*/g,render:e=>(0,t.jsx)("strong",{className:"font-semibold text-white",children:e},`strong-${i++}`)},{regex:/\*(.+?)\*/g,render:e=>(0,t.jsx)("em",{className:"italic",children:e},`em-${i++}`)},{regex:/`([^`]+)`/g,render:e=>(0,t.jsx)(f,{code:e},`code-${i++}`)},{regex:/\[([^\]]+)\]\(([^)]+)\)/g,render:(e,r,s)=>(0,t.jsx)("a",{href:s,target:"_blank",rel:"noopener noreferrer",className:"text-indigo-400 hover:text-indigo-300 underline transition",children:r},`link-${i++}`)}].forEach(({regex:t,render:r})=>{let i;for(t.lastIndex=0;null!==(i=t.exec(e));)a.push({index:i.index,length:i[0].length,render:()=>{if(i[0].startsWith("[")){let e=i[0].match(/\[([^\]]+)\]\(([^)]+)\)/);if(e)return r(e[0],e[1],e[2])}return i[0].startsWith("**")||i[0].startsWith("*")&&!i[0].startsWith("**")||i[0].startsWith("`"),r(i[1])}})}),a.sort((e,t)=>e.index-t.index),a.forEach(t=>{t.index>s&&r.push(e.substring(s,t.index)),r.push(t.render()),s=t.index+t.length}),s<e.length&&r.push(e.substring(s)),r.length>0?r:e}function y(e){return e.toLowerCase().replace(/[^\w\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-").trim()}var w=e.i(88081);function v({content:e,className:i=""}){let[s,a]=(0,r.useState)([]),[n,o]=(0,r.useState)("");return((0,r.useEffect)(()=>{let t=e.split("\n"),r=[];t.forEach(e=>{let t=e.trim();t.startsWith("# ")?r.push({id:j(t.substring(2)),text:t.substring(2),level:1}):t.startsWith("## ")?r.push({id:j(t.substring(3)),text:t.substring(3),level:2}):t.startsWith("### ")&&r.push({id:j(t.substring(4)),text:t.substring(4),level:3})}),a(r)},[e]),(0,r.useEffect)(()=>{if(0===s.length)return;let e=new IntersectionObserver(e=>{e.forEach(e=>{e.isIntersecting&&o(e.target.id)})},{rootMargin:"-20% 0px -70% 0px",threshold:0});return s.forEach(t=>{let r=document.getElementById(t.id);r&&e.observe(r)}),()=>{s.forEach(t=>{let r=document.getElementById(t.id);r&&e.unobserve(r)})}},[s]),0===s.length)?null:(0,t.jsxs)("nav",{className:`toc ${i}`,"aria-label":"Table of contents",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2.5 mb-6 pb-4 border-b border-white/10",children:[(0,t.jsx)("div",{className:"rounded-lg bg-indigo-500/20 p-1.5 border border-indigo-400/30",children:(0,t.jsx)(w.Hash,{className:"h-4 w-4 text-indigo-300"})}),(0,t.jsx)("h3",{className:"text-sm font-bold text-white uppercase tracking-wider",children:"Contents"})]}),(0,t.jsx)("ul",{className:"space-y-1.5",children:s.map(e=>(0,t.jsx)("li",{children:(0,t.jsx)("button",{onClick:()=>(e=>{let t=document.getElementById(e);if(t){let e=t.getBoundingClientRect().top+window.pageYOffset-100;window.scrollTo({top:e,behavior:"smooth"})}})(e.id),className:`group w-full text-left text-sm transition-all rounded-lg px-3 py-2 -ml-3 ${n===e.id?"text-indigo-200 font-semibold bg-indigo-500/20 border-l-2 border-indigo-400":"text-slate-400 hover:text-slate-200 hover:bg-white/5"}`,style:{paddingLeft:`${(e.level-1)*.75+.75}rem`},children:(0,t.jsxs)("span",{className:"flex items-center gap-2",children:[1===e.level&&(0,t.jsx)("span",{className:`w-1.5 h-1.5 rounded-full ${n===e.id?"bg-indigo-400":"bg-slate-500 group-hover:bg-slate-400"} transition-colors`}),e.text]})})},e.id))})]})}function j(e){return e.toLowerCase().replace(/[^\w\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-").trim()}var k=e.i(463059),N=e.i(694351);function C({items:e,className:r=""}){return(0,t.jsx)("nav",{"aria-label":"Breadcrumb",className:r,children:(0,t.jsxs)("ol",{className:"flex items-center gap-2 text-sm text-slate-400",itemScope:!0,itemType:"https://schema.org/BreadcrumbList",children:[(0,t.jsxs)("li",{itemProp:"itemListElement",itemScope:!0,itemType:"https://schema.org/ListItem",children:[(0,t.jsxs)(i.default,{href:"/",className:"flex items-center gap-1 hover:text-slate-200 transition",itemProp:"item",children:[(0,t.jsx)(N.Home,{className:"h-4 w-4"}),(0,t.jsx)("span",{itemProp:"name",children:"Home"})]}),(0,t.jsx)("meta",{itemProp:"position",content:"1"})]}),e.map((e,r)=>(0,t.jsxs)("li",{className:"flex items-center gap-2",itemProp:"itemListElement",itemScope:!0,itemType:"https://schema.org/ListItem",children:[(0,t.jsx)(k.ChevronRight,{className:"h-4 w-4 text-slate-500"}),e.href?(0,t.jsx)(i.default,{href:e.href,className:"hover:text-slate-200 transition",itemProp:"item",children:(0,t.jsx)("span",{itemProp:"name",children:e.label})}):(0,t.jsx)("span",{className:"text-slate-200",itemProp:"name",children:e.label}),(0,t.jsx)("meta",{itemProp:"position",content:(r+2).toString()})]},r))]})})}var S=e.i(787054);function A({articleId:e,className:i=""}){let[s,a]=(0,r.useState)(0);return((0,r.useEffect)(()=>{let t=()=>{let t=window.innerHeight,r=document.documentElement.scrollHeight,i=window.pageYOffset||document.documentElement.scrollTop,s=r-t,n=s>0?Math.min(100,Math.round(i/s*100)):0;a(n),n%5==0&&(0,S.saveReadingProgress)(e,n)};return t(),window.addEventListener("scroll",t,{passive:!0}),()=>{window.removeEventListener("scroll",t)}},[e]),0===s)?null:(0,t.jsx)("div",{className:`fixed top-0 left-0 right-0 h-1 bg-slate-900/80 z-50 ${i}`,children:(0,t.jsx)("div",{className:"h-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 transition-all duration-150 ease-out",style:{width:`${s}%`}})})}var P=e.i(475254);let T=(0,P.default)("thumbs-up",[["path",{d:"M7 10v12",key:"1qc93n"}],["path",{d:"M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z",key:"emmmcr"}]]),E=(0,P.default)("thumbs-down",[["path",{d:"M17 14V2",key:"8ymqnk"}],["path",{d:"M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z",key:"m61m77"}]]);var R=e.i(686311);function M({articleId:e,className:i=""}){let[s,a]=(0,r.useState)(null),[n,o]=(0,r.useState)(!1),[l,d]=(0,r.useState)(""),[c,u]=(0,r.useState)(!1);(0,r.useEffect)(()=>{let t=(0,S.getArticleFeedback)(e);t&&(a(t),u(!0))},[e]);let h=t=>{c&&s?.helpful===t?(a({...s,helpful:t}),(0,S.submitFeedback)(e,t,l||void 0)):(a({articleId:e,helpful:t,timestamp:new Date().toISOString()}),(0,S.submitFeedback)(e,t),u(!0),!1===t&&o(!0))};return c&&s?.helpful!==!1?(0,t.jsx)("div",{className:`rounded-xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-6 ${i}`,children:(0,t.jsxs)("div",{className:"flex items-center gap-3",children:[(0,t.jsx)("div",{className:"rounded-lg bg-emerald-500/20 p-2 border border-emerald-400/30",children:(0,t.jsx)(m.Check,{className:"h-5 w-5 text-emerald-300"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("p",{className:"text-sm font-semibold text-white",children:"Thank you for your feedback!"}),(0,t.jsx)("p",{className:"text-xs text-slate-400 mt-0.5",children:"Your input helps us improve our articles."})]})]})}):(0,t.jsxs)("div",{className:`rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 ${i}`,children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 mb-4",children:[(0,t.jsx)(R.MessageSquare,{className:"h-4 w-4 text-slate-400"}),(0,t.jsx)("h3",{className:"text-sm font-semibold text-white",children:"Was this article helpful?"})]}),(0,t.jsxs)("div",{className:"flex items-center gap-3 mb-4",children:[(0,t.jsxs)("button",{onClick:()=>h(!0),className:`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${s?.helpful===!0?"bg-emerald-500/20 text-emerald-200 border-2 border-emerald-400/40":"bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-white/20"}`,children:[(0,t.jsx)(T,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-sm font-medium",children:"Yes"})]}),(0,t.jsxs)("button",{onClick:()=>h(!1),className:`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${s?.helpful===!1?"bg-red-500/20 text-red-200 border-2 border-red-400/40":"bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-white/20"}`,children:[(0,t.jsx)(E,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-sm font-medium",children:"No"})]})]}),n&&(0,t.jsxs)("div",{className:"mt-4 pt-4 border-t border-white/10",children:[(0,t.jsx)("label",{className:"block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider",children:"What can we improve? (Optional)"}),(0,t.jsx)("textarea",{value:l,onChange:e=>d(e.target.value),placeholder:"Tell us what we can do better...",className:"w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 transition resize-none",rows:3}),(0,t.jsxs)("div",{className:"flex items-center justify-end gap-2 mt-3",children:[(0,t.jsx)("button",{onClick:()=>{o(!1),d("")},className:"px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition",children:"Cancel"}),(0,t.jsx)("button",{onClick:()=>{s&&((0,S.submitFeedback)(e,s.helpful,l),o(!1))},className:"px-4 py-2 rounded-lg bg-indigo-500/20 text-indigo-200 text-sm font-semibold ring-1 ring-indigo-400/30 hover:bg-indigo-500/30 transition",children:"Submit"})]})]})]})}var I=e.i(92287);function L({article:e,className:r=""}){let i=(0,S.getArticleFeedback)(e.id),s=(0,S.getFeedback)(),a=s.filter(e=>!0===e.helpful).length,o=s.filter(e=>!1===e.helpful).length;return(0,t.jsxs)("div",{className:`flex items-center gap-4 flex-wrap ${r}`,children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10",children:[(0,t.jsx)(n.Eye,{className:"h-3.5 w-3.5 text-indigo-300"}),(0,t.jsxs)("span",{className:"text-xs font-medium text-slate-300",children:[e.viewCount.toLocaleString()," views"]})]}),i&&(0,t.jsx)(t.Fragment,{children:i.helpful?(0,t.jsxs)("div",{className:"flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/30",children:[(0,t.jsx)(T,{className:"h-3.5 w-3.5 text-emerald-300"}),(0,t.jsx)("span",{className:"text-xs font-medium text-emerald-200",children:a>0?`${a} helpful`:"Helpful"})]}):(0,t.jsxs)("div",{className:"flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-400/30",children:[(0,t.jsx)(E,{className:"h-3.5 w-3.5 text-red-300"}),(0,t.jsx)("span",{className:"text-xs font-medium text-red-200",children:"Needs improvement"})]})}),a>0&&(0,t.jsxs)("div",{className:"flex items-center gap-1.5 text-xs text-slate-400",children:[(0,t.jsx)(R.MessageSquare,{className:"h-3.5 w-3.5"}),(0,t.jsxs)("span",{children:[a+o," feedback"]})]})]})}function O({id:e}={}){let f=e||new URLSearchParams(window.location.search).get("id")||"",[x,b]=(0,r.useState)(null),[y,w]=(0,r.useState)([]),[j,k]=(0,r.useState)(!0),[N,P]=(0,r.useState)(!1);(0,r.useEffect)(()=>{f&&(async()=>{k(!0);try{let e=await (0,p.getArticle)(f);if(e){b(e);let t=await (0,p.getRelatedArticles)(e.id);w(t),(0,S.addRecentlyViewed)({id:e.id,title:e.title,slug:e.slug,category:e.category}),document.title=`${e.title} | GALX Knowledge Base`,T(e)}}catch(e){console.error("Failed to load article:",e)}finally{k(!1)}})()},[f]);let T=e=>{let t=(e,t)=>{let r=document.querySelector(`meta[name="${e}"]`);r||((r=document.createElement("meta")).name=e,document.head.appendChild(r)),r.content=t},r=(e,t)=>{let r=document.querySelector(`meta[property="${e}"]`);r||((r=document.createElement("meta")).setAttribute("property",e),document.head.appendChild(r)),r.content=t};t("description",e.description),t("keywords",e.tags.join(", ")),r("og:title",e.title),r("og:description",e.description),r("og:type","article"),r("article:published_time",e.createdAt),r("article:modified_time",e.updatedAt),r("article:author",e.author),e.tags.forEach(e=>{r("article:tag",e)})},E=async()=>{let e=window.location.href;if(navigator.share)try{await navigator.share({title:x?.title||"",text:x?.description||"",url:e})}catch(t){R(e)}else R(e)},R=e=>{navigator.clipboard.writeText(e).then(()=>{P(!0),setTimeout(()=>P(!1),2e3)})};if(j)return(0,t.jsx)("div",{className:"min-h-screen bg-slate-950 text-white",children:(0,t.jsxs)("div",{className:"relative overflow-hidden",children:[(0,t.jsx)("div",{className:"absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950"}),(0,t.jsx)("div",{className:"relative mx-auto max-w-4xl px-6 py-16",children:(0,t.jsxs)("div",{className:"animate-pulse space-y-6",children:[(0,t.jsx)("div",{className:"h-10 w-48 rounded-lg bg-slate-800/60"}),(0,t.jsx)("div",{className:"h-16 rounded-xl bg-slate-800/60"}),(0,t.jsx)("div",{className:"h-96 rounded-2xl bg-slate-800/60"})]})})]})});if(!x)return(0,t.jsx)("div",{className:"min-h-screen bg-slate-950 text-white flex items-center justify-center",children:(0,t.jsxs)("div",{className:"text-center",children:[(0,t.jsx)("h1",{className:"text-2xl font-semibold mb-4",children:"Article not found"}),(0,t.jsx)("p",{className:"text-slate-400 mb-6",children:"The article you're looking for doesn't exist or has been removed."}),(0,t.jsxs)(i.default,{href:"/support",className:"inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition",children:[(0,t.jsx)(s.ArrowLeft,{className:"h-4 w-4"}),"Back to Support"]})]})});let $=x.category.split("-").map(e=>e.charAt(0).toUpperCase()+e.slice(1)).join(" ");return(0,t.jsxs)("div",{className:"min-h-screen bg-slate-950 text-white",children:[(0,t.jsx)(A,{articleId:x.id,contentLength:x.content.length}),(0,t.jsxs)("div",{className:"relative overflow-hidden",children:[(0,t.jsx)("div",{className:"absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950"}),(0,t.jsx)("div",{className:"absolute -left-40 top-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl"}),(0,t.jsx)("div",{className:"absolute right-20 top-32 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl"}),(0,t.jsxs)("div",{className:"relative mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-16",children:[(0,t.jsx)(C,{items:[{label:"Support",href:"/support"},{label:$,href:`/support?category=${x.category}`},{label:x.title}],className:"mb-8"}),(0,t.jsxs)(i.default,{href:"/support",className:"inline-flex items-center gap-2 mb-8 rounded-lg bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10","aria-label":"Back to support page",children:[(0,t.jsx)(s.ArrowLeft,{className:"h-4 w-4"}),"Back to Support"]}),(0,t.jsxs)("div",{className:"grid gap-8 lg:grid-cols-[1fr_300px]",children:[(0,t.jsxs)("article",{className:"rounded-2xl bg-slate-900/70 p-10 ring-1 ring-white/10 backdrop-blur border border-white/5 shadow-xl",children:[(0,t.jsxs)("header",{className:"mb-10 pb-8 border-b border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3 mb-6 flex-wrap",children:[(0,t.jsx)("span",{className:"inline-flex items-center gap-2 rounded-lg bg-indigo-500/20 px-4 py-2 text-xs font-bold text-indigo-100 ring-2 ring-indigo-400/40 uppercase tracking-wider",children:$}),x.featured&&(0,t.jsxs)("span",{className:"inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-100 ring-2 ring-amber-400/40",children:[(0,t.jsx)("span",{className:"h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse"}),"Featured"]})]}),(0,t.jsx)("h1",{className:"text-5xl font-bold mb-5 leading-tight bg-gradient-to-r from-white via-indigo-100 to-fuchsia-100 bg-clip-text text-transparent",children:x.title}),(0,t.jsx)("p",{className:"text-xl text-slate-200 mb-8 leading-relaxed font-medium",children:x.description}),(0,t.jsxs)("div",{className:"grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10","aria-label":`Author: ${x.author}`,children:[(0,t.jsx)("div",{className:"rounded-md bg-indigo-500/20 p-1.5",children:(0,t.jsx)(l.User,{className:"h-3.5 w-3.5 text-indigo-300","aria-hidden":"true"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"text-[10px] text-slate-500 uppercase tracking-wider font-semibold",children:"Author"}),(0,t.jsx)("div",{className:"text-sm font-medium text-white",children:x.author})]})]}),(0,t.jsxs)("div",{className:"flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10","aria-label":`Reading time: ${x.readingTime||5} minutes`,children:[(0,t.jsx)("div",{className:"rounded-md bg-indigo-500/20 p-1.5",children:(0,t.jsx)(a.Clock,{className:"h-3.5 w-3.5 text-indigo-300","aria-hidden":"true"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"text-[10px] text-slate-500 uppercase tracking-wider font-semibold",children:"Read"}),(0,t.jsxs)("div",{className:"text-sm font-medium text-white",children:[x.readingTime||5," min"]})]})]}),(0,t.jsxs)("div",{className:"flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10","aria-label":`View count: ${x.viewCount.toLocaleString()}`,children:[(0,t.jsx)("div",{className:"rounded-md bg-indigo-500/20 p-1.5",children:(0,t.jsx)(n.Eye,{className:"h-3.5 w-3.5 text-indigo-300","aria-hidden":"true"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"text-[10px] text-slate-500 uppercase tracking-wider font-semibold",children:"Views"}),(0,t.jsx)("div",{className:"text-sm font-medium text-white",children:x.viewCount.toLocaleString()})]})]}),(0,t.jsxs)("div",{className:"flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10",children:[(0,t.jsx)("div",{className:"rounded-md bg-indigo-500/20 p-1.5",children:(0,t.jsx)(a.Clock,{className:"h-3.5 w-3.5 text-indigo-300","aria-hidden":"true"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"text-[10px] text-slate-500 uppercase tracking-wider font-semibold",children:"Updated"}),(0,t.jsx)("time",{dateTime:x.updatedAt,className:"text-sm font-medium text-white",children:new Date(x.updatedAt).toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})})]})]})]}),(0,t.jsxs)("div",{className:"space-y-4 pt-6 border-t border-white/10",children:[(0,t.jsx)(L,{article:x}),(0,t.jsxs)("div",{className:"flex items-center gap-3 flex-wrap",children:[(0,t.jsx)(I.BookmarkButton,{article:x,variant:"button"}),(0,t.jsxs)("button",{onClick:E,className:"flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 px-4 py-2.5 text-sm font-semibold text-indigo-100 ring-1 ring-indigo-400/30 transition hover:from-indigo-500/30 hover:to-indigo-600/30 hover:ring-indigo-400/50","aria-label":"Share this article",children:[(0,t.jsx)(c.Share2,{className:"h-4 w-4"}),"Share"]}),(0,t.jsx)("button",{onClick:()=>R(window.location.href),className:"flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-white/20","aria-label":"Copy article URL",children:N?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(m.Check,{className:"h-4 w-4 text-emerald-400"}),"Copied!"]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(u.Copy,{className:"h-4 w-4"}),"Copy Link"]})}),(0,t.jsxs)("button",{onClick:()=>window.print(),className:"flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-white/20","aria-label":"Print article",children:[(0,t.jsx)(h.Printer,{className:"h-4 w-4"}),"Print"]})]})]})]}),x.tags.length>0&&(0,t.jsxs)("div",{className:"mb-10 pb-8 border-b border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 mb-4",children:[(0,t.jsx)(o.Tag,{className:"h-4 w-4 text-slate-400"}),(0,t.jsx)("span",{className:"text-xs font-semibold text-slate-400 uppercase tracking-wider",children:"Tags"})]}),(0,t.jsx)("div",{className:"flex flex-wrap gap-2",role:"list","aria-label":"Article tags",children:x.tags.map(e=>(0,t.jsxs)("span",{className:"inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/30 hover:bg-indigo-500/20 transition-colors",role:"listitem",children:[(0,t.jsx)(o.Tag,{className:"h-3 w-3","aria-hidden":"true"}),e]},e))})]}),(0,t.jsx)("div",{className:"mb-8",children:(0,t.jsx)(g,{content:x.content})}),(0,t.jsx)(M,{articleId:x.id,className:"mt-12"}),y.length>0&&(0,t.jsxs)("div",{className:"mt-14 pt-10 border-t-2 border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3 mb-8",children:[(0,t.jsx)("div",{className:"rounded-lg bg-indigo-500/20 p-2.5 border border-indigo-400/30",children:(0,t.jsx)(d.BookOpenCheck,{className:"h-6 w-6 text-indigo-300","aria-hidden":"true"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("h2",{className:"text-2xl font-bold text-white",children:"Related Articles"}),(0,t.jsx)("p",{className:"text-xs text-slate-400 mt-1",children:"Continue reading"})]})]}),(0,t.jsx)("div",{className:"grid gap-5 md:grid-cols-2",children:y.map(e=>(0,t.jsxs)(i.default,{href:`/support/article/${e.slug}`,className:"group relative rounded-xl border-2 border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-400/40","aria-label":`Read article: ${e.title}`,children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 mb-3",children:[(0,t.jsx)("span",{className:"inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider",children:e.category.replace("-"," ")}),(0,t.jsxs)("span",{className:"text-xs font-medium text-slate-500 flex items-center gap-1",children:[(0,t.jsx)(a.Clock,{className:"h-3 w-3"}),e.readingTime||5," min"]})]}),(0,t.jsx)("h3",{className:"text-lg font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors pr-8",children:e.title}),(0,t.jsx)("p",{className:"text-sm text-slate-300 leading-relaxed mb-4",children:e.description}),(0,t.jsxs)("div",{className:"inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity",children:["Read article",(0,t.jsx)("span",{className:"transition group-hover:translate-x-1","aria-hidden":"true",children:"→"})]})]},e.id))})]})]}),(0,t.jsxs)("aside",{className:"lg:sticky lg:top-24 h-fit space-y-4",children:[(0,t.jsx)("div",{className:"rounded-2xl bg-slate-900/60 p-6 ring-1 ring-white/10 backdrop-blur",children:(0,t.jsx)(v,{content:x.content})}),y.length>0&&(0,t.jsxs)("div",{className:"hidden lg:block rounded-2xl bg-slate-900/60 p-6 ring-1 ring-white/10 backdrop-blur",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 mb-4",children:[(0,t.jsx)(d.BookOpenCheck,{className:"h-5 w-5 text-indigo-300"}),(0,t.jsx)("h3",{className:"text-sm font-bold text-white uppercase tracking-wider",children:"Quick Links"})]}),(0,t.jsx)("div",{className:"space-y-2",children:y.slice(0,3).map(e=>(0,t.jsxs)(i.default,{href:`/support/article/${e.slug}`,className:"block rounded-lg border border-white/10 bg-white/5 p-3 transition-all hover:border-indigo-400/50 hover:bg-indigo-500/10 group",children:[(0,t.jsx)("h4",{className:"text-sm font-semibold text-white mb-1 group-hover:text-indigo-200 transition-colors overflow-hidden text-ellipsis",style:{display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"},children:e.title}),(0,t.jsx)("p",{className:"text-xs text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap",children:e.description})]},e.id))})]})]})]})]})]})]})}function $({params:e}){let{id:i}=e instanceof Promise?(0,r.use)(e):e;return(0,t.jsx)(O,{id:i})}e.s(["default",()=>$,"dynamic",0,"auto","dynamicParams",0,!0,"revalidate",0,3600],246945)}]);