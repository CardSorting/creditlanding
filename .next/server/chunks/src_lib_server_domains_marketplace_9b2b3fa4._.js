module.exports=[13301,e=>{"use strict";let t={ACTIVE:"active",PAUSED:"paused",SOLD_OUT:"sold_out"};t.ACTIVE,t.PAUSED,t.SOLD_OUT,e.s(["ERROR_MESSAGES",0,{DATABASE_POOL_UNAVAILABLE:"Database pool not available",DATABASE_CONNECTION_UNAVAILABLE:"Database connection not available",LISTING_NOT_FOUND:"Listing not found",LISTING_NOT_ACTIVE:"Listing is not active",CANNOT_PURCHASE_OWN_LISTING:"You cannot purchase your own listing",ALREADY_PURCHASED:"You already purchased this design set",INSUFFICIENT_CREDITS:"Insufficient credits",OUT_OF_STOCK:"This listing is out of stock",INVALID_PRICE:"Price must be between MIN and MAX",INVALID_CREDIT_DELTA:"Credit delta must be an integer",ZERO_AMOUNT:"Amount must be non-zero",SELLER_ID_REQUIRED:"Seller ID is required",REQUIRED_FIELDS_MISSING:"designSetId, title, and priceCredits are required",DAILY_CLAIM_COOLDOWN:"You can only claim free credits once every 24 hours",WEEKLY_CLAIM_CAP_REACHED:"Weekly free-credit cap reached. Try again next week.",FAILED_WALLET_UPDATE:"Failed to update wallet",INSUFFICIENT_CREDITS_FOR_OPERATION:"Insufficient credits for this operation",TRANSACTION_AMOUNT_MUST_BE_INTEGER:"Transaction amount must be an integer",TRANSACTION_AMOUNT_MUST_BE_NON_ZERO:"Transaction amount must be non-zero"},"LISTING_STATUS",0,t,"PAGINATION",0,{DEFAULT_LIMIT:20,LISTING_LIMIT:20,TAG_LIMIT:20,TRANSACTION_LIMIT:25,MAX_LIMIT:100},"PRICE",0,{MIN_LISTING_PRICE:10,MAX_LISTING_PRICE:1e5},"TRANSACTION",0,{ISOLATION_LEVEL:"SERIALIZABLE"}])},602740,e=>e.a(async(t,a)=>{try{var i=e.i(872294),r=e.i(482395),s=e.i(145099),n=e.i(13301),l=t([i]);[i]=l.then?(await l)():l;class o{static normalizeTagName(e){return e.toLowerCase().trim().replace(/\s+/g,"-").replace(/[^a-z0-9-_]/g,"").substring(0,50)}static validateTagName(e){let t=this.normalizeTagName(e);if(t.length<2)throw new r.BadRequestError("Tag name must be at least 2 characters");if(t.length>50)throw new r.BadRequestError("Tag name cannot exceed 50 characters")}static async createOrGetTag(e,t,a,n){let l=i.neonDatabase.getPool(),o=n||(l?await l.connect():null);if(!o)throw new r.InternalServerError("Database connection not available");try{this.validateTagName(e);let i=this.normalizeTagName(e),r=t||e,s=await o.query("SELECT * FROM tags WHERE name = $1",[i]);if(s.rows.length>0)return s.rows[0];return(await o.query(`INSERT INTO tags (name, display_name, category)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO UPDATE SET display_name = EXCLUDED.display_name
         RETURNING *`,[i,r,a||null])).rows[0]}catch(t){if(t instanceof r.BadRequestError)throw t;throw s.default.error("Failed to create or get tag",{error:t?.message,name:e}),new r.InternalServerError("Failed to create tag")}finally{!n&&o&&o.release()}}static async getTag(e,t){let a=i.neonDatabase.getPool(),n=t||(a?await a.connect():null);if(!n)throw new r.InternalServerError("Database connection not available");try{let t=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(e);return(await n.query(t?"SELECT * FROM tags WHERE id = $1":"SELECT * FROM tags WHERE name = $1",[e])).rows[0]||null}catch(t){throw s.default.error("Failed to get tag",{error:t?.message,identifier:e}),new r.InternalServerError("Failed to retrieve tag")}finally{!t&&n&&n.release()}}static async getTags(e={},t){let a=i.neonDatabase.getPool(),l=t||(a?await a.connect():null);if(!l)throw new r.InternalServerError("Database connection not available");try{let t=[],a=[],i=1;e.category&&(t.push(`category = $${i++}`),a.push(e.category)),e.search&&(t.push(`(LOWER(name) LIKE $${i} OR LOWER(display_name) LIKE $${i})`),a.push(`%${e.search.toLowerCase()}%`),i++);let r=t.length>0?`WHERE ${t.join(" AND ")}`:"",s=["name","usage_count","created_at"].includes(e.sortBy||"")?e.sortBy:"usage_count",o="asc"===e.sortOrder?"ASC":"DESC",g=e.limit&&e.limit>0?Math.min(e.limit,n.PAGINATION.MAX_LIMIT):n.PAGINATION.TAG_LIMIT,c=`
        SELECT * FROM tags
        ${r}
        ORDER BY ${s} ${o}
        LIMIT $${i}
      `;return a.push(g),(await l.query(c,a)).rows}catch(t){throw s.default.error("Failed to get tags",{error:t?.message,options:e}),new r.InternalServerError("Failed to retrieve tags")}finally{!t&&l&&l.release()}}static async getPopularTags(e=n.PAGINATION.TAG_LIMIT,t){return this.getTags({sortBy:"usage_count",sortOrder:"desc",limit:e},t)}static async updateTag(e,t,a){let n=i.neonDatabase.getPool(),l=a||(n?await n.connect():null);if(!l)throw new r.InternalServerError("Database connection not available");try{let a=[],i=[],s=1;if(void 0!==t.displayName&&(a.push(`display_name = $${s++}`),i.push(t.displayName)),void 0!==t.category&&(a.push(`category = $${s++}`),i.push(t.category)),0===a.length){let t=await this.getTag(e,l);if(!t)throw new r.NotFoundError("Tag not found");return t}i.push(e);let n=`
        UPDATE tags
        SET ${a.join(", ")}
        WHERE id = $${s}
        RETURNING *
      `,o=await l.query(n,i);if(0===o.rows.length)throw new r.NotFoundError("Tag not found");return o.rows[0]}catch(a){if(a instanceof r.NotFoundError)throw a;throw s.default.error("Failed to update tag",{error:a?.message,tagId:e,updates:t}),new r.InternalServerError("Failed to update tag")}finally{!a&&l&&l.release()}}static async associateTagsWithListing(e,t,a){if(!t||0===t.length)return;let i=t.map(e=>this.normalizeTagName(e)).filter(e=>e.length>=2);if(0===i.length)return;let r=[];for(let e of i){let t=await this.createOrGetTag(e,e,void 0,a);r.push(t)}if(await a.query("DELETE FROM listing_tags WHERE listing_id = $1",[e]),r.length>0){let t=r.map((e,t)=>`($1, $${t+2}, CURRENT_TIMESTAMP)`).join(", "),i=r.map(e=>e.id);await a.query(`INSERT INTO listing_tags (listing_id, tag_id, created_at)
         VALUES ${t}
         ON CONFLICT (listing_id, tag_id) DO NOTHING`,[e,...i]),await a.query(`UPDATE tags
         SET usage_count = (
           SELECT COUNT(*) FROM listing_tags lt
           JOIN marketplace_listings ml ON ml.id = lt.listing_id
           WHERE lt.tag_id = tags.id
             AND ml.status = 'active'
             AND ml.deleted_at IS NULL
         )
         WHERE id = ANY($1::uuid[])`,[i])}}static async getListingTags(e,t){let a=i.neonDatabase.getPool(),n=t||(a?await a.connect():null);if(!n)throw new r.InternalServerError("Database connection not available");try{return(await n.query(`SELECT t.* FROM tags t
         INNER JOIN listing_tags lt ON lt.tag_id = t.id
         WHERE lt.listing_id = $1
         ORDER BY t.display_name ASC`,[e])).rows}catch(t){throw s.default.error("Failed to get listing tags",{error:t?.message,listingId:e}),new r.InternalServerError("Failed to retrieve listing tags")}finally{!t&&n&&n.release()}}static async getTagsByIdentifiers(e,t){if(!e||0===e.length)return[];let a=i.neonDatabase.getPool(),n=t||(a?await a.connect():null);if(!n)throw new r.InternalServerError("Database connection not available");try{let t=e.filter(e=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(e)),a=e.filter(e=>!t.includes(e)),i=[],r=[],s=1;if(t.length>0&&(i.push(`id = ANY($${s}::uuid[])`),r.push(t),s++),a.length>0){let e=a.map(e=>this.normalizeTagName(e));i.push(`name = ANY($${s}::varchar[])`),r.push(e),s++}if(0===i.length)return[];let l=`SELECT * FROM tags WHERE ${i.join(" OR ")}`;return(await n.query(l,r)).rows}catch(t){throw s.default.error("Failed to get tags by identifiers",{error:t?.message,identifiers:e}),new r.InternalServerError("Failed to retrieve tags")}finally{!t&&n&&n.release()}}}e.s(["TagService",()=>o]),a()}catch(e){a(e)}},!1),288312,e=>e.a(async(t,a)=>{try{var i=e.i(872294),r=e.i(482395),s=e.i(145099),n=e.i(602740),l=e.i(799087),o=e.i(629413),g=t([i,n,o]);[i,n,o]=g.then?(await g)():g;class c{static DEFAULT_CACHE_TTL=300;static DEFAULT_QUERY_TIMEOUT=3e4;static DEFAULT_LIMIT=50;static MAX_LIMIT=500;static async getListings(e={},t){let a=performance.now(),g=!1!==e.enableCache,c=e.cacheTTL||this.DEFAULT_CACHE_TTL,d=e.queryTimeout||this.DEFAULT_QUERY_TIMEOUT;if(g){let t=await l.ListingCacheManager.getQueryResult(e);if(null!==t){let e=Math.round(performance.now()-a);return s.default.debug("Listing query cache hit",{queryTimeMs:e}),{listings:t.listings,pagination:t.pagination,performance:{queryTimeMs:e,cacheHit:!0}}}}let E=i.neonDatabase.getPool(),u=t||(E?await E.connect():null);if(!u)throw new r.InternalServerError("Database connection not available");try{await u.query(`SET statement_timeout = ${d}`);let t=[],i=[];t.push("ml.deleted_at IS NULL"),e.status?(i.push(e.status),t.push(`ml.status = $${i.length}`)):e.includeInactive||t.push("ml.status = 'active'"),e.sellerId&&(i.push(e.sellerId),t.push(`ml.seller_id = $${i.length}`)),e.listingId&&(i.push(e.listingId),t.push(`ml.id = $${i.length}`));let r="",E=0;if(e.search){let a=e.search.trim().split(/\s+/).filter(e=>e.length>0).map(e=>e.replace(/[^\w\s]/g,"")).filter(e=>e.length>0).join(" & ");if(a&&a.length>=2){i.push(e.search),E=i.length;let a=`to_tsvector('english', 
            COALESCE(ml.title, '') || ' ' || 
            COALESCE(ml.description, '')
          ) @@ plainto_tsquery('english', $${E})`;t.push(a),r=`ts_rank_cd(
            setweight(to_tsvector('english', COALESCE(ml.title, '')), 'A') ||
            setweight(to_tsvector('english', COALESCE(ml.description, '')), 'B'),
            plainto_tsquery('english', $${E})
          )`}else{let a=`%${e.search.toLowerCase()}%`;i.push(a),E=i.length,t.push(`(
            LOWER(ml.title) LIKE $${E}
            OR LOWER(ml.description) LIKE $${E}
          )`)}}if(e.tags&&e.tags.length>0){let a=e.tags.map(e=>n.TagService.normalizeTagName(e));i.push(a),t.push(`EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id
            AND t.name = ANY($${i.length}::varchar[])
        )`)}void 0!==e.minPrice&&(i.push(e.minPrice),t.push(`ml.price_credits >= $${i.length}`)),void 0!==e.maxPrice&&(i.push(e.maxPrice),t.push(`ml.price_credits <= $${i.length}`));let h=t.length>0?`WHERE ${t.join(" AND ")}`:"",_=e.buyerId||null,I="ml.updated_at DESC, ml.created_at DESC";if(e.sortBy){let t="asc"===e.sortOrder?"ASC":"DESC";switch(e.sortBy){case"price":I=`ml.price_credits ${t}`;break;case"sales":I=`ml.total_sales ${t}`;break;case"created":I=`ml.created_at ${t}`;break;case"updated":default:I=`ml.updated_at ${t}`;break;case"relevance":I=e.search&&r?`
                ${r} DESC,
                ml.total_sales DESC,
                ml.updated_at DESC
              `:e.search&&E>0?`
                CASE 
                  WHEN LOWER(ml.title) LIKE $${E} THEN 3
                  WHEN LOWER(ml.description) LIKE $${E} THEN 2
                  ELSE 1
                END DESC,
                ml.total_sales DESC,
                ml.updated_at DESC
              `:"ml.total_sales DESC, ml.updated_at DESC"}}let T=e.limit&&e.limit>0?Math.min(e.limit,this.MAX_LIMIT):this.DEFAULT_LIMIT,m=e.offset&&e.offset>=0?e.offset:0,L=`
        WITH filtered_listings AS (
          SELECT ml.id
          FROM marketplace_listings ml
          ${h}
          ORDER BY ${I}
          LIMIT $${i.length+2} OFFSET $${i.length+3}
        ),
        listing_data AS (
          SELECT
            ml.*,
            CASE 
              WHEN $${i.length+1}::VARCHAR IS NULL THEN false
              ELSE EXISTS (
                SELECT 1 FROM design_set_purchases dsp 
                WHERE dsp.listing_id = ml.id AND dsp.buyer_id = $${i.length+1}
              )
            END AS purchased
          FROM marketplace_listings ml
          INNER JOIN filtered_listings fl ON fl.id = ml.id
        ),
        listing_designs AS (
          SELECT
            ld.id AS listing_id,
            COALESCE(
              json_agg(
                jsonb_build_object(
                  'id', ud.id,
                  'name', ud.name,
                  'variant_type', ud.variant_type,
                  'image_data_url', ud.image_data_url
                ) ORDER BY ud.created_at
              ) FILTER (WHERE ud.id IS NOT NULL),
              '[]'::json
            ) AS designs
          FROM listing_data ld
          LEFT JOIN user_designs ud ON ud.design_set_id = ld.design_set_id AND ud.deleted_at IS NULL
          GROUP BY ld.id
        ),
        listing_tags_data AS (
          SELECT
            ld.id AS listing_id,
            COALESCE(
              json_agg(
                jsonb_build_object(
                  'id', t.id,
                  'name', t.name,
                  'displayName', t.display_name,
                  'category', t.category,
                  'usageCount', t.usage_count
                ) ORDER BY t.usage_count DESC, t.name
              ) FILTER (WHERE t.id IS NOT NULL),
              '[]'::json
            ) AS tags
          FROM listing_data ld
          LEFT JOIN listing_tags lt ON lt.listing_id = ld.id
          LEFT JOIN tags t ON t.id = lt.tag_id
          GROUP BY ld.id
        )
        SELECT
          ld.*,
          COALESCE(ld_designs.designs, '[]'::json) AS designs,
          COALESCE(ld_tags.tags, '[]'::json) AS tags
        FROM listing_data ld
        LEFT JOIN listing_designs ld_designs ON ld_designs.listing_id = ld.id
        LEFT JOIN listing_tags_data ld_tags ON ld_tags.listing_id = ld.id
        ORDER BY ${I}
      `,N=`
        SELECT COUNT(DISTINCT ml.id) as total
        FROM marketplace_listings ml
        ${h}
      `,S=[...i,_,T,m],[p,A]=await Promise.all([u.query(L,S),u.query(N,i)]),O=parseInt(A.rows[0]?.total||"0",10),C=p.rows.map(e=>({...e,designs:Array.isArray(e.designs)?e.designs:e.designs||[],tags:Array.isArray(e.tags)?e.tags:e.tags||[]})),R=Math.round(performance.now()-a),f={listings:C,pagination:{total:O,limit:T,offset:m,hasMore:m+T<O},performance:{queryTimeMs:R,cacheHit:!1}};return e.search&&e.search.trim().length>=2&&o.SearchQueryTrackingService.trackSearchQuery(e.search,O,e.buyerId,{tags:e.tags,minPrice:e.minPrice,maxPrice:e.maxPrice},u).catch(e=>{s.default.debug("Failed to track search query",{error:e.message})}),g&&(await l.ListingCacheManager.cacheQueryResult(e,f,c),s.default.debug("Listing query cached",{queryTimeMs:R,total:O})),f}catch(i){let t=Math.round(performance.now()-a);if(s.default.error("Failed to fetch marketplace listings",{error:i?.message,queryTimeMs:t,params:{status:e.status,sellerId:e.sellerId,search:e.search,tags:e.tags}}),i?.code==="57014"||i?.message?.includes("timeout"))throw new r.InternalServerError("Query timeout - please try again with more specific filters");throw new r.InternalServerError("Failed to load marketplace listings")}finally{!t&&u&&u.release()}}static async getListingsArray(e={},t){return(await this.getListings(e,t)).listings}static async getListingById(e,t,a,i=!0){let r=performance.now();if(i){let t=await l.ListingCacheManager.getListing(e);if(null!==t){let a=Math.round(performance.now()-r);return s.default.debug("Listing by ID cache hit",{listingId:e,queryTimeMs:a}),t}}let n=(await this.getListings({listingId:e,buyerId:t,enableCache:!1},a)).listings[0]||null;return i&&n&&await l.ListingCacheManager.cacheListing(n,2*this.DEFAULT_CACHE_TTL),n}static async getListingsCount(e={},t){let a=i.neonDatabase.getPool(),l=t||(a?await a.connect():null);if(!l)throw new r.InternalServerError("Database connection not available");try{let t=[],a=[];if(t.push("ml.deleted_at IS NULL"),e.status?(a.push(e.status),t.push(`ml.status = $${a.length}`)):e.includeInactive||t.push("ml.status = 'active'"),e.sellerId&&(a.push(e.sellerId),t.push(`ml.seller_id = $${a.length}`)),e.search)if(e.search.trim().split(/\s+/).filter(e=>e.length>0).length>=2)a.push(e.search),t.push(`to_tsvector('english', COALESCE(ml.title, '') || ' ' || COALESCE(ml.description, '')) @@ plainto_tsquery('english', $${a.length})`);else{let i=`%${e.search.toLowerCase()}%`;a.push(i),t.push(`(LOWER(ml.title) LIKE $${a.length} OR LOWER(ml.description) LIKE $${a.length})`)}if(e.tags&&e.tags.length>0){let i=e.tags.map(e=>n.TagService.normalizeTagName(e));a.push(i),t.push(`EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id AND t.name = ANY($${a.length}::varchar[])
        )`)}void 0!==e.minPrice&&(a.push(e.minPrice),t.push(`ml.price_credits >= $${a.length}`)),void 0!==e.maxPrice&&(a.push(e.maxPrice),t.push(`ml.price_credits <= $${a.length}`));let i=t.length>0?`WHERE ${t.join(" AND ")}`:"",r=`
        SELECT COUNT(DISTINCT ml.id) as total
        FROM marketplace_listings ml
        ${i}
      `,s=await l.query(r,a);return parseInt(s.rows[0]?.total||"0",10)}catch(e){throw s.default.error("Failed to get listings count",{error:e?.message}),new r.InternalServerError("Failed to get listings count")}finally{!t&&l&&l.release()}}static async invalidateListingCache(e){await l.ListingCacheManager.invalidateListing(e),s.default.debug("Listing cache invalidated",{listingId:e})}static async invalidateAllQueryCache(){await l.ListingCacheManager.invalidateAllQueries(),s.default.warn("All query caches invalidated")}}e.s(["ListingQueryService",()=>c]),a()}catch(e){a(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_marketplace_9b2b3fa4._.js.map