module.exports=[631061,e=>e.a(async(t,r)=>{try{var i=e.i(872294),a=e.i(482395),n=e.i(145099),o=t([i]);[i]=o.then?(await o)():o;class s{static async initializeTable(){let e=i.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order line items table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_line_items (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          design_set_id UUID NOT NULL,
          design_set_name VARCHAR(255),
          variant_type VARCHAR(10) NOT NULL CHECK (variant_type IN ('alpha', 'beta', 'both')),
          quantity INTEGER NOT NULL CHECK (quantity > 0),
          unit_price DECIMAL(10, 2),
          total_price DECIMAL(10, 2),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_line_items_order_id ON order_line_items(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_line_items_design_set_id ON order_line_items(design_set_id);
      `),n.default.info("Order line items table initialized")}catch(e){n.default.error("Failed to initialize order_line_items table",{error:e?.message,stack:e?.stack})}}static async createLineItems(e,t,r,o){let s=i.neonDatabase.getPool();if(!s)throw new a.InternalServerError("Database connection not available");try{let i=await s.query("SELECT name FROM user_designs WHERE design_set_id = $1 LIMIT 1",[t]),a=i.rows[0]?.name||null,d=await s.query(`
        INSERT INTO order_line_items (
          order_id, design_set_id, design_set_name, variant_type, quantity
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,[e,t,a,r,o]);return n.default.debug("Order line item created",{lineItemId:d.rows[0].id,orderId:e,designSetId:t}),d.rows}catch(r){throw n.default.error("Failed to create order line items",{error:r?.message,stack:r?.stack,orderId:e,designSetId:t}),new a.InternalServerError("Failed to create order line items")}}static async getLineItems(e){let t=i.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");try{return(await t.query("SELECT * FROM order_line_items WHERE order_id = $1 ORDER BY created_at ASC",[e])).rows}catch(t){throw n.default.error("Failed to get order line items",{error:t?.message,stack:t?.stack,orderId:e}),new a.InternalServerError("Failed to retrieve order line items")}}}e.s(["OrderLineItemsService",()=>s]),r()}catch(e){r(e)}},!1),263968,e=>e.a(async(t,r)=>{try{var i=e.i(872294),a=e.i(482395),n=e.i(145099),o=e.i(631061),s=t([i,o]);[i,o]=s.then?(await s)():s;class d{static async generateInvoiceData(e){let t=i.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");try{let r=await t.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,[e]);if(0===r.rows.length)throw new a.NotFoundError("Order not found");let i=r.rows[0],n=await o.OrderLineItemsService.getLineItems(e),s=this.generateInvoiceNumber(i.created_at);return{order:i,lineItems:n,subtotal:0,discount:0,shipping:0,tax:0,total:0,invoiceNumber:s,invoiceDate:new Date}}catch(t){if(t instanceof a.NotFoundError)throw t;throw n.default.error("Failed to generate invoice data",{error:t?.message,stack:t?.stack,orderId:e}),new a.InternalServerError("Failed to generate invoice data")}}static generateInvoiceNumber(e){let t=e.getFullYear(),r=(Date.now()%1e6).toString().padStart(6,"0");return`INV-${t}-${r}`}static async generateHTMLInvoice(e){let t=await this.generateInvoiceData(e),r=t.order;return`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice ${t.invoiceNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
          .invoice-header { border-bottom: 2px solid #667eea; padding-bottom: 20px; margin-bottom: 30px; }
          .invoice-title { font-size: 32px; color: #667eea; margin: 0; }
          .invoice-number { font-size: 18px; color: #666; margin-top: 5px; }
          .invoice-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .invoice-section { flex: 1; }
          .invoice-section h3 { margin-top: 0; color: #667eea; }
          .invoice-section p { margin: 5px 0; }
          table { width: 100%; border-collapse: collapse; margin: 30px 0; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #667eea; color: white; }
          .text-right { text-align: right; }
          .total-row { font-weight: bold; font-size: 18px; }
          .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <h1 class="invoice-title">INVOICE</h1>
          <div class="invoice-number">Invoice #${t.invoiceNumber}</div>
          <div>Order #${r.order_number||r.id.slice(0,8)}</div>
          <div>Date: ${t.invoiceDate.toLocaleDateString()}</div>
        </div>

        <div class="invoice-info">
          <div class="invoice-section">
            <h3>Bill To:</h3>
            <p><strong>${r.shipping_name}</strong></p>
            <p>${r.shipping_email}</p>
            <p>${r.shipping_address_line1}</p>
            ${r.shipping_address_line2?`<p>${r.shipping_address_line2}</p>`:""}
            <p>${r.shipping_city}, ${r.shipping_state} ${r.shipping_postal_code}</p>
            <p>${r.shipping_country}</p>
            ${r.shipping_phone?`<p>Phone: ${r.shipping_phone}</p>`:""}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Description</th>
              <th class="text-right">Quantity</th>
              <th class="text-right">Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${t.lineItems.map(e=>`
              <tr>
                <td>${r.design_set_name||"Design Set"}</td>
                <td>Variant: ${e.variant_type}</td>
                <td class="text-right">${e.quantity}</td>
                <td class="text-right">$${e.unit_price||0}</td>
                <td class="text-right">$${e.total_price||0}</td>
              </tr>
            `).join("")}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="text-right">Subtotal:</td>
              <td class="text-right">$${t.subtotal.toFixed(2)}</td>
            </tr>
            ${t.discount>0?`
              <tr>
                <td colspan="4" class="text-right">Discount:</td>
                <td class="text-right">-$${t.discount.toFixed(2)}</td>
              </tr>
            `:""}
            <tr>
              <td colspan="4" class="text-right">Shipping:</td>
              <td class="text-right">$${t.shipping.toFixed(2)}</td>
            </tr>
            <tr>
              <td colspan="4" class="text-right">Tax:</td>
              <td class="text-right">$${t.tax.toFixed(2)}</td>
            </tr>
            <tr class="total-row">
              <td colspan="4" class="text-right">Total:</td>
              <td class="text-right">$${t.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <p>Thank you for your business!</p>
          <p>This is an automated invoice generated on ${t.invoiceDate.toLocaleString()}</p>
        </div>
      </body>
      </html>
    `}static async generatePDFInvoice(e){let t=await this.generateHTMLInvoice(e);return n.default.info("PDF invoice generation requested",{orderId:e}),Buffer.from(t)}}e.s(["OrderInvoiceService",()=>d]),r()}catch(e){r(e)}},!1),909966,e=>e.a(async(t,r)=>{try{var i=e.i(89171),a=e.i(861933),n=e.i(634846),o=e.i(263968),s=t([o]);[o]=s.then?(await s)():s;let d=(0,a.withErrorHandler)(async(e,{params:t})=>{await (0,n.requireAuth)(e);let{id:r}=await t;if(!r)throw new a.BadRequestError("Order ID is required");let s=await o.OrderInvoiceService.generateHTMLInvoice(r);return new i.NextResponse(s,{headers:{"Content-Type":"text/html"}})});e.s(["GET",0,d,"dynamic",0,"force-dynamic","runtime",0,"nodejs"]),r()}catch(e){r(e)}},!1),381542,e=>e.a(async(t,r)=>{try{var i=e.i(747909),a=e.i(174017),n=e.i(996250),o=e.i(759756),s=e.i(561916),d=e.i(114444),l=e.i(837092),c=e.i(869741),p=e.i(316795),u=e.i(487718),h=e.i(995169),g=e.i(47587),v=e.i(666012),m=e.i(570101),E=e.i(626937),_=e.i(10372),R=e.i(193695);e.i(52474);var w=e.i(600220),f=e.i(909966),x=t([f]);[f]=x.then?(await x)():x;let T=new i.AppRouteRouteModule({definition:{kind:a.RouteKind.APP_ROUTE,page:"/api/v1/orders/[id]/invoice/html/route",pathname:"/api/v1/orders/[id]/invoice/html",filename:"route",bundlePath:""},distDir:".next",relativeProjectDir:"",resolvedPagePath:"[project]/src/app/api/v1/orders/[id]/invoice/html/route.ts",nextConfigOutput:"standalone",userland:f}),{workAsyncStorage:b,workUnitAsyncStorage:C,serverHooks:N}=T;function y(){return(0,n.patchFetch)({workAsyncStorage:b,workUnitAsyncStorage:C})}async function I(e,t,r){T.isDev&&(0,o.addRequestMeta)(e,"devRequestTimingInternalsEnd",process.hrtime.bigint());let i="/api/v1/orders/[id]/invoice/html/route";i=i.replace(/\/index$/,"")||"/";let n=await T.prepare(e,t,{srcPage:i,multiZoneDraftMode:!1});if(!n)return t.statusCode=400,t.end("Bad Request"),null==r.waitUntil||r.waitUntil.call(r,Promise.resolve()),null;let{buildId:f,params:x,nextConfig:y,parsedUrl:I,isDraftMode:b,prerenderManifest:C,routerServerContext:N,isOnDemandRevalidate:S,revalidateOnlyGenerated:$,resolvedPathname:A,clientReferenceManifest:O,serverActionsManifest:D}=n,L=(0,c.normalizeAppPath)(i),P=!!(C.dynamicRoutes[L]||C.routes[A]),F=async()=>((null==N?void 0:N.render404)?await N.render404(e,t,I,!1):t.end("This page could not be found"),null);if(P&&!b){let e=!!C.routes[A],t=C.dynamicRoutes[L];if(t&&!1===t.fallback&&!e){if(y.experimental.adapterPath)return await F();throw new R.NoFallbackError}}let M=null;!P||T.isDev||b||(M=A,M="/index"===M?"/":M);let H=!0===T.isDev||!P,U=P&&!H;D&&O&&(0,d.setReferenceManifestsSingleton)({page:i,clientReferenceManifest:O,serverActionsManifest:D,serverModuleMap:(0,l.createServerModuleMap)({serverActionsManifest:D})});let q=e.method||"GET",k=(0,s.getTracer)(),K=k.getActiveScopeSpan(),j={params:x,prerenderManifest:C,renderOpts:{experimental:{authInterrupts:!!y.experimental.authInterrupts},cacheComponents:!!y.cacheComponents,supportsDynamicResponse:H,incrementalCache:(0,o.getRequestMeta)(e,"incrementalCache"),cacheLifeProfiles:y.cacheLife,waitUntil:r.waitUntil,onClose:e=>{t.on("close",e)},onAfterTaskError:void 0,onInstrumentationRequestError:(t,r,i)=>T.onRequestError(e,t,i,N)},sharedContext:{buildId:f}},B=new p.NodeNextRequest(e),z=new p.NodeNextResponse(t),V=u.NextRequestAdapter.fromNodeNextRequest(B,(0,u.signalFromNodeResponse)(t));try{let n=async e=>T.handle(V,j).finally(()=>{if(!e)return;e.setAttributes({"http.status_code":t.statusCode,"next.rsc":!1});let r=k.getRootSpanAttributes();if(!r)return;if(r.get("next.span_type")!==h.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${r.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let a=r.get("next.route");if(a){let t=`${q} ${a}`;e.setAttributes({"next.route":a,"http.route":a,"next.span_name":t}),e.updateName(t)}else e.updateName(`${q} ${i}`)}),d=!!(0,o.getRequestMeta)(e,"minimalMode"),l=async o=>{var s,l;let c=async({previousCacheEntry:a})=>{try{if(!d&&S&&$&&!a)return t.statusCode=404,t.setHeader("x-nextjs-cache","REVALIDATED"),t.end("This page could not be found"),null;let i=await n(o);e.fetchMetrics=j.renderOpts.fetchMetrics;let s=j.renderOpts.pendingWaitUntil;s&&r.waitUntil&&(r.waitUntil(s),s=void 0);let l=j.renderOpts.collectedTags;if(!P)return await (0,v.sendResponse)(B,z,i,j.renderOpts.pendingWaitUntil),null;{let e=await i.blob(),t=(0,m.toNodeOutgoingHttpHeaders)(i.headers);l&&(t[_.NEXT_CACHE_TAGS_HEADER]=l),!t["content-type"]&&e.type&&(t["content-type"]=e.type);let r=void 0!==j.renderOpts.collectedRevalidate&&!(j.renderOpts.collectedRevalidate>=_.INFINITE_CACHE)&&j.renderOpts.collectedRevalidate,a=void 0===j.renderOpts.collectedExpire||j.renderOpts.collectedExpire>=_.INFINITE_CACHE?void 0:j.renderOpts.collectedExpire;return{value:{kind:w.CachedRouteKind.APP_ROUTE,status:i.status,body:Buffer.from(await e.arrayBuffer()),headers:t},cacheControl:{revalidate:r,expire:a}}}}catch(t){throw(null==a?void 0:a.isStale)&&await T.onRequestError(e,t,{routerKind:"App Router",routePath:i,routeType:"route",revalidateReason:(0,g.getRevalidateReason)({isStaticGeneration:U,isOnDemandRevalidate:S})},N),t}},p=await T.handleResponse({req:e,nextConfig:y,cacheKey:M,routeKind:a.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:C,isRoutePPREnabled:!1,isOnDemandRevalidate:S,revalidateOnlyGenerated:$,responseGenerator:c,waitUntil:r.waitUntil,isMinimalMode:d});if(!P)return null;if((null==p||null==(s=p.value)?void 0:s.kind)!==w.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==p||null==(l=p.value)?void 0:l.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});d||t.setHeader("x-nextjs-cache",S?"REVALIDATED":p.isMiss?"MISS":p.isStale?"STALE":"HIT"),b&&t.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let u=(0,m.fromNodeOutgoingHttpHeaders)(p.value.headers);return d&&P||u.delete(_.NEXT_CACHE_TAGS_HEADER),!p.cacheControl||t.getHeader("Cache-Control")||u.get("Cache-Control")||u.set("Cache-Control",(0,E.getCacheControlHeader)(p.cacheControl)),await (0,v.sendResponse)(B,z,new Response(p.value.body,{headers:u,status:p.value.status||200})),null};K?await l(K):await k.withPropagatedContext(e.headers,()=>k.trace(h.BaseServerSpan.handleRequest,{spanName:`${q} ${i}`,kind:s.SpanKind.SERVER,attributes:{"http.method":q,"http.target":e.url}},l))}catch(t){if(t instanceof R.NoFallbackError||await T.onRequestError(e,t,{routerKind:"App Router",routePath:L,routeType:"route",revalidateReason:(0,g.getRevalidateReason)({isStaticGeneration:U,isOnDemandRevalidate:S})}),P)throw t;return await (0,v.sendResponse)(B,z,new Response(null,{status:500})),null}}e.s(["handler",()=>I,"patchFetch",()=>y,"routeModule",()=>T,"serverHooks",()=>N,"workAsyncStorage",()=>b,"workUnitAsyncStorage",()=>C]),r()}catch(e){r(e)}},!1),984102,e=>{e.v(e=>Promise.resolve().then(()=>e(656159)))},116045,e=>{e.v(e=>Promise.resolve().then(()=>e(364235)))},400717,e=>{e.v(e=>Promise.resolve().then(()=>e(105648)))}];

//# sourceMappingURL=_b22b7cf3._.js.map