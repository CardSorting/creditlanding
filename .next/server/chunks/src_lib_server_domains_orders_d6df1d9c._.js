module.exports=[478643,e=>e.a(async(t,r)=>{try{var a=e.i(872294),i=e.i(145099),n=t([a]);async function s(){let e=a.neonDatabase.getPool();if(!e)throw Error("Database connection not available");try{let t=new Date().getFullYear(),r=await e.query(`SELECT order_number FROM print_orders 
       WHERE order_number LIKE $1 
       ORDER BY order_number DESC 
       LIMIT 1`,[`ORD-${t}-%`]),a=1;if(r.rows.length>0){let e=r.rows[0].order_number.match(/ORD-\d{4}-(\d+)/);e&&(a=parseInt(e[1],10)+1)}let n=`ORD-${t}-${a.toString().padStart(6,"0")}`;return i.default.debug("Generated order number",{orderNumber:n,year:t,sequence:a}),n}catch(r){i.default.error("Failed to generate order number",{error:r?.message,stack:r?.stack});let e=new Date().getFullYear(),t=Date.now().toString().slice(-6);return`ORD-${e}-${t}`}}[a]=n.then?(await n)():n,e.s(["generateOrderNumber",()=>s]),r()}catch(e){r(e)}},!1),544516,e=>e.a(async(t,r)=>{try{var a=e.i(872294),i=e.i(482395),n=e.i(145099),s=e.i(523205),o=e.i(140006),d=e.i(478643),l=t([a,o,d]);[a,o,d]=l.then?(await l)():l;class u{static async initializeTable(){let t=a.neonDatabase.getPool();if(!t)return void n.default.warn("Database pool not available, skipping table initialization");try{let r=await e.A(260815),a=(await e.A(589793)).join("/ROOT/src/lib/server/domains/orders/services","../migrations/create_print_orders_table.sql"),i=await r.readFile(a,"utf-8");await t.query(i),n.default.info("Print orders table initialized")}catch(e){"ENOENT"===e.code?(await t.query(`
          CREATE TABLE IF NOT EXISTS print_orders (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id VARCHAR(255) NOT NULL,
            design_set_id UUID NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
            shipping_name VARCHAR(255) NOT NULL,
            shipping_email VARCHAR(255) NOT NULL,
            shipping_address_line1 VARCHAR(255) NOT NULL,
            shipping_address_line2 VARCHAR(255),
            shipping_city VARCHAR(100) NOT NULL,
            shipping_state VARCHAR(100) NOT NULL,
            shipping_postal_code VARCHAR(20) NOT NULL,
            shipping_country VARCHAR(100) NOT NULL DEFAULT 'US',
            shipping_phone VARCHAR(20),
            quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 10),
            variant_type VARCHAR(10) CHECK (variant_type IN ('alpha', 'beta', 'both')),
            notes TEXT,
            admin_notes TEXT,
            tracking_number VARCHAR(100),
            shipped_at TIMESTAMP WITH TIME ZONE,
            delivered_at TIMESTAMP WITH TIME ZONE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            cancelled_at TIMESTAMP WITH TIME ZONE
          );

          CREATE INDEX IF NOT EXISTS idx_print_orders_user_id ON print_orders(user_id);
          CREATE INDEX IF NOT EXISTS idx_print_orders_design_set_id ON print_orders(design_set_id);
          CREATE INDEX IF NOT EXISTS idx_print_orders_status ON print_orders(status);
          CREATE INDEX IF NOT EXISTS idx_print_orders_created_at ON print_orders(created_at DESC);
          CREATE INDEX IF NOT EXISTS idx_print_orders_user_status ON print_orders(user_id, status);
          CREATE INDEX IF NOT EXISTS idx_print_orders_status_created ON print_orders(status, created_at DESC);
          
          -- Add idempotency key column if it doesn't exist
          DO $$ 
          BEGIN
            IF NOT EXISTS (
              SELECT 1 FROM information_schema.columns 
              WHERE table_name = 'print_orders' AND column_name = 'idempotency_key'
            ) THEN
              ALTER TABLE print_orders ADD COLUMN idempotency_key VARCHAR(255);
              CREATE UNIQUE INDEX IF NOT EXISTS idx_print_orders_idempotency_key ON print_orders(idempotency_key) WHERE idempotency_key IS NOT NULL;
            END IF;
            
            -- Add order_number column if it doesn't exist
            IF NOT EXISTS (
              SELECT 1 FROM information_schema.columns 
              WHERE table_name = 'print_orders' AND column_name = 'order_number'
            ) THEN
              ALTER TABLE print_orders ADD COLUMN order_number VARCHAR(20);
              CREATE UNIQUE INDEX IF NOT EXISTS idx_print_orders_order_number ON print_orders(order_number) WHERE order_number IS NOT NULL;
            END IF;
          END $$;
        `),n.default.info("Print orders table initialized (fallback)")):n.default.error("Failed to initialize print_orders table",{error:e?.message,stack:e?.stack})}await o.CheckoutSessionService.initializeTable();let{SavedAddressService:r}=await e.A(802704);await r.initializeTable();let{OrderStatusHistoryService:i}=await e.A(258515);await i.initializeTable();let{OrderNotesService:s}=await e.A(296882);await s.initializeTable();let{OrderLineItemsService:d}=await e.A(235498);await d.initializeTable();let{OrderFulfillmentService:l}=await e.A(524678);await l.initializeTable();let{OrderTagsService:u}=await e.A(162903);await u.initializeTable();let{OrderModificationService:c}=await e.A(702418);await c.initializeTable();let{OrderWebhookService:E}=await e.A(531184);await E.initializeTable(),E.initializeWebhookListeners().catch(e=>{n.default.warn("Failed to initialize webhook listeners",{error:e?.message})});let{OrderDiscountService:p}=await e.A(104345);await p.initializeTable();let{OrderReturnService:_}=await e.A(88112);await _.initializeTable();let{OrderArchiveService:T}=await e.A(609653);await T.initializeTable();let{OrderRiskService:w}=await e.A(199443);await w.initializeTable();let{OrderShippingLabelService:m}=await e.A(509967);await m.initializeTable();let{OrderMetadataService:g}=await e.A(276065);await g.initializeTable();let{OrderGiftMessageService:h}=await e.A(52182);await h.initializeTable();let{AbandonedCartService:y}=await e.A(759737);await y.initializeTable();let{OrderCommunicationService:I}=await e.A(221861);await I.initializeTable()}static async createOrder(t,r){let l=a.neonDatabase.getPool();if(!l)throw new i.InternalServerError("Database connection not available");if(!r.designSetId)throw new i.BadRequestError("Design set ID is required");if(!r.shippingName||!r.shippingEmail||!r.shippingAddressLine1||!r.shippingCity||!r.shippingState||!r.shippingPostalCode)throw new i.BadRequestError("All shipping fields are required");if(!["alpha","beta","both"].includes(r.variantType))throw new i.BadRequestError('Variant type must be "alpha", "beta", or "both"');let u=r.quantity||1;if(u<1||u>10)throw new i.BadRequestError("Quantity must be between 1 and 10");if(r.idempotencyKey){let e=await l.query("SELECT * FROM print_orders WHERE idempotency_key = $1 AND user_id = $2",[r.idempotencyKey,t]);if(e.rows.length>0)return n.default.info("Duplicate order prevented by idempotency key",{orderId:e.rows[0].id,idempotencyKey:r.idempotencyKey,userId:t}),e.rows[0]}let c=await l.query("SELECT DISTINCT user_id FROM user_designs WHERE design_set_id = $1 LIMIT 1",[r.designSetId]);if(0===c.rows.length)throw new i.NotFoundError("Design set not found");if(c.rows[0].user_id!==t)throw new i.ForbiddenError("You can only order decals from your own design sets");let E=await l.connect();try{await E.query("BEGIN");let a=await (0,d.generateOrderNumber)();if(r.checkoutSessionId)try{await o.CheckoutSessionService.deleteSession(r.checkoutSessionId,t)}catch(e){n.default.warn("Failed to delete checkout session after order creation",{checkoutSessionId:r.checkoutSessionId,error:e instanceof Error?e.message:"Unknown error"})}let i=await E.query(`
        INSERT INTO print_orders (
          user_id, design_set_id, status, order_number,
          shipping_name, shipping_email, shipping_address_line1, shipping_address_line2,
          shipping_city, shipping_state, shipping_postal_code, shipping_country, shipping_phone,
          quantity, variant_type, notes, idempotency_key
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *
        `,[t,r.designSetId,"pending",a,r.shippingName,r.shippingEmail,r.shippingAddressLine1,r.shippingAddressLine2||null,r.shippingCity,r.shippingState,r.shippingPostalCode,r.shippingCountry||"US",r.shippingPhone||null,u,r.variantType,r.notes||null,r.idempotencyKey||null]);await E.query("COMMIT");let l=i.rows[0];try{let{QueueManager:a}=await e.A(315645),i=a.getQueue("order-post-creation");await i.add("order-post-creation",{orderId:l.id,userId:t,designSetId:r.designSetId,variantType:r.variantType,quantity:u,tasks:{riskAnalysis:!0,lineItems:!0,fulfillment:!0,statusHistory:!0}},{maxAttempts:2,retryDelay:5e3,retryBackoff:!0,defaultTimeout:6e4,priority:1,tags:["order-post-creation",`order-${l.id}`]}),n.default.debug("Order post-creation tasks queued",{orderId:l.id,userId:t})}catch(e){n.default.warn("Failed to queue order post-creation tasks",{orderId:l.id,error:e instanceof Error?e.message:"Unknown error"})}return(0,s.emitDomainEvent)(s.DomainEventType.ORDER_CREATED,{orderId:l.id,orderNumber:l.order_number,userId:t,designSetId:r.designSetId,status:l.status,quantity:u,variantType:r.variantType},t),n.default.info("Print order created",{orderId:l.id,userId:t,designSetId:r.designSetId}),l}catch(e){if(await E.query("ROLLBACK"),e?.code==="23505"&&r.idempotencyKey){let e=await l.query("SELECT * FROM print_orders WHERE idempotency_key = $1 AND user_id = $2",[r.idempotencyKey,t]);if(e.rows.length>0)return n.default.info("Duplicate order prevented by idempotency key (constraint)",{orderId:e.rows[0].id,idempotencyKey:r.idempotencyKey,userId:t}),e.rows[0]}throw n.default.error("Failed to create print order",{error:e?.message,stack:e?.stack,userId:t,designSetId:r.designSetId}),new i.InternalServerError("Failed to create print order")}finally{E.release()}}static async getOrders(e){let t=a.neonDatabase.getPool();if(!t)throw new i.InternalServerError("Database connection not available");let r=e.limit||50,s=e.offset||0,o=e.sortBy||"created_at",d=e.sortOrder||"desc";try{let a=[],i=[],n=1;e.userId&&(a.push(`user_id = $${n}`),i.push(e.userId),n++),e.status&&(a.push(`status = $${n}`),i.push(e.status),n++),e.includeArchived||a.push("(is_archived IS NULL OR is_archived = false)");let l=a.length>0?`WHERE ${a.join(" AND ")}`:"",u=await t.query(`SELECT COUNT(*) as count FROM print_orders ${l}`,i),c=parseInt(u.rows[0]?.count||"0",10),E=n,p=n+1;return{orders:(await t.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        ${l}
        ORDER BY ${o} ${d.toUpperCase()}
        LIMIT $${E} OFFSET $${p}
        `,[...i,r,s])).rows||[],total:c}}catch(t){throw n.default.error("Failed to get orders",{error:t?.message,stack:t?.stack,query:e}),new i.InternalServerError("Failed to retrieve orders")}}static async getOrderById(e,t){let r=a.neonDatabase.getPool();if(!r)throw new i.InternalServerError("Database connection not available");try{let a=await r.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,[e]);if(0===a.rows.length)throw new i.NotFoundError("Order not found");let n=a.rows[0];if(t&&n.user_id!==t)throw new i.ForbiddenError("You do not have permission to view this order");return n}catch(t){if(t instanceof i.NotFoundError||t instanceof i.ForbiddenError)throw t;throw n.default.error("Failed to get order",{error:t?.message,stack:t?.stack,orderId:e}),new i.InternalServerError("Failed to retrieve order")}}static async cancelOrder(t,r){let o=a.neonDatabase.getPool();if(!o)throw new i.InternalServerError("Database connection not available");try{let a=await this.getOrderById(t,r);if("pending"!==a.status)throw new i.BadRequestError("Only pending orders can be cancelled");if(a.user_id!==r)throw new i.ForbiddenError("You can only cancel your own orders");let d=(await o.query(`
        UPDATE print_orders
        SET status = 'cancelled', cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
        `,[t])).rows[0];try{let{OrderStatusHistoryService:i}=await e.A(258515);await i.createHistory({orderId:t,status:"cancelled",previousStatus:a.status,notes:"Cancelled by user",performedBy:r})}catch(e){n.default.warn("Failed to create order status history for cancellation",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}(0,s.emitDomainEvent)(s.DomainEventType.ORDER_CANCELLED,{orderId:t,orderNumber:d.order_number,reason:"User cancelled"},r);try{let{OrderNotificationService:t}=await e.A(484975);await t.sendCancellationNotification(d)}catch(e){n.default.warn("Failed to send cancellation notification",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}return(0,s.emitDomainEvent)(s.DomainEventType.ORDER_STATUS_CHANGED,{orderId:t,oldStatus:a.status,newStatus:"cancelled"},r),n.default.info("Order cancelled by user",{orderId:t,orderNumber:d.order_number,userId:r}),d}catch(e){if(e instanceof i.NotFoundError||e instanceof i.BadRequestError||e instanceof i.ForbiddenError)throw e;throw n.default.error("Failed to cancel order",{error:e?.message,stack:e?.stack,orderId:t,userId:r}),new i.InternalServerError("Failed to cancel order")}}static async updateOrderStatus(t,r){let o=a.neonDatabase.getPool();if(!o)throw new i.InternalServerError("Database connection not available");try{let a=await this.getOrderById(t),d=[],l=[],u=1;if(d.push(`status = $${u}`),l.push(r.status),u++,void 0!==r.adminNotes&&(d.push(`admin_notes = $${u}`),l.push(r.adminNotes),u++),void 0!==r.trackingNumber&&(d.push(`tracking_number = $${u}`),l.push(r.trackingNumber),u++),"shipped"===r.status&&"shipped"!==a.status&&(d.push("shipped_at = CURRENT_TIMESTAMP"),r.trackingNumber))try{let{OrderFulfillmentService:a}=await e.A(524678);await a.createFulfillment(t,{trackingNumber:r.trackingNumber,notes:r.adminNotes})}catch(e){n.default.warn("Failed to update fulfillment on shipment",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}"delivered"===r.status&&"delivered"!==a.status&&d.push("delivered_at = CURRENT_TIMESTAMP"),"cancelled"===r.status&&"cancelled"!==a.status&&d.push("cancelled_at = CURRENT_TIMESTAMP"),d.push("updated_at = CURRENT_TIMESTAMP"),l.push(t);let c=await o.query(`
        UPDATE print_orders
        SET ${d.join(", ")}
        WHERE id = $${u}
        RETURNING *
        `,l);if(0===c.rows.length)throw new i.NotFoundError("Order not found");let E=c.rows[0];try{let{OrderStatusHistoryService:i}=await e.A(258515);await i.createHistory({orderId:t,status:r.status,previousStatus:a.status,notes:r.adminNotes,trackingNumber:r.trackingNumber,performedBy:"admin"})}catch(e){n.default.warn("Failed to create order status history",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}(0,s.emitDomainEvent)(s.DomainEventType.ORDER_STATUS_CHANGED,{orderId:t,oldStatus:a.status,newStatus:r.status},a.user_id);try{let{OrderNotificationService:t}=await e.A(484975);"shipped"===r.status&&r.trackingNumber?await t.sendShippingNotification(E,r.trackingNumber):"delivered"===r.status?await t.sendDeliveryNotification(E):await t.sendStatusUpdate(E,r.status)}catch(e){n.default.warn("Failed to send status update notification",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}return"shipped"===r.status&&"shipped"!==a.status&&(0,s.emitDomainEvent)(s.DomainEventType.ORDER_SHIPPED,{orderId:t,trackingNumber:r.trackingNumber},a.user_id),"delivered"===r.status&&"delivered"!==a.status&&(0,s.emitDomainEvent)(s.DomainEventType.ORDER_DELIVERED,{orderId:t},a.user_id),"cancelled"===r.status&&"cancelled"!==a.status&&(0,s.emitDomainEvent)(s.DomainEventType.ORDER_CANCELLED,{orderId:t,reason:r.adminNotes},a.user_id),(0,s.emitDomainEvent)(s.DomainEventType.ORDER_UPDATED,{orderId:t,status:r.status},a.user_id),n.default.info("Order status updated",{orderId:t,oldStatus:a.status,newStatus:r.status}),E}catch(e){if(e instanceof i.NotFoundError)throw e;throw n.default.error("Failed to update order status",{error:e?.message,stack:e?.stack,orderId:t,input:r}),new i.InternalServerError("Failed to update order status")}}static async getOrderStats(){let e=a.neonDatabase.getPool();if(!e)throw new i.InternalServerError("Database connection not available");try{let t=await e.query(`
        SELECT status, COUNT(*) as count
        FROM print_orders
        GROUP BY status
        `),r={total:0,pending:0,processing:0,shipped:0,delivered:0,cancelled:0};return t.rows.forEach(e=>{let t=parseInt(e.count,10);r.total+=t,r[e.status]=t}),r}catch(e){throw n.default.error("Failed to get order stats",{error:e?.message,stack:e?.stack}),new i.InternalServerError("Failed to retrieve order statistics")}}}e.s(["OrderService",()=>u]),r()}catch(e){r(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_d6df1d9c._.js.map