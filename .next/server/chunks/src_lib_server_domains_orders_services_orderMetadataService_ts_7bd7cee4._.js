module.exports=[956168,e=>e.a(async(a,t)=>{try{var r=e.i(872294),o=e.i(482395),d=e.i(145099),l=a([r]);[r]=l.then?(await l)():l;class i{static async initializeTable(){let e=r.neonDatabase.getPool();if(!e)return void d.default.warn("Database pool not available, skipping order metadata table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_metadata (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          key VARCHAR(255) NOT NULL,
          value TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(order_id, key)
        );

        CREATE INDEX IF NOT EXISTS idx_order_metadata_order_id ON order_metadata(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_metadata_key ON order_metadata(key);
      `),d.default.info("Order metadata table initialized")}catch(e){d.default.error("Failed to initialize order_metadata table",{error:e?.message,stack:e?.stack})}}static async setMetadata(e,a){let t=r.neonDatabase.getPool();if(!t)throw new o.InternalServerError("Database connection not available");try{return(await t.query(`
        INSERT INTO order_metadata (order_id, key, value)
        VALUES ($1, $2, $3)
        ON CONFLICT (order_id, key) DO UPDATE SET
          value = EXCLUDED.value,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *
        `,[e,a.key,a.value])).rows[0]}catch(t){throw d.default.error("Failed to set metadata",{error:t?.message,stack:t?.stack,orderId:e,input:a}),new o.InternalServerError("Failed to set metadata")}}static async getMetadata(e){let a=r.neonDatabase.getPool();if(!a)throw new o.InternalServerError("Database connection not available");try{let t=await a.query("SELECT key, value FROM order_metadata WHERE order_id = $1",[e]),r={};return t.rows.forEach(e=>{r[e.key]=e.value}),r}catch(a){throw d.default.error("Failed to get metadata",{error:a?.message,stack:a?.stack,orderId:e}),new o.InternalServerError("Failed to retrieve metadata")}}static async getMetadataKey(e,a){let t=r.neonDatabase.getPool();if(!t)throw new o.InternalServerError("Database connection not available");try{let r=await t.query("SELECT value FROM order_metadata WHERE order_id = $1 AND key = $2",[e,a]);return r.rows[0]?.value||null}catch(t){throw d.default.error("Failed to get metadata key",{error:t?.message,stack:t?.stack,orderId:e,key:a}),new o.InternalServerError("Failed to retrieve metadata key")}}static async deleteMetadata(e,a){let t=r.neonDatabase.getPool();if(!t)throw new o.InternalServerError("Database connection not available");try{await t.query("DELETE FROM order_metadata WHERE order_id = $1 AND key = $2",[e,a])}catch(t){throw d.default.error("Failed to delete metadata",{error:t?.message,stack:t?.stack,orderId:e,key:a}),new o.InternalServerError("Failed to delete metadata")}}static async setMultipleMetadata(e,a){let t=r.neonDatabase.getPool();if(!t)throw new o.InternalServerError("Database connection not available");let l=await t.connect();try{await l.query("BEGIN");let t=[];for(let[r,o]of Object.entries(a)){let a=await l.query(`
          INSERT INTO order_metadata (order_id, key, value)
          VALUES ($1, $2, $3)
          ON CONFLICT (order_id, key) DO UPDATE SET
            value = EXCLUDED.value,
            updated_at = CURRENT_TIMESTAMP
          RETURNING *
          `,[e,r,o]);t.push(a.rows[0])}return await l.query("COMMIT"),t}catch(t){throw await l.query("ROLLBACK"),d.default.error("Failed to set multiple metadata",{error:t?.message,stack:t?.stack,orderId:e,metadata:a}),new o.InternalServerError("Failed to set multiple metadata")}finally{l.release()}}}e.s(["OrderMetadataService",()=>i]),t()}catch(e){t(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderMetadataService_ts_7bd7cee4._.js.map