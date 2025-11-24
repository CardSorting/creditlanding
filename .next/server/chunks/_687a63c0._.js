module.exports=[631061,e=>e.a(async(t,r)=>{try{var n=e.i(872294),i=e.i(482395),a=e.i(145099),o=t([n]);[n]=o.then?(await o)():o;class s{static async initializeTable(){let e=n.neonDatabase.getPool();if(!e)return void a.default.warn("Database pool not available, skipping order line items table initialization");try{await e.query(`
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
      `),a.default.info("Order line items table initialized")}catch(e){a.default.error("Failed to initialize order_line_items table",{error:e?.message,stack:e?.stack})}}static async createLineItems(e,t,r,o){let s=n.neonDatabase.getPool();if(!s)throw new i.InternalServerError("Database connection not available");try{let n=await s.query("SELECT name FROM user_designs WHERE design_set_id = $1 LIMIT 1",[t]),i=n.rows[0]?.name||null,l=await s.query(`
        INSERT INTO order_line_items (
          order_id, design_set_id, design_set_name, variant_type, quantity
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,[e,t,i,r,o]);return a.default.debug("Order line item created",{lineItemId:l.rows[0].id,orderId:e,designSetId:t}),l.rows}catch(r){throw a.default.error("Failed to create order line items",{error:r?.message,stack:r?.stack,orderId:e,designSetId:t}),new i.InternalServerError("Failed to create order line items")}}static async getLineItems(e){let t=n.neonDatabase.getPool();if(!t)throw new i.InternalServerError("Database connection not available");try{return(await t.query("SELECT * FROM order_line_items WHERE order_id = $1 ORDER BY created_at ASC",[e])).rows}catch(t){throw a.default.error("Failed to get order line items",{error:t?.message,stack:t?.stack,orderId:e}),new i.InternalServerError("Failed to retrieve order line items")}}}e.s(["OrderLineItemsService",()=>s]),r()}catch(e){r(e)}},!1),67174,e=>e.a(async(t,r)=>{try{var n=e.i(872294),i=e.i(482395),a=e.i(145099),o=e.i(631061),s=t([n,o]);[n,o]=s.then?(await s)():s;class l{static async generatePackingListData(e){let t=n.neonDatabase.getPool();if(!t)throw new i.InternalServerError("Database connection not available");try{let r=await t.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,[e]);if(0===r.rows.length)throw new i.NotFoundError("Order not found");let n=r.rows[0],a=await o.OrderLineItemsService.getLineItems(e),s=this.generatePackingListNumber(n.created_at);return{order:n,lineItems:a,packingListNumber:s,packingDate:new Date}}catch(t){if(t instanceof i.NotFoundError)throw t;throw a.default.error("Failed to generate packing list data",{error:t?.message,stack:t?.stack,orderId:e}),new i.InternalServerError("Failed to generate packing list data")}}static generatePackingListNumber(e){let t=e.getFullYear(),r=(Date.now()%1e6).toString().padStart(6,"0");return`PKG-${t}-${r}`}static async generateHTMLPackingList(e){let t=await this.generatePackingListData(e),r=t.order,n=t.lineItems.reduce((e,t)=>e+t.quantity,0)||r.quantity;return`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Packing List ${t.packingListNumber}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
            color: #333; 
            background-color: #f9fafb;
          }
          .packing-list-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .packing-list-header { 
            border-bottom: 3px solid #10b981; 
            padding-bottom: 20px; 
            margin-bottom: 30px; 
          }
          .packing-list-title { 
            font-size: 36px; 
            color: #10b981; 
            margin: 0; 
            font-weight: bold;
          }
          .packing-list-number { 
            font-size: 18px; 
            color: #666; 
            margin-top: 8px; 
            font-weight: 600;
          }
          .packing-info { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 30px; 
            flex-wrap: wrap;
          }
          .packing-section { 
            flex: 1; 
            min-width: 250px;
            margin-bottom: 20px;
          }
          .packing-section h3 { 
            margin-top: 0; 
            color: #10b981; 
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border-bottom: 2px solid #10b981;
            padding-bottom: 8px;
          }
          .packing-section p { 
            margin: 8px 0; 
            font-size: 14px;
            line-height: 1.6;
          }
          .packing-section strong {
            color: #111;
            font-weight: 600;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 30px 0; 
            background: white;
          }
          th, td { 
            padding: 14px; 
            text-align: left; 
            border-bottom: 1px solid #e5e7eb; 
          }
          th { 
            background-color: #10b981; 
            color: white; 
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 0.5px;
          }
          tr:hover {
            background-color: #f9fafb;
          }
          .text-right { 
            text-align: right; 
          }
          .text-center {
            text-align: center;
          }
          .quantity-cell {
            font-weight: bold;
            font-size: 16px;
            color: #10b981;
          }
          .summary-box {
            background: #f0fdf4;
            border: 2px solid #10b981;
            border-radius: 8px;
            padding: 20px;
            margin-top: 30px;
          }
          .summary-box h3 {
            margin-top: 0;
            color: #10b981;
            font-size: 18px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #d1fae5;
          }
          .summary-row:last-child {
            border-bottom: none;
            font-weight: bold;
            font-size: 18px;
            color: #10b981;
            margin-top: 10px;
            padding-top: 15px;
            border-top: 2px solid #10b981;
          }
          .footer { 
            margin-top: 50px; 
            padding-top: 20px; 
            border-top: 2px solid #e5e7eb; 
            color: #666; 
            font-size: 12px; 
            text-align: center;
          }
          .check-box {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 2px solid #10b981;
            margin-right: 10px;
            vertical-align: middle;
          }
          .instructions {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .instructions h4 {
            margin-top: 0;
            color: #92400e;
          }
        </style>
      </head>
      <body>
        <div class="packing-list-container">
          <div class="packing-list-header">
            <h1 class="packing-list-title">ORDER PACKING LIST</h1>
            <div style="margin-top: 12px; font-size: 14px; color: #666;">Warehouse Fulfillment Document</div>
            <div class="packing-list-number" style="margin-top: 15px;">Packing List Number: <strong style="font-family: monospace; font-size: 18px;">${t.packingListNumber}</strong></div>
            <div style="margin-top: 20px; color: #666; line-height: 1.8; padding: 15px; background: #f9fafb; border-radius: 6px;">
              <div><strong>Order Number:</strong> <span style="font-family: monospace;">${r.order_number||r.id.slice(0,8)}</span></div>
              <div><strong>Packing Date:</strong> ${t.packingDate.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</div>
              <div><strong>Order Status:</strong> <span style="text-transform: capitalize; font-weight: 600; color: #10b981;">${r.status}</span></div>
            </div>
          </div>

          <div class="packing-info">
            <div class="packing-section">
              <h3>Shipping Destination</h3>
              <p style="margin-bottom: 10px;"><strong style="font-size: 16px;">${r.shipping_name}</strong></p>
              <div style="line-height: 1.8;">
                <p style="margin: 4px 0;">${r.shipping_address_line1}</p>
                ${r.shipping_address_line2?`<p style="margin: 4px 0;">${r.shipping_address_line2}</p>`:""}
                <p style="margin: 4px 0;">${r.shipping_city}, ${r.shipping_state} ${r.shipping_postal_code}</p>
                <p style="margin: 4px 0;">${r.shipping_country}</p>
              </div>
              ${r.shipping_phone?`<p style="margin-top: 12px; margin-bottom: 0;"><strong>Contact Phone:</strong> ${r.shipping_phone}</p>`:""}
              <div style="margin-top: 15px; padding: 10px; background: #f0fdf4; border-left: 3px solid #10b981; border-radius: 4px;">
                <p style="margin: 0; font-size: 12px; color: #065f46;"><strong>✓ Address Verified:</strong> Please confirm address accuracy before shipping</p>
              </div>
            </div>
            <div class="packing-section">
              <h3>Order & Product Information</h3>
              <p style="margin-bottom: 8px;"><strong>Order Status:</strong> <span style="text-transform: capitalize; font-weight: 600; color: #10b981;">${r.status}</span></p>
              <p style="margin-bottom: 8px;"><strong>Product Name:</strong> ${r.design_set_name||"Custom Design Set"}</p>
              <p style="margin-bottom: 8px;"><strong>Product Variant:</strong> ${r.variant_type.charAt(0).toUpperCase()+r.variant_type.slice(1)} Style</p>
              ${r.tracking_number?`
                <div style="margin-top: 12px; padding: 10px; background: #eff6ff; border-left: 3px solid #3b82f6; border-radius: 4px;">
                  <p style="margin: 0 0 4px 0; font-size: 12px; color: #1e40af;"><strong>Tracking Number:</strong></p>
                  <p style="margin: 0; font-family: monospace; font-weight: 600; font-size: 14px; color: #1e3a8a;">${r.tracking_number}</p>
                </div>
              `:`
                <div style="margin-top: 12px; padding: 10px; background: #fef3c7; border-left: 3px solid #f59e0b; border-radius: 4px;">
                  <p style="margin: 0; font-size: 12px; color: #92400e;"><em>⏳ Tracking number will be assigned upon shipment completion</em></p>
                </div>
              `}
            </div>
          </div>

          <div class="instructions">
            <h4>📦 Pre-Shipment Quality Assurance Checklist</h4>
            <p style="margin: 10px 0 8px 0; font-size: 13px; color: #78350f; font-weight: 600;">Please complete each step before finalizing shipment:</p>
            <p style="margin: 10px 0;">☐ <strong>Item Verification:</strong> Confirm all items match the order specifications exactly</p>
            <p style="margin: 10px 0;">☐ <strong>Quantity Check:</strong> Verify item quantities match the order requirements</p>
            <p style="margin: 10px 0;">☐ <strong>Quality Inspection:</strong> Inspect all items for defects, damage, or quality issues</p>
            <p style="margin: 10px 0;">☐ <strong>Packaging Standards:</strong> Ensure proper protective packaging materials are used</p>
            <p style="margin: 10px 0;">☐ <strong>Address Verification:</strong> Double-check shipping address for accuracy and completeness</p>
            <p style="margin: 10px 0;">☐ <strong>Label Attachment:</strong> Securely attach shipping label with all information clearly visible</p>
            <p style="margin: 10px 0;">☐ <strong>Tracking Assignment:</strong> Verify tracking number is correctly assigned and recorded</p>
            <p style="margin: 10px 0 0 0;">☐ <strong>Final Review:</strong> Complete final visual inspection before sealing package</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item #</th>
                <th>Product Description</th>
                <th class="text-center">Style Variant</th>
                <th class="text-center">Quantity</th>
                <th class="text-center">Verified</th>
              </tr>
            </thead>
            <tbody>
              ${t.lineItems.length>0?t.lineItems.map((e,t)=>`
                  <tr>
                    <td>${t+1}</td>
                    <td><strong>${r.design_set_name||"Custom Design Set"}</strong></td>
                    <td class="text-center">${e.variant_type.charAt(0).toUpperCase()+e.variant_type.slice(1)}</td>
                    <td class="text-center quantity-cell">${e.quantity}</td>
                    <td class="text-center"><span class="check-box"></span></td>
                  </tr>
                `).join(""):`
                  <tr>
                    <td>1</td>
                    <td><strong>${r.design_set_name||"Custom Design Set"}</strong></td>
                    <td class="text-center">${r.variant_type.charAt(0).toUpperCase()+r.variant_type.slice(1)}</td>
                    <td class="text-center quantity-cell">${r.quantity}</td>
                    <td class="text-center"><span class="check-box"></span></td>
                  </tr>
                `}
            </tbody>
          </table>

          <div class="summary-box">
            <h3>Packing Summary & Completion Verification</h3>
            <div class="summary-row">
              <span><strong>Total Items Required:</strong></span>
              <span><strong style="font-size: 18px; color: #10b981;">${n}</strong></span>
            </div>
            <div class="summary-row">
              <span><strong>Product Variants Included:</strong></span>
              <span><strong>${t.lineItems.length||1}</strong></span>
            </div>
            <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #d1fae5;">
              <div class="summary-row">
                <span><strong>Packed By (Team Member Name):</strong></span>
                <span style="min-width: 200px; border-bottom: 2px solid #10b981; display: inline-block;">_________________</span>
              </div>
              <div class="summary-row">
                <span><strong>Date & Time Completed:</strong></span>
                <span style="min-width: 200px; border-bottom: 2px solid #10b981; display: inline-block;">_________________</span>
              </div>
              <div class="summary-row">
                <span><strong>Quality Assurance Verified:</strong></span>
                <span style="font-size: 16px;">☐ Yes  ☐ No</span>
              </div>
              <div class="summary-row" style="margin-top: 15px;">
                <span><strong>Ready for Shipment:</strong></span>
                <span style="font-size: 16px;">☐ Approved  ☐ Requires Review</span>
              </div>
            </div>
          </div>

          <div class="footer">
            <div style="padding: 15px; background: #fef2f2; border-left: 4px solid #ef4444; border-radius: 4px; margin-bottom: 15px;">
              <p style="margin: 0 0 8px 0; font-weight: 600; color: #991b1b; font-size: 14px;">⚠️ Internal Warehouse Document Only</p>
              <p style="margin: 0; font-size: 13px; color: #7f1d1d; line-height: 1.6;">This packing list is strictly for internal warehouse operations and fulfillment purposes. <strong>Do not include this document in the customer shipment.</strong> This document contains internal processing information and should remain within the warehouse.</p>
            </div>
            <p style="margin: 15px 0 0 0; font-size: 11px; color: #999; text-align: center; line-height: 1.6;">
              Packing list generated on ${t.packingDate.toLocaleString("en-US",{month:"long",day:"numeric",year:"numeric",hour:"2-digit",minute:"2-digit"})}<br>
              <span style="margin-top: 5px; display: block;">For warehouse use only. Keep this document for quality control and order tracking purposes.</span>
            </p>
          </div>
        </div>
      </body>
      </html>
    `}static async generatePDFPackingList(e){let t=Date.now();if(!e||"string"!=typeof e||0===e.trim().length)throw a.default.warn("Invalid orderId provided for packing list generation",{orderId:e}),new i.BadRequestError("Invalid order ID provided");let r=e.trim();a.default.info("Packing list generation requested",{orderId:r});try{let e,n;try{e=await this.generateHTMLPackingList(r)}catch(e){if(e instanceof i.NotFoundError||e instanceof i.BadRequestError)throw a.default.warn("Packing list generation failed - known error",{orderId:r,error:e.message,errorType:e.constructor.name}),e;throw a.default.error("Failed to generate HTML packing list",{orderId:r,error:e?.message,stack:e?.stack}),new i.InternalServerError("Failed to generate packing list content")}if(!e||"string"!=typeof e||0===e.trim().length)throw a.default.error("Generated HTML packing list is empty",{orderId:r}),new i.InternalServerError("Generated packing list content is empty");e.includes("<!DOCTYPE html>")||e.includes("<html")||a.default.warn("Generated HTML may be malformed",{orderId:r,htmlLength:e.length});try{n=Buffer.from(e,"utf-8")}catch(t){throw a.default.error("Failed to create buffer from HTML",{orderId:r,error:t?.message,htmlLength:e.length}),new i.InternalServerError("Failed to encode packing list content")}if(!n||0===n.length)throw a.default.error("Created buffer is empty",{orderId:r}),new i.InternalServerError("Packing list buffer creation failed");let o=Date.now()-t;return a.default.info("Packing list generated successfully",{orderId:r,size:n.length,htmlLength:e.length,duration:`${o}ms`}),n}catch(n){let e=Date.now()-t;if(n instanceof i.NotFoundError||n instanceof i.BadRequestError||n instanceof i.InternalServerError)throw a.default.warn("Packing list generation failed - operational error",{orderId:r,error:n.message,errorType:n.constructor.name,duration:`${e}ms`}),n;throw a.default.error("Unexpected error during packing list generation",{orderId:r,error:n?.message,stack:n?.stack,duration:`${e}ms`}),new i.InternalServerError("An unexpected error occurred while generating the packing list")}}}e.s(["OrderPackingListService",()=>l]),r()}catch(e){r(e)}},!1),594131,e=>e.a(async(t,r)=>{try{var n=e.i(89171),i=e.i(861933),a=e.i(634846),o=e.i(67174),s=t([o]);[o]=s.then?(await s)():s;let l=(0,i.withErrorHandler)(async(e,{params:t})=>{await (0,a.requireAuth)(e);let{id:r}=await t;if(!r)throw new i.BadRequestError("Order ID is required");let s=await o.OrderPackingListService.generatePDFPackingList(r);return new n.NextResponse(s,{headers:{"Content-Type":"text/html; charset=utf-8","Content-Disposition":`attachment; filename="packing-list-${r}.html"`}})});e.s(["GET",0,l,"dynamic",0,"force-dynamic","runtime",0,"nodejs"]),r()}catch(e){r(e)}},!1),272053,e=>e.a(async(t,r)=>{try{var n=e.i(747909),i=e.i(174017),a=e.i(996250),o=e.i(759756),s=e.i(561916),l=e.i(114444),d=e.i(837092),p=e.i(869741),c=e.i(316795),g=e.i(487718),u=e.i(995169),m=e.i(47587),h=e.i(666012),f=e.i(570101),y=e.i(626937),x=e.i(10372),b=e.i(193695);e.i(52474);var v=e.i(600220),_=e.i(594131),w=t([_]);[_]=w.then?(await w)():w;let R=new n.AppRouteRouteModule({definition:{kind:i.RouteKind.APP_ROUTE,page:"/api/v1/orders/[id]/packing-list/pdf/route",pathname:"/api/v1/orders/[id]/packing-list/pdf",filename:"route",bundlePath:""},distDir:".next",relativeProjectDir:"",resolvedPagePath:"[project]/src/app/api/v1/orders/[id]/packing-list/pdf/route.ts",nextConfigOutput:"standalone",userland:_}),{workAsyncStorage:I,workUnitAsyncStorage:T,serverHooks:C}=R;function E(){return(0,a.patchFetch)({workAsyncStorage:I,workUnitAsyncStorage:T})}async function k(e,t,r){R.isDev&&(0,o.addRequestMeta)(e,"devRequestTimingInternalsEnd",process.hrtime.bigint());let n="/api/v1/orders/[id]/packing-list/pdf/route";n=n.replace(/\/index$/,"")||"/";let a=await R.prepare(e,t,{srcPage:n,multiZoneDraftMode:!1});if(!a)return t.statusCode=400,t.end("Bad Request"),null==r.waitUntil||r.waitUntil.call(r,Promise.resolve()),null;let{buildId:_,params:w,nextConfig:E,parsedUrl:k,isDraftMode:I,prerenderManifest:T,routerServerContext:C,isOnDemandRevalidate:S,revalidateOnlyGenerated:P,resolvedPathname:N,clientReferenceManifest:D,serverActionsManifest:A}=a,L=(0,p.normalizeAppPath)(n),O=!!(T.dynamicRoutes[L]||T.routes[N]),$=async()=>((null==C?void 0:C.render404)?await C.render404(e,t,k,!1):t.end("This page could not be found"),null);if(O&&!I){let e=!!T.routes[N],t=T.dynamicRoutes[L];if(t&&!1===t.fallback&&!e){if(E.experimental.adapterPath)return await $();throw new b.NoFallbackError}}let q=null;!O||R.isDev||I||(q=N,q="/index"===q?"/":q);let F=!0===R.isDev||!O,M=O&&!F;A&&D&&(0,l.setReferenceManifestsSingleton)({page:n,clientReferenceManifest:D,serverActionsManifest:A,serverModuleMap:(0,d.createServerModuleMap)({serverActionsManifest:A})});let U=e.method||"GET",H=(0,s.getTracer)(),z=H.getActiveScopeSpan(),V={params:w,prerenderManifest:T,renderOpts:{experimental:{authInterrupts:!!E.experimental.authInterrupts},cacheComponents:!!E.cacheComponents,supportsDynamicResponse:F,incrementalCache:(0,o.getRequestMeta)(e,"incrementalCache"),cacheLifeProfiles:E.cacheLife,waitUntil:r.waitUntil,onClose:e=>{t.on("close",e)},onAfterTaskError:void 0,onInstrumentationRequestError:(t,r,n)=>R.onRequestError(e,t,n,C)},sharedContext:{buildId:_}},K=new c.NodeNextRequest(e),B=new c.NodeNextResponse(t),j=g.NextRequestAdapter.fromNodeNextRequest(K,(0,g.signalFromNodeResponse)(t));try{let a=async e=>R.handle(j,V).finally(()=>{if(!e)return;e.setAttributes({"http.status_code":t.statusCode,"next.rsc":!1});let r=H.getRootSpanAttributes();if(!r)return;if(r.get("next.span_type")!==u.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${r.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let i=r.get("next.route");if(i){let t=`${U} ${i}`;e.setAttributes({"next.route":i,"http.route":i,"next.span_name":t}),e.updateName(t)}else e.updateName(`${U} ${n}`)}),l=!!(0,o.getRequestMeta)(e,"minimalMode"),d=async o=>{var s,d;let p=async({previousCacheEntry:i})=>{try{if(!l&&S&&P&&!i)return t.statusCode=404,t.setHeader("x-nextjs-cache","REVALIDATED"),t.end("This page could not be found"),null;let n=await a(o);e.fetchMetrics=V.renderOpts.fetchMetrics;let s=V.renderOpts.pendingWaitUntil;s&&r.waitUntil&&(r.waitUntil(s),s=void 0);let d=V.renderOpts.collectedTags;if(!O)return await (0,h.sendResponse)(K,B,n,V.renderOpts.pendingWaitUntil),null;{let e=await n.blob(),t=(0,f.toNodeOutgoingHttpHeaders)(n.headers);d&&(t[x.NEXT_CACHE_TAGS_HEADER]=d),!t["content-type"]&&e.type&&(t["content-type"]=e.type);let r=void 0!==V.renderOpts.collectedRevalidate&&!(V.renderOpts.collectedRevalidate>=x.INFINITE_CACHE)&&V.renderOpts.collectedRevalidate,i=void 0===V.renderOpts.collectedExpire||V.renderOpts.collectedExpire>=x.INFINITE_CACHE?void 0:V.renderOpts.collectedExpire;return{value:{kind:v.CachedRouteKind.APP_ROUTE,status:n.status,body:Buffer.from(await e.arrayBuffer()),headers:t},cacheControl:{revalidate:r,expire:i}}}}catch(t){throw(null==i?void 0:i.isStale)&&await R.onRequestError(e,t,{routerKind:"App Router",routePath:n,routeType:"route",revalidateReason:(0,m.getRevalidateReason)({isStaticGeneration:M,isOnDemandRevalidate:S})},C),t}},c=await R.handleResponse({req:e,nextConfig:E,cacheKey:q,routeKind:i.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:T,isRoutePPREnabled:!1,isOnDemandRevalidate:S,revalidateOnlyGenerated:P,responseGenerator:p,waitUntil:r.waitUntil,isMinimalMode:l});if(!O)return null;if((null==c||null==(s=c.value)?void 0:s.kind)!==v.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==c||null==(d=c.value)?void 0:d.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});l||t.setHeader("x-nextjs-cache",S?"REVALIDATED":c.isMiss?"MISS":c.isStale?"STALE":"HIT"),I&&t.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let g=(0,f.fromNodeOutgoingHttpHeaders)(c.value.headers);return l&&O||g.delete(x.NEXT_CACHE_TAGS_HEADER),!c.cacheControl||t.getHeader("Cache-Control")||g.get("Cache-Control")||g.set("Cache-Control",(0,y.getCacheControlHeader)(c.cacheControl)),await (0,h.sendResponse)(K,B,new Response(c.value.body,{headers:g,status:c.value.status||200})),null};z?await d(z):await H.withPropagatedContext(e.headers,()=>H.trace(u.BaseServerSpan.handleRequest,{spanName:`${U} ${n}`,kind:s.SpanKind.SERVER,attributes:{"http.method":U,"http.target":e.url}},d))}catch(t){if(t instanceof b.NoFallbackError||await R.onRequestError(e,t,{routerKind:"App Router",routePath:L,routeType:"route",revalidateReason:(0,m.getRevalidateReason)({isStaticGeneration:M,isOnDemandRevalidate:S})}),O)throw t;return await (0,h.sendResponse)(K,B,new Response(null,{status:500})),null}}e.s(["handler",()=>k,"patchFetch",()=>E,"routeModule",()=>R,"serverHooks",()=>C,"workAsyncStorage",()=>I,"workUnitAsyncStorage",()=>T]),r()}catch(e){r(e)}},!1),984102,e=>{e.v(e=>Promise.resolve().then(()=>e(656159)))},116045,e=>{e.v(e=>Promise.resolve().then(()=>e(364235)))},400717,e=>{e.v(e=>Promise.resolve().then(()=>e(105648)))}];

//# sourceMappingURL=_687a63c0._.js.map