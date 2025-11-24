(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,233525,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"warnOnce",{enumerable:!0,get:function(){return i}});let i=e=>{}},818581,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"useMergedRef",{enumerable:!0,get:function(){return s}});let i=e.r(271645);function s(e,t){let r=(0,i.useRef)(null),s=(0,i.useRef)(null);return(0,i.useCallback)(i=>{if(null===i){let e=r.current;e&&(r.current=null,e());let t=s.current;t&&(s.current=null,t())}else e&&(r.current=a(e,i)),t&&(s.current=a(t,i))},[e,t])}function a(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let r=e(t);return"function"==typeof r?r:()=>e(null)}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},998183,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={assign:function(){return o},searchParamsToUrlQuery:function(){return a},urlQueryToSearchParams:function(){return l}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});function a(e){let t={};for(let[r,i]of e.entries()){let e=t[r];void 0===e?t[r]=i:Array.isArray(e)?e.push(i):t[r]=[e,i]}return t}function n(e){return"string"==typeof e?e:("number"!=typeof e||isNaN(e))&&"boolean"!=typeof e?"":String(e)}function l(e){let t=new URLSearchParams;for(let[r,i]of Object.entries(e))if(Array.isArray(i))for(let e of i)t.append(r,n(e));else t.set(r,n(i));return t}function o(e,...t){for(let r of t){for(let t of r.keys())e.delete(t);for(let[t,i]of r.entries())e.append(t,i)}return e}},195057,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={formatUrl:function(){return l},formatWithValidation:function(){return c},urlObjectKeys:function(){return o}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});let a=e.r(151836)._(e.r(998183)),n=/https?|ftp|gopher|file/;function l(e){let{auth:t,hostname:r}=e,i=e.protocol||"",s=e.pathname||"",l=e.hash||"",o=e.query||"",c=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?c=t+e.host:r&&(c=t+(~r.indexOf(":")?`[${r}]`:r),e.port&&(c+=":"+e.port)),o&&"object"==typeof o&&(o=String(a.urlQueryToSearchParams(o)));let d=e.search||o&&`?${o}`||"";return i&&!i.endsWith(":")&&(i+=":"),e.slashes||(!i||n.test(i))&&!1!==c?(c="//"+(c||""),s&&"/"!==s[0]&&(s="/"+s)):c||(c=""),l&&"#"!==l[0]&&(l="#"+l),d&&"?"!==d[0]&&(d="?"+d),s=s.replace(/[?#]/g,encodeURIComponent),d=d.replace("#","%23"),`${i}${c}${s}${d}${l}`}let o=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function c(e){return l(e)}},718967,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={DecodeError:function(){return f},MiddlewareNotFoundError:function(){return v},MissingStaticPage:function(){return w},NormalizeError:function(){return b},PageNotFoundError:function(){return y},SP:function(){return g},ST:function(){return x},WEB_VITALS:function(){return a},execOnce:function(){return n},getDisplayName:function(){return u},getLocationOrigin:function(){return c},getURL:function(){return d},isAbsoluteUrl:function(){return o},isResSent:function(){return m},loadGetInitialProps:function(){return p},normalizeRepeatedSlashes:function(){return h},stringifyError:function(){return j}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});let a=["CLS","FCP","FID","INP","LCP","TTFB"];function n(e){let t,r=!1;return(...i)=>(r||(r=!0,t=e(...i)),t)}let l=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,o=e=>l.test(e);function c(){let{protocol:e,hostname:t,port:r}=window.location;return`${e}//${t}${r?":"+r:""}`}function d(){let{href:e}=window.location,t=c();return e.substring(t.length)}function u(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function m(e){return e.finished||e.headersSent}function h(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function p(e,t){let r=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await p(t.Component,t.ctx)}:{};let i=await e.getInitialProps(t);if(r&&m(r))return i;if(!i)throw Object.defineProperty(Error(`"${u(e)}.getInitialProps()" should resolve to an object. But found "${i}" instead.`),"__NEXT_ERROR_CODE",{value:"E394",enumerable:!1,configurable:!0});return i}let g="undefined"!=typeof performance,x=g&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class f extends Error{}class b extends Error{}class y extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class w extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class v extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function j(e){return JSON.stringify({message:e.message,stack:e.stack})}},573668,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"isLocalURL",{enumerable:!0,get:function(){return a}});let i=e.r(718967),s=e.r(652817);function a(e){if(!(0,i.isAbsoluteUrl)(e))return!0;try{let t=(0,i.getLocationOrigin)(),r=new URL(e,t);return r.origin===t&&(0,s.hasBasePath)(r.pathname)}catch(e){return!1}}},284508,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"errorOnce",{enumerable:!0,get:function(){return i}});let i=e=>{}},522016,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var i={default:function(){return f},useLinkStatus:function(){return y}};for(var s in i)Object.defineProperty(r,s,{enumerable:!0,get:i[s]});let a=e.r(151836),n=e.r(843476),l=a._(e.r(271645)),o=e.r(195057),c=e.r(8372),d=e.r(818581),u=e.r(718967),m=e.r(405550);e.r(233525);let h=e.r(91949),p=e.r(573668),g=e.r(509396);function x(e){return"string"==typeof e?e:(0,o.formatUrl)(e)}function f(t){var r;let i,s,a,[o,f]=(0,l.useOptimistic)(h.IDLE_LINK_STATUS),y=(0,l.useRef)(null),{href:w,as:v,children:j,prefetch:k=null,passHref:N,replace:S,shallow:C,scroll:A,onClick:P,onMouseEnter:T,onTouchStart:M,legacyBehavior:E=!1,onNavigate:R,ref:I,unstable_dynamicOnHover:O,...L}=t;i=j,E&&("string"==typeof i||"number"==typeof i)&&(i=(0,n.jsx)("a",{children:i}));let B=l.default.useContext(c.AppRouterContext),F=!1!==k,D=!1!==k?null===(r=k)||"auto"===r?g.FetchStrategy.PPR:g.FetchStrategy.Full:g.FetchStrategy.PPR,{href:$,as:U}=l.default.useMemo(()=>{let e=x(w);return{href:e,as:v?x(v):e}},[w,v]);if(E){if(i?.$$typeof===Symbol.for("react.lazy"))throw Object.defineProperty(Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag."),"__NEXT_ERROR_CODE",{value:"E863",enumerable:!1,configurable:!0});s=l.default.Children.only(i)}let _=E?s&&"object"==typeof s&&s.ref:I,z=l.default.useCallback(e=>(null!==B&&(y.current=(0,h.mountLinkInstance)(e,$,B,D,F,f)),()=>{y.current&&((0,h.unmountLinkForCurrentNavigation)(y.current),y.current=null),(0,h.unmountPrefetchableInstance)(e)}),[F,$,B,D,f]),q={ref:(0,d.useMergedRef)(z,_),onClick(t){E||"function"!=typeof P||P(t),E&&s.props&&"function"==typeof s.props.onClick&&s.props.onClick(t),!B||t.defaultPrevented||function(t,r,i,s,a,n,o){if("undefined"!=typeof window){let c,{nodeName:d}=t.currentTarget;if("A"===d.toUpperCase()&&((c=t.currentTarget.getAttribute("target"))&&"_self"!==c||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,p.isLocalURL)(r)){a&&(t.preventDefault(),location.replace(r));return}if(t.preventDefault(),o){let e=!1;if(o({preventDefault:()=>{e=!0}}),e)return}let{dispatchNavigateAction:u}=e.r(699781);l.default.startTransition(()=>{u(i||r,a?"replace":"push",n??!0,s.current)})}}(t,$,U,y,S,A,R)},onMouseEnter(e){E||"function"!=typeof T||T(e),E&&s.props&&"function"==typeof s.props.onMouseEnter&&s.props.onMouseEnter(e),B&&F&&(0,h.onNavigationIntent)(e.currentTarget,!0===O)},onTouchStart:function(e){E||"function"!=typeof M||M(e),E&&s.props&&"function"==typeof s.props.onTouchStart&&s.props.onTouchStart(e),B&&F&&(0,h.onNavigationIntent)(e.currentTarget,!0===O)}};return(0,u.isAbsoluteUrl)(U)?q.href=U:E&&!N&&("a"!==s.type||"href"in s.props)||(q.href=(0,m.addBasePath)(U)),a=E?l.default.cloneElement(s,q):(0,n.jsx)("a",{...L,...q,children:i}),(0,n.jsx)(b.Provider,{value:o,children:a})}e.r(284508);let b=(0,l.createContext)(h.IDLE_LINK_STATUS),y=()=>(0,l.useContext)(b);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},618566,(e,t,r)=>{t.exports=e.r(976562)},475254,e=>{"use strict";var t=e.i(271645);let r=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,r)=>r?r.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)},i=(...e)=>e.filter((e,t,r)=>!!e&&""!==e.trim()&&r.indexOf(e)===t).join(" ").trim();var s={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let a=(0,t.forwardRef)(({color:e="currentColor",size:r=24,strokeWidth:a=2,absoluteStrokeWidth:n,className:l="",children:o,iconNode:c,...d},u)=>(0,t.createElement)("svg",{ref:u,...s,width:r,height:r,stroke:e,strokeWidth:n?24*Number(a)/Number(r):a,className:i("lucide",l),...!o&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0})(d)&&{"aria-hidden":"true"},...d},[...c.map(([e,r])=>(0,t.createElement)(e,r)),...Array.isArray(o)?o:[o]])),n=(e,s)=>{let n=(0,t.forwardRef)(({className:n,...l},o)=>(0,t.createElement)(a,{ref:o,iconNode:s,className:i(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,n),...l}));return n.displayName=r(e),n};e.s(["default",()=>n],475254)},16715,e=>{"use strict";let t=(0,e.i(475254).default)("refresh-cw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);e.s(["RefreshCw",()=>t],16715)},37727,e=>{"use strict";let t=(0,e.i(475254).default)("x",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);e.s(["X",()=>t],37727)},531278,e=>{"use strict";let t=(0,e.i(475254).default)("loader-circle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]);e.s(["Loader2",()=>t],531278)},871689,e=>{"use strict";let t=(0,e.i(475254).default)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);e.s(["ArrowLeft",()=>t],871689)},503116,e=>{"use strict";let t=(0,e.i(475254).default)("clock",[["path",{d:"M12 6v6l4 2",key:"mmk7yg"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);e.s(["Clock",()=>t],503116)},555436,e=>{"use strict";let t=(0,e.i(475254).default)("search",[["path",{d:"m21 21-4.34-4.34",key:"14j7rj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}]]);e.s(["Search",()=>t],555436)},283086,e=>{"use strict";let t=(0,e.i(475254).default)("sparkles",[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",key:"1s2grr"}],["path",{d:"M20 2v4",key:"1rf3ol"}],["path",{d:"M22 4h-4",key:"gwowj6"}],["circle",{cx:"4",cy:"20",r:"2",key:"6kqj1y"}]]);e.s(["Sparkles",()=>t],283086)},575822,e=>{"use strict";let t=(0,e.i(475254).default)("coins",[["circle",{cx:"8",cy:"8",r:"6",key:"3yglwk"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18",key:"t5s6rm"}],["path",{d:"M7 6h1v4",key:"1obek4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82",key:"1rbuyh"}]]);e.s(["Coins",()=>t],575822)},492566,99849,e=>{"use strict";var t=e.i(843476),r=e.i(271645);function i(e={}){let{threshold:t=.1,rootMargin:s="50px",triggerOnce:a=!0}=e,[n,l]=(0,r.useState)(!1),o=(0,r.useRef)(null);return(0,r.useEffect)(()=>{let e=o.current;if(!e||n&&a)return;let r=new IntersectionObserver(([t])=>{t.isIntersecting?(l(!0),a&&r.unobserve(e)):a||l(!1)},{threshold:t,rootMargin:s});return r.observe(e),()=>{r.disconnect()}},[t,s,a,n]),[o,n]}e.s(["useIntersectionObserver",()=>i],99849);let s=(0,r.lazy)(()=>e.A(505504).then(e=>({default:e.Footer})));function a({children:e,showFooter:a=!0,footerVariant:n="full",className:l=""}){let[o,c]=i({threshold:.1,rootMargin:"200px",triggerOnce:!0});return(0,t.jsxs)("div",{className:`flex flex-col min-h-screen ${l}`,children:[(0,t.jsx)("main",{className:"flex-grow flex flex-col",children:e}),a&&(0,t.jsx)("div",{ref:o,className:"mt-auto shrink-0",children:c&&(0,t.jsx)(r.Suspense,{fallback:(0,t.jsx)("footer",{className:"border-t border-[rgba(255,255,255,0.12)] bg-[#030510]/50 backdrop-blur-xl w-full relative z-10",children:(0,t.jsx)("div",{className:"max-w-7xl mx-auto px-4 sm:px-6 py-6",children:(0,t.jsxs)("div",{className:"text-sm text-[#9fb3c9] text-center",children:["© ",new Date().getFullYear()," GALX. All rights reserved."]})})}),children:(0,t.jsx)(s,{full:"full"===n,className:"mt-auto shrink-0"})})})]})}e.s(["PageLayout",()=>a],492566)},687130,e=>{"use strict";let t=(0,e.i(475254).default)("funnel",[["path",{d:"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",key:"sc7q7i"}]]);e.s(["Filter",()=>t],687130)},715788,e=>{"use strict";let t=(0,e.i(475254).default)("truck",[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2",key:"wrbu53"}],["path",{d:"M15 18H9",key:"1lyqi6"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",key:"lysw3i"}],["circle",{cx:"17",cy:"18",r:"2",key:"332jqn"}],["circle",{cx:"7",cy:"18",r:"2",key:"19iecd"}]]);e.s(["Truck",()=>t],715788)},245423,e=>{"use strict";let t=(0,e.i(475254).default)("bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);e.s(["Bell",()=>t],245423)},878894,e=>{"use strict";let t=(0,e.i(475254).default)("triangle-alert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);e.s(["AlertTriangle",()=>t],878894)},263488,e=>{"use strict";let t=(0,e.i(475254).default)("mail",[["path",{d:"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",key:"132q7q"}],["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2",key:"izxlao"}]]);e.s(["Mail",()=>t],263488)},194983,e=>{"use strict";let t=(0,e.i(475254).default)("message-circle",[["path",{d:"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",key:"1sd12s"}]]);e.s(["MessageCircle",()=>t],194983)},581418,e=>{"use strict";let t=(0,e.i(475254).default)("shield-check",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);e.s(["ShieldCheck",()=>t],581418)},561659,e=>{"use strict";let t=(0,e.i(475254).default)("credit-card",[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2",key:"ynyp8z"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10",key:"1b3vmo"}]]);e.s(["CreditCard",()=>t],561659)},223827,e=>{"use strict";var t=e.i(843476);function r({text:e,query:r,className:i=""}){let s;if(!r.trim())return(0,t.jsx)("span",{className:i,children:e});let a=r.toLowerCase().split(/\s+/).filter(e=>e.length>0);if(0===a.length)return(0,t.jsx)("span",{className:i,children:e});let n=RegExp(`(${a.map(e=>e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")})`,"gi"),l=[],o=0;for(;null!==(s=n.exec(e));)s.index>o&&l.push(e.substring(o,s.index)),l.push((0,t.jsx)("mark",{className:"bg-indigo-500/30 text-indigo-100 rounded px-1 font-medium",children:s[0]},`highlight-${s.index}`)),o=s.index+s[0].length;return o<e.length&&l.push(e.substring(o)),(0,t.jsx)("span",{className:i,children:l.length>0?l:e})}e.s(["SearchHighlight",()=>r])},94079,130079,787054,571930,92287,e=>{"use strict";var t=e.i(475254);let r=(0,t.default)("book-open-check",[["path",{d:"M12 21V7",key:"gj6g52"}],["path",{d:"m16 12 2 2 4-4",key:"mdajum"}],["path",{d:"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3",key:"8arnkb"}]]);e.s(["BookOpenCheck",()=>r],94079);var i=e.i(818279);let s=[{id:"1",title:"Design specs for flawless decals",slug:"design-specs-flawless-decals",description:"Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.",content:`# Design Specs for Flawless Decals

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
- Follow issuer guidelines`,category:"getting-started",tags:["templates","design","getting-started","compatibility"],author:"GALX Team",createdAt:"2024-01-09T00:00:00Z",updatedAt:"2024-01-15T00:00:00Z",lastModified:"2024-01-15T00:00:00Z",viewCount:1100,featured:!1,published:!0,readingTime:4,relatedArticles:["1","5"]}],a=[{id:"getting-started",name:"Getting Started",description:"Set up your account, secure access, and publish your first drop with confidence.",icon:"rocket",color:"#6366f1",articleCount:2,order:1},{id:"design-quality",name:"Design & Quality",description:"Everything you need for studio-grade prints and fewer reworks.",icon:"sparkles",color:"#8b5cf6",articleCount:2,order:2},{id:"earnings",name:"Marketplace & Royalties",description:"Sell, remix, and get paid without managing fulfillment.",icon:"coins",color:"#ec4899",articleCount:1,order:3},{id:"fulfillment",name:"Shipping & Fulfillment",description:"Production, packaging, and delivery expectations by region.",icon:"truck",color:"#f59e0b",articleCount:1,order:4},{id:"support",name:"Troubleshooting",description:"Diagnose issues quickly and keep your drops on schedule.",icon:"bug",color:"#ef4444",articleCount:1,order:5}];function n(e){if(!e)return!1;let t=e.message?.toLowerCase()||"",r=String(e).toLowerCase();return t.includes("failed to fetch")||t.includes("network error")||t.includes("networkerror")||t.includes("connection")||r.includes("failed to fetch")||r.includes("network error")||e instanceof TypeError}let l=async(e,t)=>{let r=new URLSearchParams;e&&r.append("category",e),void 0!==t&&r.append("featured",t.toString());let s=r.toString(),a=`/api/knowledge-base/articles${s?`?${s}`:""}`;return(await (0,i.apiGet)(a,{skipAuth:!0})).data||[]},o=async e=>{try{return(await (0,i.apiGet)(`/api/knowledge-base/articles/${e}`,{skipAuth:!0})).data||null}catch(t){if(console.warn("Failed to fetch article from API, trying fallback data:",t),n(t)){let t=s.find(t=>t.id===e||t.slug===e);return t&&t.published?t:null}return null}},c=async(e,t=3)=>{try{return(await (0,i.apiGet)(`/api/knowledge-base/articles/${e}/related?limit=${t}`,{skipAuth:!0})).data||[]}catch(r){if(console.warn("Failed to fetch related articles from API, using fallback data:",r),n(r)){let r=s.find(t=>t.id===e);if(r&&r.relatedArticles){let i=s.filter(t=>r.relatedArticles?.includes(t.id)&&t.published&&t.id!==e).slice(0,t);if(i.length<t){let a=s.filter(t=>t.category===r.category&&t.published&&t.id!==e&&!r.relatedArticles?.includes(t.id)).slice(0,t-i.length);i.push(...a)}return i}}return[]}},d=async()=>{try{return(await (0,i.apiGet)("/api/knowledge-base/categories",{skipAuth:!0})).data||[]}catch(e){if(console.warn("Failed to fetch categories from API, using fallback data:",e),n(e))return a;return[]}},u=async(e,t=20)=>{if(!e.trim())return[];try{return(await (0,i.apiGet)(`/api/knowledge-base/search?q=${encodeURIComponent(e)}&limit=${t}`,{skipAuth:!0})).data||[]}catch(r){if(console.warn("Failed to search articles from API, using fallback search:",r),n(r)){let r=e.toLowerCase().split(/\s+/),i=[];for(let e of s){if(!e.published)continue;let t=0,s=[];for(let i of r){if(e.title.toLowerCase().includes(i)&&(t+=10,s.push(e.title)),e.description.toLowerCase().includes(i)){t+=5;let r=e.description.match(RegExp(`.{0,50}${i}.{0,50}`,"i"));r&&s.push(r[0])}e.tags.some(e=>e.toLowerCase().includes(i))&&(t+=3),e.category.toLowerCase().includes(i)&&(t+=1)}t>0&&i.push({article:e,relevance:t,highlights:[...new Set(s)].slice(0,3)})}return i.sort((e,t)=>t.relevance-e.relevance),i.slice(0,t)}return[]}},m=async(e=4)=>{try{return(await (0,i.apiGet)(`/api/knowledge-base/articles/popular?limit=${e}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to fetch popular articles from API, using fallback data:",t),n(t))return s.filter(e=>e.published).sort((e,t)=>t.viewCount-e.viewCount).slice(0,e);return[]}};e.s(["getArticle",0,o,"getArticles",0,l,"getCategories",0,d,"getPopularArticles",0,m,"getRelatedArticles",0,c,"searchArticles",0,u],130079);let h="kb_bookmarks",p="kb_feedback",g="kb_recent_searches",x="kb_reading_progress",f="kb_recently_viewed",b=()=>{try{let e=localStorage.getItem(h);return e?JSON.parse(e):[]}catch{return[]}},y=e=>{let t=b();t.find(t=>t.articleId===e.id)||(t.unshift({articleId:e.id,articleTitle:e.title,articleSlug:e.slug,category:e.category,bookmarkedAt:new Date().toISOString()}),localStorage.setItem(h,JSON.stringify(t)))},w=e=>{let t=b().filter(t=>t.articleId!==e);localStorage.setItem(h,JSON.stringify(t))},v=e=>b().some(t=>t.articleId===e),j=()=>{try{let e=localStorage.getItem(p);return e?JSON.parse(e):[]}catch{return[]}},k=(e=10)=>{try{let t=localStorage.getItem(g);return(t?JSON.parse(t):[]).slice(0,e)}catch{return[]}},N=(e=5)=>{try{let t=localStorage.getItem(f);return(t?JSON.parse(t):[]).slice(0,e)}catch{return[]}};e.s(["addBookmark",0,y,"addRecentSearch",0,e=>{if(!e.trim())return;let t=k(20),r=e.trim().toLowerCase(),i=t.filter(e=>e.toLowerCase()!==r);i.unshift(r),localStorage.setItem(g,JSON.stringify(i.slice(0,20)))},"addRecentlyViewed",0,e=>{try{let t=N(20),r={articleId:e.id,articleTitle:e.title,articleSlug:e.slug,category:e.category,viewedAt:new Date().toISOString()},i=t.filter(t=>t.articleId!==e.id);i.unshift(r),localStorage.setItem(f,JSON.stringify(i.slice(0,20)))}catch{}},"clearRecentSearches",0,()=>{localStorage.removeItem(g)},"clearRecentlyViewed",0,()=>{localStorage.removeItem(f)},"generateSearchSuggestions",0,(e,t,r=5)=>{if(!e.trim())return[];let i=e.toLowerCase(),s=new Set;for(let e of t){if(e.title.toLowerCase().includes(i)){for(let t of e.title.split(/\s+/))if(t.toLowerCase().startsWith(i)&&t.length>i.length&&(s.add(t),s.size>=r))break}if(s.size>=r)break}if(s.size<r)for(let e of t){for(let t of e.tags)if(t.toLowerCase().includes(i)&&!s.has(t)&&(s.add(t),s.size>=r))break;if(s.size>=r)break}return Array.from(s).slice(0,r)},"getArticleFeedback",0,e=>j().find(t=>t.articleId===e)||null,"getBookmarks",0,b,"getFeedback",0,j,"getRecentSearches",0,k,"getRecentlyViewed",0,N,"isBookmarked",0,v,"removeBookmark",0,w,"saveReadingProgress",0,(e,t)=>{try{let r=localStorage.getItem(x),i=r?JSON.parse(r):{};i[e]={progress:Math.min(100,Math.max(0,t)),lastReadAt:new Date().toISOString()},localStorage.setItem(x,JSON.stringify(i))}catch{}},"submitFeedback",0,(e,t,r)=>{let i=j(),s=i.findIndex(t=>t.articleId===e),a={articleId:e,helpful:t,timestamp:new Date().toISOString(),comment:r};s>=0?i[s]=a:i.push(a),localStorage.setItem(p,JSON.stringify(i))}],787054);var S=e.i(843476),C=e.i(271645);let A=(0,t.default)("bookmark",[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z",key:"1fy3hk"}]]);e.s(["Bookmark",()=>A],571930);let P=(0,t.default)("bookmark-check",[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z",key:"169p4p"}],["path",{d:"m9 10 2 2 4-4",key:"1gnqz4"}]]);function T({article:e,className:t="",variant:r="icon"}){let[i,s]=(0,C.useState)(!1);(0,C.useEffect)(()=>{s(v(e.id))},[e.id]);let a=()=>{i?(w(e.id),s(!1)):(y(e),s(!0))};return"button"===r?(0,S.jsx)("button",{onClick:a,className:`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${i?"bg-amber-500/20 text-amber-200 border-2 border-amber-400/40":"bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-white/20"} ${t}`,"aria-label":i?"Remove bookmark":"Bookmark article",children:i?(0,S.jsxs)(S.Fragment,{children:[(0,S.jsx)(P,{className:"h-4 w-4"}),(0,S.jsx)("span",{children:"Saved"})]}):(0,S.jsxs)(S.Fragment,{children:[(0,S.jsx)(A,{className:"h-4 w-4"}),(0,S.jsx)("span",{children:"Save"})]})}):(0,S.jsx)("button",{onClick:a,className:`p-2 rounded-lg transition ${i?"bg-amber-500/20 text-amber-300 hover:bg-amber-500/30":"bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"} ${t}`,"aria-label":i?"Remove bookmark":"Bookmark article",children:i?(0,S.jsx)(P,{className:"h-5 w-5"}):(0,S.jsx)(A,{className:"h-5 w-5"})})}e.s(["BookmarkButton",()=>T],92287)},204386,e=>{"use strict";var t=e.i(843476),r=e.i(271645),i=e.i(522016),s=e.i(618566),a=e.i(871689),n=e.i(555436),l=e.i(194983),o=e.i(263488),c=e.i(581418),d=e.i(475254);let u=(0,d.default)("clock-3",[["path",{d:"M12 6v6h4",key:"135r8i"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]),m=(0,d.default)("rocket",[["path",{d:"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",key:"m3kijz"}],["path",{d:"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",key:"1fmvmk"}],["path",{d:"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0",key:"1f8sc4"}],["path",{d:"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",key:"qeys4"}]]);var h=e.i(283086),p=e.i(575822),g=e.i(715788);let x=(0,d.default)("life-buoy",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m4.93 4.93 4.24 4.24",key:"1ymg45"}],["path",{d:"m14.83 9.17 4.24-4.24",key:"1cb5xl"}],["path",{d:"m14.83 14.83 4.24 4.24",key:"q42g0n"}],["path",{d:"m9.17 14.83-4.24 4.24",key:"bqpfvv"}],["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}]]),f=(0,d.default)("bug",[["path",{d:"M12 20v-9",key:"1qisl0"}],["path",{d:"M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z",key:"uouzyp"}],["path",{d:"M14.12 3.88 16 2",key:"qol33r"}],["path",{d:"M21 21a4 4 0 0 0-3.81-4",key:"1b0z45"}],["path",{d:"M21 5a4 4 0 0 1-3.55 3.97",key:"5cxbf6"}],["path",{d:"M22 13h-4",key:"1jl80f"}],["path",{d:"M3 21a4 4 0 0 1 3.81-4",key:"1fjd4g"}],["path",{d:"M3 5a4 4 0 0 0 3.55 3.97",key:"1d7oge"}],["path",{d:"M6 13H2",key:"82j7cp"}],["path",{d:"m8 2 1.88 1.88",key:"fmnt4t"}],["path",{d:"M9 7.13V6a3 3 0 1 1 6 0v1.13",key:"1vgav8"}]]);var b=e.i(16715),y=e.i(561659),w=e.i(94079),v=e.i(245423),j=e.i(37727),k=e.i(531278),N=e.i(130079),S=e.i(223827);e.i(247167);var C=e.i(878894);function A(){let[e,i]=(0,r.useState)(!1),[s,a]=(0,r.useState)(!1);return((0,r.useEffect)(()=>{let e=async()=>{try{(await fetch("http://localhost:3000/api/health",{method:"GET",headers:{"Content-Type":"application/json"}})).ok?i(!1):i(!0)}catch(e){i(!0)}};e();let t=setInterval(e,3e4);return()=>clearInterval(t)},[]),!e||s)?null:(0,t.jsx)("div",{className:"fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-md",children:(0,t.jsx)("div",{className:"rounded-xl border-2 border-amber-400/50 bg-gradient-to-br from-amber-500/20 to-amber-600/10 p-4 ring-1 ring-amber-400/30 shadow-lg backdrop-blur",children:(0,t.jsxs)("div",{className:"flex items-start gap-3",children:[(0,t.jsx)("div",{className:"rounded-lg bg-amber-500/20 p-2 border border-amber-400/30",children:(0,t.jsx)(C.AlertTriangle,{className:"h-5 w-5 text-amber-300"})}),(0,t.jsxs)("div",{className:"flex-1 min-w-0",children:[(0,t.jsx)("h4",{className:"text-sm font-semibold text-white mb-1",children:"Using Offline Mode"}),(0,t.jsx)("p",{className:"text-xs text-amber-100/90 leading-relaxed",children:"Backend API is unavailable. Showing cached content. Some features may be limited."})]}),(0,t.jsx)("button",{onClick:()=>a(!0),className:"text-amber-200 hover:text-white transition p-1","aria-label":"Dismiss banner",children:(0,t.jsx)(j.X,{className:"h-4 w-4"})})]})})})}var P=e.i(503116),T=e.i(787054);function M({query:e,articles:r,onSelect:i,onClear:s,className:a=""}){let n=(0,T.getRecentSearches)(5),l=(0,T.generateSearchSuggestions)(e,r,5);return e.trim()||0!==n.length?(0,t.jsxs)("div",{className:`absolute top-full left-0 right-0 mt-2 rounded-xl border-2 border-indigo-400/40 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-4 ring-1 ring-indigo-400/50 shadow-xl backdrop-blur z-50 ${a}`,children:[e.trim()&&l.length>0&&(0,t.jsxs)("div",{className:"mb-4",children:[(0,t.jsx)("div",{className:"flex items-center gap-2 mb-3",children:(0,t.jsx)("span",{className:"text-xs font-semibold text-indigo-300 uppercase tracking-wider",children:"Suggestions"})}),(0,t.jsx)("div",{className:"space-y-1",children:l.map((e,r)=>(0,t.jsx)("button",{onClick:()=>i(e),className:"w-full text-left px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-500/10 hover:text-indigo-200 transition-colors",children:e},r))})]}),!e.trim()&&n.length>0&&(0,t.jsxs)("div",{children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-3",children:[(0,t.jsx)("span",{className:"text-xs font-semibold text-slate-400 uppercase tracking-wider",children:"Recent Searches"}),(0,t.jsxs)("button",{onClick:s,className:"text-xs text-slate-500 hover:text-slate-300 transition flex items-center gap-1",children:[(0,t.jsx)(j.X,{className:"h-3 w-3"}),"Clear"]})]}),(0,t.jsx)("div",{className:"space-y-1",children:n.map((e,r)=>(0,t.jsxs)("button",{onClick:()=>i(e),className:"w-full text-left px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-500/10 hover:text-indigo-200 transition-colors flex items-center gap-2",children:[(0,t.jsx)(P.Clock,{className:"h-3.5 w-3.5 text-slate-500"}),e]},r))})]})]}):null}var E=e.i(92287);function R({articles:e,className:r=""}){let s=(0,T.getRecentlyViewed)(5);return 0===s.length?null:(0,t.jsxs)("div",{className:`rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur ${r}`,children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-6 pb-4 border-b border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3",children:[(0,t.jsx)("div",{className:"rounded-lg bg-indigo-500/20 p-2 border border-indigo-400/30",children:(0,t.jsx)(P.Clock,{className:"h-5 w-5 text-indigo-300"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("h3",{className:"text-lg font-bold text-white",children:"Recently Viewed"}),(0,t.jsx)("p",{className:"text-xs text-slate-400 mt-0.5",children:"Continue where you left off"})]})]}),s.length>0&&(0,t.jsxs)("button",{onClick:T.clearRecentlyViewed,className:"text-xs text-slate-500 hover:text-slate-300 transition flex items-center gap-1","aria-label":"Clear recently viewed",children:[(0,t.jsx)(j.X,{className:"h-3.5 w-3.5"}),"Clear"]})]}),(0,t.jsx)("div",{className:"space-y-3",children:s.map(r=>{let s,a,n,l,o,c=e.find(e=>e.id===r.articleId)||null;return c?(0,t.jsx)(i.default,{href:`/support/article/${r.articleSlug}`,className:"group block rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-4 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5",children:(0,t.jsxs)("div",{className:"flex items-start justify-between gap-3",children:[(0,t.jsxs)("div",{className:"flex-1 min-w-0",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 mb-2",children:[(0,t.jsx)("span",{className:"inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider",children:c.category.replace("-"," ")}),(0,t.jsxs)("span",{className:"text-xs text-slate-500 flex items-center gap-1",children:[(0,t.jsx)(P.Clock,{className:"h-3 w-3"}),(s=new Date(r.viewedAt),n=Math.floor((a=new Date().getTime()-s.getTime())/6e4),l=Math.floor(a/36e5),o=Math.floor(a/864e5),n<1?"Just now":n<60?`${n}m ago`:l<24?`${l}h ago`:o<7?`${o}d ago`:s.toLocaleDateString())]})]}),(0,t.jsx)("h4",{className:"text-sm font-semibold text-white mb-1 group-hover:text-indigo-200 transition-colors overflow-hidden text-ellipsis",style:{display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"},children:c.title}),(0,t.jsx)("p",{className:"text-xs text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap",children:c.description})]}),(0,t.jsx)(w.BookOpenCheck,{className:"h-4 w-4 text-slate-600 group-hover:text-indigo-400 transition-colors flex-shrink-0 mt-1"})]})},r.articleId):null})})]})}var I=e.i(687130),O=e.i(571930),L=e.i(492566);function B({icon:e,title:r,description:i,pill:s}){return(0,t.jsxs)("div",{className:"rounded-2xl border border-white/10 bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-sm font-semibold text-white",children:[e,(0,t.jsx)("span",{children:r})]}),(0,t.jsx)("span",{className:"rounded-full bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-100 ring-1 ring-white/10",children:s})]}),(0,t.jsx)("p",{className:"mt-2 text-sm text-slate-300 leading-relaxed",children:i})]})}let F={rocket:m,sparkles:h.Sparkles,coins:p.Coins,truck:g.Truck,bug:f,"credit-card":y.CreditCard};function D(){let e,d=(0,s.useRouter)(),[m,p]=(0,r.useState)(""),[g,f]=(0,r.useState)(null),[y,C]=(0,r.useState)([]),[P,D]=(0,r.useState)([]),[$,U]=(0,r.useState)([]),[_,z]=(0,r.useState)([]),[q,G]=(0,r.useState)(!1),[V,Z]=(0,r.useState)(!0),[K,H]=(0,r.useState)(!1),[W,X]=(0,r.useState)(!1),[J,Y]=(0,r.useState)(null),[Q,ee]=(0,r.useState)(!1);(0,r.useEffect)(()=>{(async()=>{Z(!0);try{let[e,t,r]=await Promise.all([(0,N.getPopularArticles)(4),(0,N.getCategories)(),(0,N.getArticles)()]);C(e),U(t),D(r)}catch(e){console.warn("Support data loading completed with fallback:",e)}finally{Z(!1)}})()},[]),(0,r.useEffect)(()=>{if(!m.trim()){z([]),G(!1),H(!0);return}let e=setTimeout(async()=>{G(!0),H(!1);try{let e=await (0,N.searchArticles)(m,10);z(e),(0,T.addRecentSearch)(m)}catch(e){console.error("Search failed:",e),z([])}finally{G(!1)}},300);return()=>clearTimeout(e)},[m]),(0,r.useEffect)(()=>{let e=e=>{if((e.metaKey||e.ctrlKey)&&"k"===e.key){e.preventDefault();let t=document.querySelector('input[type="search"]');t&&(t.focus(),t.select())}if("Escape"===e.key&&m){p("");let e=document.querySelector('input[type="search"]');e&&e.blur()}if("ArrowDown"===e.key&&_.length>0&&document.activeElement?.tagName==="INPUT"){e.preventDefault();let t=document.querySelector("[data-search-result]");t&&t.focus()}if("/"===e.key&&document.activeElement?.tagName!=="INPUT"&&document.activeElement?.tagName!=="TEXTAREA"){e.preventDefault();let t=document.querySelector('input[type="search"]');t&&t.focus()}};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[m,_]);let et=e=>{d.push(`/support/article/${e.slug}`)},er=e=>`${e.readingTime||5} min read`,ei=Q?(0,T.getBookmarks)().map(e=>P.find(t=>t.id===e.articleId)).filter(e=>void 0!==e):g?P.filter(e=>e.category===g):y,es=J?ei.filter(e=>e.tags.includes(J)):ei;return(0,t.jsx)(L.PageLayout,{children:(0,t.jsxs)("div",{className:"bg-slate-950 text-white w-full",children:[(0,t.jsx)(A,{}),(0,t.jsxs)("div",{className:"relative overflow-hidden",children:[(0,t.jsx)("div",{className:"absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950"}),(0,t.jsx)("div",{className:"absolute -left-40 top-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl"}),(0,t.jsx)("div",{className:"absolute right-20 top-32 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl"}),(0,t.jsxs)("div",{className:"relative mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-16 space-y-8 sm:space-y-10",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between gap-4",children:[(0,t.jsxs)(i.default,{href:"/",className:"inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10",children:[(0,t.jsx)(a.ArrowLeft,{className:"h-4 w-4"}),"Back to Home"]}),(0,t.jsxs)("div",{className:"hidden sm:flex items-center gap-3 text-sm text-slate-300",children:[(0,t.jsx)(c.ShieldCheck,{className:"h-4 w-4 text-emerald-300"}),(0,t.jsx)("span",{children:"All systems operational"}),(0,t.jsx)("span",{className:"text-slate-500",children:"•"}),(0,t.jsx)(u,{className:"h-4 w-4 text-indigo-300"}),(0,t.jsx)("span",{children:"Avg. first reply: under 2 hours"})]})]}),(0,t.jsxs)("div",{className:"rounded-2xl bg-slate-900/70 px-8 py-12 ring-1 ring-white/10 backdrop-blur space-y-10",children:[(0,t.jsxs)("div",{className:"flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between",children:[(0,t.jsxs)("div",{className:"space-y-4",children:[(0,t.jsxs)("div",{className:"inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20",children:[(0,t.jsx)(w.BookOpenCheck,{className:"h-3.5 w-3.5 text-indigo-300"}),(0,t.jsx)("p",{className:"text-xs font-semibold uppercase tracking-[0.15em] text-indigo-200/90",children:"Support & Knowledge Base"})]}),(0,t.jsx)("h1",{className:"text-5xl font-bold leading-[1.1] sm:text-6xl bg-gradient-to-r from-white via-indigo-100 to-fuchsia-100 bg-clip-text text-transparent",children:"How can we help?"}),(0,t.jsx)("p",{className:"text-xl text-slate-200 max-w-3xl leading-relaxed",children:"Clear answers for designing, shipping, royalties, and account security—plus real humans when you need them."})]}),(0,t.jsxs)("div",{className:"flex h-full items-start gap-3 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/5 px-5 py-4 ring-1 ring-amber-400/20 border border-amber-400/10",children:[(0,t.jsx)("div",{className:"rounded-lg bg-amber-500/20 p-2",children:(0,t.jsx)(v.Bell,{className:"h-5 w-5 text-amber-300"})}),(0,t.jsxs)("div",{className:"text-sm space-y-1",children:[(0,t.jsx)("div",{className:"font-semibold text-white",children:"Priority creators"}),(0,t.jsx)("div",{className:"text-slate-300 leading-relaxed",children:"Pro/Studio tickets are fast-tracked with live triage."})]})]})]}),(0,t.jsxs)("div",{className:"flex flex-col gap-4",children:[(0,t.jsxs)("div",{className:"flex flex-col gap-4 md:flex-row md:items-center",children:[(0,t.jsxs)("label",{className:"relative flex-1",htmlFor:"kb-search",children:[(0,t.jsx)(n.Search,{className:`absolute left-3 top-3.5 h-5 w-5 ${q?"text-indigo-400 animate-pulse":"text-slate-400"}`,"aria-hidden":"true"}),(0,t.jsx)("input",{id:"kb-search",type:"search",value:m,onChange:e=>{p(e.target.value),H(!0)},onFocus:()=>H(!0),onBlur:()=>setTimeout(()=>H(!1),200),placeholder:"Search articles, policies, or troubleshooting... (⌘K or /)","aria-label":"Search knowledge base articles","aria-describedby":"search-hint",className:"w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-base text-white placeholder:text-slate-400 focus:border-indigo-400 focus:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 transition"}),(0,t.jsx)("span",{id:"search-hint",className:"sr-only",children:"Press Cmd+K or Ctrl+K to focus search"}),m&&(0,t.jsx)("button",{onClick:()=>{p(""),H(!0)},className:"absolute right-3 top-3.5 text-slate-400 hover:text-white transition",children:(0,t.jsx)(j.X,{className:"h-5 w-5"})}),K&&(0,t.jsx)(M,{query:m,articles:P,onSelect:e=>{p(e),H(!1)},onClear:()=>{(0,T.clearRecentSearches)(),H(!1)}})]}),(0,t.jsxs)("div",{className:"flex gap-3",children:[(0,t.jsxs)("button",{onClick:()=>X(!W),className:`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${W||J||g?"bg-indigo-500/30 text-white ring-2 ring-indigo-400/50":"bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10"}`,children:[(0,t.jsx)(I.Filter,{className:"h-4 w-4"}),"Filters"]}),(0,t.jsxs)("button",{onClick:()=>ee(!Q),className:`relative flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${Q?"bg-amber-500/30 text-amber-200 ring-2 ring-amber-400/50":"bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10"}`,children:[(0,t.jsx)(O.Bookmark,{className:"h-4 w-4"}),"Saved",(0,T.getBookmarks)().length>0&&(0,t.jsx)("span",{className:"ml-1 rounded-full bg-indigo-500/30 px-2 py-0.5 text-[10px] font-bold text-indigo-200 ring-1 ring-indigo-400/40",children:(0,T.getBookmarks)().length})]})]})]}),(W||J||g)&&(0,t.jsxs)("div",{className:"flex flex-wrap items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/5",children:[(0,t.jsx)("span",{className:"text-xs font-semibold text-slate-400 uppercase tracking-wider",children:"Filters:"}),g&&(0,t.jsxs)("button",{onClick:()=>f(null),className:"inline-flex items-center gap-2 rounded-lg bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/40",children:[$.find(e=>e.id===g)?.name||g,(0,t.jsx)(j.X,{className:"h-3 w-3"})]}),J&&(0,t.jsxs)("button",{onClick:()=>Y(null),className:"inline-flex items-center gap-2 rounded-lg bg-fuchsia-500/20 px-3 py-1.5 text-xs font-semibold text-fuchsia-200 ring-1 ring-fuchsia-400/40",children:[J,(0,t.jsx)(j.X,{className:"h-3 w-3"})]}),(g||J)&&(0,t.jsx)("button",{onClick:()=>{f(null),Y(null)},className:"text-xs text-slate-400 hover:text-white transition",children:"Clear all"}),W&&!J&&(0,t.jsx)("div",{className:"flex flex-wrap gap-2",children:(e=new Set,P.forEach(t=>{t.tags.forEach(t=>e.add(t))}),Array.from(e).sort()).slice(0,8).map(e=>(0,t.jsx)("button",{onClick:()=>Y(e),className:"rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-white/10 hover:bg-fuchsia-500/20 hover:text-fuchsia-200 hover:ring-fuchsia-400/40 transition",children:e},e))})]}),(0,t.jsxs)("div",{className:"grid w-full gap-3 sm:grid-cols-2",children:[(0,t.jsxs)("button",{className:"flex items-center justify-center gap-2 rounded-xl bg-indigo-500/20 px-4 py-3 text-sm font-medium text-white ring-1 ring-indigo-300/40 transition hover:bg-indigo-500/30 active:scale-95",children:[(0,t.jsx)(l.MessageCircle,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"hidden sm:inline",children:"Live chat (9am–9pm PT)"}),(0,t.jsx)("span",{className:"sm:hidden",children:"Live chat"})]}),(0,t.jsxs)("button",{className:"flex items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10 transition hover:bg-white/10 active:scale-95",children:[(0,t.jsx)(o.Mail,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"hidden sm:inline",children:"Email support@galx.ai"}),(0,t.jsx)("span",{className:"sm:hidden",children:"Email"})]})]})]}),m&&(0,t.jsxs)("div",{className:"rounded-xl border-2 border-indigo-400/40 bg-gradient-to-br from-indigo-500/15 via-indigo-500/10 to-transparent p-6 ring-1 ring-indigo-400/50 backdrop-blur shadow-lg shadow-indigo-500/10",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-6 pb-4 border-b border-indigo-400/20",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3",children:[(0,t.jsx)("div",{className:"rounded-lg bg-indigo-500/20 p-2 border border-indigo-400/30",children:(0,t.jsx)(n.Search,{className:"h-5 w-5 text-indigo-300"})}),(0,t.jsxs)("div",{children:[(0,t.jsxs)("h3",{className:"text-xl font-bold text-white flex items-center gap-2",children:["Search Results",q&&(0,t.jsx)(k.Loader2,{className:"h-4 w-4 animate-spin text-indigo-300"})]}),(0,t.jsx)("p",{className:"text-xs text-slate-400 mt-0.5",children:"Found matching articles"})]})]}),(0,t.jsx)("div",{className:"px-4 py-2 rounded-lg bg-indigo-500/20 border border-indigo-400/30",children:(0,t.jsxs)("span",{className:"text-sm font-semibold text-indigo-100",children:[_.length," ",1===_.length?"result":"results"]})})]}),_.length>0?(0,t.jsx)("div",{className:"space-y-3",children:_.map(e=>(0,t.jsxs)("div",{"data-search-result":!0,tabIndex:0,onKeyDown:t=>{"Enter"===t.key&&et(e.article)},className:"group relative rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-5 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 cursor-pointer",children:[(0,t.jsx)("div",{className:"absolute top-4 right-4",children:(0,t.jsx)(E.BookmarkButton,{article:e.article})}),(0,t.jsxs)("div",{onClick:()=>et(e.article),className:"w-full",children:[(0,t.jsxs)("div",{className:"flex items-start justify-between gap-4 mb-3 pr-10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 flex-wrap",children:[(0,t.jsx)("span",{className:"inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider",children:e.article.category.replace("-"," ")}),(0,t.jsxs)("span",{className:"text-xs font-medium text-slate-400 flex items-center gap-1",children:[(0,t.jsx)(u,{className:"h-3 w-3"}),er(e.article)]})]}),e.article.featured&&(0,t.jsx)("span",{className:"rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-100 ring-1 ring-amber-400/30",children:"Featured"})]}),(0,t.jsx)("h4",{className:"text-lg font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors",children:(0,t.jsx)(S.SearchHighlight,{text:e.article.title,query:m})}),(0,t.jsx)("p",{className:"text-sm text-slate-300 leading-relaxed mb-3",children:(0,t.jsx)(S.SearchHighlight,{text:e.article.description,query:m})}),e.highlights.length>0&&(0,t.jsxs)("div",{className:"mt-3 pt-3 border-t border-white/5 rounded-lg bg-indigo-500/5 p-3",children:[(0,t.jsx)("div",{className:"flex items-start gap-2 mb-1",children:(0,t.jsx)("span",{className:"text-[10px] font-semibold text-indigo-300 uppercase tracking-wider",children:"Quick Answer"})}),(0,t.jsxs)("p",{className:"text-xs text-slate-300 leading-relaxed",children:['"',(0,t.jsx)(S.SearchHighlight,{text:e.highlights[0].substring(0,150)+(e.highlights[0].length>150?"...":""),query:m}),'"']})]}),(0,t.jsxs)("div",{className:"mt-4 flex items-center justify-between",children:[(0,t.jsxs)("div",{className:"inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity",children:["Read article",(0,t.jsx)("span",{className:"transition group-hover:translate-x-1",children:"→"})]}),(0,t.jsx)("div",{className:"flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity",children:(0,t.jsxs)("span",{className:"text-xs text-slate-500",children:[e.article.viewCount.toLocaleString()," views"]})})]})]})]},e.article.id))}):!q&&(0,t.jsxs)("div",{className:"text-center py-12",children:[(0,t.jsx)(n.Search,{className:"h-12 w-12 text-slate-600 mx-auto mb-4"}),(0,t.jsx)("p",{className:"text-slate-300 font-medium",children:"No articles found"}),(0,t.jsx)("p",{className:"text-sm text-slate-500 mt-1",children:"Try different keywords or browse categories below"})]})]}),(0,t.jsxs)("div",{className:"grid gap-4 sm:grid-cols-3",children:[(0,t.jsx)(B,{icon:(0,t.jsx)(c.ShieldCheck,{className:"h-5 w-5 text-emerald-300"}),title:"Platform status",description:"Print, designer, and marketplace are healthy. Incident response on-call 24/7.",pill:"All green"}),(0,t.jsx)(B,{icon:(0,t.jsx)(u,{className:"h-5 w-5 text-indigo-300"}),title:"Help by role",description:"Creators: design and royalties. Buyers: shipping and returns. Admins: compliance & billing.",pill:"Role-aware"}),(0,t.jsx)(B,{icon:(0,t.jsx)(b.RefreshCw,{className:"h-5 w-5 text-fuchsia-300"}),title:"Resolution guarantee",description:"We escalate stuck tickets after 48 hours and comp credits for any failed SLAs.",pill:"SLA-backed"})]})]}),m?null:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("section",{className:"grid gap-8 lg:grid-cols-[1.5fr_1fr]",children:[(0,t.jsxs)("div",{className:"rounded-2xl bg-slate-900/60 p-8 ring-1 ring-white/10 backdrop-blur border border-white/5",children:[(0,t.jsxs)("div",{className:"flex items-start justify-between gap-4 mb-8 pb-6 border-b border-white/10",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3",children:[(0,t.jsx)("div",{className:"rounded-lg bg-indigo-500/20 p-2.5 border border-indigo-400/30",children:(0,t.jsx)(w.BookOpenCheck,{className:"h-6 w-6 text-indigo-300"})}),(0,t.jsxs)("div",{children:[(0,t.jsx)("h2",{className:"text-2xl font-bold text-white",children:"Popular answers"}),(0,t.jsx)("p",{className:"text-xs text-slate-400 mt-1",children:"Most helpful articles this week"})]})]}),(0,t.jsx)("span",{className:"rounded-full bg-indigo-500/15 px-3 py-1.5 text-[10px] font-bold text-indigo-200 ring-1 ring-indigo-400/30 uppercase tracking-wider",children:"Curated"})]}),V?(0,t.jsx)("div",{className:"mt-6 flex items-center justify-center py-12",children:(0,t.jsx)(k.Loader2,{className:"h-8 w-8 animate-spin text-indigo-400"})}):0===es.length&&Q?(0,t.jsxs)("div",{className:"text-center py-12",children:[(0,t.jsx)(O.Bookmark,{className:"h-16 w-16 text-slate-600 mx-auto mb-4"}),(0,t.jsx)("p",{className:"text-slate-300 font-medium text-lg mb-2",children:"No saved articles yet"}),(0,t.jsx)("p",{className:"text-sm text-slate-500",children:"Bookmark articles to save them for later"})]}):(0,t.jsx)("div",{className:"grid gap-4 md:grid-cols-2",children:es.map((e,r)=>(0,t.jsxs)("div",{className:"group relative rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-1",children:[(0,t.jsxs)("div",{className:"absolute top-4 right-4 flex items-center gap-2",children:[(0,t.jsx)(E.BookmarkButton,{article:e}),!Q&&(0,t.jsx)("div",{className:"text-4xl font-black text-slate-800/20 group-hover:text-indigo-500/20 transition-colors",children:String(r+1).padStart(2,"0")})]}),(0,t.jsxs)("button",{onClick:()=>et(e),className:"w-full text-left",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 mb-4 flex-wrap",children:[(0,t.jsx)("span",{className:"inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider",children:e.category.replace("-"," ")}),(0,t.jsxs)("span",{className:"text-xs font-medium text-slate-500 flex items-center gap-1",children:[(0,t.jsx)(u,{className:"h-3 w-3"}),er(e)]}),e.featured&&(0,t.jsx)("span",{className:"rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-100 ring-1 ring-amber-400/30",children:"Featured"})]}),(0,t.jsx)("h3",{className:"text-lg font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors pr-16",children:e.title}),(0,t.jsx)("p",{className:"text-sm text-slate-300 leading-relaxed mb-4",children:e.description}),e.tags.length>0&&(0,t.jsx)("div",{className:"flex flex-wrap gap-1.5 mb-4",children:e.tags.slice(0,3).map(e=>(0,t.jsx)("span",{onClick:t=>{t.stopPropagation(),Y(e),X(!0)},className:"inline-flex items-center rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-white/10 hover:bg-fuchsia-500/20 hover:text-fuchsia-200 hover:ring-fuchsia-400/40 transition cursor-pointer",children:e},e))}),(0,t.jsxs)("div",{className:"inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity",children:["Read article",(0,t.jsx)("span",{className:"transition group-hover:translate-x-1",children:"→"})]})]})]},e.id))})]}),(0,t.jsxs)("div",{className:"space-y-4",children:[(0,t.jsx)(R,{articles:P}),(0,t.jsxs)("div",{className:"rounded-2xl bg-gradient-to-br from-indigo-500/20 via-slate-900 to-slate-950 p-6 ring-1 ring-indigo-400/40 backdrop-blur",children:[(0,t.jsxs)("div",{className:"mb-3 flex items-center gap-2",children:[(0,t.jsx)(x,{className:"h-6 w-6 text-indigo-200"}),(0,t.jsx)("h3",{className:"text-xl font-semibold text-white",children:"Get human help fast"})]}),(0,t.jsxs)("ul",{className:"space-y-3 text-sm text-slate-200",children:[(0,t.jsxs)("li",{className:"flex items-start gap-2",children:[(0,t.jsx)("span",{className:"mt-1 h-2 w-2 rounded-full bg-emerald-300"}),"Live triage for design blockers or urgent launches."]}),(0,t.jsxs)("li",{className:"flex items-start gap-2",children:[(0,t.jsx)("span",{className:"mt-1 h-2 w-2 rounded-full bg-indigo-300"}),"White-glove setup for new teams and enterprise rollouts."]}),(0,t.jsxs)("li",{className:"flex items-start gap-2",children:[(0,t.jsx)("span",{className:"mt-1 h-2 w-2 rounded-full bg-fuchsia-300"}),"Billing, refunds, and shipping escalations handled within 1 business day."]})]}),(0,t.jsxs)("div",{className:"mt-5 grid gap-3",children:[(0,t.jsx)("button",{className:"rounded-xl bg-white text-slate-900 px-4 py-3 text-sm font-semibold transition hover:bg-slate-100",children:"Open a priority ticket"}),(0,t.jsx)("button",{className:"rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-indigo-300/60 hover:bg-indigo-500/10",children:"Book onboarding session"})]})]}),(0,t.jsxs)("div",{className:"rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-sm font-semibold text-white",children:[(0,t.jsx)(c.ShieldCheck,{className:"h-5 w-5 text-emerald-300"}),"Status snapshot"]}),(0,t.jsxs)("div",{className:"mt-3 space-y-2 text-sm text-slate-200",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsx)("span",{children:"Designer & uploads"}),(0,t.jsx)("span",{className:"rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100",children:"Operational"})]}),(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsx)("span",{children:"Print & fulfillment"}),(0,t.jsx)("span",{className:"rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100",children:"On schedule"})]}),(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsx)("span",{children:"Payments & wallet"}),(0,t.jsx)("span",{className:"rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100",children:"Healthy"})]}),(0,t.jsx)("div",{className:"rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300 ring-1 ring-white/10",children:"If anything degrades, we'll post updates here and credit impacted orders automatically."})]})]})]})]}),(0,t.jsxs)("section",{className:"space-y-6",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3 mb-6",children:[(0,t.jsx)("div",{className:"h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"}),(0,t.jsx)("h2",{className:"text-2xl font-bold text-white px-4",children:"Browse by Category"}),(0,t.jsx)("div",{className:"h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"})]}),V?(0,t.jsx)("div",{className:"flex items-center justify-center py-12",children:(0,t.jsx)(k.Loader2,{className:"h-8 w-8 animate-spin text-indigo-400"})}):(0,t.jsx)("div",{className:"grid gap-4 lg:grid-cols-2",children:$.map(e=>{let r=F[e.icon]||w.BookOpenCheck;return(0,t.jsx)("button",{onClick:()=>{f(g===e.id?null:e.id),d.push(`/support?category=${e.id}`)},className:`group text-left rounded-2xl border-2 p-6 ring-1 backdrop-blur transition-all ${g===e.id?"border-indigo-400/60 bg-gradient-to-br from-indigo-500/20 to-indigo-500/10 ring-indigo-400/40 shadow-lg shadow-indigo-500/20":"border-white/10 bg-gradient-to-br from-slate-900/60 to-slate-900/40 hover:border-indigo-400/40 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5"}`,children:(0,t.jsxs)("div",{className:"flex items-start gap-4",children:[(0,t.jsx)("div",{className:`rounded-xl p-4 ring-1 transition-all ${g===e.id?"bg-indigo-500/30 ring-indigo-400/50 shadow-lg shadow-indigo-500/20":"bg-white/5 ring-white/10 group-hover:bg-indigo-500/20 group-hover:ring-indigo-400/30"}`,children:(0,t.jsx)(r,{className:`h-7 w-7 transition-colors ${g===e.id?"text-indigo-200":"text-indigo-300 group-hover:text-indigo-200"}`})}),(0,t.jsxs)("div",{className:"flex-1 min-w-0",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between gap-2 mb-2",children:[(0,t.jsx)("h3",{className:"text-xl font-bold text-white group-hover:text-indigo-200 transition-colors",children:e.name}),(0,t.jsx)("span",{className:`text-xs font-bold px-2.5 py-1 rounded-full ${g===e.id?"bg-indigo-500/30 text-indigo-100":"bg-white/5 text-slate-400 group-hover:bg-indigo-500/20 group-hover:text-indigo-200"} transition-colors`,children:e.articleCount})]}),(0,t.jsx)("p",{className:"text-sm text-slate-300 leading-relaxed mb-3",children:e.description}),(0,t.jsxs)("div",{className:"inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity",children:["View guides",(0,t.jsx)("span",{className:"transition group-hover:translate-x-1",children:"→"})]})]})]})},e.id)})})]}),(0,t.jsx)("section",{className:"rounded-2xl bg-gradient-to-br from-indigo-500/10 via-slate-900 to-slate-950 p-8 ring-1 ring-indigo-400/40 backdrop-blur",children:(0,t.jsxs)("div",{className:"flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between",children:[(0,t.jsxs)("div",{children:[(0,t.jsxs)("h2",{className:"text-2xl font-semibold text-white flex items-center gap-2",children:[(0,t.jsx)(h.Sparkles,{className:"h-6 w-6 text-indigo-200"}),"Still need help?"]}),(0,t.jsx)("p",{className:"mt-2 text-slate-300 max-w-3xl",children:"Tell us what you are trying to do—launch a drop, resolve a print issue, or prep enterprise onboarding. We'll route your request to the right specialist and follow with a written summary."})]}),(0,t.jsxs)("div",{className:"grid gap-3 sm:grid-cols-2 lg:w-[420px]",children:[(0,t.jsx)("button",{className:"flex items-center justify-center gap-2 rounded-xl bg-white text-slate-900 px-4 py-3 text-sm font-semibold transition hover:bg-slate-100",children:"Start a chat"}),(0,t.jsx)("button",{className:"flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-indigo-300/60 hover:bg-indigo-500/10",children:"Schedule a call"})]})]})})]})]})]})]})})}e.s(["default",()=>D],204386)},505504,e=>{e.v(t=>Promise.all(["static/chunks/52aa657c6f882ecb.js"].map(t=>e.l(t))).then(()=>t(13642)))}]);