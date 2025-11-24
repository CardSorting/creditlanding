module.exports=[523982,e=>e.a(async(t,r)=>{try{var i=e.i(885957),a=e.i(401682),s=e.i(373702),n=t([i]);[i]=n.then?(await n)():n;class o{static async initializeTable(){let e=i.neonDatabase.getPool();if(!e)return void s.default.warn("Database pool not available, skipping checkout sessions table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS checkout_sessions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          design_set_id UUID NOT NULL,
          step VARCHAR(20) NOT NULL DEFAULT 'information' CHECK (step IN ('information', 'review', 'confirmation')),
          variant_type VARCHAR(10) CHECK (variant_type IN ('alpha', 'beta', 'both')),
          quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 10),
          shipping_name VARCHAR(255),
          shipping_email VARCHAR(255),
          shipping_address_line1 VARCHAR(255),
          shipping_address_line2 VARCHAR(255),
          shipping_city VARCHAR(100),
          shipping_state VARCHAR(100),
          shipping_postal_code VARCHAR(20),
          shipping_country VARCHAR(100) DEFAULT 'US',
          shipping_phone VARCHAR(20),
          notes TEXT,
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '1 hour'),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user_id ON checkout_sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_design_set_id ON checkout_sessions(design_set_id);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_expires_at ON checkout_sessions(expires_at);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user_design ON checkout_sessions(user_id, design_set_id);
      `),s.default.info("Checkout sessions table initialized")}catch(e){s.default.error("Failed to initialize checkout_sessions table",{error:e?.message,stack:e?.stack})}}static async createSession(e,t){let r=i.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");if(!t.designSetId)throw new a.BadRequestError("Design set ID is required");if(!["alpha","beta","both"].includes(t.variantType))throw new a.BadRequestError('Variant type must be "alpha", "beta", or "both"');let n=t.quantity||1;if(n<1||n>10)throw new a.BadRequestError("Quantity must be between 1 and 10");await r.query("DELETE FROM checkout_sessions WHERE user_id = $1 AND design_set_id = $2",[e,t.designSetId]);try{let i=new Date;i.setHours(i.getHours()+1);let a=(await r.query(`
        INSERT INTO checkout_sessions (
          user_id, design_set_id, step, variant_type, quantity, expires_at
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
        `,[e,t.designSetId,"information",t.variantType,n,i])).rows[0];return s.default.info("Checkout session created",{sessionId:a.id,userId:e,designSetId:t.designSetId}),a}catch(r){throw s.default.error("Failed to create checkout session",{error:r?.message,stack:r?.stack,userId:e,designSetId:t.designSetId}),new a.InternalServerError("Failed to create checkout session")}}static async getSession(e,t){let r=i.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");try{let i=await r.query(`
        SELECT * FROM checkout_sessions
        WHERE id = $1 AND user_id = $2
        `,[e,t]);if(0===i.rows.length)throw new a.NotFoundError("Checkout session not found");let s=i.rows[0];if(new Date(s.expires_at)<new Date)throw await this.deleteSession(e,t),new a.BadRequestError("Checkout session has expired");return s}catch(r){if(r instanceof a.NotFoundError||r instanceof a.BadRequestError)throw r;throw s.default.error("Failed to get checkout session",{error:r?.message,stack:r?.stack,sessionId:e,userId:t}),new a.InternalServerError("Failed to retrieve checkout session")}}static async getActiveSession(e,t){let r=i.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");try{return(await r.query(`
        SELECT * FROM checkout_sessions
        WHERE user_id = $1 AND design_set_id = $2 AND expires_at > CURRENT_TIMESTAMP
        ORDER BY created_at DESC
        LIMIT 1
        `,[e,t])).rows[0]||null}catch(r){throw s.default.error("Failed to get active checkout session",{error:r?.message,stack:r?.stack,userId:e,designSetId:t}),new a.InternalServerError("Failed to retrieve checkout session")}}static async updateSession(e,t,r){let n=i.neonDatabase.getPool();if(!n)throw new a.InternalServerError("Database connection not available");await this.getSession(e,t);try{let i=[],o=[],d=1;if(void 0!==r.step&&(i.push(`step = $${d}`),o.push(r.step),d++),void 0!==r.variantType&&(i.push(`variant_type = $${d}`),o.push(r.variantType),d++),void 0!==r.quantity){if(r.quantity<1||r.quantity>10)throw new a.BadRequestError("Quantity must be between 1 and 10");i.push(`quantity = $${d}`),o.push(r.quantity),d++}if(void 0!==r.shippingName&&(i.push(`shipping_name = $${d}`),o.push(r.shippingName),d++),void 0!==r.shippingEmail&&(i.push(`shipping_email = $${d}`),o.push(r.shippingEmail),d++),void 0!==r.shippingAddressLine1&&(i.push(`shipping_address_line1 = $${d}`),o.push(r.shippingAddressLine1),d++),void 0!==r.shippingAddressLine2&&(i.push(`shipping_address_line2 = $${d}`),o.push(r.shippingAddressLine2||null),d++),void 0!==r.shippingCity&&(i.push(`shipping_city = $${d}`),o.push(r.shippingCity),d++),void 0!==r.shippingState&&(i.push(`shipping_state = $${d}`),o.push(r.shippingState),d++),void 0!==r.shippingPostalCode&&(i.push(`shipping_postal_code = $${d}`),o.push(r.shippingPostalCode),d++),void 0!==r.shippingCountry&&(i.push(`shipping_country = $${d}`),o.push(r.shippingCountry),d++),void 0!==r.shippingPhone&&(i.push(`shipping_phone = $${d}`),o.push(r.shippingPhone||null),d++),void 0!==r.notes&&(i.push(`notes = $${d}`),o.push(r.notes||null),d++),0===i.length)return await this.getSession(e,t);i.push("updated_at = CURRENT_TIMESTAMP"),o.push(e),o.push(t);let l=await n.query(`
        UPDATE checkout_sessions
        SET ${i.join(", ")}
        WHERE id = $${d} AND user_id = $${d+1}
        RETURNING *
        `,o);return s.default.info("Checkout session updated",{sessionId:e,userId:t,updates:Object.keys(r)}),l.rows[0]}catch(r){if(r instanceof a.NotFoundError||r instanceof a.BadRequestError)throw r;throw s.default.error("Failed to update checkout session",{error:r?.message,stack:r?.stack,sessionId:e,userId:t}),new a.InternalServerError("Failed to update checkout session")}}static async deleteSession(e,t){let r=i.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");try{await r.query("DELETE FROM checkout_sessions WHERE id = $1 AND user_id = $2",[e,t]),s.default.info("Checkout session deleted",{sessionId:e,userId:t})}catch(r){throw s.default.error("Failed to delete checkout session",{error:r?.message,stack:r?.stack,sessionId:e,userId:t}),new a.InternalServerError("Failed to delete checkout session")}}static async cleanupExpiredSessions(){let e=i.neonDatabase.getPool();if(!e)throw new a.InternalServerError("Database connection not available");try{let t=(await e.query("DELETE FROM checkout_sessions WHERE expires_at < CURRENT_TIMESTAMP RETURNING id")).rows.length;return s.default.info("Expired checkout sessions cleaned up",{count:t}),t}catch(e){throw s.default.error("Failed to cleanup expired checkout sessions",{error:e?.message,stack:e?.stack}),new a.InternalServerError("Failed to cleanup expired sessions")}}}e.s(["CheckoutSessionService",()=>o]),r()}catch(e){r(e)}},!1),870756,e=>e.a(async(t,r)=>{try{var i=e.i(885957),a=e.i(373702),s=t([i]);async function n(){let e=i.neonDatabase.getPool();if(!e)throw Error("Database connection not available");try{let t=new Date().getFullYear(),r=await e.query(`SELECT order_number FROM print_orders 
       WHERE order_number LIKE $1 
       ORDER BY order_number DESC 
       LIMIT 1`,[`ORD-${t}-%`]),i=1;if(r.rows.length>0){let e=r.rows[0].order_number.match(/ORD-\d{4}-(\d+)/);e&&(i=parseInt(e[1],10)+1)}let s=`ORD-${t}-${i.toString().padStart(6,"0")}`;return a.default.debug("Generated order number",{orderNumber:s,year:t,sequence:i}),s}catch(r){a.default.error("Failed to generate order number",{error:r?.message,stack:r?.stack});let e=new Date().getFullYear(),t=Date.now().toString().slice(-6);return`ORD-${e}-${t}`}}[i]=s.then?(await s)():s,e.s(["generateOrderNumber",()=>n]),r()}catch(e){r(e)}},!1),923294,e=>e.a(async(t,r)=>{try{var i=e.i(885957),a=e.i(401682),s=e.i(373702),n=e.i(400797),o=e.i(523982),d=e.i(870756),l=t([i,o,d]);[i,o,d]=l.then?(await l)():l;class u{static async initializeTable(){let t=i.neonDatabase.getPool();if(!t)return void s.default.warn("Database pool not available, skipping table initialization");try{let r=await e.A(260815),i=(await e.A(589793)).join("/ROOT/src/lib/server/domains/orders/services","../migrations/create_print_orders_table.sql"),a=await r.readFile(i,"utf-8");await t.query(a),s.default.info("Print orders table initialized")}catch(e){"ENOENT"===e.code?(await t.query(`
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
        `),s.default.info("Print orders table initialized (fallback)")):s.default.error("Failed to initialize print_orders table",{error:e?.message,stack:e?.stack})}await o.CheckoutSessionService.initializeTable();let{SavedAddressService:r}=await e.A(721231);await r.initializeTable();let{OrderStatusHistoryService:a}=await e.A(435986);await a.initializeTable();let{OrderNotesService:n}=await e.A(294609);await n.initializeTable();let{OrderLineItemsService:d}=await e.A(29995);await d.initializeTable();let{OrderFulfillmentService:l}=await e.A(509889);await l.initializeTable();let{OrderTagsService:u}=await e.A(374092);await u.initializeTable();let{OrderModificationService:c}=await e.A(672818);await c.initializeTable();let{OrderWebhookService:p}=await e.A(269107);await p.initializeTable(),p.initializeWebhookListeners().catch(e=>{s.default.warn("Failed to initialize webhook listeners",{error:e?.message})});let{OrderDiscountService:E}=await e.A(905106);await E.initializeTable();let{OrderReturnService:_}=await e.A(260428);await _.initializeTable();let{OrderArchiveService:h}=await e.A(141164);await h.initializeTable();let{OrderRiskService:T}=await e.A(580744);await T.initializeTable();let{OrderShippingLabelService:w}=await e.A(430830);await w.initializeTable();let{OrderMetadataService:g}=await e.A(670176);await g.initializeTable();let{OrderGiftMessageService:R}=await e.A(139039);await R.initializeTable();let{AbandonedCartService:I}=await e.A(345511);await I.initializeTable();let{OrderCommunicationService:y}=await e.A(531186);await y.initializeTable()}static async createOrder(t,r){let l=i.neonDatabase.getPool();if(!l)throw new a.InternalServerError("Database connection not available");if(!r.designSetId)throw new a.BadRequestError("Design set ID is required");if(!r.shippingName||!r.shippingEmail||!r.shippingAddressLine1||!r.shippingCity||!r.shippingState||!r.shippingPostalCode)throw new a.BadRequestError("All shipping fields are required");if(!["alpha","beta","both"].includes(r.variantType))throw new a.BadRequestError('Variant type must be "alpha", "beta", or "both"');let u=r.quantity||1;if(u<1||u>10)throw new a.BadRequestError("Quantity must be between 1 and 10");if(r.idempotencyKey){let e=await l.query("SELECT * FROM print_orders WHERE idempotency_key = $1 AND user_id = $2",[r.idempotencyKey,t]);if(e.rows.length>0)return s.default.info("Duplicate order prevented by idempotency key",{orderId:e.rows[0].id,idempotencyKey:r.idempotencyKey,userId:t}),e.rows[0]}let c=await l.query("SELECT DISTINCT user_id FROM user_designs WHERE design_set_id = $1 LIMIT 1",[r.designSetId]);if(0===c.rows.length)throw new a.NotFoundError("Design set not found");if(c.rows[0].user_id!==t)throw new a.ForbiddenError("You can only order decals from your own design sets");let p=await l.connect();try{await p.query("BEGIN");let i=await (0,d.generateOrderNumber)();if(r.checkoutSessionId)try{await o.CheckoutSessionService.deleteSession(r.checkoutSessionId,t)}catch(e){s.default.warn("Failed to delete checkout session after order creation",{checkoutSessionId:r.checkoutSessionId,error:e instanceof Error?e.message:"Unknown error"})}let a=await p.query(`
        INSERT INTO print_orders (
          user_id, design_set_id, status, order_number,
          shipping_name, shipping_email, shipping_address_line1, shipping_address_line2,
          shipping_city, shipping_state, shipping_postal_code, shipping_country, shipping_phone,
          quantity, variant_type, notes, idempotency_key
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *
        `,[t,r.designSetId,"pending",i,r.shippingName,r.shippingEmail,r.shippingAddressLine1,r.shippingAddressLine2||null,r.shippingCity,r.shippingState,r.shippingPostalCode,r.shippingCountry||"US",r.shippingPhone||null,u,r.variantType,r.notes||null,r.idempotencyKey||null]);await p.query("COMMIT");let l=a.rows[0];try{let{QueueManager:i}=await e.A(335160),a=i.getQueue("order-post-creation");await a.add("order-post-creation",{orderId:l.id,userId:t,designSetId:r.designSetId,variantType:r.variantType,quantity:u,tasks:{riskAnalysis:!0,lineItems:!0,fulfillment:!0,statusHistory:!0}},{maxAttempts:2,retryDelay:5e3,retryBackoff:!0,defaultTimeout:6e4,priority:1,tags:["order-post-creation",`order-${l.id}`]}),s.default.debug("Order post-creation tasks queued",{orderId:l.id,userId:t})}catch(e){s.default.warn("Failed to queue order post-creation tasks",{orderId:l.id,error:e instanceof Error?e.message:"Unknown error"})}return(0,n.emitDomainEvent)(n.DomainEventType.ORDER_CREATED,{orderId:l.id,orderNumber:l.order_number,userId:t,designSetId:r.designSetId,status:l.status,quantity:u,variantType:r.variantType},t),s.default.info("Print order created",{orderId:l.id,userId:t,designSetId:r.designSetId}),l}catch(e){if(await p.query("ROLLBACK"),e?.code==="23505"&&r.idempotencyKey){let e=await l.query("SELECT * FROM print_orders WHERE idempotency_key = $1 AND user_id = $2",[r.idempotencyKey,t]);if(e.rows.length>0)return s.default.info("Duplicate order prevented by idempotency key (constraint)",{orderId:e.rows[0].id,idempotencyKey:r.idempotencyKey,userId:t}),e.rows[0]}throw s.default.error("Failed to create print order",{error:e?.message,stack:e?.stack,userId:t,designSetId:r.designSetId}),new a.InternalServerError("Failed to create print order")}finally{p.release()}}static async getOrders(e){let t=i.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");let r=e.limit||50,n=e.offset||0,o=e.sortBy||"created_at",d=e.sortOrder||"desc";try{let i=[],a=[],s=1;e.userId&&(i.push(`user_id = $${s}`),a.push(e.userId),s++),e.status&&(i.push(`status = $${s}`),a.push(e.status),s++),e.includeArchived||i.push("(is_archived IS NULL OR is_archived = false)");let l=i.length>0?`WHERE ${i.join(" AND ")}`:"",u=await t.query(`SELECT COUNT(*) as count FROM print_orders ${l}`,a),c=parseInt(u.rows[0]?.count||"0",10),p=s,E=s+1;return{orders:(await t.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        ${l}
        ORDER BY ${o} ${d.toUpperCase()}
        LIMIT $${p} OFFSET $${E}
        `,[...a,r,n])).rows||[],total:c}}catch(t){throw s.default.error("Failed to get orders",{error:t?.message,stack:t?.stack,query:e}),new a.InternalServerError("Failed to retrieve orders")}}static async getOrderById(e,t){let r=i.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");try{let i=await r.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,[e]);if(0===i.rows.length)throw new a.NotFoundError("Order not found");let s=i.rows[0];if(t&&s.user_id!==t)throw new a.ForbiddenError("You do not have permission to view this order");return s}catch(t){if(t instanceof a.NotFoundError||t instanceof a.ForbiddenError)throw t;throw s.default.error("Failed to get order",{error:t?.message,stack:t?.stack,orderId:e}),new a.InternalServerError("Failed to retrieve order")}}static async cancelOrder(t,r){let o=i.neonDatabase.getPool();if(!o)throw new a.InternalServerError("Database connection not available");try{let i=await this.getOrderById(t,r);if("pending"!==i.status)throw new a.BadRequestError("Only pending orders can be cancelled");if(i.user_id!==r)throw new a.ForbiddenError("You can only cancel your own orders");let d=(await o.query(`
        UPDATE print_orders
        SET status = 'cancelled', cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
        `,[t])).rows[0];try{let{OrderStatusHistoryService:a}=await e.A(435986);await a.createHistory({orderId:t,status:"cancelled",previousStatus:i.status,notes:"Cancelled by user",performedBy:r})}catch(e){s.default.warn("Failed to create order status history for cancellation",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}(0,n.emitDomainEvent)(n.DomainEventType.ORDER_CANCELLED,{orderId:t,orderNumber:d.order_number,reason:"User cancelled"},r);try{let{OrderNotificationService:t}=await e.A(283927);await t.sendCancellationNotification(d)}catch(e){s.default.warn("Failed to send cancellation notification",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}return(0,n.emitDomainEvent)(n.DomainEventType.ORDER_STATUS_CHANGED,{orderId:t,oldStatus:i.status,newStatus:"cancelled"},r),s.default.info("Order cancelled by user",{orderId:t,orderNumber:d.order_number,userId:r}),d}catch(e){if(e instanceof a.NotFoundError||e instanceof a.BadRequestError||e instanceof a.ForbiddenError)throw e;throw s.default.error("Failed to cancel order",{error:e?.message,stack:e?.stack,orderId:t,userId:r}),new a.InternalServerError("Failed to cancel order")}}static async updateOrderStatus(t,r){let o=i.neonDatabase.getPool();if(!o)throw new a.InternalServerError("Database connection not available");try{let i=await this.getOrderById(t),d=[],l=[],u=1;if(d.push(`status = $${u}`),l.push(r.status),u++,void 0!==r.adminNotes&&(d.push(`admin_notes = $${u}`),l.push(r.adminNotes),u++),void 0!==r.trackingNumber&&(d.push(`tracking_number = $${u}`),l.push(r.trackingNumber),u++),"shipped"===r.status&&"shipped"!==i.status&&(d.push("shipped_at = CURRENT_TIMESTAMP"),r.trackingNumber))try{let{OrderFulfillmentService:i}=await e.A(509889);await i.createFulfillment(t,{trackingNumber:r.trackingNumber,notes:r.adminNotes})}catch(e){s.default.warn("Failed to update fulfillment on shipment",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}"delivered"===r.status&&"delivered"!==i.status&&d.push("delivered_at = CURRENT_TIMESTAMP"),"cancelled"===r.status&&"cancelled"!==i.status&&d.push("cancelled_at = CURRENT_TIMESTAMP"),d.push("updated_at = CURRENT_TIMESTAMP"),l.push(t);let c=await o.query(`
        UPDATE print_orders
        SET ${d.join(", ")}
        WHERE id = $${u}
        RETURNING *
        `,l);if(0===c.rows.length)throw new a.NotFoundError("Order not found");let p=c.rows[0];try{let{OrderStatusHistoryService:a}=await e.A(435986);await a.createHistory({orderId:t,status:r.status,previousStatus:i.status,notes:r.adminNotes,trackingNumber:r.trackingNumber,performedBy:"admin"})}catch(e){s.default.warn("Failed to create order status history",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}(0,n.emitDomainEvent)(n.DomainEventType.ORDER_STATUS_CHANGED,{orderId:t,oldStatus:i.status,newStatus:r.status},i.user_id);try{let{OrderNotificationService:t}=await e.A(283927);"shipped"===r.status&&r.trackingNumber?await t.sendShippingNotification(p,r.trackingNumber):"delivered"===r.status?await t.sendDeliveryNotification(p):await t.sendStatusUpdate(p,r.status)}catch(e){s.default.warn("Failed to send status update notification",{orderId:t,error:e instanceof Error?e.message:"Unknown error"})}return"shipped"===r.status&&"shipped"!==i.status&&(0,n.emitDomainEvent)(n.DomainEventType.ORDER_SHIPPED,{orderId:t,trackingNumber:r.trackingNumber},i.user_id),"delivered"===r.status&&"delivered"!==i.status&&(0,n.emitDomainEvent)(n.DomainEventType.ORDER_DELIVERED,{orderId:t},i.user_id),"cancelled"===r.status&&"cancelled"!==i.status&&(0,n.emitDomainEvent)(n.DomainEventType.ORDER_CANCELLED,{orderId:t,reason:r.adminNotes},i.user_id),(0,n.emitDomainEvent)(n.DomainEventType.ORDER_UPDATED,{orderId:t,status:r.status},i.user_id),s.default.info("Order status updated",{orderId:t,oldStatus:i.status,newStatus:r.status}),p}catch(e){if(e instanceof a.NotFoundError)throw e;throw s.default.error("Failed to update order status",{error:e?.message,stack:e?.stack,orderId:t,input:r}),new a.InternalServerError("Failed to update order status")}}static async getOrderStats(){let e=i.neonDatabase.getPool();if(!e)throw new a.InternalServerError("Database connection not available");try{let t=await e.query(`
        SELECT status, COUNT(*) as count
        FROM print_orders
        GROUP BY status
        `),r={total:0,pending:0,processing:0,shipped:0,delivered:0,cancelled:0};return t.rows.forEach(e=>{let t=parseInt(e.count,10);r.total+=t,r[e.status]=t}),r}catch(e){throw s.default.error("Failed to get order stats",{error:e?.message,stack:e?.stack}),new a.InternalServerError("Failed to retrieve order statistics")}}}e.s(["OrderService",()=>u]),r()}catch(e){r(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_2008bf4f._.js.map