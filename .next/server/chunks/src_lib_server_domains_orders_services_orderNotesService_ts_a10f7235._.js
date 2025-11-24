module.exports=[134396,e=>e.a(async(r,t)=>{try{var o=e.i(885957),a=e.i(401682),n=e.i(373702),d=r([o]);[o]=d.then?(await d)():d;class i{static async initializeTable(){let e=o.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order notes table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_notes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          user_id VARCHAR(255) NOT NULL,
          note_type VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (note_type IN ('customer', 'admin', 'system')),
          content TEXT NOT NULL,
          is_internal BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_notes_order_id ON order_notes(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_notes_user_id ON order_notes(user_id);
        CREATE INDEX IF NOT EXISTS idx_order_notes_created_at ON order_notes(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_order_notes_order_created ON order_notes(order_id, created_at DESC);
      `),n.default.info("Order notes table initialized")}catch(e){n.default.error("Failed to initialize order_notes table",{error:e?.message,stack:e?.stack})}}static async createNote(e){let r=o.neonDatabase.getPool();if(!r)throw new a.InternalServerError("Database connection not available");if(!e.content||0===e.content.trim().length)throw new a.BadRequestError("Note content is required");if(e.content.length>5e3)throw new a.BadRequestError("Note content cannot exceed 5000 characters");try{let t=await r.query(`
        INSERT INTO order_notes (
          order_id, user_id, note_type, content, is_internal
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,[e.orderId,e.userId,e.noteType||"customer",e.content.trim(),e.isInternal||!1]);return n.default.info("Order note created",{noteId:t.rows[0].id,orderId:e.orderId,userId:e.userId,noteType:e.noteType}),t.rows[0]}catch(r){throw n.default.error("Failed to create order note",{error:r?.message,stack:r?.stack,input:e}),new a.InternalServerError("Failed to create order note")}}static async getNotes(e,r,t){let d=o.neonDatabase.getPool();if(!d)throw new a.InternalServerError("Database connection not available");try{return(await d.query("admin"===t?"SELECT * FROM order_notes WHERE order_id = $1 ORDER BY created_at DESC":"SELECT * FROM order_notes WHERE order_id = $1 AND is_internal = false ORDER BY created_at DESC",[e])).rows}catch(t){throw n.default.error("Failed to get order notes",{error:t?.message,stack:t?.stack,orderId:e,userId:r}),new a.InternalServerError("Failed to retrieve order notes")}}static async deleteNote(e,r,t){let d=o.neonDatabase.getPool();if(!d)throw new a.InternalServerError("Database connection not available");try{let o=await d.query("SELECT * FROM order_notes WHERE id = $1",[e]);if(0===o.rows.length)throw new a.NotFoundError("Order note not found");if(o.rows[0].user_id!==r&&"admin"!==t)throw new a.ForbiddenError("You can only delete your own notes");await d.query("DELETE FROM order_notes WHERE id = $1",[e]),n.default.info("Order note deleted",{noteId:e,userId:r,userRole:t})}catch(t){if(t instanceof a.NotFoundError||t instanceof a.ForbiddenError||t instanceof a.BadRequestError)throw t;throw n.default.error("Failed to delete order note",{error:t?.message,stack:t?.stack,noteId:e,userId:r}),new a.InternalServerError("Failed to delete order note")}}}e.s(["OrderNotesService",()=>i]),t()}catch(e){t(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderNotesService_ts_a10f7235._.js.map