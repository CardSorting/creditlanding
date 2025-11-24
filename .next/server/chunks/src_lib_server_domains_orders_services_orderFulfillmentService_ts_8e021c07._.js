module.exports=[881100,e=>e.a(async(r,t)=>{try{var l=e.i(885957),a=e.i(401682),n=e.i(373702),i=r([l]);[l]=i.then?(await i)():i;class o{static async initializeTable(){let e=l.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order fulfillments table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_fulfillments (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          fulfillment_status VARCHAR(20) NOT NULL DEFAULT 'unfulfilled' 
            CHECK (fulfillment_status IN ('unfulfilled', 'partial', 'fulfilled', 'cancelled')),
          tracking_company VARCHAR(100),
          tracking_number VARCHAR(100),
          tracking_url TEXT,
          shipped_at TIMESTAMP WITH TIME ZONE,
          estimated_delivery_date DATE,
          notes TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_fulfillments_order_id ON order_fulfillments(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_fulfillments_status ON order_fulfillments(fulfillment_status);
        CREATE UNIQUE INDEX IF NOT EXISTS idx_order_fulfillments_order_unique ON order_fulfillments(order_id);
      `),n.default.info("Order fulfillments table initialized")}catch(e){n.default.error("Failed to initialize order_fulfillments table",{error:e?.message,stack:e?.stack})}}static async createFulfillment(e,r){let t=l.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");let i=await t.connect();try{if(await i.query("BEGIN"),(await i.query("SELECT * FROM order_fulfillments WHERE order_id = $1",[e])).rows.length>0){let t=await i.query(`
          UPDATE order_fulfillments
          SET 
            fulfillment_status = 'fulfilled',
            tracking_company = COALESCE($1, tracking_company),
            tracking_number = COALESCE($2, tracking_number),
            tracking_url = COALESCE($3, tracking_url),
            shipped_at = COALESCE(CURRENT_TIMESTAMP, shipped_at),
            notes = COALESCE($4, notes),
            updated_at = CURRENT_TIMESTAMP
          WHERE order_id = $5
          RETURNING *
          `,[r.trackingCompany||null,r.trackingNumber,r.trackingUrl||null,r.notes||null,e]);return await i.query("COMMIT"),t.rows[0]}{let t=await i.query(`
          INSERT INTO order_fulfillments (
            order_id, fulfillment_status, tracking_company, tracking_number, tracking_url, shipped_at, notes
          )
          VALUES ($1, 'fulfilled', $2, $3, $4, CURRENT_TIMESTAMP, $5)
          RETURNING *
          `,[e,r.trackingCompany||null,r.trackingNumber,r.trackingUrl||null,r.notes||null]);return await i.query("COMMIT"),t.rows[0]}}catch(t){throw await i.query("ROLLBACK"),n.default.error("Failed to create fulfillment",{error:t?.message,stack:t?.stack,orderId:e,input:r}),new a.InternalServerError("Failed to create fulfillment")}finally{i.release()}}static async getFulfillment(e){let r=l.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");try{return(await r.query("SELECT * FROM order_fulfillments WHERE order_id = $1",[e])).rows[0]||null}catch(r){throw n.default.error("Failed to get fulfillment",{error:r?.message,stack:r?.stack,orderId:e}),new a.InternalServerError("Failed to retrieve fulfillment")}}static async updateFulfillment(e,r){let t=l.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");let i=await this.getFulfillment(e);if(!i)throw new a.NotFoundError("Fulfillment not found");try{let l=[],a=[],n=1;if(void 0!==r.trackingCompany&&(l.push(`tracking_company = $${n}`),a.push(r.trackingCompany||null),n++),void 0!==r.trackingNumber&&(l.push(`tracking_number = $${n}`),a.push(r.trackingNumber||null),n++),void 0!==r.trackingUrl&&(l.push(`tracking_url = $${n}`),a.push(r.trackingUrl||null),n++),void 0!==r.notes&&(l.push(`notes = $${n}`),a.push(r.notes||null),n++),void 0!==r.estimatedDeliveryDate&&(l.push(`estimated_delivery_date = $${n}`),a.push(r.estimatedDeliveryDate||null),n++),0===l.length)return i;return l.push("updated_at = CURRENT_TIMESTAMP"),a.push(e),(await t.query(`
        UPDATE order_fulfillments
        SET ${l.join(", ")}
        WHERE order_id = $${n}
        RETURNING *
        `,a)).rows[0]}catch(t){if(t instanceof a.NotFoundError)throw t;throw n.default.error("Failed to update fulfillment",{error:t?.message,stack:t?.stack,orderId:e,input:r}),new a.InternalServerError("Failed to update fulfillment")}}}e.s(["OrderFulfillmentService",()=>o]),t()}catch(e){t(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderFulfillmentService_ts_8e021c07._.js.map