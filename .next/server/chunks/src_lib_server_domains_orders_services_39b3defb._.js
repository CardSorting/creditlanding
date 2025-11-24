module.exports=[631061,e=>e.a(async(i,r)=>{try{var t=e.i(872294),a=e.i(482395),n=e.i(145099),s=i([t]);[t]=s.then?(await s)():s;class o{static async initializeTable(){let e=t.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order line items table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_line_items (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          design_set_id UUID NOT NULL,
          design_set_name VARCHAR(255),
          variant_type VARCHAR(10) NOT NULL CHECK (variant_type IN ('alpha', 'beta', 'both')),
          quantity INTEGER NOT NULL CHECK (quantity > 0),
          unit_price DECIMAL(10, 2),
          total_price DECIMAL(10, 2),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_line_items_order_id ON order_line_items(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_line_items_design_set_id ON order_line_items(design_set_id);
      `),n.default.info("Order line items table initialized")}catch(e){n.default.error("Failed to initialize order_line_items table",{error:e?.message,stack:e?.stack})}}static async createLineItems(e,i,r,s){let o=t.neonDatabase.getPool();if(!o)throw new a.InternalServerError("Database connection not available");try{let t=await o.query("SELECT name FROM user_designs WHERE design_set_id = $1 LIMIT 1",[i]),a=t.rows[0]?.name||null,d=await o.query(`
        INSERT INTO order_line_items (
          order_id, design_set_id, design_set_name, variant_type, quantity
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,[e,i,a,r,s]);return n.default.debug("Order line item created",{lineItemId:d.rows[0].id,orderId:e,designSetId:i}),d.rows}catch(r){throw n.default.error("Failed to create order line items",{error:r?.message,stack:r?.stack,orderId:e,designSetId:i}),new a.InternalServerError("Failed to create order line items")}}static async getLineItems(e){let i=t.neonDatabase.getPool();if(!i)throw new a.InternalServerError("Database connection not available");try{return(await i.query("SELECT * FROM order_line_items WHERE order_id = $1 ORDER BY created_at ASC",[e])).rows}catch(i){throw n.default.error("Failed to get order line items",{error:i?.message,stack:i?.stack,orderId:e}),new a.InternalServerError("Failed to retrieve order line items")}}}e.s(["OrderLineItemsService",()=>o]),r()}catch(e){r(e)}},!1),663933,e=>e.a(async(i,r)=>{try{var t=e.i(872294),a=e.i(482395),n=e.i(145099),s=e.i(544516),o=e.i(631061),d=i([t,s,o]);[t,s,o]=d.then?(await d)():d;class p{static async initializeTable(){let e=t.neonDatabase.getPool();if(!e)return void n.default.warn("Database pool not available, skipping order modifications table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS order_modifications (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          field_name VARCHAR(100) NOT NULL,
          old_value TEXT,
          new_value TEXT,
          modified_by VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_modifications_order_id ON order_modifications(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_modifications_created_at ON order_modifications(created_at DESC);
      `),n.default.info("Order modifications table initialized")}catch(e){n.default.error("Failed to initialize order_modifications table",{error:e?.message,stack:e?.stack})}}static async modifyOrder(e,i,r){let d=t.neonDatabase.getPool();if(!d)throw new a.InternalServerError("Database connection not available");let p=await s.OrderService.getOrderById(e,i);if("pending"!==p.status)throw new a.BadRequestError("Only pending orders can be modified");if(p.user_id!==i)throw new a.ForbiddenError("You can only modify your own orders");let l=await d.connect();try{await l.query("BEGIN");let t=[],d=[],_=[],h=1,E=(r,a,n)=>{t.push({id:"",order_id:e,field_name:r,old_value:String(a||""),new_value:String(n||""),modified_by:i,created_at:new Date})};if(void 0!==r.quantity&&r.quantity!==p.quantity){if(r.quantity<1||r.quantity>10)throw new a.BadRequestError("Quantity must be between 1 and 10");E("quantity",p.quantity,r.quantity),d.push(`quantity = $${h}`),_.push(r.quantity),h++}if(void 0!==r.variantType&&r.variantType!==p.variant_type){if(!["alpha","beta","both"].includes(r.variantType))throw new a.BadRequestError("Invalid variant type");E("variant_type",p.variant_type,r.variantType),d.push(`variant_type = $${h}`),_.push(r.variantType),h++}if(void 0!==r.shippingName&&r.shippingName!==p.shipping_name&&(E("shipping_name",p.shipping_name,r.shippingName),d.push(`shipping_name = $${h}`),_.push(r.shippingName),h++),void 0!==r.shippingEmail&&r.shippingEmail!==p.shipping_email&&(E("shipping_email",p.shipping_email,r.shippingEmail),d.push(`shipping_email = $${h}`),_.push(r.shippingEmail),h++),void 0!==r.shippingAddressLine1&&r.shippingAddressLine1!==p.shipping_address_line1&&(E("shipping_address_line1",p.shipping_address_line1,r.shippingAddressLine1),d.push(`shipping_address_line1 = $${h}`),_.push(r.shippingAddressLine1),h++),void 0!==r.shippingAddressLine2&&(E("shipping_address_line2",p.shipping_address_line2,r.shippingAddressLine2),d.push(`shipping_address_line2 = $${h}`),_.push(r.shippingAddressLine2||null),h++),void 0!==r.shippingCity&&r.shippingCity!==p.shipping_city&&(E("shipping_city",p.shipping_city,r.shippingCity),d.push(`shipping_city = $${h}`),_.push(r.shippingCity),h++),void 0!==r.shippingState&&r.shippingState!==p.shipping_state&&(E("shipping_state",p.shipping_state,r.shippingState),d.push(`shipping_state = $${h}`),_.push(r.shippingState),h++),void 0!==r.shippingPostalCode&&r.shippingPostalCode!==p.shipping_postal_code&&(E("shipping_postal_code",p.shipping_postal_code,r.shippingPostalCode),d.push(`shipping_postal_code = $${h}`),_.push(r.shippingPostalCode),h++),void 0!==r.shippingCountry&&r.shippingCountry!==p.shipping_country&&(E("shipping_country",p.shipping_country,r.shippingCountry),d.push(`shipping_country = $${h}`),_.push(r.shippingCountry),h++),void 0!==r.shippingPhone&&(E("shipping_phone",p.shipping_phone,r.shippingPhone),d.push(`shipping_phone = $${h}`),_.push(r.shippingPhone||null),h++),void 0!==r.notes&&(E("notes",p.notes,r.notes),d.push(`notes = $${h}`),_.push(r.notes||null),h++),0===d.length)return await l.query("COMMIT"),await s.OrderService.getOrderById(e,i);d.push("updated_at = CURRENT_TIMESTAMP"),_.push(e);let u=await l.query(`
        UPDATE print_orders
        SET ${d.join(", ")}
        WHERE id = $${h}
        RETURNING *
        `,_);for(let e of t)await l.query(`
          INSERT INTO order_modifications (order_id, field_name, old_value, new_value, modified_by)
          VALUES ($1, $2, $3, $4, $5)
          `,[e.order_id,e.field_name,e.old_value,e.new_value,e.modified_by]);if(void 0!==r.quantity||void 0!==r.variantType)try{await l.query("DELETE FROM order_line_items WHERE order_id = $1",[e]),await o.OrderLineItemsService.createLineItems(e,p.design_set_id,r.variantType||p.variant_type,r.quantity||p.quantity)}catch(i){n.default.warn("Failed to update line items",{orderId:e,error:i instanceof Error?i.message:"Unknown error"})}return await l.query("COMMIT"),u.rows[0]}catch(r){if(await l.query("ROLLBACK"),r instanceof a.NotFoundError||r instanceof a.BadRequestError||r instanceof a.ForbiddenError)throw r;throw n.default.error("Failed to modify order",{error:r?.message,stack:r?.stack,orderId:e,userId:i}),new a.InternalServerError("Failed to modify order")}finally{l.release()}}static async getModificationHistory(e){let i=t.neonDatabase.getPool();if(!i)throw new a.InternalServerError("Database connection not available");try{return(await i.query("SELECT * FROM order_modifications WHERE order_id = $1 ORDER BY created_at DESC",[e])).rows}catch(i){throw n.default.error("Failed to get modification history",{error:i?.message,stack:i?.stack,orderId:e}),new a.InternalServerError("Failed to retrieve modification history")}}}e.s(["OrderModificationService",()=>p]),r()}catch(e){r(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_39b3defb._.js.map