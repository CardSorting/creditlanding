module.exports=[631061,e=>e.a(async(t,i)=>{try{var r=e.i(872294),a=e.i(482395),n=e.i(145099),o=t([r]);[r]=o.then?(await o)():o;class s{static async initializeTable(){let e=r.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order line items table initialization");try{await e.query(`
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
      `),n.default.info("Order line items table initialized")}catch(e){n.default.error("Failed to initialize order_line_items table",{error:e?.message,stack:e?.stack})}}static async createLineItems(e,t,i,o){let s=r.neonDatabase.getPool();if(!s)throw new a.InternalServerError("Database connection not available");try{let r=await s.query("SELECT name FROM user_designs WHERE design_set_id = $1 LIMIT 1",[t]),a=r.rows[0]?.name||null,d=await s.query(`
        INSERT INTO order_line_items (
          order_id, design_set_id, design_set_name, variant_type, quantity
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,[e,t,a,i,o]);return n.default.debug("Order line item created",{lineItemId:d.rows[0].id,orderId:e,designSetId:t}),d.rows}catch(i){throw n.default.error("Failed to create order line items",{error:i?.message,stack:i?.stack,orderId:e,designSetId:t}),new a.InternalServerError("Failed to create order line items")}}static async getLineItems(e){let t=r.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");try{return(await t.query("SELECT * FROM order_line_items WHERE order_id = $1 ORDER BY created_at ASC",[e])).rows}catch(t){throw n.default.error("Failed to get order line items",{error:t?.message,stack:t?.stack,orderId:e}),new a.InternalServerError("Failed to retrieve order line items")}}}e.s(["OrderLineItemsService",()=>s]),i()}catch(e){i(e)}},!1),263968,e=>e.a(async(t,i)=>{try{var r=e.i(872294),a=e.i(482395),n=e.i(145099),o=e.i(631061),s=t([r,o]);[r,o]=s.then?(await s)():s;class d{static async generateInvoiceData(e){let t=r.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");try{let i=await t.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,[e]);if(0===i.rows.length)throw new a.NotFoundError("Order not found");let r=i.rows[0],n=await o.OrderLineItemsService.getLineItems(e),s=this.generateInvoiceNumber(r.created_at);return{order:r,lineItems:n,subtotal:0,discount:0,shipping:0,tax:0,total:0,invoiceNumber:s,invoiceDate:new Date}}catch(t){if(t instanceof a.NotFoundError)throw t;throw n.default.error("Failed to generate invoice data",{error:t?.message,stack:t?.stack,orderId:e}),new a.InternalServerError("Failed to generate invoice data")}}static generateInvoiceNumber(e){let t=e.getFullYear(),i=(Date.now()%1e6).toString().padStart(6,"0");return`INV-${t}-${i}`}static async generateHTMLInvoice(e){let t=await this.generateInvoiceData(e),i=t.order;return`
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
          <div>Order #${i.order_number||i.id.slice(0,8)}</div>
          <div>Date: ${t.invoiceDate.toLocaleDateString()}</div>
        </div>

        <div class="invoice-info">
          <div class="invoice-section">
            <h3>Bill To:</h3>
            <p><strong>${i.shipping_name}</strong></p>
            <p>${i.shipping_email}</p>
            <p>${i.shipping_address_line1}</p>
            ${i.shipping_address_line2?`<p>${i.shipping_address_line2}</p>`:""}
            <p>${i.shipping_city}, ${i.shipping_state} ${i.shipping_postal_code}</p>
            <p>${i.shipping_country}</p>
            ${i.shipping_phone?`<p>Phone: ${i.shipping_phone}</p>`:""}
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
                <td>${i.design_set_name||"Design Set"}</td>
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
    `}static async generatePDFInvoice(e){let t=await this.generateHTMLInvoice(e);return n.default.info("PDF invoice generation requested",{orderId:e}),Buffer.from(t)}}e.s(["OrderInvoiceService",()=>d]),i()}catch(e){i(e)}},!1),625265,e=>e.a(async(t,i)=>{try{var r=e.i(89171),a=e.i(861933),n=e.i(634846),o=e.i(263968),s=t([o]);[o]=s.then?(await s)():s;let d=(0,a.withErrorHandler)(async(e,{params:t})=>{await (0,n.requireAuth)(e);let{id:i}=await t;if(!i)throw new a.BadRequestError("Order ID is required");let s=await o.OrderInvoiceService.generatePDFInvoice(i);return new r.NextResponse(s,{headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="invoice-${i}.pdf"`}})});e.s(["GET",0,d,"dynamic",0,"force-dynamic","runtime",0,"nodejs"]),i()}catch(e){i(e)}},!1),796245,e=>e.a(async(t,i)=>{try{var r=e.i(747909),a=e.i(174017),n=e.i(996250),o=e.i(759756),s=e.i(561916),d=e.i(114444),l=e.i(837092),c=e.i(869741),p=e.i(316795),u=e.i(487718),h=e.i(995169),g=e.i(47587),v=e.i(666012),E=e.i(570101),_=e.i(626937),m=e.i(10372),f=e.i(193695);e.i(52474);var R=e.i(600220),w=e.i(625265),x=t([w]);[w]=x.then?(await x)():x;let T=new r.AppRouteRouteModule({definition:{kind:a.RouteKind.APP_ROUTE,page:"/api/v1/orders/[id]/invoice/pdf/route",pathname:"/api/v1/orders/[id]/invoice/pdf",filename:"route",bundlePath:""},distDir:".next",relativeProjectDir:"",resolvedPagePath:"[project]/src/app/api/v1/orders/[id]/invoice/pdf/route.ts",nextConfigOutput:"standalone",userland:w}),{workAsyncStorage:b,workUnitAsyncStorage:C,serverHooks:N}=T;function y(){return(0,n.patchFetch)({workAsyncStorage:b,workUnitAsyncStorage:C})}async function I(e,t,i){T.isDev&&(0,o.addRequestMeta)(e,"devRequestTimingInternalsEnd",process.hrtime.bigint());let r="/api/v1/orders/[id]/invoice/pdf/route";r=r.replace(/\/index$/,"")||"/";let n=await T.prepare(e,t,{srcPage:r,multiZoneDraftMode:!1});if(!n)return t.statusCode=400,t.end("Bad Request"),null==i.waitUntil||i.waitUntil.call(i,Promise.resolve()),null;let{buildId:w,params:x,nextConfig:y,parsedUrl:I,isDraftMode:b,prerenderManifest:C,routerServerContext:N,isOnDemandRevalidate:S,revalidateOnlyGenerated:$,resolvedPathname:D,clientReferenceManifest:A,serverActionsManifest:O}=n,P=(0,c.normalizeAppPath)(r),F=!!(C.dynamicRoutes[P]||C.routes[D]),L=async()=>((null==N?void 0:N.render404)?await N.render404(e,t,I,!1):t.end("This page could not be found"),null);if(F&&!b){let e=!!C.routes[D],t=C.dynamicRoutes[P];if(t&&!1===t.fallback&&!e){if(y.experimental.adapterPath)return await L();throw new f.NoFallbackError}}let M=null;!F||T.isDev||b||(M=D,M="/index"===M?"/":M);let U=!0===T.isDev||!F,H=F&&!U;O&&A&&(0,d.setReferenceManifestsSingleton)({page:r,clientReferenceManifest:A,serverActionsManifest:O,serverModuleMap:(0,l.createServerModuleMap)({serverActionsManifest:O})});let q=e.method||"GET",k=(0,s.getTracer)(),K=k.getActiveScopeSpan(),j={params:x,prerenderManifest:C,renderOpts:{experimental:{authInterrupts:!!y.experimental.authInterrupts},cacheComponents:!!y.cacheComponents,supportsDynamicResponse:U,incrementalCache:(0,o.getRequestMeta)(e,"incrementalCache"),cacheLifeProfiles:y.cacheLife,waitUntil:i.waitUntil,onClose:e=>{t.on("close",e)},onAfterTaskError:void 0,onInstrumentationRequestError:(t,i,r)=>T.onRequestError(e,t,r,N)},sharedContext:{buildId:w}},B=new p.NodeNextRequest(e),z=new p.NodeNextResponse(t),V=u.NextRequestAdapter.fromNodeNextRequest(B,(0,u.signalFromNodeResponse)(t));try{let n=async e=>T.handle(V,j).finally(()=>{if(!e)return;e.setAttributes({"http.status_code":t.statusCode,"next.rsc":!1});let i=k.getRootSpanAttributes();if(!i)return;if(i.get("next.span_type")!==h.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${i.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let a=i.get("next.route");if(a){let t=`${q} ${a}`;e.setAttributes({"next.route":a,"http.route":a,"next.span_name":t}),e.updateName(t)}else e.updateName(`${q} ${r}`)}),d=!!(0,o.getRequestMeta)(e,"minimalMode"),l=async o=>{var s,l;let c=async({previousCacheEntry:a})=>{try{if(!d&&S&&$&&!a)return t.statusCode=404,t.setHeader("x-nextjs-cache","REVALIDATED"),t.end("This page could not be found"),null;let r=await n(o);e.fetchMetrics=j.renderOpts.fetchMetrics;let s=j.renderOpts.pendingWaitUntil;s&&i.waitUntil&&(i.waitUntil(s),s=void 0);let l=j.renderOpts.collectedTags;if(!F)return await (0,v.sendResponse)(B,z,r,j.renderOpts.pendingWaitUntil),null;{let e=await r.blob(),t=(0,E.toNodeOutgoingHttpHeaders)(r.headers);l&&(t[m.NEXT_CACHE_TAGS_HEADER]=l),!t["content-type"]&&e.type&&(t["content-type"]=e.type);let i=void 0!==j.renderOpts.collectedRevalidate&&!(j.renderOpts.collectedRevalidate>=m.INFINITE_CACHE)&&j.renderOpts.collectedRevalidate,a=void 0===j.renderOpts.collectedExpire||j.renderOpts.collectedExpire>=m.INFINITE_CACHE?void 0:j.renderOpts.collectedExpire;return{value:{kind:R.CachedRouteKind.APP_ROUTE,status:r.status,body:Buffer.from(await e.arrayBuffer()),headers:t},cacheControl:{revalidate:i,expire:a}}}}catch(t){throw(null==a?void 0:a.isStale)&&await T.onRequestError(e,t,{routerKind:"App Router",routePath:r,routeType:"route",revalidateReason:(0,g.getRevalidateReason)({isStaticGeneration:H,isOnDemandRevalidate:S})},N),t}},p=await T.handleResponse({req:e,nextConfig:y,cacheKey:M,routeKind:a.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:C,isRoutePPREnabled:!1,isOnDemandRevalidate:S,revalidateOnlyGenerated:$,responseGenerator:c,waitUntil:i.waitUntil,isMinimalMode:d});if(!F)return null;if((null==p||null==(s=p.value)?void 0:s.kind)!==R.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==p||null==(l=p.value)?void 0:l.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});d||t.setHeader("x-nextjs-cache",S?"REVALIDATED":p.isMiss?"MISS":p.isStale?"STALE":"HIT"),b&&t.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let u=(0,E.fromNodeOutgoingHttpHeaders)(p.value.headers);return d&&F||u.delete(m.NEXT_CACHE_TAGS_HEADER),!p.cacheControl||t.getHeader("Cache-Control")||u.get("Cache-Control")||u.set("Cache-Control",(0,_.getCacheControlHeader)(p.cacheControl)),await (0,v.sendResponse)(B,z,new Response(p.value.body,{headers:u,status:p.value.status||200})),null};K?await l(K):await k.withPropagatedContext(e.headers,()=>k.trace(h.BaseServerSpan.handleRequest,{spanName:`${q} ${r}`,kind:s.SpanKind.SERVER,attributes:{"http.method":q,"http.target":e.url}},l))}catch(t){if(t instanceof f.NoFallbackError||await T.onRequestError(e,t,{routerKind:"App Router",routePath:P,routeType:"route",revalidateReason:(0,g.getRevalidateReason)({isStaticGeneration:H,isOnDemandRevalidate:S})}),F)throw t;return await (0,v.sendResponse)(B,z,new Response(null,{status:500})),null}}e.s(["handler",()=>I,"patchFetch",()=>y,"routeModule",()=>T,"serverHooks",()=>N,"workAsyncStorage",()=>b,"workUnitAsyncStorage",()=>C]),i()}catch(e){i(e)}},!1),984102,e=>{e.v(e=>Promise.resolve().then(()=>e(656159)))},116045,e=>{e.v(e=>Promise.resolve().then(()=>e(364235)))},400717,e=>{e.v(e=>Promise.resolve().then(()=>e(105648)))}];

//# sourceMappingURL=_19fc65fc._.js.map