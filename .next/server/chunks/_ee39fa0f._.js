module.exports=[799214,r=>{"use strict";var e=r.i(322632),t=r.i(861933);function a(r,a){try{return a.parse(r)}catch(r){if(r instanceof e.z.ZodError){let e={};throw r.errors.forEach(r=>{let t=r.path.join(".");e[t]||(e[t]=[]),e[t].push(r.message)}),new t.BadRequestError("Validation failed",e)}throw r}}function o(r){let{searchParams:e}=r.nextUrl,t={};for(let[r,a]of e.entries())if(t[r]){let e=t[r];t[r]=Array.isArray(e)?[...e,a]:[e,a]}else t[r]=a;return t}r.s(["parseQueryParams",()=>o,"validateRequest",()=>a])},662793,r=>r.a(async(e,t)=>{try{var a=r.i(872294),o=r.i(482395),s=r.i(145099),i=e([a]);[a]=i.then?(await i)():i;class n{static async initializeTable(){let r=a.neonDatabase.getPool();if(!r)return void s.default.warn("Database pool not available, skipping order status history table initialization");try{await r.query(`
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
      `),s.default.info("Order status history table initialized")}catch(r){s.default.error("Failed to initialize order_status_history table",{error:r?.message,stack:r?.stack})}}static async createHistory(r){let e=a.neonDatabase.getPool();if(!e)throw new o.InternalServerError("Database connection not available");try{let t=await e.query(`
        INSERT INTO order_status_history (
          order_id, status, previous_status, notes, tracking_number, performed_by
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
        `,[r.orderId,r.status,r.previousStatus||null,r.notes||null,r.trackingNumber||null,r.performedBy||"system"]);return s.default.debug("Order status history created",{orderId:r.orderId,status:r.status,previousStatus:r.previousStatus}),t.rows[0]}catch(e){throw s.default.error("Failed to create order status history",{error:e?.message,stack:e?.stack,input:r}),new o.InternalServerError("Failed to create order status history")}}static async getHistory(r){let e=a.neonDatabase.getPool();if(!e)throw new o.InternalServerError("Database connection not available");try{return(await e.query(`
        SELECT * FROM order_status_history
        WHERE order_id = $1
        ORDER BY created_at ASC
        `,[r])).rows}catch(e){throw s.default.error("Failed to get order status history",{error:e?.message,stack:e?.stack,orderId:r}),new o.InternalServerError("Failed to retrieve order status history")}}static async getLatestStatus(r){let e=a.neonDatabase.getPool();if(!e)throw new o.InternalServerError("Database connection not available");try{return(await e.query(`
        SELECT * FROM order_status_history
        WHERE order_id = $1
        ORDER BY created_at DESC
        LIMIT 1
        `,[r])).rows[0]||null}catch(e){throw s.default.error("Failed to get latest order status",{error:e?.message,stack:e?.stack,orderId:r}),new o.InternalServerError("Failed to retrieve latest order status")}}}r.s(["OrderStatusHistoryService",()=>n]),t()}catch(r){t(r)}},!1),922503,r=>r.a(async(e,t)=>{try{var a=r.i(872294),o=r.i(482395),s=r.i(145099),i=e([a]);[a]=i.then?(await i)():i;class n{static async initializeTable(){let r=a.neonDatabase.getPool();if(!r)return void s.default.warn("Database pool not available, skipping order tags table initialization");try{await r.query(`
        CREATE TABLE IF NOT EXISTS order_tags (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          tag VARCHAR(50) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(order_id, tag)
        );

        CREATE INDEX IF NOT EXISTS idx_order_tags_order_id ON order_tags(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_tags_tag ON order_tags(tag);
      `),s.default.info("Order tags table initialized")}catch(r){s.default.error("Failed to initialize order_tags table",{error:r?.message,stack:r?.stack})}}static async addTags(r,e){let t=a.neonDatabase.getPool();if(!t)throw new o.InternalServerError("Database connection not available");if(0===e.length)return[];try{let a=e.map(r=>r.trim().toLowerCase()).filter(r=>r.length>0);if(0===a.length)return[];let o=[];for(let e of a)try{let a=await t.query(`
            INSERT INTO order_tags (order_id, tag)
            VALUES ($1, $2)
            ON CONFLICT (order_id, tag) DO NOTHING
            RETURNING *
            `,[r,e]);a.rows.length>0&&o.push(a.rows[0])}catch(t){t?.code!=="23505"&&s.default.warn("Failed to add tag",{orderId:r,tag:e,error:t?.message})}return o}catch(t){throw s.default.error("Failed to add tags",{error:t?.message,stack:t?.stack,orderId:r,tags:e}),new o.InternalServerError("Failed to add tags")}}static async removeTags(r,e){let t=a.neonDatabase.getPool();if(!t)throw new o.InternalServerError("Database connection not available");if(0!==e.length)try{let a=e.map(r=>r.trim().toLowerCase());await t.query("DELETE FROM order_tags WHERE order_id = $1 AND tag = ANY($2::text[])",[r,a]),s.default.debug("Tags removed",{orderId:r,tags:a})}catch(t){throw s.default.error("Failed to remove tags",{error:t?.message,stack:t?.stack,orderId:r,tags:e}),new o.InternalServerError("Failed to remove tags")}}static async getTags(r){let e=a.neonDatabase.getPool();if(!e)throw new o.InternalServerError("Database connection not available");try{return(await e.query("SELECT tag FROM order_tags WHERE order_id = $1 ORDER BY created_at ASC",[r])).rows.map(r=>r.tag)}catch(e){throw s.default.error("Failed to get tags",{error:e?.message,stack:e?.stack,orderId:r}),new o.InternalServerError("Failed to retrieve tags")}}static async getAllTags(){let r=a.neonDatabase.getPool();if(!r)throw new o.InternalServerError("Database connection not available");try{return(await r.query("SELECT DISTINCT tag FROM order_tags ORDER BY tag ASC")).rows.map(r=>r.tag)}catch(r){throw s.default.error("Failed to get all tags",{error:r?.message,stack:r?.stack}),new o.InternalServerError("Failed to retrieve tags")}}static async getOrdersByTag(r){let e=a.neonDatabase.getPool();if(!e)throw new o.InternalServerError("Database connection not available");try{let t=r.trim().toLowerCase();return(await e.query("SELECT DISTINCT order_id FROM order_tags WHERE tag = $1",[t])).rows.map(r=>r.order_id)}catch(e){throw s.default.error("Failed to get orders by tag",{error:e?.message,stack:e?.stack,tag:r}),new o.InternalServerError("Failed to retrieve orders by tag")}}}r.s(["OrderTagsService",()=>n]),t()}catch(r){t(r)}},!1),984102,r=>{r.v(r=>Promise.resolve().then(()=>r(656159)))},116045,r=>{r.v(r=>Promise.resolve().then(()=>r(364235)))},400717,r=>{r.v(r=>Promise.resolve().then(()=>r(105648)))}];

//# sourceMappingURL=_ee39fa0f._.js.map