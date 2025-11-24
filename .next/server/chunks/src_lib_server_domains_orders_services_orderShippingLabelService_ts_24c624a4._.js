module.exports=[538750,e=>e.a(async(r,a)=>{try{var i=e.i(872294),t=e.i(482395),n=e.i(145099),s=r([i]);[i]=s.then?(await s)():s;class o{static async initializeTable(){let e=i.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping shipping labels table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_shipping_labels (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          tracking_number VARCHAR(100) NOT NULL,
          carrier VARCHAR(50) NOT NULL,
          service VARCHAR(50) NOT NULL,
          label_url TEXT,
          label_data TEXT,
          cost DECIMAL(10, 2) DEFAULT 0,
          dimensions JSONB,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_shipping_labels_order_id ON order_shipping_labels(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_shipping_labels_tracking ON order_shipping_labels(tracking_number);
      `),n.default.info("Order shipping labels table initialized")}catch(e){n.default.error("Failed to initialize order_shipping_labels table",{error:e?.message,stack:e?.stack})}}static async generateLabel(e){let r=i.neonDatabase.getPool();if(!r)throw new t.InternalServerError("Database connection not available");let a=await r.query("SELECT * FROM print_orders WHERE id = $1",[e.orderId]);if(0===a.rows.length)throw new t.NotFoundError("Order not found");let s=a.rows[0];if("processing"!==s.status&&"pending"!==s.status)throw new t.BadRequestError("Order must be in processing or pending status to generate shipping label");try{let a=this.generateTrackingNumber(e.carrier),i=this.calculateShippingCost(e.carrier,e.service,e.dimensions),t=`https://labels.example.com/${a}`,s=await r.query(`
        INSERT INTO order_shipping_labels (
          order_id, tracking_number, carrier, service, label_url, cost, dimensions
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        `,[e.orderId,a,e.carrier,e.service,t,i,e.dimensions?JSON.stringify(e.dimensions):null]);return await r.query(`
        UPDATE print_orders
        SET tracking_number = $1, status = 'shipped', shipped_at = CURRENT_TIMESTAMP
        WHERE id = $2
        `,[a,e.orderId]),n.default.info("Shipping label generated",{orderId:e.orderId,trackingNumber:a,carrier:e.carrier}),s.rows[0]}catch(r){if(r instanceof t.NotFoundError||r instanceof t.BadRequestError)throw r;throw n.default.error("Failed to generate shipping label",{error:r?.message,stack:r?.stack,input:e}),new t.InternalServerError("Failed to generate shipping label")}}static async getLabel(e){let r=i.neonDatabase.getPool();if(!r)throw new t.InternalServerError("Database connection not available");try{return(await r.query(`
        SELECT * FROM order_shipping_labels
        WHERE order_id = $1
        ORDER BY created_at DESC
        LIMIT 1
        `,[e])).rows[0]||null}catch(r){throw n.default.error("Failed to get shipping label",{error:r?.message,stack:r?.stack,orderId:e}),new t.InternalServerError("Failed to retrieve shipping label")}}static generateTrackingNumber(e){let r=e.toUpperCase().substring(0,3),a=Date.now(),i=Math.floor(1e4*Math.random());return`${r}${a}${i}`}static calculateShippingCost(e,r,a){let i=a?.weight?.5*a.weight:1;return Math.round(5*i*("express"===r?2:"priority"===r?1.5:1)*100)/100}}e.s(["OrderShippingLabelService",()=>o]),a()}catch(e){a(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderShippingLabelService_ts_24c624a4._.js.map