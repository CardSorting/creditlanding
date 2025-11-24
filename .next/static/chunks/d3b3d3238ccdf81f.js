(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,233525,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"warnOnce",{enumerable:!0,get:function(){return a}});let a=e=>{}},818581,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"useMergedRef",{enumerable:!0,get:function(){return s}});let a=e.r(271645);function s(e,t){let r=(0,a.useRef)(null),s=(0,a.useRef)(null);return(0,a.useCallback)(a=>{if(null===a){let e=r.current;e&&(r.current=null,e());let t=s.current;t&&(s.current=null,t())}else e&&(r.current=i(e,a)),t&&(s.current=i(t,a))},[e,t])}function i(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let r=e(t);return"function"==typeof r?r:()=>e(null)}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},998183,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={assign:function(){return l},searchParamsToUrlQuery:function(){return i},urlQueryToSearchParams:function(){return o}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});function i(e){let t={};for(let[r,a]of e.entries()){let e=t[r];void 0===e?t[r]=a:Array.isArray(e)?e.push(a):t[r]=[e,a]}return t}function n(e){return"string"==typeof e?e:("number"!=typeof e||isNaN(e))&&"boolean"!=typeof e?"":String(e)}function o(e){let t=new URLSearchParams;for(let[r,a]of Object.entries(e))if(Array.isArray(a))for(let e of a)t.append(r,n(e));else t.set(r,n(a));return t}function l(e,...t){for(let r of t){for(let t of r.keys())e.delete(t);for(let[t,a]of r.entries())e.append(t,a)}return e}},195057,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={formatUrl:function(){return o},formatWithValidation:function(){return c},urlObjectKeys:function(){return l}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=e.r(151836)._(e.r(998183)),n=/https?|ftp|gopher|file/;function o(e){let{auth:t,hostname:r}=e,a=e.protocol||"",s=e.pathname||"",o=e.hash||"",l=e.query||"",c=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?c=t+e.host:r&&(c=t+(~r.indexOf(":")?`[${r}]`:r),e.port&&(c+=":"+e.port)),l&&"object"==typeof l&&(l=String(i.urlQueryToSearchParams(l)));let d=e.search||l&&`?${l}`||"";return a&&!a.endsWith(":")&&(a+=":"),e.slashes||(!a||n.test(a))&&!1!==c?(c="//"+(c||""),s&&"/"!==s[0]&&(s="/"+s)):c||(c=""),o&&"#"!==o[0]&&(o="#"+o),d&&"?"!==d[0]&&(d="?"+d),s=s.replace(/[?#]/g,encodeURIComponent),d=d.replace("#","%23"),`${a}${c}${s}${d}${o}`}let l=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function c(e){return o(e)}},718967,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={DecodeError:function(){return y},MiddlewareNotFoundError:function(){return w},MissingStaticPage:function(){return v},NormalizeError:function(){return x},PageNotFoundError:function(){return b},SP:function(){return h},ST:function(){return g},WEB_VITALS:function(){return i},execOnce:function(){return n},getDisplayName:function(){return u},getLocationOrigin:function(){return c},getURL:function(){return d},isAbsoluteUrl:function(){return l},isResSent:function(){return m},loadGetInitialProps:function(){return f},normalizeRepeatedSlashes:function(){return p},stringifyError:function(){return j}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=["CLS","FCP","FID","INP","LCP","TTFB"];function n(e){let t,r=!1;return(...a)=>(r||(r=!0,t=e(...a)),t)}let o=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,l=e=>o.test(e);function c(){let{protocol:e,hostname:t,port:r}=window.location;return`${e}//${t}${r?":"+r:""}`}function d(){let{href:e}=window.location,t=c();return e.substring(t.length)}function u(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function m(e){return e.finished||e.headersSent}function p(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function f(e,t){let r=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await f(t.Component,t.ctx)}:{};let a=await e.getInitialProps(t);if(r&&m(r))return a;if(!a)throw Object.defineProperty(Error(`"${u(e)}.getInitialProps()" should resolve to an object. But found "${a}" instead.`),"__NEXT_ERROR_CODE",{value:"E394",enumerable:!1,configurable:!0});return a}let h="undefined"!=typeof performance,g=h&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class y extends Error{}class x extends Error{}class b extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class v extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class w extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function j(e){return JSON.stringify({message:e.message,stack:e.stack})}},573668,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"isLocalURL",{enumerable:!0,get:function(){return i}});let a=e.r(718967),s=e.r(652817);function i(e){if(!(0,a.isAbsoluteUrl)(e))return!0;try{let t=(0,a.getLocationOrigin)(),r=new URL(e,t);return r.origin===t&&(0,s.hasBasePath)(r.pathname)}catch(e){return!1}}},284508,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"errorOnce",{enumerable:!0,get:function(){return a}});let a=e=>{}},522016,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={default:function(){return y},useLinkStatus:function(){return b}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=e.r(151836),n=e.r(843476),o=i._(e.r(271645)),l=e.r(195057),c=e.r(8372),d=e.r(818581),u=e.r(718967),m=e.r(405550);e.r(233525);let p=e.r(91949),f=e.r(573668),h=e.r(509396);function g(e){return"string"==typeof e?e:(0,l.formatUrl)(e)}function y(t){var r;let a,s,i,[l,y]=(0,o.useOptimistic)(p.IDLE_LINK_STATUS),b=(0,o.useRef)(null),{href:v,as:w,children:j,prefetch:k=null,passHref:N,replace:C,shallow:S,scroll:P,onClick:_,onMouseEnter:A,onTouchStart:E,legacyBehavior:T=!1,onNavigate:R,ref:M,unstable_dynamicOnHover:O,...I}=t;a=j,T&&("string"==typeof a||"number"==typeof a)&&(a=(0,n.jsx)("a",{children:a}));let L=o.default.useContext(c.AppRouterContext),D=!1!==k,z=!1!==k?null===(r=k)||"auto"===r?h.FetchStrategy.PPR:h.FetchStrategy.Full:h.FetchStrategy.PPR,{href:U,as:$}=o.default.useMemo(()=>{let e=g(v);return{href:e,as:w?g(w):e}},[v,w]);if(T){if(a?.$$typeof===Symbol.for("react.lazy"))throw Object.defineProperty(Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag."),"__NEXT_ERROR_CODE",{value:"E863",enumerable:!1,configurable:!0});s=o.default.Children.only(a)}let F=T?s&&"object"==typeof s&&s.ref:M,B=o.default.useCallback(e=>(null!==L&&(b.current=(0,p.mountLinkInstance)(e,U,L,z,D,y)),()=>{b.current&&((0,p.unmountLinkForCurrentNavigation)(b.current),b.current=null),(0,p.unmountPrefetchableInstance)(e)}),[D,U,L,z,y]),G={ref:(0,d.useMergedRef)(B,F),onClick(t){T||"function"!=typeof _||_(t),T&&s.props&&"function"==typeof s.props.onClick&&s.props.onClick(t),!L||t.defaultPrevented||function(t,r,a,s,i,n,l){if("undefined"!=typeof window){let c,{nodeName:d}=t.currentTarget;if("A"===d.toUpperCase()&&((c=t.currentTarget.getAttribute("target"))&&"_self"!==c||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,f.isLocalURL)(r)){i&&(t.preventDefault(),location.replace(r));return}if(t.preventDefault(),l){let e=!1;if(l({preventDefault:()=>{e=!0}}),e)return}let{dispatchNavigateAction:u}=e.r(699781);o.default.startTransition(()=>{u(a||r,i?"replace":"push",n??!0,s.current)})}}(t,U,$,b,C,P,R)},onMouseEnter(e){T||"function"!=typeof A||A(e),T&&s.props&&"function"==typeof s.props.onMouseEnter&&s.props.onMouseEnter(e),L&&D&&(0,p.onNavigationIntent)(e.currentTarget,!0===O)},onTouchStart:function(e){T||"function"!=typeof E||E(e),T&&s.props&&"function"==typeof s.props.onTouchStart&&s.props.onTouchStart(e),L&&D&&(0,p.onNavigationIntent)(e.currentTarget,!0===O)}};return(0,u.isAbsoluteUrl)($)?G.href=$:T&&!N&&("a"!==s.type||"href"in s.props)||(G.href=(0,m.addBasePath)($)),i=T?o.default.cloneElement(s,G):(0,n.jsx)("a",{...I,...G,children:a}),(0,n.jsx)(x.Provider,{value:l,children:i})}e.r(284508);let x=(0,o.createContext)(p.IDLE_LINK_STATUS),b=()=>(0,o.useContext)(x);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},503116,e=>{"use strict";let t=(0,e.i(475254).default)("clock",[["path",{d:"M12 6v6l4 2",key:"mmk7yg"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);e.s(["Clock",()=>t],503116)},618566,(e,t,r)=>{t.exports=e.r(976562)},475254,e=>{"use strict";var t=e.i(271645);let r=e=>{let t=e.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,r)=>r?r.toUpperCase():t.toLowerCase());return t.charAt(0).toUpperCase()+t.slice(1)},a=(...e)=>e.filter((e,t,r)=>!!e&&""!==e.trim()&&r.indexOf(e)===t).join(" ").trim();var s={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};let i=(0,t.forwardRef)(({color:e="currentColor",size:r=24,strokeWidth:i=2,absoluteStrokeWidth:n,className:o="",children:l,iconNode:c,...d},u)=>(0,t.createElement)("svg",{ref:u,...s,width:r,height:r,stroke:e,strokeWidth:n?24*Number(i)/Number(r):i,className:a("lucide",o),...!l&&!(e=>{for(let t in e)if(t.startsWith("aria-")||"role"===t||"title"===t)return!0})(d)&&{"aria-hidden":"true"},...d},[...c.map(([e,r])=>(0,t.createElement)(e,r)),...Array.isArray(l)?l:[l]])),n=(e,s)=>{let n=(0,t.forwardRef)(({className:n,...o},l)=>(0,t.createElement)(i,{ref:l,iconNode:s,className:a(`lucide-${r(e).replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}`,`lucide-${e}`,n),...o}));return n.displayName=r(e),n};e.s(["default",()=>n],475254)},311870,e=>{"use strict";var t=e.i(843476),r=e.i(271645),a=e.i(618566),s=e.i(557951);e.s(["ProtectedRoute",0,({children:e,requireAuth:i=!0,requireRole:n})=>{let{isAuth:o,user:l,loading:c}=(0,s.useAuth)(),d=(0,a.useRouter)(),u=(0,a.usePathname)(),[m,p]=(0,r.useState)(!0);return((0,r.useEffect)(()=>{c?p(!0):(p(!1),i&&!o)?d.push(`/sign-in?redirect=${encodeURIComponent(u)}`):n&&l?.role!==n&&d.push("/")},[o,l,c,i,n,d,u]),c||m)?(0,t.jsxs)("div",{className:"auth-loading",children:[(0,t.jsx)("div",{className:"auth-loading-spinner",children:(0,t.jsx)("div",{className:"logo-glyph"})}),(0,t.jsx)("p",{children:"Loading..."})]}):i&&!o||n&&l?.role!==n?null:e}])},871689,e=>{"use strict";let t=(0,e.i(475254).default)("arrow-left",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);e.s(["ArrowLeft",()=>t],871689)},63209,e=>{"use strict";let t=(0,e.i(475254).default)("circle-alert",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]]);e.s(["AlertCircle",()=>t],63209)},575822,e=>{"use strict";let t=(0,e.i(475254).default)("coins",[["circle",{cx:"8",cy:"8",r:"6",key:"3yglwk"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18",key:"t5s6rm"}],["path",{d:"M7 6h1v4",key:"1obek4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82",key:"1rbuyh"}]]);e.s(["Coins",()=>t],575822)},37727,e=>{"use strict";let t=(0,e.i(475254).default)("x",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);e.s(["X",()=>t],37727)},150965,e=>{"use strict";let t=(0,e.i(475254).default)("shopping-bag",[["path",{d:"M16 10a4 4 0 0 1-8 0",key:"1ltviw"}],["path",{d:"M3.103 6.034h17.794",key:"awc11p"}],["path",{d:"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z",key:"o988cm"}]]);e.s(["ShoppingBag",()=>t],150965)},488844,e=>{"use strict";let t=(0,e.i(475254).default)("package",[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",key:"1a0edw"}],["path",{d:"M12 22V12",key:"d0xqtd"}],["polyline",{points:"3.29 7 12 12 20.71 7",key:"ousv84"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}]]);e.s(["Package",()=>t],488844)},25652,e=>{"use strict";let t=(0,e.i(475254).default)("trending-up",[["path",{d:"M16 7h6v6",key:"box55l"}],["path",{d:"m22 7-8.5 8.5-5-5L2 17",key:"1t1m79"}]]);e.s(["TrendingUp",()=>t],25652)},284614,e=>{"use strict";let t=(0,e.i(475254).default)("user",[["path",{d:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",key:"975kel"}],["circle",{cx:"12",cy:"7",r:"4",key:"17ys0d"}]]);e.s(["User",()=>t],284614)},283086,e=>{"use strict";let t=(0,e.i(475254).default)("sparkles",[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",key:"1s2grr"}],["path",{d:"M20 2v4",key:"1rf3ol"}],["path",{d:"M22 4h-4",key:"gwowj6"}],["circle",{cx:"4",cy:"20",r:"2",key:"6kqj1y"}]]);e.s(["Sparkles",()=>t],283086)},643531,e=>{"use strict";let t=(0,e.i(475254).default)("check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);e.s(["Check",()=>t],643531)},852008,e=>{"use strict";let t=(0,e.i(475254).default)("layers",[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]]);e.s(["Layers",()=>t],852008)},88081,e=>{"use strict";let t=(0,e.i(475254).default)("hash",[["line",{x1:"4",x2:"20",y1:"9",y2:"9",key:"4lhtct"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15",key:"vyu0kd"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21",key:"1ggp8o"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21",key:"weycgp"}]]);e.s(["Hash",()=>t],88081)},488143,(e,t,r)=>{"use strict";function a({widthInt:e,heightInt:t,blurWidth:r,blurHeight:a,blurDataURL:s,objectFit:i}){let n=r?40*r:e,o=a?40*a:t,l=n&&o?`viewBox='0 0 ${n} ${o}'`:"";return`%3Csvg xmlns='http://www.w3.org/2000/svg' ${l}%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='${l?"none":"contain"===i?"xMidYMid":"cover"===i?"xMidYMid slice":"none"}' style='filter: url(%23b);' href='${s}'/%3E%3C/svg%3E`}Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"getImageBlurSvg",{enumerable:!0,get:function(){return a}})},987690,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={VALID_LOADERS:function(){return i},imageConfigDefault:function(){return n}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=["default","imgix","cloudinary","akamai","custom"],n={deviceSizes:[640,750,828,1080,1200,1920,2048,3840],imageSizes:[32,48,64,96,128,256,384],path:"/_next/image",loader:"default",loaderFile:"",domains:[],disableStaticImages:!1,minimumCacheTTL:14400,formats:["image/webp"],maximumRedirects:3,dangerouslyAllowLocalIP:!1,dangerouslyAllowSVG:!1,contentSecurityPolicy:"script-src 'none'; frame-src 'none'; sandbox;",contentDispositionType:"attachment",localPatterns:void 0,remotePatterns:[],qualities:[75],unoptimized:!1}},908927,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"getImgProps",{enumerable:!0,get:function(){return l}}),e.r(233525);let a=e.r(488143),s=e.r(987690),i=["-moz-initial","fill","none","scale-down",void 0];function n(e){return void 0!==e.default}function o(e){return void 0===e?e:"number"==typeof e?Number.isFinite(e)?e:NaN:"string"==typeof e&&/^[0-9]+$/.test(e)?parseInt(e,10):NaN}function l({src:e,sizes:t,unoptimized:r=!1,priority:l=!1,preload:c=!1,loading:d,className:u,quality:m,width:p,height:f,fill:h=!1,style:g,overrideSrc:y,onLoad:x,onLoadingComplete:b,placeholder:v="empty",blurDataURL:w,fetchPriority:j,decoding:k="async",layout:N,objectFit:C,objectPosition:S,lazyBoundary:P,lazyRoot:_,...A},E){var T;let R,M,O,{imgConf:I,showAltText:L,blurComplete:D,defaultLoader:z}=E,U=I||s.imageConfigDefault;if("allSizes"in U)R=U;else{let e=[...U.deviceSizes,...U.imageSizes].sort((e,t)=>e-t),t=U.deviceSizes.sort((e,t)=>e-t),r=U.qualities?.sort((e,t)=>e-t);R={...U,allSizes:e,deviceSizes:t,qualities:r}}if(void 0===z)throw Object.defineProperty(Error("images.loaderFile detected but the file is missing default export.\nRead more: https://nextjs.org/docs/messages/invalid-images-config"),"__NEXT_ERROR_CODE",{value:"E163",enumerable:!1,configurable:!0});let $=A.loader||z;delete A.loader,delete A.srcSet;let F="__next_img_default"in $;if(F){if("custom"===R.loader)throw Object.defineProperty(Error(`Image with src "${e}" is missing "loader" prop.
Read more: https://nextjs.org/docs/messages/next-image-missing-loader`),"__NEXT_ERROR_CODE",{value:"E252",enumerable:!1,configurable:!0})}else{let e=$;$=t=>{let{config:r,...a}=t;return e(a)}}if(N){"fill"===N&&(h=!0);let e={intrinsic:{maxWidth:"100%",height:"auto"},responsive:{width:"100%",height:"auto"}}[N];e&&(g={...g,...e});let r={responsive:"100vw",fill:"100vw"}[N];r&&!t&&(t=r)}let B="",G=o(p),q=o(f);if((T=e)&&"object"==typeof T&&(n(T)||void 0!==T.src)){let t=n(e)?e.default:e;if(!t.src)throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include src. Received ${JSON.stringify(t)}`),"__NEXT_ERROR_CODE",{value:"E460",enumerable:!1,configurable:!0});if(!t.height||!t.width)throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include height and width. Received ${JSON.stringify(t)}`),"__NEXT_ERROR_CODE",{value:"E48",enumerable:!1,configurable:!0});if(M=t.blurWidth,O=t.blurHeight,w=w||t.blurDataURL,B=t.src,!h)if(G||q){if(G&&!q){let e=G/t.width;q=Math.round(t.height*e)}else if(!G&&q){let e=q/t.height;G=Math.round(t.width*e)}}else G=t.width,q=t.height}let V=!l&&!c&&("lazy"===d||void 0===d);(!(e="string"==typeof e?e:B)||e.startsWith("data:")||e.startsWith("blob:"))&&(r=!0,V=!1),R.unoptimized&&(r=!0),F&&!R.dangerouslyAllowSVG&&e.split("?",1)[0].endsWith(".svg")&&(r=!0);let Z=o(m),W=Object.assign(h?{position:"absolute",height:"100%",width:"100%",left:0,top:0,right:0,bottom:0,objectFit:C,objectPosition:S}:{},L?{}:{color:"transparent"},g),H=D||"empty"===v?null:"blur"===v?`url("data:image/svg+xml;charset=utf-8,${(0,a.getImageBlurSvg)({widthInt:G,heightInt:q,blurWidth:M,blurHeight:O,blurDataURL:w||"",objectFit:W.objectFit})}")`:`url("${v}")`,X=i.includes(W.objectFit)?"fill"===W.objectFit?"100% 100%":"cover":W.objectFit,K=H?{backgroundSize:X,backgroundPosition:W.objectPosition||"50% 50%",backgroundRepeat:"no-repeat",backgroundImage:H}:{},Y=function({config:e,src:t,unoptimized:r,width:a,quality:s,sizes:i,loader:n}){if(r)return{src:t,srcSet:void 0,sizes:void 0};let{widths:o,kind:l}=function({deviceSizes:e,allSizes:t},r,a){if(a){let r=/(^|\s)(1?\d?\d)vw/g,s=[];for(let e;e=r.exec(a);)s.push(parseInt(e[2]));if(s.length){let r=.01*Math.min(...s);return{widths:t.filter(t=>t>=e[0]*r),kind:"w"}}return{widths:t,kind:"w"}}return"number"!=typeof r?{widths:e,kind:"w"}:{widths:[...new Set([r,2*r].map(e=>t.find(t=>t>=e)||t[t.length-1]))],kind:"x"}}(e,a,i),c=o.length-1;return{sizes:i||"w"!==l?i:"100vw",srcSet:o.map((r,a)=>`${n({config:e,src:t,quality:s,width:r})} ${"w"===l?r:a+1}${l}`).join(", "),src:n({config:e,src:t,quality:s,width:o[c]})}}({config:R,src:e,unoptimized:r,width:G,quality:Z,sizes:t,loader:$}),Q=V?"lazy":d;return{props:{...A,loading:Q,fetchPriority:j,width:G,height:q,decoding:k,className:u,style:{...W,...K},sizes:Y.sizes,srcSet:Y.srcSet,src:y||Y.src},meta:{unoptimized:r,preload:c||l,placeholder:v,fill:h}}}},898879,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"default",{enumerable:!0,get:function(){return o}});let a=e.r(271645),s="undefined"==typeof window,i=s?()=>{}:a.useLayoutEffect,n=s?()=>{}:a.useEffect;function o(e){let{headManager:t,reduceComponentsToState:r}=e;function o(){if(t&&t.mountedInstances){let e=a.Children.toArray(Array.from(t.mountedInstances).filter(Boolean));t.updateHead(r(e))}}return s&&(t?.mountedInstances?.add(e.children),o()),i(()=>(t?.mountedInstances?.add(e.children),()=>{t?.mountedInstances?.delete(e.children)})),i(()=>(t&&(t._pendingUpdate=o),()=>{t&&(t._pendingUpdate=o)})),n(()=>(t&&t._pendingUpdate&&(t._pendingUpdate(),t._pendingUpdate=null),()=>{t&&t._pendingUpdate&&(t._pendingUpdate(),t._pendingUpdate=null)})),null}},325633,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={default:function(){return h},defaultHead:function(){return u}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=e.r(563141),n=e.r(151836),o=e.r(843476),l=n._(e.r(271645)),c=i._(e.r(898879)),d=e.r(742732);function u(){return[(0,o.jsx)("meta",{charSet:"utf-8"},"charset"),(0,o.jsx)("meta",{name:"viewport",content:"width=device-width"},"viewport")]}function m(e,t){return"string"==typeof t||"number"==typeof t?e:t.type===l.default.Fragment?e.concat(l.default.Children.toArray(t.props.children).reduce((e,t)=>"string"==typeof t||"number"==typeof t?e:e.concat(t),[])):e.concat(t)}e.r(233525);let p=["name","httpEquiv","charSet","itemProp"];function f(e){let t,r,a,s;return e.reduce(m,[]).reverse().concat(u().reverse()).filter((t=new Set,r=new Set,a=new Set,s={},e=>{let i=!0,n=!1;if(e.key&&"number"!=typeof e.key&&e.key.indexOf("$")>0){n=!0;let r=e.key.slice(e.key.indexOf("$")+1);t.has(r)?i=!1:t.add(r)}switch(e.type){case"title":case"base":r.has(e.type)?i=!1:r.add(e.type);break;case"meta":for(let t=0,r=p.length;t<r;t++){let r=p[t];if(e.props.hasOwnProperty(r))if("charSet"===r)a.has(r)?i=!1:a.add(r);else{let t=e.props[r],a=s[r]||new Set;("name"!==r||!n)&&a.has(t)?i=!1:(a.add(t),s[r]=a)}}}return i})).reverse().map((e,t)=>{let r=e.key||t;return l.default.cloneElement(e,{key:r})})}let h=function({children:e}){let t=(0,l.useContext)(d.HeadManagerContext);return(0,o.jsx)(c.default,{reduceComponentsToState:f,headManager:t,children:e})};("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},918556,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"ImageConfigContext",{enumerable:!0,get:function(){return i}});let a=e.r(563141)._(e.r(271645)),s=e.r(987690),i=a.default.createContext(s.imageConfigDefault)},65856,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"RouterContext",{enumerable:!0,get:function(){return a}});let a=e.r(563141)._(e.r(271645)).default.createContext(null)},670965,(e,t,r)=>{"use strict";function a(e,t){let r=e||75;return t?.qualities?.length?t.qualities.reduce((e,t)=>Math.abs(t-r)<Math.abs(e-r)?t:e,0):r}Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"findClosestQuality",{enumerable:!0,get:function(){return a}})},1948,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"default",{enumerable:!0,get:function(){return i}});let a=e.r(670965);function s({config:e,src:t,width:r,quality:s}){if(t.startsWith("/")&&t.includes("?")&&e.localPatterns?.length===1&&"**"===e.localPatterns[0].pathname&&""===e.localPatterns[0].search)throw Object.defineProperty(Error(`Image with src "${t}" is using a query string which is not configured in images.localPatterns.
Read more: https://nextjs.org/docs/messages/next-image-unconfigured-localpatterns`),"__NEXT_ERROR_CODE",{value:"E871",enumerable:!1,configurable:!0});let i=(0,a.findClosestQuality)(s,e);return`${e.path}?url=${encodeURIComponent(t)}&w=${r}&q=${i}${t.startsWith("/_next/static/media/"),""}`}s.__next_img_default=!0;let i=s},605500,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"Image",{enumerable:!0,get:function(){return v}});let a=e.r(563141),s=e.r(151836),i=e.r(843476),n=s._(e.r(271645)),o=a._(e.r(174080)),l=a._(e.r(325633)),c=e.r(908927),d=e.r(987690),u=e.r(918556);e.r(233525);let m=e.r(65856),p=a._(e.r(1948)),f=e.r(818581),h={deviceSizes:[640,750,828,1080,1200,1920,2048,3840],imageSizes:[16,32,48,64,96,128,256,384],qualities:[75],path:"/_next/image",loader:"default",dangerouslyAllowSVG:!0,unoptimized:!1};function g(e,t,r,a,s,i,n){let o=e?.src;e&&e["data-loaded-src"]!==o&&(e["data-loaded-src"]=o,("decode"in e?e.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(e.parentElement&&e.isConnected){if("empty"!==t&&s(!0),r?.current){let t=new Event("load");Object.defineProperty(t,"target",{writable:!1,value:e});let a=!1,s=!1;r.current({...t,nativeEvent:t,currentTarget:e,target:e,isDefaultPrevented:()=>a,isPropagationStopped:()=>s,persist:()=>{},preventDefault:()=>{a=!0,t.preventDefault()},stopPropagation:()=>{s=!0,t.stopPropagation()}})}a?.current&&a.current(e)}}))}function y(e){return n.use?{fetchPriority:e}:{fetchpriority:e}}"undefined"==typeof window&&(globalThis.__NEXT_IMAGE_IMPORTED=!0);let x=(0,n.forwardRef)(({src:e,srcSet:t,sizes:r,height:a,width:s,decoding:o,className:l,style:c,fetchPriority:d,placeholder:u,loading:m,unoptimized:p,fill:h,onLoadRef:x,onLoadingCompleteRef:b,setBlurComplete:v,setShowAltText:w,sizesInput:j,onLoad:k,onError:N,...C},S)=>{let P=(0,n.useCallback)(e=>{e&&(N&&(e.src=e.src),e.complete&&g(e,u,x,b,v,p,j))},[e,u,x,b,v,N,p,j]),_=(0,f.useMergedRef)(S,P);return(0,i.jsx)("img",{...C,...y(d),loading:m,width:s,height:a,decoding:o,"data-nimg":h?"fill":"1",className:l,style:c,sizes:r,srcSet:t,src:e,ref:_,onLoad:e=>{g(e.currentTarget,u,x,b,v,p,j)},onError:e=>{w(!0),"empty"!==u&&v(!0),N&&N(e)}})});function b({isAppRouter:e,imgAttributes:t}){let r={as:"image",imageSrcSet:t.srcSet,imageSizes:t.sizes,crossOrigin:t.crossOrigin,referrerPolicy:t.referrerPolicy,...y(t.fetchPriority)};return e&&o.default.preload?(o.default.preload(t.src,r),null):(0,i.jsx)(l.default,{children:(0,i.jsx)("link",{rel:"preload",href:t.srcSet?void 0:t.src,...r},"__nimg-"+t.src+t.srcSet+t.sizes)})}let v=(0,n.forwardRef)((e,t)=>{let r=(0,n.useContext)(m.RouterContext),a=(0,n.useContext)(u.ImageConfigContext),s=(0,n.useMemo)(()=>{let e=h||a||d.imageConfigDefault,t=[...e.deviceSizes,...e.imageSizes].sort((e,t)=>e-t),r=e.deviceSizes.sort((e,t)=>e-t),s=e.qualities?.sort((e,t)=>e-t);return{...e,allSizes:t,deviceSizes:r,qualities:s,localPatterns:"undefined"==typeof window?a?.localPatterns:e.localPatterns}},[a]),{onLoad:o,onLoadingComplete:l}=e,f=(0,n.useRef)(o);(0,n.useEffect)(()=>{f.current=o},[o]);let g=(0,n.useRef)(l);(0,n.useEffect)(()=>{g.current=l},[l]);let[y,v]=(0,n.useState)(!1),[w,j]=(0,n.useState)(!1),{props:k,meta:N}=(0,c.getImgProps)(e,{defaultLoader:p.default,imgConf:s,blurComplete:y,showAltText:w});return(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)(x,{...k,unoptimized:N.unoptimized,placeholder:N.placeholder,fill:N.fill,onLoadRef:f,onLoadingCompleteRef:g,setBlurComplete:v,setShowAltText:j,sizesInput:e.sizes,ref:t}),N.preload?(0,i.jsx)(b,{isAppRouter:!r,imgAttributes:k}):null]})});("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},794909,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={default:function(){return d},getImageProps:function(){return c}};for(var s in a)Object.defineProperty(r,s,{enumerable:!0,get:a[s]});let i=e.r(563141),n=e.r(908927),o=e.r(605500),l=i._(e.r(1948));function c(e){let{props:t}=(0,n.getImgProps)(e,{defaultLoader:l.default,imgConf:{deviceSizes:[640,750,828,1080,1200,1920,2048,3840],imageSizes:[16,32,48,64,96,128,256,384],qualities:[75],path:"/_next/image",loader:"default",dangerouslyAllowSVG:!0,unoptimized:!1}});for(let[e,r]of Object.entries(t))void 0===r&&delete t[e];return{props:t}}let d=o.Image},657688,(e,t,r)=>{t.exports=e.r(794909)},608824,e=>{"use strict";var t=e.i(843476),r=e.i(657688),a=e.i(271645);function s({src:e,alt:s,width:i,height:n,fill:o=!1,priority:l=!1,quality:c=85,placeholder:d="empty",blurDataURL:u,fallback:m,className:p,onError:f,...h}){let[g,y]=(0,a.useState)(!1),[x,b]=(0,a.useState)(!0),v=e=>{y(!0),b(!1),f?.(e)},w=()=>{b(!1)};if(g&&m)return(0,t.jsx)(t.Fragment,{children:m});let j=e.startsWith("data:"),k=e.startsWith("http://")||e.startsWith("https://");if(j||k&&!e.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i))return(0,t.jsx)("img",{src:e,alt:s,width:i,height:n,className:p,onError:v,onLoad:w,loading:l?"eager":"lazy",decoding:"async",...h});try{if(o)return(0,t.jsxs)("div",{className:`relative ${p||""}`,style:{width:"100%",height:"100%"},children:[(0,t.jsx)(r.default,{src:e,alt:s,fill:!0,priority:l,quality:c,placeholder:d,blurDataURL:u,onError:v,onLoad:w,className:`object-cover ${x?"opacity-0":"opacity-100"} transition-opacity duration-300`,...h}),x&&(0,t.jsx)("div",{className:"absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 animate-pulse"})]});return(0,t.jsxs)("div",{className:`relative ${p||""}`,children:[(0,t.jsx)(r.default,{src:e,alt:s,width:i||800,height:n||600,priority:l,quality:c,placeholder:d,blurDataURL:u,onError:v,onLoad:w,className:`${x?"opacity-0":"opacity-100"} transition-opacity duration-300`,...h}),x&&(0,t.jsx)("div",{className:"absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 animate-pulse"})]})}catch(r){return console.warn("Failed to use Next.js Image, falling back to regular img:",r),(0,t.jsx)("img",{src:e,alt:s,width:i,height:n,className:p,onError:v,onLoad:w,loading:l?"eager":"lazy",decoding:"async",...h})}}e.s(["OptimizedImage",()=>s])},514764,e=>{"use strict";let t=(0,e.i(475254).default)("send",[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",key:"1ffxy3"}],["path",{d:"m21.854 2.147-10.94 10.939",key:"12cjpa"}]]);e.s(["Send",()=>t],514764)},730699,e=>{"use strict";let t=(0,e.i(475254).default)("gift",[["rect",{x:"3",y:"8",width:"18",height:"4",rx:"1",key:"bkv52"}],["path",{d:"M12 8v13",key:"1c76mn"}],["path",{d:"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7",key:"6wjy6b"}],["path",{d:"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5",key:"1ihvrl"}]]);e.s(["Gift",()=>t],730699)},662031,e=>{"use strict";let t=(0,e.i(475254).default)("share-2",[["circle",{cx:"18",cy:"5",r:"3",key:"gq8acd"}],["circle",{cx:"6",cy:"12",r:"3",key:"w7nqdw"}],["circle",{cx:"18",cy:"19",r:"3",key:"1xt0gg"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49",key:"47mynk"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49",key:"1n3mei"}]]);e.s(["Share2",()=>t],662031)},174886,e=>{"use strict";let t=(0,e.i(475254).default)("copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);e.s(["Copy",()=>t],174886)},130079,e=>{"use strict";var t=e.i(818279);let r=[{id:"1",title:"Design specs for flawless decals",slug:"design-specs-flawless-decals",description:"Canvas sizes, bleed, DPI, and safe zones across Visa, Mastercard, and Amex templates.",content:`# Design Specs for Flawless Decals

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
- Follow issuer guidelines`,category:"getting-started",tags:["templates","design","getting-started","compatibility"],author:"GALX Team",createdAt:"2024-01-09T00:00:00Z",updatedAt:"2024-01-15T00:00:00Z",lastModified:"2024-01-15T00:00:00Z",viewCount:1100,featured:!1,published:!0,readingTime:4,relatedArticles:["1","5"]}],a=[{id:"getting-started",name:"Getting Started",description:"Set up your account, secure access, and publish your first drop with confidence.",icon:"rocket",color:"#6366f1",articleCount:2,order:1},{id:"design-quality",name:"Design & Quality",description:"Everything you need for studio-grade prints and fewer reworks.",icon:"sparkles",color:"#8b5cf6",articleCount:2,order:2},{id:"earnings",name:"Marketplace & Royalties",description:"Sell, remix, and get paid without managing fulfillment.",icon:"coins",color:"#ec4899",articleCount:1,order:3},{id:"fulfillment",name:"Shipping & Fulfillment",description:"Production, packaging, and delivery expectations by region.",icon:"truck",color:"#f59e0b",articleCount:1,order:4},{id:"support",name:"Troubleshooting",description:"Diagnose issues quickly and keep your drops on schedule.",icon:"bug",color:"#ef4444",articleCount:1,order:5}];function s(e){if(!e)return!1;let t=e.message?.toLowerCase()||"",r=String(e).toLowerCase();return t.includes("failed to fetch")||t.includes("network error")||t.includes("networkerror")||t.includes("connection")||r.includes("failed to fetch")||r.includes("network error")||e instanceof TypeError}let i=async(e,r)=>{let a=new URLSearchParams;e&&a.append("category",e),void 0!==r&&a.append("featured",r.toString());let s=a.toString(),i=`/api/knowledge-base/articles${s?`?${s}`:""}`;return(await (0,t.apiGet)(i,{skipAuth:!0})).data||[]},n=async()=>{try{return(await (0,t.apiGet)("/api/knowledge-base/categories",{skipAuth:!0})).data||[]}catch(e){if(console.warn("Failed to fetch categories from API, using fallback data:",e),s(e))return a;return[]}},o=async(e,a=20)=>{if(!e.trim())return[];try{return(await (0,t.apiGet)(`/api/knowledge-base/search?q=${encodeURIComponent(e)}&limit=${a}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to search articles from API, using fallback search:",t),s(t)){let t=e.toLowerCase().split(/\s+/),s=[];for(let e of r){if(!e.published)continue;let r=0,a=[];for(let s of t){if(e.title.toLowerCase().includes(s)&&(r+=10,a.push(e.title)),e.description.toLowerCase().includes(s)){r+=5;let t=e.description.match(RegExp(`.{0,50}${s}.{0,50}`,"i"));t&&a.push(t[0])}e.tags.some(e=>e.toLowerCase().includes(s))&&(r+=3),e.category.toLowerCase().includes(s)&&(r+=1)}r>0&&s.push({article:e,relevance:r,highlights:[...new Set(a)].slice(0,3)})}return s.sort((e,t)=>t.relevance-e.relevance),s.slice(0,a)}return[]}},l=async(e=4)=>{try{return(await (0,t.apiGet)(`/api/knowledge-base/articles/popular?limit=${e}`,{skipAuth:!0})).data||[]}catch(t){if(console.warn("Failed to fetch popular articles from API, using fallback data:",t),s(t))return r.filter(e=>e.published).sort((e,t)=>t.viewCount-e.viewCount).slice(0,e);return[]}};e.s(["getArticles",0,i,"getCategories",0,n,"getPopularArticles",0,l,"searchArticles",0,o],130079)},726829,e=>{"use strict";var t=e.i(267927),r=e.i(130079),a=e.i(818279);async function s(){try{let e=await (0,t.fetchLiveDrops)({limit:10,offset:0});if(!e||0===e.length)return[];let r=[];for(let t of e.slice(0,5))try{let e=await (0,a.apiGet)(`/api/v1/drops/${t.id}/tokens?limit=10&offset=0`,{skipAuth:!0});if(e?.tokens&&e.tokens.length>0){let t=e.tokens.slice(0,10);r.push(...t.map(e=>({tokenId:e.id})))}}catch(e){continue}return r.slice(0,50)}catch(e){return console.warn("Error generating static params for drop tokens:",e),[]}}async function i(){try{try{let e=await (0,a.apiGet)("/api/v1/avatar-marketplace/listings?featured=true&limit=50",{skipAuth:!0});return(e?.data||[]).filter(e=>e.id||e.avatarId).slice(0,50).map(e=>({id:e.id||e.avatarId}))}catch(e){return console.warn("No public avatar endpoint available for static generation, using dynamic rendering only"),[]}}catch(e){return console.warn("Error generating static params for avatars:",e),[]}}async function n(){try{let e=await (0,t.fetchLiveDrops)({limit:50,offset:0});if(!e||0===e.length)return[];let r=new Set;for(let t of e)t.seller_id&&r.add(t.seller_id);return Array.from(r).slice(0,20).map(e=>({sellerId:e}))}catch(e){return console.warn("Error generating static params for sellers:",e),[]}}async function o(){try{let e=await (0,r.getArticles)(void 0,void 0);if(!e||0===e.length)return[];return e.filter(e=>!1!==e.published).map(e=>({id:e.id}))}catch(e){return console.warn("Error generating static params for articles:",e),[]}}function l(e,t=100){return e.slice(0,t)}e.s(["generateArticleParams",()=>o,"generateAvatarParams",()=>i,"generateDropTokenParams",()=>s,"generateSellerParams",()=>n,"limitStaticParams",()=>l])},87316,e=>{"use strict";let t=(0,e.i(475254).default)("calendar",[["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M16 2v4",key:"4m81vk"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2",key:"1hopcy"}],["path",{d:"M3 10h18",key:"8toen8"}]]);e.s(["Calendar",()=>t],87316)},19410,e=>{"use strict";function t(e,t){if(!e||0===e.length)return null;if(t){let r=e.find(e=>e.variant_type===t);if(r)return r.image_data_url}let r=e.find(e=>"alpha"===e.variant_type);return r?r.image_data_url:e[0]?.image_data_url||null}function r(e,t){if(!e||0===e.length)return[];let r=[...e];return r.sort((e,r)=>{if(t){if(e.variant_type===t)return -1;if(r.variant_type===t)return 1}return"alpha"===e.variant_type?-1:"alpha"===r.variant_type?1:"beta"===e.variant_type?-1:+("beta"===r.variant_type)}),r}e.s(["getPrimaryDropImage",()=>t,"getSortedDropDesigns",()=>r])},664030,30868,e=>{"use strict";let t=(0,e.i(475254).default)("trophy",[["path",{d:"M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978",key:"1n3hpd"}],["path",{d:"M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978",key:"rfe1zi"}],["path",{d:"M18 9h1.5a1 1 0 0 0 0-5H18",key:"7xy6bh"}],["path",{d:"M4 22h16",key:"57wxv0"}],["path",{d:"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z",key:"1mhfuq"}],["path",{d:"M6 9H4.5a1 1 0 0 1 0-5H6",key:"tex48p"}]]);e.s(["Trophy",()=>t],664030);var r=e.i(843476),a=e.i(271645),s=e.i(37727),i=e.i(150965),n=e.i(63209),o=e.i(575822),l=e.i(267927);function c({tokenId:e,tokenTitle:t,tokenNumber:c,isOpen:d,onClose:u,onSuccess:m}){let[p,f]=(0,a.useState)(""),[h,g]=(0,a.useState)(!1),[y,x]=(0,a.useState)(null);if(!d)return null;let b=async t=>{t.preventDefault(),x(null);let r=parseInt(p,10);if(!r||r<=0)return void x("Please enter a valid price");g(!0);try{await (0,l.listTokenForSale)(e,r),m(),u(),f("")}catch(e){x(e?.message||"Failed to list token for sale")}finally{g(!1)}};return(0,r.jsx)("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm",children:(0,r.jsxs)("div",{className:"relative w-full max-w-md rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 border border-white/10 p-6 shadow-2xl",children:[(0,r.jsx)("button",{onClick:u,className:"absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors",children:(0,r.jsx)(s.X,{className:"h-5 w-5"})}),(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsxs)("div",{className:"flex items-center gap-2 mb-2",children:[(0,r.jsx)(i.ShoppingBag,{className:"h-5 w-5 text-green-400"}),(0,r.jsx)("h2",{className:"text-2xl font-bold text-white",children:"List for Sale"})]}),(0,r.jsxs)("p",{className:"text-sm text-slate-400",children:["List token #",c," - ",t," on the secondary market"]})]}),y&&(0,r.jsxs)("div",{className:"mb-4 flex items-center gap-2 rounded-lg bg-red-500/20 border border-red-500/30 p-3 text-sm text-red-300",children:[(0,r.jsx)(n.AlertCircle,{className:"h-4 w-4 flex-shrink-0"}),(0,r.jsx)("span",{children:y})]}),(0,r.jsxs)("form",{onSubmit:b,className:"space-y-4",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("label",{className:"block text-sm font-semibold text-slate-300 mb-2",children:"Listing Price (Credits) *"}),(0,r.jsxs)("div",{className:"relative",children:[(0,r.jsx)("div",{className:"absolute left-4 top-1/2 -translate-y-1/2",children:(0,r.jsx)(o.Coins,{className:"h-5 w-5 text-amber-400"})}),(0,r.jsx)("input",{type:"number",value:p,onChange:e=>f(e.target.value),required:!0,min:"1",className:"w-full rounded-lg bg-slate-800/60 border border-white/10 pl-12 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/50",placeholder:"Enter price in credits"})]}),(0,r.jsx)("p",{className:"mt-2 text-xs text-slate-400",children:"Once listed, other users can purchase this token. You can cancel the listing anytime."})]}),(0,r.jsxs)("div",{className:"flex gap-3 pt-4",children:[(0,r.jsx)("button",{type:"button",onClick:u,className:"flex-1 rounded-lg bg-slate-800/60 border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/60 transition-colors",children:"Cancel"}),(0,r.jsx)("button",{type:"submit",disabled:h||!p,className:"flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 px-4 py-2.5 text-sm font-semibold text-white hover:from-green-500/30 hover:to-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all",children:h?"Listing...":(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(i.ShoppingBag,{className:"h-4 w-4"}),"List for Sale"]})})]})]})]})})}e.s(["ListForSaleModal",()=>c],30868)},55807,e=>{"use strict";var t=e.i(843476),r=e.i(311870),a=e.i(271645),s=e.i(618566),i=e.i(522016),n=e.i(557951),o=e.i(267927),l=e.i(19410),c=e.i(608824),d=e.i(871689),u=e.i(662031),m=e.i(174886),p=e.i(643531),f=e.i(87316),h=e.i(514764),g=e.i(575822),y=e.i(88081),x=e.i(284614),b=e.i(488844),v=e.i(25652),w=e.i(283086),j=e.i(852008),k=e.i(664030),N=e.i(150965),C=e.i(503116),S=e.i(730699),P=e.i(37727),_=e.i(30868);let A={common:{bg:"bg-slate-500/20",text:"text-slate-300",border:"border-slate-500/30",glow:"shadow-slate-500/20"},uncommon:{bg:"bg-green-500/20",text:"text-green-300",border:"border-green-500/30",glow:"shadow-green-500/20"},rare:{bg:"bg-blue-500/20",text:"text-blue-300",border:"border-blue-500/30",glow:"shadow-blue-500/20"},epic:{bg:"bg-purple-500/20",text:"text-purple-300",border:"border-purple-500/30",glow:"shadow-purple-500/20"},legendary:{bg:"bg-amber-500/20",text:"text-amber-300",border:"border-amber-500/30",glow:"shadow-amber-500/20"}};function E({tokenId:e}={}){let r=e||new URLSearchParams(window.location.search).get("tokenId")||"",T=(0,s.useRouter)(),{user:R}=(0,n.useAuth)(),[M,O]=(0,a.useState)(null),[I,L]=(0,a.useState)([]),[D,z]=(0,a.useState)([]),[U,$]=(0,a.useState)(null),[F,B]=(0,a.useState)(!0),[G,q]=(0,a.useState)("details"),[V,Z]=(0,a.useState)(0),[W,H]=(0,a.useState)(!1),[X,K]=(0,a.useState)(!1),[Y,Q]=(0,a.useState)(!1);(0,a.useEffect)(()=>{r&&(async()=>{B(!0);try{let[e,t,a,s]=await Promise.all([(0,o.fetchOwnershipToken)(r),(0,o.fetchTokenActivity)(r).catch(()=>({activities:[],total:0})),(0,o.fetchTransferHistory)(r).catch(()=>[]),(0,o.fetchTokenRarity)(r).catch(()=>null)]);e&&(O(e),L(t.activities||[]),z(a||[]),$(s))}catch(e){console.error("Failed to load token:",e)}finally{B(!1)}})()},[r]);let J=async()=>{let e=`${window.location.origin}/drops/collection/${r}`;if(navigator.share)try{await navigator.share({title:M?.listing.title||"Drop Token",text:`Check out this ${M?.listing.dropRarity||"rare"} drop token!`,url:e})}catch(e){}else navigator.clipboard.writeText(e),K(!0),setTimeout(()=>K(!1),2e3)};if(F)return(0,t.jsx)("div",{className:"min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center",children:(0,t.jsx)("div",{className:"animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400"})});if(!M)return(0,t.jsx)("div",{className:"min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center",children:(0,t.jsxs)("div",{className:"text-center",children:[(0,t.jsx)(b.Package,{className:"h-16 w-16 text-slate-500 mx-auto mb-4"}),(0,t.jsx)("h2",{className:"text-2xl font-bold mb-2",children:"Token Not Found"}),(0,t.jsx)("p",{className:"text-slate-400 mb-6",children:"The token you're looking for doesn't exist."}),(0,t.jsxs)("button",{onClick:()=>T.push("/drops/collection"),className:"inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-6 py-3 text-sm font-semibold text-white ring-1 ring-amber-400/30 hover:from-amber-500/30 hover:to-fuchsia-500/30 transition-all",children:[(0,t.jsx)(d.ArrowLeft,{className:"h-4 w-4"}),"Back to Collection"]})]})});let ee=M.listing,et=ee.designs||[],er=ee.dropRarity||"common",ea=A[er]||A.common,es=R?.id===M.ownerId,ei=ee.dropTraits?.find(e=>"_primary_variant"===e.trait_type)?.value,en=(0,l.getSortedDropDesigns)(et,ei),eo=en[V],el=e=>new Date(e).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric",hour:"2-digit",minute:"2-digit"});return(0,t.jsxs)("div",{className:"min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white",children:[(0,t.jsx)("div",{className:"sticky top-0 z-50 border-b border-white/10 bg-slate-900/95 backdrop-blur-xl",children:(0,t.jsx)("div",{className:"mx-auto max-w-7xl px-6 py-4",children:(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsxs)("button",{onClick:()=>T.push("/drops/collection"),className:"inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-all",children:[(0,t.jsx)(d.ArrowLeft,{className:"h-4 w-4"}),"Back"]}),(0,t.jsxs)("div",{className:"flex items-center gap-2",children:[(0,t.jsxs)("button",{onClick:J,className:"inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-all",children:[(0,t.jsx)(u.Share2,{className:"h-4 w-4"}),"Share"]}),(0,t.jsxs)("button",{onClick:()=>{let e=`${window.location.origin}/drops/collection/${r}`;navigator.clipboard.writeText(e),K(!0),setTimeout(()=>K(!1),2e3)},className:"inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-all",children:[X?(0,t.jsx)(p.Check,{className:"h-4 w-4"}):(0,t.jsx)(m.Copy,{className:"h-4 w-4"}),X?"Copied!":"Copy Link"]})]})]})})}),(0,t.jsx)("div",{className:"mx-auto max-w-7xl px-6 py-8",children:(0,t.jsxs)("div",{className:"grid lg:grid-cols-2 gap-8",children:[(0,t.jsxs)("div",{className:"space-y-4",children:[(0,t.jsxs)("div",{className:"relative aspect-square overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 ring-2 ring-white/10",children:[W||!eo?(0,t.jsx)("div",{className:"flex items-center justify-center h-full bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20",children:(0,t.jsx)(b.Package,{className:"h-24 w-24 text-slate-600"})}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(c.OptimizedImage,{src:eo.image_data_url,alt:eo.name,fill:!0,className:"object-cover",onError:()=>H(!0)}),(0,t.jsx)("div",{className:"absolute inset-0 pointer-events-none opacity-30 mix-blend-color-dodge",style:{background:"linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.3) 50%, rgba(165, 180, 252, 0.4) 50%, transparent 80%)"}})]}),ee.dropRarity&&(0,t.jsx)("div",{className:"absolute top-4 right-4",children:(0,t.jsx)("div",{className:`rounded-full px-4 py-2 text-sm font-bold ${ea.bg} ${ea.text} ${ea.border} border backdrop-blur-sm shadow-lg ${ea.glow}`,children:er.charAt(0).toUpperCase()+er.slice(1)})}),(0,t.jsx)("div",{className:"absolute top-4 left-4",children:(0,t.jsxs)("div",{className:"rounded-full bg-slate-900/90 backdrop-blur-sm border border-white/20 px-4 py-2 flex items-center gap-2",children:[(0,t.jsx)(y.Hash,{className:"h-4 w-4 text-slate-400"}),(0,t.jsxs)("span",{className:"text-sm font-bold text-white",children:["#",M.tokenNumber]})]})})]}),en.length>1&&(0,t.jsx)("div",{className:"grid grid-cols-4 gap-2",children:en.map((e,r)=>(0,t.jsx)("button",{onClick:()=>{Z(r),H(!1)},className:`aspect-square overflow-hidden rounded-xl ring-2 transition-all relative ${r===V?"ring-amber-400":"ring-transparent hover:ring-white/20"}`,children:(0,t.jsx)(c.OptimizedImage,{src:e.image_data_url,alt:e.name,fill:!0,className:"object-cover"})},e.id))}),U&&(0,t.jsxs)("div",{className:"rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6",children:[(0,t.jsxs)("div",{className:"flex items-center gap-3 mb-4",children:[(0,t.jsx)(k.Trophy,{className:"h-5 w-5 text-amber-400"}),(0,t.jsx)("h3",{className:"text-lg font-bold",children:"Rarity Score"})]}),(0,t.jsxs)("div",{className:"space-y-3",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsx)("span",{className:"text-sm text-slate-400",children:"Overall Score"}),(0,t.jsx)("span",{className:"text-xl font-bold text-white",children:U.rarityScore.toFixed(2)})]}),(0,t.jsxs)("div",{className:"flex items-center justify-between",children:[(0,t.jsx)("span",{className:"text-sm text-slate-400",children:"Rank"}),(0,t.jsxs)("span",{className:"text-lg font-semibold text-amber-400",children:["#",U.overallRank]})]})]})]})]}),(0,t.jsxs)("div",{className:"space-y-6",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:"mb-2",children:ee.dropCollectionName&&(0,t.jsx)(i.default,{href:`/drops/collection?collectionName=${encodeURIComponent(ee.dropCollectionName)}`,className:"inline-block text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors",children:ee.dropCollectionName})}),(0,t.jsx)("h1",{className:"text-4xl font-bold mb-2",children:ee.title}),ee.description&&(0,t.jsx)("p",{className:"text-lg text-slate-300",children:ee.description})]}),es&&(0,t.jsx)("div",{className:"flex gap-3",children:(0,t.jsxs)("button",{onClick:()=>Q(!0),className:"flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 px-4 py-3 text-sm font-semibold text-white hover:from-green-500/30 hover:to-emerald-500/30 transition-all",children:[(0,t.jsx)(N.ShoppingBag,{className:"h-4 w-4"}),"List for Sale"]})}),(0,t.jsx)("div",{className:"border-b border-white/10",children:(0,t.jsx)("div",{className:"flex gap-4",children:["details","traits","activity","provenance"].map(e=>(0,t.jsx)("button",{onClick:()=>q(e),className:`pb-3 px-2 text-sm font-semibold capitalize transition-colors ${G===e?"text-white border-b-2 border-amber-400":"text-slate-400 hover:text-slate-200"}`,children:e},e))})}),(0,t.jsxs)("div",{className:"min-h-[400px]",children:["details"===G&&(0,t.jsx)("div",{className:"space-y-4",children:(0,t.jsxs)("div",{className:"grid grid-cols-2 gap-4",children:[(0,t.jsxs)("div",{className:"rounded-xl bg-slate-800/60 border border-white/10 p-4",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-slate-400 mb-2",children:[(0,t.jsx)(y.Hash,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-sm",children:"Token Number"})]}),(0,t.jsxs)("p",{className:"text-xl font-bold",children:["#",M.tokenNumber]})]}),(0,t.jsxs)("div",{className:"rounded-xl bg-slate-800/60 border border-white/10 p-4",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-slate-400 mb-2",children:[(0,t.jsx)(g.Coins,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-sm",children:"Purchase Price"})]}),(0,t.jsxs)("p",{className:"text-xl font-bold text-amber-400",children:[M.purchasePrice," credits"]})]}),(0,t.jsxs)("div",{className:"rounded-xl bg-slate-800/60 border border-white/10 p-4",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-slate-400 mb-2",children:[(0,t.jsx)(f.Calendar,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-sm",children:"Acquired"})]}),(0,t.jsx)("p",{className:"text-sm font-medium",children:el(M.acquiredAt)})]}),(0,t.jsxs)("div",{className:"rounded-xl bg-slate-800/60 border border-white/10 p-4",children:[(0,t.jsxs)("div",{className:"flex items-center gap-2 text-slate-400 mb-2",children:[(0,t.jsx)(x.User,{className:"h-4 w-4"}),(0,t.jsx)("span",{className:"text-sm",children:"Seller"})]}),(0,t.jsx)("p",{className:"text-sm font-medium",children:ee.sellerHandle||"Unknown"})]})]})}),"traits"===G&&(0,t.jsx)("div",{className:"space-y-4",children:ee.dropTraits&&ee.dropTraits.length>0?(0,t.jsx)("div",{className:"grid grid-cols-2 gap-3",children:ee.dropTraits.map((e,r)=>(0,t.jsxs)("div",{className:"rounded-xl bg-slate-800/60 border border-white/10 p-4",children:[(0,t.jsx)("div",{className:"text-xs text-slate-400 mb-1",children:e.trait_type}),(0,t.jsx)("div",{className:"text-sm font-semibold",children:e.value})]},r))}):(0,t.jsxs)("div",{className:"text-center py-12 text-slate-400",children:[(0,t.jsx)(j.Layers,{className:"h-12 w-12 mx-auto mb-4 opacity-50"}),(0,t.jsx)("p",{children:"No traits available"})]})}),"activity"===G&&(0,t.jsx)("div",{className:"space-y-4",children:I.length>0?(0,t.jsx)("div",{className:"space-y-3",children:I.map(e=>(0,t.jsxs)("div",{className:"flex items-start gap-4 rounded-xl bg-slate-800/60 border border-white/10 p-4",children:[(0,t.jsx)("div",{className:"rounded-full bg-slate-700/60 p-2",children:(e=>{switch(e){case"mint":return(0,t.jsx)(w.Sparkles,{className:"h-4 w-4"});case"transfer":return(0,t.jsx)(h.Send,{className:"h-4 w-4"});case"sale":return(0,t.jsx)(N.ShoppingBag,{className:"h-4 w-4"});case"list":return(0,t.jsx)(v.TrendingUp,{className:"h-4 w-4"});case"cancel":return(0,t.jsx)(P.X,{className:"h-4 w-4"});default:return(0,t.jsx)(C.Clock,{className:"h-4 w-4"})}})(e.activityType)}),(0,t.jsxs)("div",{className:"flex-1",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-1",children:[(0,t.jsx)("span",{className:"text-sm font-semibold capitalize",children:e.activityType}),e.price&&(0,t.jsxs)("span",{className:"text-sm font-bold text-amber-400",children:[e.price," credits"]})]}),(0,t.jsx)("p",{className:"text-xs text-slate-400",children:el(e.createdAt)})]})]},e.id))}):(0,t.jsxs)("div",{className:"text-center py-12 text-slate-400",children:[(0,t.jsx)(C.Clock,{className:"h-12 w-12 mx-auto mb-4 opacity-50"}),(0,t.jsx)("p",{children:"No activity yet"})]})}),"provenance"===G&&(0,t.jsx)("div",{className:"space-y-4",children:D.length>0?(0,t.jsxs)("div",{className:"relative",children:[(0,t.jsx)("div",{className:"absolute left-6 top-0 bottom-0 w-0.5 bg-slate-700"}),(0,t.jsx)("div",{className:"space-y-4",children:D.map(e=>(0,t.jsxs)("div",{className:"relative flex items-start gap-4",children:[(0,t.jsx)("div",{className:"relative z-10 rounded-full bg-slate-800 border-2 border-white/20 p-2",children:(e=>{switch(e){case"purchase":return(0,t.jsx)(N.ShoppingBag,{className:"h-4 w-4"});case"transfer":default:return(0,t.jsx)(h.Send,{className:"h-4 w-4"});case"gift":return(0,t.jsx)(S.Gift,{className:"h-4 w-4"});case"sale":return(0,t.jsx)(g.Coins,{className:"h-4 w-4"})}})(e.transferType)}),(0,t.jsxs)("div",{className:"flex-1 rounded-xl bg-slate-800/60 border border-white/10 p-4",children:[(0,t.jsxs)("div",{className:"flex items-center justify-between mb-2",children:[(0,t.jsx)("span",{className:"text-sm font-semibold capitalize",children:e.transferType}),e.transferPrice&&(0,t.jsxs)("span",{className:"text-sm font-bold text-amber-400",children:[e.transferPrice," credits"]})]}),(0,t.jsxs)("p",{className:"text-xs text-slate-400 mb-1",children:["From: ",e.fromOwnerId===M.ownerId?"You":"User"]}),(0,t.jsxs)("p",{className:"text-xs text-slate-400 mb-2",children:["To: ",e.toOwnerId===M.ownerId?"You":"User"]}),e.note&&(0,t.jsxs)("p",{className:"text-sm text-slate-300 italic",children:['"',e.note,'"']}),(0,t.jsx)("p",{className:"text-xs text-slate-500 mt-2",children:el(e.transferredAt)})]})]},e.id))})]}):(0,t.jsxs)("div",{className:"text-center py-12 text-slate-400",children:[(0,t.jsx)(h.Send,{className:"h-12 w-12 mx-auto mb-4 opacity-50"}),(0,t.jsx)("p",{children:"No transfer history"})]})})]})]})]})}),Y&&(0,t.jsx)(_.ListForSaleModal,{tokenId:M.id,tokenTitle:M.listing.title,tokenNumber:M.tokenNumber,isOpen:Y,onClose:()=>Q(!1),onSuccess:()=>{window.location.reload()}})]})}async function T({params:e}){let{tokenId:t}=e instanceof Promise?await e:e;return{title:`Drop Collection #${t} | GALX`,description:`View details for drop collection token ${t}`,robots:{index:!0,follow:!0}}}var R=e.i(726829);async function M(){let e=await (0,R.generateDropTokenParams)();return(0,R.limitStaticParams)(e,50)}let O="auto";function I({params:e}){let{tokenId:s}=e instanceof Promise?(0,a.use)(e):e;return(0,t.jsx)(r.ProtectedRoute,{children:(0,t.jsx)(E,{tokenId:s})})}e.s(["default",()=>I,"dynamic",0,O,"dynamicParams",0,!0,"revalidate",0,60],847452),e.i(847452),e.s(["default",()=>I,"dynamic",0,O,"dynamicParams",0,!0,"generateMetadata",()=>T,"generateStaticParams",()=>M,"revalidate",0,60],55807)}]);