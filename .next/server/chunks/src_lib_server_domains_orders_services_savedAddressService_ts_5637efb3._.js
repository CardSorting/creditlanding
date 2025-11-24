module.exports=[975426,e=>e.a(async(a,r)=>{try{var s=e.i(885957),t=e.i(401682),d=e.i(373702),i=a([s]);[s]=i.then?(await i)():i;class o{static async initializeTable(){let e=s.neonDatabase.getPool();if(!e)return void d.default.warn("Database pool not available, skipping saved addresses table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS saved_addresses (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          label VARCHAR(100),
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          address_line1 VARCHAR(255) NOT NULL,
          address_line2 VARCHAR(255),
          city VARCHAR(100) NOT NULL,
          state VARCHAR(100) NOT NULL,
          postal_code VARCHAR(20) NOT NULL,
          country VARCHAR(100) NOT NULL DEFAULT 'US',
          phone VARCHAR(20),
          is_default BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_saved_addresses_user_id ON saved_addresses(user_id);
        CREATE INDEX IF NOT EXISTS idx_saved_addresses_user_default ON saved_addresses(user_id, is_default);
      `),d.default.info("Saved addresses table initialized")}catch(e){d.default.error("Failed to initialize saved_addresses table",{error:e?.message,stack:e?.stack})}}static async getAddresses(e){let a=s.neonDatabase.getPool();if(!a)throw new t.InternalServerError("Database connection not available");try{return(await a.query(`
        SELECT * FROM saved_addresses
        WHERE user_id = $1
        ORDER BY is_default DESC, created_at DESC
        `,[e])).rows}catch(a){throw d.default.error("Failed to get saved addresses",{error:a?.message,stack:a?.stack,userId:e}),new t.InternalServerError("Failed to retrieve saved addresses")}}static async getAddress(e,a){let r=s.neonDatabase.getPool();if(!r)throw new t.InternalServerError("Database connection not available");try{let s=await r.query("SELECT * FROM saved_addresses WHERE id = $1 AND user_id = $2",[e,a]);if(0===s.rows.length)throw new t.NotFoundError("Saved address not found");return s.rows[0]}catch(r){if(r instanceof t.NotFoundError)throw r;throw d.default.error("Failed to get saved address",{error:r?.message,stack:r?.stack,addressId:e,userId:a}),new t.InternalServerError("Failed to retrieve saved address")}}static async createAddress(e,a){let r=s.neonDatabase.getPool();if(!r)throw new t.InternalServerError("Database connection not available");let i=await r.connect();try{await i.query("BEGIN"),a.isDefault&&await i.query("UPDATE saved_addresses SET is_default = false WHERE user_id = $1",[e]);let r=await i.query(`
        INSERT INTO saved_addresses (
          user_id, label, name, email, address_line1, address_line2,
          city, state, postal_code, country, phone, is_default
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
        `,[e,a.label||null,a.name,a.email,a.addressLine1,a.addressLine2||null,a.city,a.state,a.postalCode,a.country||"US",a.phone||null,a.isDefault||!1]);return await i.query("COMMIT"),r.rows[0]}catch(a){throw await i.query("ROLLBACK"),d.default.error("Failed to create saved address",{error:a?.message,stack:a?.stack,userId:e}),new t.InternalServerError("Failed to create saved address")}finally{i.release()}}static async updateAddress(e,a,r){let i=s.neonDatabase.getPool();if(!i)throw new t.InternalServerError("Database connection not available");await this.getAddress(e,a);let o=await i.connect();try{await o.query("BEGIN"),r.isDefault&&await o.query("UPDATE saved_addresses SET is_default = false WHERE user_id = $1 AND id != $2",[a,e]);let s=[],t=[],d=1;if(void 0!==r.label&&(s.push(`label = $${d}`),t.push(r.label||null),d++),void 0!==r.name&&(s.push(`name = $${d}`),t.push(r.name),d++),void 0!==r.email&&(s.push(`email = $${d}`),t.push(r.email),d++),void 0!==r.addressLine1&&(s.push(`address_line1 = $${d}`),t.push(r.addressLine1),d++),void 0!==r.addressLine2&&(s.push(`address_line2 = $${d}`),t.push(r.addressLine2||null),d++),void 0!==r.city&&(s.push(`city = $${d}`),t.push(r.city),d++),void 0!==r.state&&(s.push(`state = $${d}`),t.push(r.state),d++),void 0!==r.postalCode&&(s.push(`postal_code = $${d}`),t.push(r.postalCode),d++),void 0!==r.country&&(s.push(`country = $${d}`),t.push(r.country),d++),void 0!==r.phone&&(s.push(`phone = $${d}`),t.push(r.phone||null),d++),void 0!==r.isDefault&&(s.push(`is_default = $${d}`),t.push(r.isDefault),d++),0===s.length)return await o.query("COMMIT"),await this.getAddress(e,a);s.push("updated_at = CURRENT_TIMESTAMP"),t.push(e),t.push(a);let i=await o.query(`
        UPDATE saved_addresses
        SET ${s.join(", ")}
        WHERE id = $${d} AND user_id = $${d+1}
        RETURNING *
        `,t);return await o.query("COMMIT"),i.rows[0]}catch(r){if(await o.query("ROLLBACK"),r instanceof t.NotFoundError)throw r;throw d.default.error("Failed to update saved address",{error:r?.message,stack:r?.stack,addressId:e,userId:a}),new t.InternalServerError("Failed to update saved address")}finally{o.release()}}static async deleteAddress(e,a){let r=s.neonDatabase.getPool();if(!r)throw new t.InternalServerError("Database connection not available");await this.getAddress(e,a);try{await r.query("DELETE FROM saved_addresses WHERE id = $1 AND user_id = $2",[e,a]),d.default.info("Saved address deleted",{addressId:e,userId:a})}catch(r){throw d.default.error("Failed to delete saved address",{error:r?.message,stack:r?.stack,addressId:e,userId:a}),new t.InternalServerError("Failed to delete saved address")}}static async getDefaultAddress(e){let a=s.neonDatabase.getPool();if(!a)throw new t.InternalServerError("Database connection not available");try{return(await a.query("SELECT * FROM saved_addresses WHERE user_id = $1 AND is_default = true LIMIT 1",[e])).rows[0]||null}catch(a){throw d.default.error("Failed to get default address",{error:a?.message,stack:a?.stack,userId:e}),new t.InternalServerError("Failed to retrieve default address")}}}e.s(["SavedAddressService",()=>o]),r()}catch(e){r(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_savedAddressService_ts_5637efb3._.js.map