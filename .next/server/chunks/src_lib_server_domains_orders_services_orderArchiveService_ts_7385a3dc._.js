module.exports=[148279,r=>r.a(async(e,a)=>{try{var t=r.i(872294),i=r.i(482395),o=r.i(145099),n=e([t]);[t]=n.then?(await n)():n;class s{static async initializeTable(){let r=t.neonDatabase.getPool();if(!r)return void o.default.warn("Database pool not available, skipping archived orders table initialization");try{await r.query(`
        DO $$ 
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'print_orders' AND column_name = 'is_archived'
          ) THEN
            ALTER TABLE print_orders ADD COLUMN is_archived BOOLEAN NOT NULL DEFAULT false;
            CREATE INDEX IF NOT EXISTS idx_print_orders_is_archived ON print_orders(is_archived);
          END IF;
        END $$;
      `),o.default.info("Order archive functionality initialized")}catch(r){o.default.error("Failed to initialize order archive functionality",{error:r?.message,stack:r?.stack})}}static async archiveOldOrders(r=365){let e=t.neonDatabase.getPool();if(!e)throw new i.InternalServerError("Database connection not available");try{let a=(await e.query(`
        UPDATE print_orders
        SET is_archived = true, updated_at = CURRENT_TIMESTAMP
        WHERE is_archived = false
        AND (status = 'delivered' OR status = 'cancelled')
        AND created_at < NOW() - INTERVAL '${r} days'
        RETURNING id
        `)).rows.length;return o.default.info("Orders archived",{count:a,daysOld:r}),a}catch(e){throw o.default.error("Failed to archive old orders",{error:e?.message,stack:e?.stack,daysOld:r}),new i.InternalServerError("Failed to archive old orders")}}static async unarchiveOrders(r){let e=t.neonDatabase.getPool();if(!e)throw new i.InternalServerError("Database connection not available");try{let a=(await e.query(`
        UPDATE print_orders
        SET is_archived = false, updated_at = CURRENT_TIMESTAMP
        WHERE id = ANY($1::uuid[])
        RETURNING id
        `,[r])).rows.length;return o.default.info("Orders unarchived",{count:a}),a}catch(e){throw o.default.error("Failed to unarchive orders",{error:e?.message,stack:e?.stack,orderIds:r}),new i.InternalServerError("Failed to unarchive orders")}}static async getArchivedCount(){let r=t.neonDatabase.getPool();if(!r)throw new i.InternalServerError("Database connection not available");try{let e=await r.query("SELECT COUNT(*) as count FROM print_orders WHERE is_archived = true");return parseInt(e.rows[0]?.count||"0",10)}catch(r){throw o.default.error("Failed to get archived count",{error:r?.message,stack:r?.stack}),new i.InternalServerError("Failed to get archived count")}}}r.s(["OrderArchiveService",()=>s]),a()}catch(r){a(r)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderArchiveService_ts_7385a3dc._.js.map