module.exports=[557319,e=>e.a(async(r,a)=>{try{var t=e.i(872294),s=e.i(482395),o=e.i(145099),i=r([t]);[t]=i.then?(await i)():i;class n{static async initializeTable(){let e=t.neonDatabase.getPool();if(!e)return void o.default.warn("Database pool not available, skipping gift messages table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_gift_messages (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          from_name VARCHAR(255) NOT NULL,
          to_name VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(order_id)
        );

        CREATE INDEX IF NOT EXISTS idx_order_gift_messages_order_id ON order_gift_messages(order_id);
      `),o.default.info("Order gift messages table initialized")}catch(e){o.default.error("Failed to initialize order_gift_messages table",{error:e?.message,stack:e?.stack})}}static async setGiftMessage(e,r){let a=t.neonDatabase.getPool();if(!a)throw new s.InternalServerError("Database connection not available");if(r.message.length>500)throw Error("Gift message cannot exceed 500 characters");try{let t=await a.query(`
        INSERT INTO order_gift_messages (order_id, from_name, to_name, message)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (order_id) DO UPDATE SET
          from_name = EXCLUDED.from_name,
          to_name = EXCLUDED.to_name,
          message = EXCLUDED.message
        RETURNING *
        `,[e,r.fromName,r.toName,r.message]);return o.default.debug("Gift message set",{orderId:e,fromName:r.fromName}),t.rows[0]}catch(a){throw o.default.error("Failed to set gift message",{error:a?.message,stack:a?.stack,orderId:e,input:r}),new s.InternalServerError("Failed to set gift message")}}static async getGiftMessage(e){let r=t.neonDatabase.getPool();if(!r)throw new s.InternalServerError("Database connection not available");try{return(await r.query("SELECT * FROM order_gift_messages WHERE order_id = $1",[e])).rows[0]||null}catch(r){throw o.default.error("Failed to get gift message",{error:r?.message,stack:r?.stack,orderId:e}),new s.InternalServerError("Failed to retrieve gift message")}}static async deleteGiftMessage(e){let r=t.neonDatabase.getPool();if(!r)throw new s.InternalServerError("Database connection not available");try{await r.query("DELETE FROM order_gift_messages WHERE order_id = $1",[e]),o.default.debug("Gift message deleted",{orderId:e})}catch(r){throw o.default.error("Failed to delete gift message",{error:r?.message,stack:r?.stack,orderId:e}),new s.InternalServerError("Failed to delete gift message")}}}e.s(["OrderGiftMessageService",()=>n]),a()}catch(e){a(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderGiftMessageService_ts_d90f5847._.js.map