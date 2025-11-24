module.exports=[466059,r=>r.a(async(e,t)=>{try{var n=r.i(885957),a=r.i(401682),o=r.i(373702),d=r.i(923294),u=e([n,d]);[n,d]=u.then?(await u)():u;class s{static async initializeTable(){let r=n.neonDatabase.getPool();if(!r)return void o.default.warn("Database pool not available, skipping order returns table initialization");try{await r.query(`
        CREATE TABLE IF NOT EXISTS order_returns (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          user_id VARCHAR(255) NOT NULL,
          return_status VARCHAR(20) NOT NULL DEFAULT 'requested' 
            CHECK (return_status IN ('requested', 'approved', 'rejected', 'received', 'refunded', 'cancelled')),
          return_reason VARCHAR(50) NOT NULL 
            CHECK (return_reason IN ('defective', 'wrong_item', 'not_as_described', 'changed_mind', 'other')),
          reason_description TEXT,
          refund_amount DECIMAL(10, 2),
          refund_method VARCHAR(50),
          tracking_number VARCHAR(100),
          admin_notes TEXT,
          requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          approved_at TIMESTAMP WITH TIME ZONE,
          received_at TIMESTAMP WITH TIME ZONE,
          refunded_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_returns_order_id ON order_returns(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_returns_user_id ON order_returns(user_id);
        CREATE INDEX IF NOT EXISTS idx_order_returns_status ON order_returns(return_status);
        CREATE UNIQUE INDEX IF NOT EXISTS idx_order_returns_order_unique ON order_returns(order_id);
      `),o.default.info("Order returns table initialized")}catch(r){o.default.error("Failed to initialize order_returns table",{error:r?.message,stack:r?.stack})}}static async createReturn(r){let e=n.neonDatabase.getPool();if(!e)throw new a.InternalServerError("Database connection not available");let t=await d.OrderService.getOrderById(r.orderId,r.userId);if("delivered"!==t.status)throw new a.BadRequestError("Returns can only be requested for delivered orders");let u=await e.query("SELECT * FROM order_returns WHERE order_id = $1",[r.orderId]);if(u.rows.length>0){let r=u.rows[0];if("cancelled"!==r.return_status&&"rejected"!==r.return_status)throw new a.BadRequestError("Return request already exists for this order")}try{let t=await e.query(`
        INSERT INTO order_returns (
          order_id, user_id, return_reason, reason_description
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,[r.orderId,r.userId,r.returnReason,r.reasonDescription||null]);return o.default.info("Return request created",{returnId:t.rows[0].id,orderId:r.orderId,userId:r.userId}),t.rows[0]}catch(e){throw o.default.error("Failed to create return request",{error:e?.message,stack:e?.stack,input:r}),new a.InternalServerError("Failed to create return request")}}static async getReturnByOrderId(r,e){let t=n.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");try{return(await t.query(e?"SELECT * FROM order_returns WHERE order_id = $1 AND user_id = $2":"SELECT * FROM order_returns WHERE order_id = $1",e?[r,e]:[r])).rows[0]||null}catch(t){throw o.default.error("Failed to get return",{error:t?.message,stack:t?.stack,orderId:r,userId:e}),new a.InternalServerError("Failed to retrieve return")}}static async updateReturn(r,e){let t=n.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");try{let n=[],o=[],d=1;if(void 0!==e.returnStatus&&(n.push(`return_status = $${d}`),o.push(e.returnStatus),d++,"approved"===e.returnStatus&&n.push("approved_at = CURRENT_TIMESTAMP"),"received"===e.returnStatus&&n.push("received_at = CURRENT_TIMESTAMP"),"refunded"===e.returnStatus&&n.push("refunded_at = CURRENT_TIMESTAMP")),void 0!==e.refundAmount&&(n.push(`refund_amount = $${d}`),o.push(e.refundAmount),d++),void 0!==e.refundMethod&&(n.push(`refund_method = $${d}`),o.push(e.refundMethod||null),d++),void 0!==e.trackingNumber&&(n.push(`tracking_number = $${d}`),o.push(e.trackingNumber||null),d++),void 0!==e.adminNotes&&(n.push(`admin_notes = $${d}`),o.push(e.adminNotes||null),d++),0===n.length){let e=await t.query("SELECT * FROM order_returns WHERE id = $1",[r]);if(0===e.rows.length)throw new a.NotFoundError("Return not found");return e.rows[0]}n.push("updated_at = CURRENT_TIMESTAMP"),o.push(r);let u=await t.query(`
        UPDATE order_returns
        SET ${n.join(", ")}
        WHERE id = $${d}
        RETURNING *
        `,o);if(0===u.rows.length)throw new a.NotFoundError("Return not found");return u.rows[0]}catch(t){if(t instanceof a.NotFoundError)throw t;throw o.default.error("Failed to update return",{error:t?.message,stack:t?.stack,returnId:r,input:e}),new a.InternalServerError("Failed to update return")}}static async cancelReturn(r,e){let t=n.neonDatabase.getPool();if(!t)throw new a.InternalServerError("Database connection not available");try{let n=await t.query("SELECT * FROM order_returns WHERE id = $1",[r]);if(0===n.rows.length)throw new a.NotFoundError("Return not found");let o=n.rows[0];if(o.user_id!==e)throw new a.ForbiddenError("You can only cancel your own return requests");if("requested"!==o.return_status)throw new a.BadRequestError("Only requested returns can be cancelled");return(await t.query(`
        UPDATE order_returns
        SET return_status = 'cancelled', updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
        `,[r])).rows[0]}catch(t){if(t instanceof a.NotFoundError||t instanceof a.ForbiddenError||t instanceof a.BadRequestError)throw t;throw o.default.error("Failed to cancel return",{error:t?.message,stack:t?.stack,returnId:r,userId:e}),new a.InternalServerError("Failed to cancel return")}}}r.s(["OrderReturnService",()=>s]),t()}catch(r){t(r)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderReturnService_ts_ea73225e._.js.map