module.exports=[382132,t=>{"use strict";var e=t.i(482395);class i{static async validateResellEligibility(t,i,a){let r=await t.query(`
        SELECT 
          dsp.id as purchase_id,
          dsp.listing_id,
          dsp.seller_id,
          COALESCE(ml.stock_available, -1) as stock_available,
          COALESCE(ml.status, 'deleted') as status,
          ml.stock_limit,
          CASE WHEN ml.id IS NOT NULL THEN true ELSE false END as listing_exists
        FROM design_set_purchases dsp
        LEFT JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        WHERE dsp.design_set_id = $1 AND dsp.buyer_id = $2
        ORDER BY dsp.created_at DESC
        FOR UPDATE
      `,[i,a]);if(0===r.rows.length)return;let s=[];for(let t of r.rows){if(!t.listing_exists)continue;let e=null===t.stock_limit||void 0===t.stock_limit,i=null!==t.stock_available&&void 0!==t.stock_available&&t.stock_available<=0;e?s.push({listingId:t.listing_id,sellerId:t.seller_id,reason:"unlimited_stock"}):i||s.push({listingId:t.listing_id,sellerId:t.seller_id,reason:"in_stock"})}if(s.length>0){let i=s.filter(t=>"unlimited_stock"===t.reason),a=s.filter(t=>"in_stock"===t.reason);if(i.length>0)throw new e.BadRequestError("You cannot resell items purchased from listings with unlimited stock. The original seller(s) still have stock available.");if(a.length>0){let i=(await t.query(`
            SELECT listing_id, stock_available
            FROM marketplace_listings
            WHERE id = ANY($1::uuid[])
            FOR UPDATE
          `,[a.map(t=>t.listingId)])).rows.filter(t=>null!==t.stock_available&&t.stock_available>0);if(i.length>0){let t=i.map(t=>`${t.stock_available} item(s)`).join(", ");throw new e.BadRequestError(`You cannot resell this item yet. The original seller(s) still have ${t} in stock. You can only resell when all original listings are completely out of stock.`)}}}let l=[...new Set(r.rows.filter(t=>t.listing_exists).map(t=>t.seller_id))];if(l.length>0){let a=await t.query(`
          SELECT id, seller_id, stock_available, stock_limit
          FROM marketplace_listings
          WHERE design_set_id = $1 
            AND seller_id = ANY($2::varchar[])
            AND status = 'active'
            AND (stock_limit IS NULL OR stock_available > 0)
        FOR UPDATE
        `,[i,l]);if(a.rows.length>0){let t=a.rows.map(t=>null===t.stock_limit?"unlimited stock":`${t.stock_available} item(s) in stock`).join(", ");throw new e.BadRequestError(`You cannot resell this item. The original seller(s) have active listings with ${t} for this design set.`)}}let o=r.rows.filter(t=>t.listing_exists).map(t=>t.listing_id);if(o.length>0){let i=await t.query(`
          SELECT 
            id as listing_id,
            stock_available,
            stock_limit
          FROM marketplace_listings
          WHERE id = ANY($1::uuid[])
            AND stock_limit IS NOT NULL
            AND stock_available > 0
          FOR UPDATE
        `,[o]);if(i.rows.length>0){let t=i.rows[0];throw new e.BadRequestError(`Stock status changed during transaction. The original seller now has ${t.stock_available} item(s) in stock. Please try again when the original listing is out of stock.`)}}}}t.s(["ResellValidationService",()=>i])},433236,t=>t.a(async(e,i)=>{try{var a=t.i(872294),r=t.i(482395),s=t.i(145099),l=t.i(13301),o=e([a]);async function n(t){let e=function(){let t=a.neonDatabase.getPool();if(!t)throw new r.InternalServerError(l.ERROR_MESSAGES.DATABASE_POOL_UNAVAILABLE);return t}(),i=await e.connect();try{await i.query("BEGIN"),await i.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${l.TRANSACTION.ISOLATION_LEVEL}`);let e=await t(i);return await i.query("COMMIT"),e}catch(t){throw await i.query("ROLLBACK"),s.default.error("Transaction failed",{error:t?.message,stack:t?.stack}),t}finally{i.release()}}function d(t){if(!t)return null;try{return JSON.stringify(t)}catch{return null}}[a]=o.then?(await o)():o,t.s(["stringifyMetadata",()=>d,"withTransaction",()=>n]),i()}catch(t){i(t)}},!1),179192,t=>{"use strict";var e=t.i(482395),i=t.i(13301);function a(t){if(null!=t){if(!Number.isInteger(t))throw new e.BadRequestError("Stock limit must be an integer");if(t<1)throw new e.BadRequestError("Stock limit must be at least 1")}}function r(t){if(!t.designSetId||!t.title||void 0===t.priceCredits)throw new e.BadRequestError(i.ERROR_MESSAGES.REQUIRED_FIELDS_MISSING);void 0!==t.priceCredits&&function(t){if(!Number.isInteger(t))throw new e.BadRequestError("Price must be an integer");if(t<i.PRICE.MIN_LISTING_PRICE)throw new e.BadRequestError(`Price must be at least ${i.PRICE.MIN_LISTING_PRICE} credits`);if(t>i.PRICE.MAX_LISTING_PRICE)throw new e.BadRequestError(`Price cannot exceed ${i.PRICE.MAX_LISTING_PRICE} credits`)}(t.priceCredits)}function s(t){if(!t)throw new e.BadRequestError(i.ERROR_MESSAGES.SELLER_ID_REQUIRED)}t.s(["validateListingCreation",()=>r,"validateSellerId",()=>s,"validateStockLimit",()=>a])},448825,t=>{"use strict";var e=t.i(482395),i=t.i(145099);class a{static MIN_SCHEDULE_ADVANCE_MS=36e5;static MAX_SCHEDULE_ADVANCE_MS=7776e6;static MIN_DROP_STOCK=1;static MAX_DROP_STOCK=1e4;static validateDropConfig(t){let i=new Date,a=new Date(t.dropStartTime);if(a<=i)throw new e.BadRequestError("Drop start time must be in the future");let r=a.getTime()-i.getTime();if(r<this.MIN_SCHEDULE_ADVANCE_MS)throw new e.BadRequestError(`Drop must be scheduled at least ${this.MIN_SCHEDULE_ADVANCE_MS/6e4} minutes in advance`);if(r>this.MAX_SCHEDULE_ADVANCE_MS)throw new e.BadRequestError("Drop cannot be scheduled more than 90 days in advance");if(t.dropEndTime&&new Date(t.dropEndTime)<=a)throw new e.BadRequestError("Drop end time must be after start time");if(!t.stockLimit||t.stockLimit<this.MIN_DROP_STOCK)throw new e.BadRequestError(`Drop must have a stock limit of at least ${this.MIN_DROP_STOCK} (scarcity requirement)`);if(t.stockLimit>this.MAX_DROP_STOCK)throw new e.BadRequestError(`Drop stock limit cannot exceed ${this.MAX_DROP_STOCK} (maintains exclusivity)`);if(t.dropTeaser&&t.dropTeaser.length>1e3)throw new e.BadRequestError("Drop teaser cannot exceed 1000 characters")}static calculateDropStatus(t,e,i,a){if(!t)return null;let r=new Date,s=new Date(t),l=e?new Date(e):null;return l&&r>l||null!==a&&a>0&&(null===i||i<=0)?"ended":r>=s&&(!l||r<=l)?"live":"upcoming"}static getDropInfo(t){if(!0!==t.is_drop)return{isDrop:!1,isLive:!1,canPurchase:!0};let e=t.drop_start_time?new Date(t.drop_start_time):null,i=t.drop_end_time?new Date(t.drop_end_time):null,a=t.stock_limit??null,r=t.stock_available??null,s=this.calculateDropStatus(e,i,r,a),l=new Date,o=e?Math.max(0,e.getTime()-l.getTime()):null,n=i?Math.max(0,i.getTime()-l.getTime()):null,d="live"===s,c=d&&(null===r||r>0);return{isDrop:!0,dropStartTime:e,dropEndTime:i,dropStatus:s,dropTeaser:t.drop_teaser??null,stockLimit:a,stockAvailable:r,timeUntilStart:o,timeUntilEnd:n,isLive:d,canPurchase:c}}static async updateDropStatus(t,e){let i=await e.query(`SELECT is_drop, drop_start_time, drop_end_time, stock_limit, stock_available
       FROM marketplace_listings
       WHERE id = $1`,[t]);if(0===i.rows.length)return null;let a=i.rows[0];if(!a.is_drop)return null;let r=this.calculateDropStatus(a.drop_start_time,a.drop_end_time,a.stock_available,a.stock_limit);return r&&await e.query(`UPDATE marketplace_listings
         SET drop_status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,[r,t]),r}static async updateAllDropStatuses(a){let{neonDatabase:r}=await t.A(149309),s=a?void 0:r.getPool(),l=a||(s?await s.connect():null);if(!l)throw new e.InternalServerError("Database connection not available");try{let t=await l.query(`SELECT id, drop_start_time, drop_end_time, stock_limit, stock_available
         FROM marketplace_listings
         WHERE is_drop = true
         AND (drop_status IS NULL OR drop_status != 'ended')`),e=0;for(let i of t.rows){let t=this.calculateDropStatus(i.drop_start_time,i.drop_end_time,i.stock_available,i.stock_limit);t&&(await l.query(`UPDATE marketplace_listings
             SET drop_status = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2 AND (drop_status IS NULL OR drop_status != $1)`,[t,i.id]),e++)}return i.default.info(`Updated ${e} drop statuses`),e}finally{!a&&l&&"release"in l&&l.release()}}static validateDropPurchase(t){if(t.isDrop){if(!t.isLive){if("upcoming"===t.dropStatus)throw new e.BadRequestError(`This drop hasn't started yet. It goes live at ${t.dropStartTime?.toISOString()}`);if("ended"===t.dropStatus)throw new e.BadRequestError("This drop has ended");throw new e.BadRequestError("This drop is not currently available for purchase")}if(!t.canPurchase){if(null!==t.stockAvailable&&t.stockAvailable<=0)throw new e.BadRequestError("This drop is sold out");throw new e.BadRequestError("This drop is not available for purchase")}}}}t.s(["DropService",()=>a])},899461,t=>{"use strict";var e=t.i(482395),i=t.i(179192),a=t.i(13301);class r{static validateStockLimit(t){(0,i.validateStockLimit)(t)}static calculateInitialStock(t){return null==t?null:t}static isOutOfStock(t){return null!=t&&t<=0}static hasUnlimitedStock(t){return null==t}static async decrementStock(t,e,i){null==i?await t.query(`UPDATE marketplace_listings 
         SET total_sales = total_sales + 1, 
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,[e]):await t.query(`UPDATE marketplace_listings 
       SET total_sales = total_sales + 1, 
           stock_available = $2,
           updated_at = CURRENT_TIMESTAMP,
           status = CASE 
             WHEN $2 <= 0 THEN 'sold_out'
             ELSE status
           END
       WHERE id = $1`,[e,i-1])}static async getStockStatus(t,i){let r=await t.query("SELECT stock_available, stock_limit FROM marketplace_listings WHERE id = $1 FOR UPDATE",[i]);if(0===r.rows.length)throw new e.BadRequestError(a.ERROR_MESSAGES.LISTING_NOT_FOUND);let{stock_available:s,stock_limit:l}=r.rows[0];return{stockAvailable:s,stockLimit:l,isOutOfStock:this.isOutOfStock(s)}}}t.s(["StockService",()=>r])},304369,t=>t.a(async(e,i)=>{try{var a=t.i(482395),r=t.i(448825),s=t.i(899461),l=t.i(179192),o=t.i(433236),n=e([o]);function d(t){if(!0!==t.isDrop){(0,l.validateStockLimit)(t.stockLimit);let e=void 0!==t.stockLimit?t.stockLimit:null,i=s.StockService.calculateInitialStock(e);return{isDrop:!1,dropStartTime:null,dropEndTime:null,dropStatus:null,dropTeaser:null,dropCollectionName:null,dropRarity:null,dropTraits:null,stockLimit:e,stockAvailable:i}}if(!t.dropStartTime)throw new a.BadRequestError("dropStartTime is required for drops");if(!t.stockLimit||t.stockLimit<1)throw new a.BadRequestError("Stock limit is required for drops (minimum 1)");let e=t.dropStartTime instanceof Date?t.dropStartTime:new Date(t.dropStartTime),i=t.dropEndTime?t.dropEndTime instanceof Date?t.dropEndTime:new Date(t.dropEndTime):null;r.DropService.validateDropConfig({dropStartTime:e,dropEndTime:i,stockLimit:t.stockLimit,dropTeaser:t.dropTeaser});let n=t.stockLimit,d=r.DropService.calculateDropStatus(e,i,n,t.stockLimit),c=t.collectionName||null,u=t.rarity||null,_=t.traits&&Array.isArray(t.traits)&&t.traits.length>0?(0,o.stringifyMetadata)(t.traits):null;return{isDrop:!0,dropStartTime:e,dropEndTime:i,dropStatus:d,dropTeaser:t.dropTeaser||null,dropCollectionName:c,dropRarity:u,dropTraits:_,stockLimit:t.stockLimit,stockAvailable:n}}[o]=n.then?(await n)():n,t.s(["configureDropFields",()=>d]),i()}catch(t){i(t)}},!1),491982,t=>t.a(async(e,i)=>{try{var a=t.i(482395),r=t.i(288312),s=t.i(382132),l=t.i(681562),o=t.i(602740),n=t.i(13301),d=t.i(433236),c=t.i(179192),u=t.i(304369),_=e([r,o,d,u]);[r,o,d,u]=_.then?(await _)():_;class E{static async getListings(t={},e){return r.ListingQueryService.getListingsArray(t,e)}static async createListing(e,i){return(0,c.validateSellerId)(e),(0,c.validateListingCreation)(i),await (0,d.withTransaction)(async l=>{let d=await l.query(`
          SELECT design_set_id 
          FROM user_designs 
          WHERE design_set_id = $1 AND user_id = $2
          LIMIT 1
          FOR SHARE
        `,[i.designSetId,e]);if(0===d.rows.length)throw new a.BadRequestError("Design set not found or does not belong to the seller");if(!0===i.isDrop&&(await l.query(`
            SELECT variant_type 
            FROM user_designs 
            WHERE design_set_id = $1 AND variant_type IN ('alpha', 'beta')
            LIMIT 1
          `,[i.designSetId])).rows.length>0)throw new a.BadRequestError("Drops cannot be created with carddesigner output (alpha/beta variants). Please use designs from other sources.");if(await s.ResellValidationService.validateResellEligibility(l,i.designSetId,e),(await l.query(`
          SELECT id, status
          FROM marketplace_listings 
          WHERE design_set_id = $1 AND seller_id = $2 AND status = $3
          LIMIT 1
          FOR UPDATE
        `,[i.designSetId,e,n.LISTING_STATUS.ACTIVE])).rows.length>0)throw new a.BadRequestError("An active listing for this set already exists");let c=(0,u.configureDropFields)({isDrop:i.isDrop,dropStartTime:i.dropStartTime,dropEndTime:i.dropEndTime,dropTeaser:i.dropTeaser,stockLimit:i.stockLimit,collectionName:i.collectionName,rarity:i.rarity,traits:i.traits}),_=await l.query(`
          INSERT INTO marketplace_listings (
            design_set_id,
            seller_id,
            seller_handle,
            title,
            description,
            price_credits,
            stock_limit,
            stock_available,
            is_drop,
            drop_start_time,
            drop_end_time,
            drop_status,
            drop_teaser,
            drop_collection_name,
            drop_rarity,
            drop_traits
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
          RETURNING *
        `,[i.designSetId,e,i.sellerHandle||null,i.title,i.description||null,i.priceCredits,c.stockLimit,c.stockAvailable,c.isDrop,c.dropStartTime,c.dropEndTime,c.dropStatus,c.dropTeaser,c.dropCollectionName,c.dropRarity,c.dropTraits]);i.tags&&i.tags.length>0&&await o.TagService.associateTagsWithListing(_.rows[0].id,i.tags,l);let E=_.rows[0],{MarketplaceEventPublisher:p}=await t.A(527186);return p.publishListingCreated(await this.getListings({listingId:E.id}).then(t=>t[0]),e),await r.ListingQueryService.invalidateListingCache(E.id),await r.ListingQueryService.invalidateAllQueryCache(),(await this.getListings({listingId:E.id}))[0]})}static async purchaseListing(t,e,i){return l.MarketplaceTransactionCoordinator.executePurchase(t,e,i)}}t.s(["ListingService",()=>E]),i()}catch(t){i(t)}},!1)];

//# sourceMappingURL=src_lib_server_domains_marketplace_82346efe._.js.map