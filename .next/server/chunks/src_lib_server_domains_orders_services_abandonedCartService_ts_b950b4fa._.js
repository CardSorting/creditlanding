module.exports=[880474,e=>e.a(async(a,r)=>{try{var t=e.i(872294),o=e.i(482395),n=e.i(145099),s=a([t]);[t]=s.then?(await s)():s;class c{static async initializeTable(){let e=t.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping abandoned carts table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS abandoned_carts (
          checkout_session_id UUID PRIMARY KEY REFERENCES checkout_sessions(id) ON DELETE CASCADE,
          user_id VARCHAR(255) NOT NULL,
          design_set_id UUID NOT NULL,
          abandoned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          recovery_email_sent BOOLEAN NOT NULL DEFAULT false,
          recovery_email_sent_at TIMESTAMP WITH TIME ZONE,
          recovered BOOLEAN NOT NULL DEFAULT false,
          recovered_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_abandoned_carts_user_id ON abandoned_carts(user_id);
        CREATE INDEX IF NOT EXISTS idx_abandoned_carts_recovered ON abandoned_carts(recovered);
        CREATE INDEX IF NOT EXISTS idx_abandoned_carts_abandoned_at ON abandoned_carts(abandoned_at DESC);
      `),n.default.info("Abandoned carts table initialized")}catch(e){n.default.error("Failed to initialize abandoned_carts table",{error:e?.message,stack:e?.stack})}}static async markAbandoned(e,a,r){let s=t.neonDatabase.getPool();if(!s)throw new o.InternalServerError("Database connection not available");try{await s.query(`
        INSERT INTO abandoned_carts (checkout_session_id, user_id, design_set_id, abandoned_at, last_activity_at)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT (checkout_session_id) DO UPDATE SET
          last_activity_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        `,[e,a,r]),n.default.debug("Cart marked as abandoned",{checkoutSessionId:e,userId:a})}catch(a){throw n.default.error("Failed to mark cart as abandoned",{error:a?.message,stack:a?.stack,checkoutSessionId:e}),new o.InternalServerError("Failed to mark cart as abandoned")}}static async getCartsForRecovery(e=24,a=100){let r=t.neonDatabase.getPool();if(!r)throw new o.InternalServerError("Database connection not available");try{return(await r.query(`
        SELECT ac.*
        FROM abandoned_carts ac
        INNER JOIN checkout_sessions cs ON cs.id = ac.checkout_session_id
        WHERE ac.recovered = false
        AND ac.recovery_email_sent = false
        AND ac.abandoned_at < NOW() - INTERVAL '${e} hours'
        AND cs.expires_at > NOW()
        ORDER BY ac.abandoned_at ASC
        LIMIT $1
        `,[a])).rows}catch(a){throw n.default.error("Failed to get carts for recovery",{error:a?.message,stack:a?.stack,hoursAbandoned:e}),new o.InternalServerError("Failed to retrieve carts for recovery")}}static async markRecoveryEmailSent(e){let a=t.neonDatabase.getPool();if(!a)throw new o.InternalServerError("Database connection not available");try{await a.query(`
        UPDATE abandoned_carts
        SET recovery_email_sent = true, recovery_email_sent_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE checkout_session_id = $1
        `,[e])}catch(a){throw n.default.error("Failed to mark recovery email as sent",{error:a?.message,stack:a?.stack,checkoutSessionId:e}),new o.InternalServerError("Failed to mark recovery email as sent")}}static async markRecovered(e){let a=t.neonDatabase.getPool();if(!a)throw new o.InternalServerError("Database connection not available");try{await a.query(`
        UPDATE abandoned_carts
        SET recovered = true, recovered_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE checkout_session_id = $1
        `,[e])}catch(a){throw n.default.error("Failed to mark cart as recovered",{error:a?.message,stack:a?.stack,checkoutSessionId:e}),new o.InternalServerError("Failed to mark cart as recovered")}}static async getUserAbandonedCarts(e){let a=t.neonDatabase.getPool();if(!a)throw new o.InternalServerError("Database connection not available");try{return(await a.query(`
        SELECT ac.*
        FROM abandoned_carts ac
        INNER JOIN checkout_sessions cs ON cs.id = ac.checkout_session_id
        WHERE ac.user_id = $1
        AND ac.recovered = false
        AND cs.expires_at > NOW()
        ORDER BY ac.abandoned_at DESC
        `,[e])).rows}catch(a){throw n.default.error("Failed to get user abandoned carts",{error:a?.message,stack:a?.stack,userId:e}),new o.InternalServerError("Failed to retrieve user abandoned carts")}}}e.s(["AbandonedCartService",()=>c]),r()}catch(e){r(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_abandonedCartService_ts_b950b4fa._.js.map