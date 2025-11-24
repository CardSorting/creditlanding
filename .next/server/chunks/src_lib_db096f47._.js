module.exports=[683556,e=>e.a(async(t,a)=>{try{var r=e.i(885957),i=e.i(401682),s=e.i(373702),d=e.i(411185),n=e.i(199568),l=t([r]);[r]=l.then?(await l)():l;class o{static async initializeTable(){let e=r.neonDatabase.getPool();if(!e)return void s.default.warn("Database pool not available, skipping table initialization");try{await e.query(`
        CREATE TABLE IF NOT EXISTS user_designs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          image_data_url TEXT NOT NULL,
          variant_type VARCHAR(10) NOT NULL CHECK (variant_type IN ('alpha', 'beta')),
          design_set_id UUID NOT NULL,
          base_template_url TEXT,
          overlay_image_url TEXT,
          prompt TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        ALTER TABLE user_designs
          ADD COLUMN IF NOT EXISTS image_file_id TEXT;

        CREATE INDEX IF NOT EXISTS idx_user_designs_user_id ON user_designs(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_designs_created_at ON user_designs(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_user_designs_variant_type ON user_designs(variant_type);
        CREATE INDEX IF NOT EXISTS idx_user_designs_set_id ON user_designs(design_set_id);
      `),s.default.info("User designs table initialized")}catch(e){s.default.error("Failed to initialize user_designs table",{error:e?.message,stack:e?.stack})}}static async create(e,t){let a=r.neonDatabase.getPool();if(!a)throw new i.InternalServerError("Database connection not available");if(!e)throw new i.BadRequestError("User ID is required");if(!t.name||!t.imageDataUrl)throw new i.BadRequestError("Name and image data URL are required");if(!t.designSetId)throw new i.BadRequestError("Design set ID is required");if(!["alpha","beta"].includes(t.variantType))throw new i.BadRequestError('Variant type must be "alpha" or "beta"');try{let r=t.imageDataUrl,l=null;if(n.default.storage.backblaze.enabled){let a=await d.BackblazeService.uploadImageFromDataUrl(t.imageDataUrl,{userId:e,designSetId:t.designSetId,variantType:t.variantType});r=a.url,l=a.fileId}else s.default.warn("Backblaze storage is not configured; storing raw image data");let o=await a.query(`
        INSERT INTO user_designs (
          user_id, name, image_data_url, image_file_id, variant_type, design_set_id,
          base_template_url, overlay_image_url, prompt
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
        `,[e,t.name,r,l,t.variantType,t.designSetId,t.baseTemplateUrl||null,t.overlayImageUrl||null,t.prompt||null]);if(!o.rows||0===o.rows.length)throw new i.InternalServerError("Failed to create user design");return s.default.info("User design created",{designId:o.rows[0].id,userId:e,variantType:t.variantType,designSetId:t.designSetId,storage:n.default.storage.backblaze.enabled?"backblaze":"inline"}),o.rows[0]}catch(t){if(s.default.error("Failed to create user design",{error:t?.message,userId:e}),t instanceof i.BadRequestError||t instanceof i.InternalServerError)throw t;throw new i.InternalServerError("Failed to create user design")}}static async getUserDesigns(e){let t=r.neonDatabase.getPool();if(!t)throw new i.InternalServerError("Database connection not available");let a=e.limit||50,d=e.offset||0;try{let r="WHERE user_id = $1",i=[e.userId],n=2;e.variantType&&(r+=` AND variant_type = $${n}`,i.push(e.variantType),n++);let l=await t.query(`SELECT COUNT(*) as count FROM user_designs ${r}`,i),o=parseInt(l.rows[0]?.count||"0",10),u=n,_=n+1,c=(await t.query(`
        SELECT * FROM user_designs
        ${r}
        ORDER BY 
          design_set_id DESC,
          variant_type ASC,
          created_at DESC
        LIMIT $${u} OFFSET $${_}
        `,[...i,a,d])).rows||[],E=new Map;c.forEach(e=>{e.design_set_id?(E.has(e.design_set_id)||E.set(e.design_set_id,[]),E.get(e.design_set_id).push(e)):s.default.warn("Design found without set_id, skipping",{designId:e.id})});let p=Array.from(E.entries()).map(([e,t])=>({setId:e,designs:t.sort((e,t)=>"alpha"===e.variant_type&&"beta"===t.variant_type?-1:+("beta"===e.variant_type&&"alpha"===t.variant_type))}));return{designs:c,total:o,sets:p}}catch(t){throw s.default.error("Failed to get user designs",{error:t?.message,userId:e.userId}),new i.InternalServerError("Failed to retrieve user designs")}}static async getById(e,t){let a=r.neonDatabase.getPool();if(!a)throw new i.InternalServerError("Database connection not available");try{let r=await a.query(`
        SELECT * FROM user_designs
        WHERE id = $1 AND user_id = $2
        `,[e,t]);if(!r.rows||0===r.rows.length)throw new i.NotFoundError(`Design with ID "${e}" not found`);return r.rows[0]}catch(a){if(a instanceof i.NotFoundError)throw a;throw s.default.error("Failed to get user design by ID",{error:a?.message,designId:e,userId:t}),new i.InternalServerError("Failed to retrieve user design")}}static async delete(e,t){let a=r.neonDatabase.getPool();if(!a)throw new i.InternalServerError("Database connection not available");try{let r=await a.query(`
        DELETE FROM user_designs
        WHERE id = $1 AND user_id = $2
        RETURNING *
        `,[e,t]);if(0===r.rowCount)throw new i.NotFoundError(`Design with ID "${e}" not found`);let l=r.rows[0];if(n.default.storage.backblaze.enabled){let a=d.BackblazeService.extractFileNameFromUrl(l?.image_data_url)||void 0,r=l?.image_file_id||void 0;d.BackblazeService.deleteFileVersion(r,a).catch(a=>{s.default.error("Failed to delete Backblaze file for design",{error:a?.message,designId:e,userId:t})})}s.default.info("User design deleted",{designId:e,userId:t})}catch(a){if(a instanceof i.NotFoundError)throw a;throw s.default.error("Failed to delete user design",{error:a?.message,designId:e,userId:t}),new i.InternalServerError("Failed to delete user design")}}static async getPurchasedDesigns(e,t){let a=r.neonDatabase.getPool();if(!a)throw new i.InternalServerError("Database connection not available");try{let r="",i=[e];t&&(r="AND ud.variant_type = $2",i.push(t));let s=`
        SELECT 
          dsp.design_set_id,
          dsp.id as purchase_id,
          dsp.listing_id,
          dsp.seller_id,
          dsp.credits_spent,
          dsp.created_at as purchased_at,
          ml.seller_handle,
          ml.title as listing_title,
          json_agg(
            jsonb_build_object(
              'id', ud.id,
              'user_id', ud.user_id,
              'name', ud.name,
              'image_data_url', ud.image_data_url,
              'image_file_id', ud.image_file_id,
              'variant_type', ud.variant_type,
              'design_set_id', ud.design_set_id,
              'base_template_url', ud.base_template_url,
              'overlay_image_url', ud.overlay_image_url,
              'prompt', ud.prompt,
              'created_at', ud.created_at,
              'updated_at', ud.updated_at
            )
          ) FILTER (WHERE ud.id IS NOT NULL) as designs
        FROM design_set_purchases dsp
        INNER JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        LEFT JOIN user_designs ud ON ud.design_set_id = dsp.design_set_id ${r}
        WHERE dsp.buyer_id = $1
        GROUP BY dsp.design_set_id, dsp.id, dsp.listing_id, dsp.seller_id, dsp.credits_spent, dsp.created_at, ml.seller_handle, ml.title
        ORDER BY dsp.created_at DESC
      `;return(await a.query(s,i)).rows.map(e=>({setId:e.design_set_id,designs:(e.designs||[]).map(e=>({...e,created_at:new Date(e.created_at),updated_at:new Date(e.updated_at)})),purchaseInfo:{purchaseId:e.purchase_id,listingId:e.listing_id,sellerId:e.seller_id,sellerHandle:e.seller_handle,listingTitle:e.listing_title,creditsSpent:e.credits_spent,purchasedAt:new Date(e.purchased_at)}}))}catch(t){throw s.default.error("Failed to get purchased designs",{error:t?.message,buyerId:e}),new i.InternalServerError("Failed to retrieve purchased designs")}}static async getUserStats(e){let t=r.neonDatabase.getPool();if(!t)throw new i.InternalServerError("Database connection not available");try{let a=(await t.query(`
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE variant_type = 'alpha') as alpha_count,
          COUNT(*) FILTER (WHERE variant_type = 'beta') as beta_count,
          MAX(created_at) as latest_design_at
        FROM user_designs
        WHERE user_id = $1
        `,[e])).rows[0];return{totalDesigns:parseInt(a?.total||"0",10),alphaCount:parseInt(a?.alpha_count||"0",10),betaCount:parseInt(a?.beta_count||"0",10),latestDesignAt:a?.latest_design_at||void 0}}catch(t){throw s.default.error("Failed to get user design stats",{error:t?.message,userId:e}),new i.InternalServerError("Failed to retrieve user design statistics")}}}e.s(["UserDesignService",()=>o]),a()}catch(e){a(e)}},!1),932223,e=>e.a(async(t,a)=>{try{var r=e.i(885957),i=e.i(373702),s=t([r]);async function d(){let e=r.neonDatabase.getPool();if(!e)return void i.default.warn("Database pool not available, skipping marketplace table initialization");try{await e.query(`
      CREATE TABLE IF NOT EXISTS credit_wallets (
        user_id VARCHAR(255) PRIMARY KEY,
        balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS credit_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255) NOT NULL,
        amount INTEGER NOT NULL CHECK (amount != 0),
        type VARCHAR(50) NOT NULL,
        description TEXT,
        related_listing_id UUID,
        counterparty_id VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS marketplace_listings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        design_set_id UUID NOT NULL,
        seller_id VARCHAR(255) NOT NULL,
        seller_handle VARCHAR(100),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        price_credits INTEGER NOT NULL CHECK (price_credits > 0),
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        total_sales INTEGER NOT NULL DEFAULT 0,
        stock_limit INTEGER CHECK (stock_limit > 0),
        stock_available INTEGER CHECK (stock_available >= 0),
        is_drop BOOLEAN DEFAULT false,
        drop_start_time TIMESTAMP WITH TIME ZONE,
        drop_end_time TIMESTAMP WITH TIME ZONE,
        drop_status VARCHAR(50),
        drop_teaser TEXT,
        drop_collection_name VARCHAR(255),
        drop_rarity VARCHAR(50),
        drop_traits JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS design_set_purchases (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        listing_id UUID NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
        design_set_id UUID NOT NULL,
        buyer_id VARCHAR(255) NOT NULL,
        seller_id VARCHAR(255) NOT NULL,
        credits_spent INTEGER NOT NULL CHECK (credits_spent > 0),
        idempotency_key TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
      CREATE INDEX IF NOT EXISTS idx_marketplace_seller ON marketplace_listings(seller_id);
      CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_design_purchases_buyer ON design_set_purchases(buyer_id, created_at DESC);
      CREATE UNIQUE INDEX IF NOT EXISTS ux_design_purchases_unique ON design_set_purchases(listing_id, buyer_id);
      CREATE UNIQUE INDEX IF NOT EXISTS ux_active_listing_once ON marketplace_listings(design_set_id, seller_id) WHERE status = 'active';
      CREATE UNIQUE INDEX IF NOT EXISTS ux_purchases_idempotency ON design_set_purchases(buyer_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
    `),i.default.info("Marketplace tables initialized")}catch(e){throw i.default.error("Failed to initialize marketplace tables",{error:e?.message}),e}}[r]=s.then?(await s)():s,e.s(["initializeMarketplaceTables",()=>d]),a()}catch(e){a(e)}},!1),363986,e=>{"use strict";var t=e.i(401682),a=e.i(619124);function r(e){let r=new Date,i=e.dropStartTime;if(i<=r)throw new t.BadRequestError("Drop start time must be in the future");let s=i.getTime()-r.getTime();if(s<a.DROP_SCHEDULING.MIN_ADVANCE_MS)throw new t.BadRequestError(`Drop must be scheduled at least 1 hour in advance. Earliest available: ${new Date(r.getTime()+a.DROP_SCHEDULING.MIN_ADVANCE_MS).toISOString()}`);if(s>a.DROP_SCHEDULING.MAX_ADVANCE_MS)throw new t.BadRequestError("Drop cannot be scheduled more than 90 days in advance");if(e.dropEndTime&&e.dropEndTime<=i)throw new t.BadRequestError("Drop end time must be after start time");if(!e.stockLimit||e.stockLimit<a.DROP_STOCK.MIN_LIMIT)throw new t.BadRequestError(`Stock limit is required for drops (minimum ${a.DROP_STOCK.MIN_LIMIT})`);if(e.stockLimit>a.DROP_STOCK.MAX_LIMIT)throw new t.BadRequestError(`Stock limit cannot exceed ${a.DROP_STOCK.MAX_LIMIT} units`)}e.s(["validateDropConfig",()=>r])},814313,e=>e.a(async(t,a)=>{try{var r=e.i(401682),i=e.i(373702),s=e.i(363986),d=e.i(226221),n=e.i(619124),l=t([d]);[d]=l.then?(await l)():l;class o{static validateDropConfig(e){(0,s.validateDropConfig)(e)}static calculateDropStatus(e,t,a,r){if(!e)return null;let i=new Date;return null!==r&&null!==a&&a<=0||t&&i>t?n.DROP_STATUS.ENDED:i>=e?n.DROP_STATUS.LIVE:n.DROP_STATUS.UPCOMING}static validateDropPurchase(e){if(e.isDrop){if(!e.isLive)throw new r.BadRequestError("This drop is not yet live");if(!e.canPurchase)throw new r.BadRequestError("This drop cannot be purchased at this time");if(null!==e.stockAvailable&&e.stockAvailable<=0)throw new r.BadRequestError("This drop is sold out")}}static getDropInfo(e){if(!0!==e.is_drop)return{isDrop:!1,isLive:!1,canPurchase:!0};let t=e.drop_start_time?new Date(e.drop_start_time):null,a=e.drop_end_time?new Date(e.drop_end_time):null,r=e.stock_limit??null,i=e.stock_available??null,s=this.calculateDropStatus(t,a,i,r),l=new Date,o=t?Math.max(0,t.getTime()-l.getTime()):null,u=a?Math.max(0,a.getTime()-l.getTime()):null,_=s===n.DROP_STATUS.LIVE,c=_&&(null===i||i>0),E=e.drop_traits?(0,d.parseTraits)(e.drop_traits):null;return{isDrop:!0,dropStartTime:t,dropEndTime:a,dropStatus:s,dropTeaser:e.drop_teaser??null,stockLimit:r,stockAvailable:i,timeUntilStart:o,timeUntilEnd:u,isLive:_,canPurchase:c,collectionName:e.drop_collection_name??null,rarity:e.drop_rarity??null,traits:E}}static async updateDropStatus(e,t){try{let a=await e.query(`
          SELECT 
            id,
            is_drop,
            drop_start_time,
            drop_end_time,
            stock_limit,
            stock_available,
            drop_status
          FROM marketplace_listings
          WHERE id = $1 AND is_drop = true AND deleted_at IS NULL
        `,[t]);if(0===a.rows.length)return!1;let r=a.rows[0],s=this.calculateDropStatus(r.drop_start_time,r.drop_end_time,r.stock_available,r.stock_limit);if(s&&s!==r.drop_status)return await e.query(`
            UPDATE marketplace_listings
            SET drop_status = $1, updated_at = NOW()
            WHERE id = $2
          `,[s,t]),i.default.info(`Updated drop status for listing ${t}: ${r.drop_status} -> ${s}`),!0;return!1}catch(e){throw i.default.error(`Error updating drop status for listing ${t}:`,e),new r.InternalServerError("Failed to update drop status")}}static async updateAllDropStatuses(){return(0,d.withTransaction)(async e=>{let t=0;for(let a of(await e.query(`
          SELECT id
          FROM marketplace_listings
          WHERE is_drop = true 
            AND status = 'active'
            AND deleted_at IS NULL
        `)).rows)await this.updateDropStatus(e,a.id)&&t++;return i.default.info(`Updated ${t} drop statuses`),t})}}e.s(["DropService",()=>o]),a()}catch(e){a(e)}},!1),720465,e=>e.a(async(t,a)=>{try{var r=e.i(373702),i=e.i(814313),s=t([i]);[i]=s.then?(await s)():s;class d{static intervalId=null;static UPDATE_INTERVAL_MS=6e4;static start(){null!==this.intervalId?r.default.warn("Drop scheduler is already running"):(r.default.info("Starting drop scheduler..."),this.updateDropStatuses().catch(e=>{r.default.error("Error in initial drop status update:",e)}),this.intervalId=setInterval(()=>{this.updateDropStatuses().catch(e=>{r.default.error("Error in scheduled drop status update:",e)})},this.UPDATE_INTERVAL_MS),r.default.info(`Drop scheduler started (updates every ${this.UPDATE_INTERVAL_MS/1e3}s)`))}static stop(){null!==this.intervalId&&(clearInterval(this.intervalId),this.intervalId=null,r.default.info("Drop scheduler stopped"))}static async updateDropStatuses(){try{let e=await i.DropService.updateAllDropStatuses();e>0&&r.default.debug(`Updated ${e} drop status(es)`)}catch(e){r.default.error("Failed to update drop statuses:",e)}}}e.s(["DropScheduler",()=>d]),a()}catch(e){a(e)}},!1),241067,e=>e.a(async(t,a)=>{try{var r=e.i(683556),i=e.i(923294),s=e.i(932223),d=e.i(720465),n=e.i(373702),l=t([r,i,s,d]);[r,i,s,d]=l.then?(await l)():l;let _=!1,c=null;async function o(){if(!_)return c||(c=(async()=>{try{n.default.info("Initializing Next.js server services..."),await Promise.allSettled([r.UserDesignService.initializeTable().catch(e=>{n.default.warn("Failed to initialize user design tables",{error:e?.message})}),(0,s.initializeMarketplaceTables)().catch(e=>{n.default.warn("Failed to initialize marketplace tables",{error:e?.message})}),i.OrderService.initializeTable().catch(e=>{n.default.warn("Failed to initialize order tables",{error:e?.message})})]);try{let{initializeJobProcessors:t}=await e.A(226453);await t(),n.default.info("Job processors initialized")}catch(e){n.default.warn("Failed to initialize job processors",{error:e?.message})}try{d.DropScheduler.start(),n.default.info("Drop scheduler started")}catch(e){n.default.warn("Failed to start drop scheduler",{error:e?.message})}_=!0,n.default.info("Server initialization complete")}catch(e){throw n.default.error("Server initialization failed",{error:e}),e}})())}async function u(){if(_)try{n.default.info("Cleaning up server services...");try{d.DropScheduler.stop(),n.default.info("Drop scheduler stopped")}catch(e){n.default.warn("Error stopping drop scheduler",{error:e})}try{let{QueueManager:t}=await e.A(335160);await t.stopAll(),n.default.info("Job processors stopped")}catch(e){n.default.warn("Error stopping job processors",{error:e})}try{let{cleanupServices:t}=await e.A(226453);await t(),n.default.info("Services cleaned up")}catch(e){n.default.warn("Error cleaning up services",{error:e})}_=!1,n.default.info("Server cleanup complete")}catch(e){n.default.error("Server cleanup failed",{error:e})}}if("undefined"!=typeof process){let e=async e=>{n.default.info(`Received ${e}, shutting down gracefully...`),await u(),setTimeout(()=>{process.exit(0)},5e3)};process.on("SIGTERM",()=>e("SIGTERM")),process.on("SIGINT",()=>e("SIGINT"))}e.s(["cleanupServer",()=>u,"initializeServer",()=>o]),a()}catch(e){a(e)}},!1)];

//# sourceMappingURL=src_lib_db096f47._.js.map