(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,233525,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"warnOnce",{enumerable:!0,get:function(){return i}});let i=e=>{}},818581,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"useMergedRef",{enumerable:!0,get:function(){return a}});let i=e.r(271645);function a(e,t){let r=(0,i.useRef)(null),a=(0,i.useRef)(null);return(0,i.useCallback)(i=>{if(null===i){let e=r.current;e&&(r.current=null,e());let t=a.current;t&&(a.current=null,t())}else e&&(r.current=o(e,i)),t&&(a.current=o(t,i))},[e,t])}function o(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let r=e(t);return"function"==typeof r?r:()=>e(null)}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},998183,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={assign:function(){return l},searchParamsToUrlQuery:function(){return o},urlQueryToSearchParams:function(){return n}};for(var a in i)Object.defineProperty(r,a,{enumerable:!0,get:i[a]});function o(e){let t={};for(let[r,i]of e.entries()){let e=t[r];void 0===e?t[r]=i:Array.isArray(e)?e.push(i):t[r]=[e,i]}return t}function s(e){return"string"==typeof e?e:("number"!=typeof e||isNaN(e))&&"boolean"!=typeof e?"":String(e)}function n(e){let t=new URLSearchParams;for(let[r,i]of Object.entries(e))if(Array.isArray(i))for(let e of i)t.append(r,s(e));else t.set(r,s(i));return t}function l(e,...t){for(let r of t){for(let t of r.keys())e.delete(t);for(let[t,i]of r.entries())e.append(t,i)}return e}},195057,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={formatUrl:function(){return n},formatWithValidation:function(){return c},urlObjectKeys:function(){return l}};for(var a in i)Object.defineProperty(r,a,{enumerable:!0,get:i[a]});let o=e.r(151836)._(e.r(998183)),s=/https?|ftp|gopher|file/;function n(e){let{auth:t,hostname:r}=e,i=e.protocol||"",a=e.pathname||"",n=e.hash||"",l=e.query||"",c=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?c=t+e.host:r&&(c=t+(~r.indexOf(":")?`[${r}]`:r),e.port&&(c+=":"+e.port)),l&&"object"==typeof l&&(l=String(o.urlQueryToSearchParams(l)));let u=e.search||l&&`?${l}`||"";return i&&!i.endsWith(":")&&(i+=":"),e.slashes||(!i||s.test(i))&&!1!==c?(c="//"+(c||""),a&&"/"!==a[0]&&(a="/"+a)):c||(c=""),n&&"#"!==n[0]&&(n="#"+n),u&&"?"!==u[0]&&(u="?"+u),a=a.replace(/[?#]/g,encodeURIComponent),u=u.replace("#","%23"),`${i}${c}${a}${u}${n}`}let l=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function c(e){return n(e)}},718967,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={DecodeError:function(){return y},MiddlewareNotFoundError:function(){return k},MissingStaticPage:function(){return w},NormalizeError:function(){return b},PageNotFoundError:function(){return v},SP:function(){return h},ST:function(){return g},WEB_VITALS:function(){return o},execOnce:function(){return s},getDisplayName:function(){return d},getLocationOrigin:function(){return c},getURL:function(){return u},isAbsoluteUrl:function(){return l},isResSent:function(){return p},loadGetInitialProps:function(){return m},normalizeRepeatedSlashes:function(){return f},stringifyError:function(){return C}};for(var a in i)Object.defineProperty(r,a,{enumerable:!0,get:i[a]});let o=["CLS","FCP","FID","INP","LCP","TTFB"];function s(e){let t,r=!1;return(...i)=>(r||(r=!0,t=e(...i)),t)}let n=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,l=e=>n.test(e);function c(){let{protocol:e,hostname:t,port:r}=window.location;return`${e}//${t}${r?":"+r:""}`}function u(){let{href:e}=window.location,t=c();return e.substring(t.length)}function d(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function p(e){return e.finished||e.headersSent}function f(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function m(e,t){let r=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await m(t.Component,t.ctx)}:{};let i=await e.getInitialProps(t);if(r&&p(r))return i;if(!i)throw Object.defineProperty(Error(`"${d(e)}.getInitialProps()" should resolve to an object. But found "${i}" instead.`),"__NEXT_ERROR_CODE",{value:"E394",enumerable:!1,configurable:!0});return i}let h="undefined"!=typeof performance,g=h&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class y extends Error{}class b extends Error{}class v extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class w extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class k extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function C(e){return JSON.stringify({message:e.message,stack:e.stack})}},573668,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"isLocalURL",{enumerable:!0,get:function(){return o}});let i=e.r(718967),a=e.r(652817);function o(e){if(!(0,i.isAbsoluteUrl)(e))return!0;try{let t=(0,i.getLocationOrigin)(),r=new URL(e,t);return r.origin===t&&(0,a.hasBasePath)(r.pathname)}catch(e){return!1}}},284508,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"errorOnce",{enumerable:!0,get:function(){return i}});let i=e=>{}},522016,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={default:function(){return y},useLinkStatus:function(){return v}};for(var a in i)Object.defineProperty(r,a,{enumerable:!0,get:i[a]});let o=e.r(151836),s=e.r(843476),n=o._(e.r(271645)),l=e.r(195057),c=e.r(8372),u=e.r(818581),d=e.r(718967),p=e.r(405550);e.r(233525);let f=e.r(91949),m=e.r(573668),h=e.r(509396);function g(e){return"string"==typeof e?e:(0,l.formatUrl)(e)}function y(t){var r;let i,a,o,[l,y]=(0,n.useOptimistic)(f.IDLE_LINK_STATUS),v=(0,n.useRef)(null),{href:w,as:k,children:C,prefetch:x=null,passHref:P,replace:A,shallow:S,scroll:T,onClick:M,onMouseEnter:E,onTouchStart:R,legacyBehavior:j=!1,onNavigate:L,ref:O,unstable_dynamicOnHover:N,...D}=t;i=C,j&&("string"==typeof i||"number"==typeof i)&&(i=(0,s.jsx)("a",{children:i}));let F=n.default.useContext(c.AppRouterContext),U=!1!==x,I=!1!==x?null===(r=x)||"auto"===r?h.FetchStrategy.PPR:h.FetchStrategy.Full:h.FetchStrategy.PPR,{href:_,as:$}=n.default.useMemo(()=>{let e=g(w);return{href:e,as:k?g(k):e}},[w,k]);if(j){if(i?.$$typeof===Symbol.for("react.lazy"))throw Object.defineProperty(Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag."),"__NEXT_ERROR_CODE",{value:"E863",enumerable:!1,configurable:!0});a=n.default.Children.only(i)}let B=j?a&&"object"==typeof a&&a.ref:O,z=n.default.useCallback(e=>(null!==F&&(v.current=(0,f.mountLinkInstance)(e,_,F,I,U,y)),()=>{v.current&&((0,f.unmountLinkForCurrentNavigation)(v.current),v.current=null),(0,f.unmountPrefetchableInstance)(e)}),[U,_,F,I,y]),G={ref:(0,u.useMergedRef)(z,B),onClick(t){j||"function"!=typeof M||M(t),j&&a.props&&"function"==typeof a.props.onClick&&a.props.onClick(t),!F||t.defaultPrevented||function(t,r,i,a,o,s,l){if("undefined"!=typeof window){let c,{nodeName:u}=t.currentTarget;if("A"===u.toUpperCase()&&((c=t.currentTarget.getAttribute("target"))&&"_self"!==c||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,m.isLocalURL)(r)){o&&(t.preventDefault(),location.replace(r));return}if(t.preventDefault(),l){let e=!1;if(l({preventDefault:()=>{e=!0}}),e)return}let{dispatchNavigateAction:d}=e.r(699781);n.default.startTransition(()=>{d(i||r,o?"replace":"push",s??!0,a.current)})}}(t,_,$,v,A,T,L)},onMouseEnter(e){j||"function"!=typeof E||E(e),j&&a.props&&"function"==typeof a.props.onMouseEnter&&a.props.onMouseEnter(e),F&&U&&(0,f.onNavigationIntent)(e.currentTarget,!0===N)},onTouchStart:function(e){j||"function"!=typeof R||R(e),j&&a.props&&"function"==typeof a.props.onTouchStart&&a.props.onTouchStart(e),F&&U&&(0,f.onNavigationIntent)(e.currentTarget,!0===N)}};return(0,d.isAbsoluteUrl)($)?G.href=$:j&&!P&&("a"!==a.type||"href"in a.props)||(G.href=(0,p.addBasePath)($)),o=j?n.default.cloneElement(a,G):(0,s.jsx)("a",{...D,...G,children:i}),(0,s.jsx)(b.Provider,{value:l,children:o})}e.r(284508);let b=(0,n.createContext)(f.IDLE_LINK_STATUS),v=()=>(0,n.useContext)(b);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},871689,e=>{"use strict";let t=(0,e.i(475254).default)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);e.s(["ArrowLeft",()=>t],871689)},618566,(e,t,r)=>{t.exports=e.r(976562)},475254,e=>{"use strict";var t=e.i(271645);let r=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,r)=>r?r.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)},i=(...e)=>e.filter((e,t,r)=>!!e&&""!==e.trim()&&r.indexOf(e)===t).join(" ").trim();var a={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let o=(0,t.forwardRef)(({color:e="currentColor",size:r=24,strokeWidth:o=2,absoluteStrokeWidth:s,className:n="",children:l,iconNode:c,...u},d)=>(0,t.createElement)("svg",{ref:d,...a,width:r,height:r,stroke:e,strokeWidth:s?24*Number(o)/Number(r):o,className:i("lucide",n),...!l&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0})(u)&&{"aria-hidden":"true"},...u},[...c.map(([e,r])=>(0,t.createElement)(e,r)),...Array.isArray(l)?l:[l]])),s=(e,a)=>{let s=(0,t.forwardRef)(({className:s,...n},l)=>(0,t.createElement)(o,{ref:l,iconNode:a,className:i(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,s),...n}));return s.displayName=r(e),s};e.s(["default",()=>s],475254)},16715,e=>{"use strict";let t=(0,e.i(475254).default)("refresh-cw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);e.s(["RefreshCw",()=>t],16715)},503116,e=>{"use strict";let t=(0,e.i(475254).default)("clock",[["path",{d:"M12 6v6l4 2",key:"mmk7yg"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);e.s(["Clock",()=>t],503116)},37727,e=>{"use strict";let t=(0,e.i(475254).default)("x",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);e.s(["X",()=>t],37727)},531278,e=>{"use strict";let t=(0,e.i(475254).default)("loader-circle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]);e.s(["Loader2",()=>t],531278)},555436,e=>{"use strict";let t=(0,e.i(475254).default)("search",[["path",{d:"m21 21-4.34-4.34",key:"14j7rj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}]]);e.s(["Search",()=>t],555436)},283086,e=>{"use strict";let t=(0,e.i(475254).default)("sparkles",[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",key:"1s2grr"}],["path",{d:"M20 2v4",key:"1rf3ol"}],["path",{d:"M22 4h-4",key:"gwowj6"}],["circle",{cx:"4",cy:"20",r:"2",key:"6kqj1y"}]]);e.s(["Sparkles",()=>t],283086)},575822,e=>{"use strict";let t=(0,e.i(475254).default)("coins",[["circle",{cx:"8",cy:"8",r:"6",key:"3yglwk"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18",key:"t5s6rm"}],["path",{d:"M7 6h1v4",key:"1obek4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82",key:"1rbuyh"}]]);e.s(["Coins",()=>t],575822)},492566,99849,e=>{"use strict";var t=e.i(843476),r=e.i(271645);function i(e={}){let{threshold:t=.1,rootMargin:a="50px",triggerOnce:o=!0}=e,[s,n]=(0,r.useState)(!1),l=(0,r.useRef)(null);return(0,r.useEffect)(()=>{let e=l.current;if(!e||s&&o)return;let r=new IntersectionObserver(([t])=>{t.isIntersecting?(n(!0),o&&r.unobserve(e)):o||n(!1)},{threshold:t,rootMargin:a});return r.observe(e),()=>{r.disconnect()}},[t,a,o,s]),[l,s]}e.s(["useIntersectionObserver",()=>i],99849);let a=(0,r.lazy)(()=>e.A(505504).then(e=>({default:e.Footer})));function o({children:e,showFooter:o=!0,footerVariant:s="full",className:n=""}){let[l,c]=i({threshold:.1,rootMargin:"200px",triggerOnce:!0});return(0,t.jsxs)("div",{className:`flex flex-col min-h-screen ${n}`,children:[(0,t.jsx)("main",{className:"flex-grow flex flex-col",children:e}),o&&(0,t.jsx)("div",{ref:l,className:"mt-auto shrink-0",children:c&&(0,t.jsx)(r.Suspense,{fallback:(0,t.jsx)("footer",{className:"border-t border-[rgba(255,255,255,0.12)] bg-[#030510]/50 backdrop-blur-xl w-full relative z-10",children:(0,t.jsx)("div",{className:"max-w-7xl mx-auto px-4 sm:px-6 py-6",children:(0,t.jsxs)("div",{className:"text-sm text-[#9fb3c9] text-center",children:["© ",new Date().getFullYear()," GALX. All rights reserved."]})})}),children:(0,t.jsx)(a,{full:"full"===s,className:"mt-auto shrink-0"})})})]})}e.s(["PageLayout",()=>o],492566)},687130,e=>{"use strict";let t=(0,e.i(475254).default)("funnel",[["path",{d:"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",key:"sc7q7i"}]]);e.s(["Filter",()=>t],687130)},715788,e=>{"use strict";let t=(0,e.i(475254).default)("truck",[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2",key:"wrbu53"}],["path",{d:"M15 18H9",key:"1lyqi6"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",key:"lysw3i"}],["circle",{cx:"17",cy:"18",r:"2",key:"332jqn"}],["circle",{cx:"7",cy:"18",r:"2",key:"19iecd"}]]);e.s(["Truck",()=>t],715788)},130079,e=>{"use strict";var t=e.i(818279);let r=[{id:"1",title:"Design specs for flawless decals",slug:"design-specs-flawless-decals",description:"Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.",content:`# Design Specs for Flawless Decals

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
- Follow issuer guidelines`,category:"getting-started",tags:["templates","design","getting-started","compatibility"],author:"GALX Team",createdAt:"2024-01-09T00:00:00Z",updatedAt:"2024-01-15T00:00:00Z",lastModified:"2024-01-15T00:00:00Z",viewCount:1100,featured:!1,published:!0,readingTime:4,relatedArticles:["1","5"]}],i=[{id:"getting-started",name:"Getting Started",description:"Set up your account, secure access, and publish your first drop with confidence.",icon:"rocket",color:"#6366f1",articleCount:2,order:1},{id:"design-quality",name:"Design & Quality",description:"Everything you need for studio-grade prints and fewer reworks.",icon:"sparkles",color:"#8b5cf6",articleCount:2,order:2},{id:"earnings",name:"Marketplace & Royalties",description:"Sell, remix, and get paid without managing fulfillment.",icon:"coins",color:"#ec4899",articleCount:1,order:3},{id:"fulfillment",name:"Shipping & Fulfillment",description:"Production, packaging, and delivery expectations by region.",icon:"truck",color:"#f59e0b",articleCount:1,order:4},{id:"support",name:"Troubleshooting",description:"Diagnose issues quickly and keep your drops on schedule.",icon:"bug",color:"#ef4444",articleCount:1,order:5}];function a(e){if(!e)return!1;let t=e.message?.toLowerCase()||"",r=String(e).toLowerCase();return t.includes("failed to fetch")||t.includes("network error")||t.includes("networkerror")||t.includes("connection")||r.includes("failed to fetch")||r.includes("network error")||e instanceof TypeError}let o=async(e,r)=>{let i=new URLSearchParams;e&&i.append("category",e),void 0!==r&&i.append("featured",r.toString());let a=i.toString(),o=`/api/knowledge-base/articles${a?`?${a}`:""}`;return(await (0,t.apiGet)(o,{skipAuth:!0})).data||[]},s=async()=>{try{return(await (0,t.apiGet)("/api/knowledge-base/categories",{skipAuth:!0})).data||[]}catch(e){if(console.warn("Failed to fetch categories from API, using fallback data:",e),a(e))return i;return[]}},n=async(e,i=20)=>{if(!e.trim())return[];try{return(await (0,t.apiGet)(`/api/knowledge-base/search?q=${encodeURIComponent(e)}&limit=${i}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to search articles from API, using fallback search:",t),a(t)){let t=e.toLowerCase().split(/\s+/),a=[];for(let e of r){if(!e.published)continue;let r=0,i=[];for(let a of t){if(e.title.toLowerCase().includes(a)&&(r+=10,i.push(e.title)),e.description.toLowerCase().includes(a)){r+=5;let t=e.description.match(RegExp(`.{0,50}${a}.{0,50}`,"i"));t&&i.push(t[0])}e.tags.some(e=>e.toLowerCase().includes(a))&&(r+=3),e.category.toLowerCase().includes(a)&&(r+=1)}r>0&&a.push({article:e,relevance:r,highlights:[...new Set(i)].slice(0,3)})}return a.sort((e,t)=>t.relevance-e.relevance),a.slice(0,i)}return[]}},l=async(e=4)=>{try{return(await (0,t.apiGet)(`/api/knowledge-base/articles/popular?limit=${e}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to fetch popular articles from API, using fallback data:",t),a(t))return r.filter(e=>e.published).sort((e,t)=>t.viewCount-e.viewCount).slice(0,e);return[]}};e.s(["getArticles",0,o,"getCategories",0,s,"getPopularArticles",0,l,"searchArticles",0,n],130079)},245423,e=>{"use strict";let t=(0,e.i(475254).default)("bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);e.s(["Bell",()=>t],245423)},878894,e=>{"use strict";let t=(0,e.i(475254).default)("triangle-alert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);e.s(["AlertTriangle",()=>t],878894)},263488,e=>{"use strict";let t=(0,e.i(475254).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);e.s(["Mail",()=>t],263488)},194983,e=>{"use strict";let t=(0,e.i(475254).default)("message-circle",[["path",{d:"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",key:"1sd12s"}]]);e.s(["MessageCircle",()=>t],194983)},581418,e=>{"use strict";let t=(0,e.i(475254).default)("shield-check",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);e.s(["ShieldCheck",()=>t],581418)},561659,e=>{"use strict";let t=(0,e.i(475254).default)("credit-card",[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2",key:"ynyp8z"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10",key:"1b3vmo"}]]);e.s(["CreditCard",()=>t],561659)},223827,e=>{"use strict";var t=e.i(843476);function r({text:e,query:r,className:i=""}){let a;if(!r.trim())return(0,t.jsx)("span",{className:i,children:e});let o=r.toLowerCase().split(/\s+/).filter(e=>e.length>0);if(0===o.length)return(0,t.jsx)("span",{className:i,children:e});let s=RegExp(`(${o.map(e=>e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")})`,"gi"),n=[],l=0;for(;null!==(a=s.exec(e));)a.index>l&&n.push(e.substring(l,a.index)),n.push((0,t.jsx)("mark",{className:"bg-indigo-500/30 text-indigo-100 rounded px-1 font-medium",children:a[0]},`highlight-${a.index}`)),l=a.index+a[0].length;return l<e.length&&n.push(e.substring(l)),(0,t.jsx)("span",{className:i,children:n.length>0?n:e})}e.s(["SearchHighlight",()=>r])},505504,e=>{e.v(t=>Promise.all(["static/chunks/52aa657c6f882ecb.js"].map(t=>e.l(t))).then(()=>t(13642)))}]);