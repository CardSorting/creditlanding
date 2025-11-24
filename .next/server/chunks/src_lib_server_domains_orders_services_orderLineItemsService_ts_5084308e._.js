module.exports=[631061,e=>e.a(async(r,t)=>{try{var i=e.i(872294),a=e.i(482395),n=e.i(145099),o=r([i]);[i]=o.then?(await o)():o;class s{static async initializeTable(){let e=i.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order line items table initialization");try{await e.query(`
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
      `),n.default.info("Order line items table initialized")}catch(e){n.default.error("Failed to initialize order_line_items table",{error:e?.message,stack:e?.stack})}}static async createLineItems(e,r,t,o){let s=i.neonDatabase.getPool();if(!s)throw new a.InternalServerError("Database connection not available");try{let i=await s.query("SELECT name FROM user_designs WHERE design_set_id = $1 LIMIT 1",[r]),a=i.rows[0]?.name||null,d=await s.query(`
        INSERT INTO order_line_items (
          order_id, design_set_id, design_set_name, variant_type, quantity
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,[e,r,a,t,o]);return n.default.debug("Order line item created",{lineItemId:d.rows[0].id,orderId:e,designSetId:r}),d.rows}catch(t){throw n.default.error("Failed to create order line items",{error:t?.message,stack:t?.stack,orderId:e,designSetId:r}),new a.InternalServerError("Failed to create order line items")}}static async getLineItems(e){let r=i.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");try{return(await r.query("SELECT * FROM order_line_items WHERE order_id = $1 ORDER BY created_at ASC",[e])).rows}catch(r){throw n.default.error("Failed to get order line items",{error:r?.message,stack:r?.stack,orderId:e}),new a.InternalServerError("Failed to retrieve order line items")}}}e.s(["OrderLineItemsService",()=>s]),t()}catch(e){t(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderLineItemsService_ts_5084308e._.js.map