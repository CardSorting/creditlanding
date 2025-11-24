module.exports=[318313,t=>t.a(async(e,a)=>{try{var r=t.i(872294),o=t.i(482395),n=t.i(145099),i=e([r]);[r]=i.then?(await i)():i;class s{static async initializeTable(){let t=r.neonDatabase.getPool();if(!t)return void n.default.warn("Database pool not available, skipping discounts table initialization");try{await t.query(`
        CREATE TABLE IF NOT EXISTS order_discounts (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          code VARCHAR(50) NOT NULL UNIQUE,
          name VARCHAR(255),
          description TEXT,
          discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount', 'free_shipping')),
          discount_value DECIMAL(10, 2) NOT NULL,
          minimum_order_amount DECIMAL(10, 2),
          maximum_discount_amount DECIMAL(10, 2),
          usage_limit INTEGER,
          usage_count INTEGER NOT NULL DEFAULT 0,
          status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired')),
          starts_at TIMESTAMP WITH TIME ZONE,
          ends_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_discounts_code ON order_discounts(code);
        CREATE INDEX IF NOT EXISTS idx_order_discounts_status ON order_discounts(status);
        CREATE INDEX IF NOT EXISTS idx_order_discounts_active ON order_discounts(status, starts_at, ends_at);
      `),n.default.info("Order discounts table initialized")}catch(t){n.default.error("Failed to initialize order_discounts table",{error:t?.message,stack:t?.stack})}}static async createDiscount(t){let e=r.neonDatabase.getPool();if(!e)throw new o.InternalServerError("Database connection not available");if("percentage"===t.discountType&&(t.discountValue<0||t.discountValue>100))throw new o.BadRequestError("Percentage discount must be between 0 and 100");if("fixed_amount"===t.discountType&&t.discountValue<0)throw new o.BadRequestError("Fixed amount discount must be positive");try{let a=await e.query(`
        INSERT INTO order_discounts (
          code, name, description, discount_type, discount_value,
          minimum_order_amount, maximum_discount_amount, usage_limit,
          starts_at, ends_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
        `,[t.code.toUpperCase(),t.name||null,t.description||null,t.discountType,t.discountValue,t.minimumOrderAmount||null,t.maximumDiscountAmount||null,t.usageLimit||null,t.startsAt||null,t.endsAt||null]);return n.default.info("Discount created",{discountId:a.rows[0].id,code:t.code}),a.rows[0]}catch(e){if(e?.code==="23505")throw new o.BadRequestError("Discount code already exists");throw n.default.error("Failed to create discount",{error:e?.message,stack:e?.stack,input:t}),new o.InternalServerError("Failed to create discount")}}static async validateDiscount(t,e){let a=r.neonDatabase.getPool();if(!a)throw new o.InternalServerError("Database connection not available");try{let r=await a.query("SELECT * FROM order_discounts WHERE code = $1",[t.toUpperCase()]);if(0===r.rows.length)throw new o.NotFoundError("Discount code not found");let n=r.rows[0];if("active"!==n.status)throw new o.BadRequestError("Discount code is not active");let i=new Date;if(n.starts_at&&new Date(n.starts_at)>i)throw new o.BadRequestError("Discount code has not started yet");if(n.ends_at&&new Date(n.ends_at)<i)throw new o.BadRequestError("Discount code has expired");if(n.usage_limit&&n.usage_count>=n.usage_limit)throw new o.BadRequestError("Discount code has reached its usage limit");if(n.minimum_order_amount&&e<n.minimum_order_amount)throw new o.BadRequestError(`Minimum order amount of ${n.minimum_order_amount} required`);let s=0;"percentage"===n.discount_type?(s=e*n.discount_value/100,n.maximum_discount_amount&&(s=Math.min(s,n.maximum_discount_amount))):"fixed_amount"===n.discount_type?s=Math.min(n.discount_value,e):"free_shipping"===n.discount_type&&(s=0);let u=Math.max(0,e-s);return{discount:n,discountAmount:Math.round(100*s)/100,finalAmount:Math.round(100*u)/100}}catch(e){if(e instanceof o.NotFoundError||e instanceof o.BadRequestError)throw e;throw n.default.error("Failed to validate discount",{error:e?.message,stack:e?.stack,code:t}),new o.InternalServerError("Failed to validate discount")}}static async recordUsage(t){let e=r.neonDatabase.getPool();if(!e)throw new o.InternalServerError("Database connection not available");try{await e.query(`
        UPDATE order_discounts
        SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        `,[t])}catch(e){throw n.default.error("Failed to record discount usage",{error:e?.message,stack:e?.stack,discountId:t}),new o.InternalServerError("Failed to record discount usage")}}static async getActiveDiscounts(){let t=r.neonDatabase.getPool();if(!t)throw new o.InternalServerError("Database connection not available");try{let e=new Date;return(await t.query(`
        SELECT * FROM order_discounts
        WHERE status = 'active'
        AND (starts_at IS NULL OR starts_at <= $1)
        AND (ends_at IS NULL OR ends_at >= $1)
        AND (usage_limit IS NULL OR usage_count < usage_limit)
        ORDER BY created_at DESC
        `,[e])).rows}catch(t){throw n.default.error("Failed to get active discounts",{error:t?.message,stack:t?.stack}),new o.InternalServerError("Failed to retrieve active discounts")}}}t.s(["OrderDiscountService",()=>s]),a()}catch(t){a(t)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderDiscountService_ts_6fb64f65._.js.map