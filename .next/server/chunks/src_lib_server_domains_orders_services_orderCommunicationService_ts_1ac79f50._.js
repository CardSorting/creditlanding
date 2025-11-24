module.exports=[615691,e=>e.a(async(r,t)=>{try{var a=e.i(872294),o=e.i(482395),n=e.i(145099),i=r([a]);[a]=i.then?(await i)():i;class c{static async initializeTable(){let e=a.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order communications table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_communications (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          communication_type VARCHAR(20) NOT NULL 
            CHECK (communication_type IN ('email', 'sms', 'phone', 'chat', 'note', 'system')),
          direction VARCHAR(20) NOT NULL CHECK (direction IN ('inbound', 'outbound')),
          subject VARCHAR(500),
          content TEXT NOT NULL,
          from_email VARCHAR(255),
          to_email VARCHAR(255),
          from_phone VARCHAR(20),
          to_phone VARCHAR(20),
          sent_at TIMESTAMP WITH TIME ZONE,
          read_at TIMESTAMP WITH TIME ZONE,
          created_by VARCHAR(255),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_communications_order_id ON order_communications(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_communications_type ON order_communications(communication_type);
        CREATE INDEX IF NOT EXISTS idx_order_communications_created_at ON order_communications(created_at DESC);
      `),n.default.info("Order communications table initialized")}catch(e){n.default.error("Failed to initialize order_communications table",{error:e?.message,stack:e?.stack})}}static async createCommunication(e){let r=a.neonDatabase.getPool();if(!r)throw new o.InternalServerError("Database connection not available");try{let t=await r.query(`
        INSERT INTO order_communications (
          order_id, communication_type, direction, subject, content,
          from_email, to_email, from_phone, to_phone, sent_at, created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
        `,[e.orderId,e.communicationType,e.direction,e.subject||null,e.content,e.fromEmail||null,e.toEmail||null,e.fromPhone||null,e.toPhone||null,"email"===e.communicationType||"sms"===e.communicationType?new Date:null,e.createdBy||null]);return n.default.debug("Communication created",{communicationId:t.rows[0].id,orderId:e.orderId,type:e.communicationType}),t.rows[0]}catch(r){throw n.default.error("Failed to create communication",{error:r?.message,stack:r?.stack,input:e}),new o.InternalServerError("Failed to create communication")}}static async getCommunications(e){let r=a.neonDatabase.getPool();if(!r)throw new o.InternalServerError("Database connection not available");try{return(await r.query(`
        SELECT * FROM order_communications
        WHERE order_id = $1
        ORDER BY created_at DESC
        `,[e])).rows}catch(r){throw n.default.error("Failed to get communications",{error:r?.message,stack:r?.stack,orderId:e}),new o.InternalServerError("Failed to retrieve communications")}}static async markAsRead(e){let r=a.neonDatabase.getPool();if(!r)throw new o.InternalServerError("Database connection not available");try{await r.query("UPDATE order_communications SET read_at = CURRENT_TIMESTAMP WHERE id = $1",[e])}catch(r){throw n.default.error("Failed to mark communication as read",{error:r?.message,stack:r?.stack,communicationId:e}),new o.InternalServerError("Failed to mark communication as read")}}static async getUnreadCount(e){let r=a.neonDatabase.getPool();if(!r)throw new o.InternalServerError("Database connection not available");try{let t=await r.query(`
        SELECT COUNT(*) as count
        FROM order_communications
        WHERE order_id = $1 AND read_at IS NULL AND direction = 'inbound'
        `,[e]);return parseInt(t.rows[0]?.count||"0",10)}catch(r){throw n.default.error("Failed to get unread count",{error:r?.message,stack:r?.stack,orderId:e}),new o.InternalServerError("Failed to get unread count")}}}e.s(["OrderCommunicationService",()=>c]),t()}catch(e){t(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderCommunicationService_ts_1ac79f50._.js.map