module.exports=[193465,r=>r.a(async(e,a)=>{try{var t=r.i(872294),i=r.i(482395),o=r.i(145099),s=e([t]);[t]=s.then?(await s)():s;class d{static async initializeTable(){let r=t.neonDatabase.getPool();if(!r)return void o.default.warn("Database pool not available, skipping order risk table initialization");try{await r.query(`
        CREATE TABLE IF NOT EXISTS order_risk (
          order_id UUID PRIMARY KEY REFERENCES print_orders(id) ON DELETE CASCADE,
          risk_level VARCHAR(20) NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high')),
          risk_score INTEGER NOT NULL DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
          indicators TEXT[],
          notes TEXT,
          reviewed BOOLEAN NOT NULL DEFAULT false,
          reviewed_by VARCHAR(255),
          reviewed_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_risk_level ON order_risk(risk_level);
        CREATE INDEX IF NOT EXISTS idx_order_risk_reviewed ON order_risk(reviewed);
        CREATE INDEX IF NOT EXISTS idx_order_risk_score ON order_risk(risk_score DESC);
      `),o.default.info("Order risk table initialized")}catch(r){o.default.error("Failed to initialize order_risk table",{error:r?.message,stack:r?.stack})}}static async analyzeOrder(r){let e=t.neonDatabase.getPool();if(!e)throw new i.InternalServerError("Database connection not available");try{let a=[],t=0,i=await e.query("SELECT COUNT(*) as count FROM print_orders WHERE user_id = $1 AND id != $2",[r.user_id,r.id]),o=parseInt(i.rows[0]?.count||"0",10);0===o&&(a.push("new_customer"),t+=10);let s=await e.query(`
        SELECT COUNT(*) as count 
        FROM print_orders 
        WHERE user_id = $1 
        AND created_at > NOW() - INTERVAL '1 hour'
        AND id != $2
        `,[r.user_id,r.id]);parseInt(s.rows[0]?.count||"0",10)>=3&&(a.push("rapid_orders"),t+=20),r.quantity>=8&&(a.push("high_value_order"),t+=15);let d="low";if(t>=50?d="high":t>=25&&(d="medium"),(await e.query("SELECT * FROM order_risk WHERE order_id = $1",[r.id])).rows.length>0)return(await e.query(`
          UPDATE order_risk
          SET 
            risk_level = $1,
            risk_score = $2,
            indicators = $3,
            updated_at = CURRENT_TIMESTAMP
          WHERE order_id = $4
          RETURNING *
          `,[d,t,a,r.id])).rows[0];return(await e.query(`
          INSERT INTO order_risk (
            order_id, risk_level, risk_score, indicators
          )
          VALUES ($1, $2, $3, $4)
          RETURNING *
          `,[r.id,d,t,a])).rows[0]}catch(e){throw o.default.error("Failed to analyze order risk",{error:e?.message,stack:e?.stack,orderId:r.id}),new i.InternalServerError("Failed to analyze order risk")}}static async getRisk(r){let e=t.neonDatabase.getPool();if(!e)throw new i.InternalServerError("Database connection not available");try{return(await e.query("SELECT * FROM order_risk WHERE order_id = $1",[r])).rows[0]||null}catch(e){throw o.default.error("Failed to get order risk",{error:e?.message,stack:e?.stack,orderId:r}),new i.InternalServerError("Failed to retrieve order risk")}}static async markReviewed(r,e,a){let s=t.neonDatabase.getPool();if(!s)throw new i.InternalServerError("Database connection not available");try{let t=await s.query(`
        UPDATE order_risk
        SET 
          reviewed = true,
          reviewed_by = $1,
          reviewed_at = CURRENT_TIMESTAMP,
          notes = COALESCE($2, notes),
          updated_at = CURRENT_TIMESTAMP
        WHERE order_id = $3
        RETURNING *
        `,[e,a||null,r]);if(0===t.rows.length)throw new i.InternalServerError("Risk record not found");return t.rows[0]}catch(a){throw o.default.error("Failed to mark risk as reviewed",{error:a?.message,stack:a?.stack,orderId:r,reviewedBy:e}),new i.InternalServerError("Failed to mark risk as reviewed")}}static async getHighRiskOrders(r=50){let e=t.neonDatabase.getPool();if(!e)throw new i.InternalServerError("Database connection not available");try{return(await e.query(`
        SELECT * FROM order_risk
        WHERE risk_level = 'high' AND reviewed = false
        ORDER BY risk_score DESC, created_at DESC
        LIMIT $1
        `,[r])).rows}catch(r){throw o.default.error("Failed to get high-risk orders",{error:r?.message,stack:r?.stack}),new i.InternalServerError("Failed to retrieve high-risk orders")}}}r.s(["OrderRiskService",()=>d]),a()}catch(r){a(r)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderRiskService_ts_04dcd735._.js.map