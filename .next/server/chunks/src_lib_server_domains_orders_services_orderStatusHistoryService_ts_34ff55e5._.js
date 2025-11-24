module.exports=[662793,r=>r.a(async(t,e)=>{try{var a=r.i(872294),s=r.i(482395),o=r.i(145099),i=t([a]);[a]=i.then?(await i)():i;class d{static async initializeTable(){let r=a.neonDatabase.getPool();if(!r)return void o.default.warn("Database pool not available, skipping order status history table initialization");try{await r.query(`
        CREATE TABLE IF NOT EXISTS order_status_history (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
          previous_status VARCHAR(20) CHECK (previous_status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
          notes TEXT,
          tracking_number VARCHAR(100),
          performed_by VARCHAR(255), -- user_id or 'system'
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id ON order_status_history(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_status_history_status ON order_status_history(status);
        CREATE INDEX IF NOT EXISTS idx_order_status_history_created_at ON order_status_history(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_order_status_history_order_created ON order_status_history(order_id, created_at DESC);
      `),o.default.info("Order status history table initialized")}catch(r){o.default.error("Failed to initialize order_status_history table",{error:r?.message,stack:r?.stack})}}static async createHistory(r){let t=a.neonDatabase.getPool();if(!t)throw new s.InternalServerError("Database connection not available");try{let e=await t.query(`
        INSERT INTO order_status_history (
          order_id, status, previous_status, notes, tracking_number, performed_by
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
        `,[r.orderId,r.status,r.previousStatus||null,r.notes||null,r.trackingNumber||null,r.performedBy||"system"]);return o.default.debug("Order status history created",{orderId:r.orderId,status:r.status,previousStatus:r.previousStatus}),e.rows[0]}catch(t){throw o.default.error("Failed to create order status history",{error:t?.message,stack:t?.stack,input:r}),new s.InternalServerError("Failed to create order status history")}}static async getHistory(r){let t=a.neonDatabase.getPool();if(!t)throw new s.InternalServerError("Database connection not available");try{return(await t.query(`
        SELECT * FROM order_status_history
        WHERE order_id = $1
        ORDER BY created_at ASC
        `,[r])).rows}catch(t){throw o.default.error("Failed to get order status history",{error:t?.message,stack:t?.stack,orderId:r}),new s.InternalServerError("Failed to retrieve order status history")}}static async getLatestStatus(r){let t=a.neonDatabase.getPool();if(!t)throw new s.InternalServerError("Database connection not available");try{return(await t.query(`
        SELECT * FROM order_status_history
        WHERE order_id = $1
        ORDER BY created_at DESC
        LIMIT 1
        `,[r])).rows[0]||null}catch(t){throw o.default.error("Failed to get latest order status",{error:t?.message,stack:t?.stack,orderId:r}),new s.InternalServerError("Failed to retrieve latest order status")}}}r.s(["OrderStatusHistoryService",()=>d]),e()}catch(r){e(r)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderStatusHistoryService_ts_34ff55e5._.js.map