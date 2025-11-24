module.exports=[291085,t=>{"use strict";let e=`
  SELECT 
    do.id,
    do.listing_id as "listingId",
    do.design_set_id as "designSetId",
    do.owner_id as "ownerId",
    do.purchase_id as "purchaseId",
    do.token_number as "tokenNumber",
    do.acquired_at as "acquiredAt",
    do.purchase_price as "purchasePrice",
    do.created_at as "createdAt",
    do.updated_at as "updatedAt",
    json_build_object(
      'id', ml.id,
      'title', ml.title,
      'description', ml.description,
      'sellerId', ml.seller_id,
      'sellerHandle', ml.seller_handle,
      'priceCredits', ml.price_credits,
      'dropCollectionName', ml.drop_collection_name,
      'dropRarity', ml.drop_rarity,
      'dropTraits', ml.drop_traits,
      'dropStatus', ml.drop_status,
      'createdAt', ml.created_at
    ) as listing,
    COALESCE(
      json_agg(
        DISTINCT jsonb_build_object(
          'id', ud.id,
          'name', ud.name,
          'variant_type', ud.variant_type,
          'image_data_url', ud.image_data_url
        ) ORDER BY ud.created_at
      ) FILTER (WHERE ud.id IS NOT NULL),
      '[]'::json
    ) as designs
  FROM drop_ownership do
  INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
  LEFT JOIN user_designs ud ON ud.design_set_id = do.design_set_id AND ud.deleted_at IS NULL
`,r=`
  GROUP BY do.id, do.listing_id, do.design_set_id, do.owner_id, do.purchase_id, 
           do.token_number, do.acquired_at, do.purchase_price, do.created_at, do.updated_at,
           ml.id, ml.title, ml.description, ml.seller_id, ml.seller_handle, 
           ml.price_credits, ml.drop_collection_name, ml.drop_rarity, ml.drop_traits, 
           ml.drop_status, ml.created_at
`;t.s(["OWNERSHIP_TOKEN_GROUP_BY",0,r,"OWNERSHIP_TOKEN_WITH_DETAILS",0,e])},912888,t=>t.a(async(e,r)=>{try{var a=t.i(205216),i=e([a]);function n(t){let e=(0,a.parseJsonData)(t.listing)||{},r=(0,a.parseJsonData)(t.designs)||[];return{id:t.id,listingId:t.listingId,designSetId:t.designSetId,ownerId:t.ownerId,purchaseId:t.purchaseId,tokenNumber:t.tokenNumber,acquiredAt:t.acquiredAt,purchasePrice:t.purchasePrice,createdAt:t.createdAt,updatedAt:t.updatedAt,listing:{...e,designs:r}}}[a]=i.then?(await i)():i,t.s(["mapOwnershipTokenWithDetails",()=>n]),r()}catch(t){r(t)}},!1),349115,t=>t.a(async(e,r)=>{try{var a=t.i(482395),i=t.i(145099),n=t.i(254698),s=t.i(205216),o=t.i(318325),d=t.i(513247),l=t.i(324784),c=t.i(291085),_=t.i(912888),u=t.i(843001),E=e([n,s,_]);[n,s,_]=E.then?(await E)():E;class p{static async createOwnershipToken(t,e,r,s,o,d){try{let l,c=await t.query(`
          SELECT id, token_number, traits, rarity, rarity_score, avatar_image_url
          FROM drop_generated_avatars
          WHERE listing_id = $1 
            AND assigned_to_token_id IS NULL
          ORDER BY token_number ASC
          LIMIT 1
          FOR UPDATE SKIP LOCKED
        `,[r]),_=null;if(c.rows.length>0){let t=c.rows[0];l=t.token_number,_=t.id,i.default.info(`Assigning pre-generated avatar #${l} for listing ${r}`,{listingId:r,tokenNumber:l,generatedAvatarId:_})}else{let e=await t.query(`
          SELECT COALESCE(MAX(token_number), 0) as max_token
          FROM drop_ownership
          WHERE listing_id = $1
        `,[r]);l=(e.rows[0]?.max_token||0)+1,i.default.info(`Creating new token #${l} for listing ${r} (no pre-generated avatar)`,{listingId:r,tokenNumber:l})}let u=await t.query(`
          INSERT INTO drop_ownership (
            listing_id,
            design_set_id,
            owner_id,
            purchase_id,
            token_number,
            purchase_price,
            acquired_at
          ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
          RETURNING *
        `,[r,s,o,e,l,d]);if(0===u.rows.length)throw new a.InternalServerError("Failed to create ownership token");let E=u.rows[0];return _&&(await t.query(`
            UPDATE drop_generated_avatars
            SET assigned_to_token_id = $1
            WHERE id = $2
          `,[E.id,_]),i.default.info("Marked generated avatar as assigned",{generatedAvatarId:_,tokenId:E.id})),await n.DropActivityService.logActivity(t,{ownershipId:E.id,activityType:"mint",actorId:o,price:d,metadata:{tokenNumber:l,listingId:r,purchaseId:e,fromGeneratedAvatar:null!==_}}),i.default.info(`Created drop ownership token #${l} for listing ${r}`,{tokenId:E.id,ownerId:o,purchaseId:e,fromGeneratedAvatar:null!==_}),E}catch(t){throw i.default.error("Failed to create ownership token",{error:t?.message,purchaseId:e,listingId:r,ownerId:o}),new a.InternalServerError("Failed to create ownership token")}}static async getUserCollection(t,e){return(0,d.withServiceErrorHandling)(async()=>{let r=(0,s.getDatabasePool)(),{limit:a,offset:i}=(0,l.validatePagination)(e),n=o.QueryBuilder.create().equals("do.owner_id",t).equals("ml.drop_collection_name",e?.collectionName,!0).equals("ml.drop_rarity",e?.rarity,!0).equals("do.listing_id",e?.listingId,!0),E=n.buildWhere(),p=n.getParams(),I=await r.query(`
          SELECT COUNT(*) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          ${E}
        `,p),T=(0,d.parseCount)(I.rows);return{tokens:(await r.query(`
          ${c.OWNERSHIP_TOKEN_WITH_DETAILS}
          ${E}
          ${c.OWNERSHIP_TOKEN_GROUP_BY}
          ${u.QUERY_FRAGMENTS.ORDER_BY.ACQUIRED_DESC}
          LIMIT $${p.length+1} OFFSET $${p.length+2}
        `,[...p,a,i])).rows.map(_.mapOwnershipTokenWithDetails),total:T}},{operation:"get user collection",userId:t})}static async getOwnershipToken(t){return(0,d.withServiceErrorHandling)(async()=>{let e=(0,s.getDatabasePool)(),r=await e.query(`
          ${c.OWNERSHIP_TOKEN_WITH_DETAILS}
          WHERE do.id = $1
          ${c.OWNERSHIP_TOKEN_GROUP_BY}
        `,[t]);return 0===r.rows.length?null:(0,_.mapOwnershipTokenWithDetails)(r.rows[0])},{operation:"get ownership token",tokenId:t})}static async getDropTokens(t,e){return(0,d.withServiceErrorHandling)(async()=>{let r=(0,s.getDatabasePool)(),{limit:a,offset:i}=(0,l.validatePagination)(e),n=await r.query(`
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE listing_id = $1
        `,[t]),o=(0,d.parseCount)(n.rows);return{tokens:(await r.query(`
          SELECT *
          FROM drop_ownership
          WHERE listing_id = $1
          ${u.QUERY_FRAGMENTS.ORDER_BY.TOKEN_NUMBER_ASC}
          LIMIT $2 OFFSET $3
        `,[t,a,i])).rows,total:o}},{operation:"get drop tokens",listingId:t})}static async checkOwnership(t,e){return(0,d.withServiceErrorHandling)(async()=>{let r=(0,s.getDatabasePool)(),a=await r.query(`
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE owner_id = $1 AND listing_id = $2
        `,[t,e]);return(0,d.parseCount)(a.rows)>0},{operation:"check ownership",userId:t,listingId:e}).catch(()=>!1)}static async getCollectionStats(t){return(0,d.withServiceErrorHandling)(async()=>{let e=(0,s.getDatabasePool)(),r=await e.query(`
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE owner_id = $1
        `,[t]),a=parseInt(r.rows[0]?.count||"0",10),i=await e.query(`
          SELECT COUNT(DISTINCT ml.drop_collection_name) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE do.owner_id = $1 AND ml.drop_collection_name IS NOT NULL
        `,[t]),n=parseInt(i.rows[0]?.count||"0",10),o=await e.query(`
          SELECT ml.drop_rarity as rarity, COUNT(*) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE do.owner_id = $1
          GROUP BY ml.drop_rarity
        `,[t]),d={};return o.rows.forEach(t=>{d[t.rarity||"unknown"]=parseInt(t.count,10)}),{totalTokens:a,totalCollections:n,rarityBreakdown:d}},{operation:"get collection stats",userId:t})}}t.s(["DropOwnershipService",()=>p]),r()}catch(t){r(t)}},!1),843001,t=>{"use strict";let e={UPCOMING:"upcoming",LIVE:"live",ENDED:"ended"},r={ORDER_BY:{CREATED_DESC:"ORDER BY created_at DESC",CREATED_ASC:"ORDER BY created_at ASC",TRANSFERRED_DESC:"ORDER BY transferred_at DESC",TRANSFERRED_ASC:"ORDER BY transferred_at ASC",ACQUIRED_DESC:"ORDER BY do.acquired_at DESC",TOKEN_NUMBER_ASC:"ORDER BY token_number ASC",LISTING_CREATED_DESC:"ORDER BY dol.created_at DESC"},WHERE:{ACTIVE_LISTING:"status = 'active'",SOLD_LISTING:"status = 'sold'",CANCELLED_LISTING:"status = 'cancelled'",ACTIVE_DROP:`status = '${e.LIVE}'`},LOCK:{FOR_UPDATE:"FOR UPDATE",FOR_UPDATE_NOWAIT:"FOR UPDATE NOWAIT"},SELECT:{COUNT_ALL:"SELECT COUNT(*) as count",COUNT_DISTINCT:t=>`SELECT COUNT(DISTINCT ${t}) as count`}};t.s(["DROP_SCHEDULING",0,{MIN_ADVANCE_MS:36e5,MAX_ADVANCE_MS:7776e6,DEFAULT_LIMIT:20,MAX_LIMIT:100},"DROP_STATUS",0,e,"DROP_STOCK",0,{MIN_LIMIT:1,MAX_LIMIT:1e4},"PAGINATION",0,{DEFAULT_LIMIT:20,ACTIVITY_LIMIT:50,TRANSFER_LIMIT:50,USER_SEARCH_LIMIT:10,MAX_LIMIT:100},"PRICE",0,{MIN_PRICE:1},"QUERY_FRAGMENTS",0,r,"TRANSACTION",0,{ISOLATION_LEVEL:"SERIALIZABLE"}])},205216,t=>t.a(async(e,r)=>{try{var a=t.i(872294),i=t.i(482395),n=t.i(145099),s=t.i(843001),o=e([a]);function d(){let t=a.neonDatabase.getPool();if(!t)throw new i.InternalServerError("Database pool not available");return t}async function l(t){let e=d(),r=await e.connect();try{await r.query("BEGIN"),await r.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${s.TRANSACTION.ISOLATION_LEVEL}`);let e=await t(r);return await r.query("COMMIT"),e}catch(t){throw await r.query("ROLLBACK"),n.default.error("Transaction failed",{error:t?.message,stack:t?.stack}),t}finally{r.release()}}function c(t){if(!t)return null;if("string"==typeof t)try{return JSON.parse(t)}catch{return null}return t}function _(t){if(!t)return null;try{return JSON.stringify(t)}catch{return null}}function u(t){if(!t)return null;if("string"==typeof t)try{return JSON.parse(t)}catch{return null}return t}function E(t){if(!t)return[];if("string"==typeof t)try{let e=JSON.parse(t);return Array.isArray(e)?e:[]}catch{return[]}return Array.isArray(t)?t:[]}[a]=o.then?(await o)():o,t.s(["getDatabasePool",()=>d,"parseJsonData",()=>u,"parseMetadata",()=>c,"parseTraits",()=>E,"stringifyMetadata",()=>_,"withTransaction",()=>l]),r()}catch(t){r(t)}},!1),324784,t=>{"use strict";var e=t.i(482395),r=t.i(843001);function a(t){let a=new Date,i=t.dropStartTime;if(i<=a)throw new e.BadRequestError("Drop start time must be in the future");let n=i.getTime()-a.getTime();if(n<r.DROP_SCHEDULING.MIN_ADVANCE_MS)throw new e.BadRequestError(`Drop must be scheduled at least 1 hour in advance. Earliest available: ${new Date(a.getTime()+r.DROP_SCHEDULING.MIN_ADVANCE_MS).toISOString()}`);if(n>r.DROP_SCHEDULING.MAX_ADVANCE_MS)throw new e.BadRequestError("Drop cannot be scheduled more than 90 days in advance");if(t.dropEndTime&&t.dropEndTime<=i)throw new e.BadRequestError("Drop end time must be after start time");if(!t.stockLimit||t.stockLimit<r.DROP_STOCK.MIN_LIMIT)throw new e.BadRequestError(`Stock limit is required for drops (minimum ${r.DROP_STOCK.MIN_LIMIT})`);if(t.stockLimit>r.DROP_STOCK.MAX_LIMIT)throw new e.BadRequestError(`Stock limit cannot exceed ${r.DROP_STOCK.MAX_LIMIT} units`)}function i(t){return{limit:Math.min(t?.limit||20,100),offset:Math.max(t?.offset||0,0)}}t.s(["validateDropConfig",()=>a,"validatePagination",()=>i])},318325,t=>{"use strict";class e{conditions=[];params=[];paramIndex=1;addCondition(t,e,r,a=!1){let i;if(a&&(null==r||""===r))return this;switch(e){case"IS NULL":case"IS NOT NULL":i=`${t} ${e}`;break;case"IN":if(!Array.isArray(r)||!(r.length>0))return this;{let e=r.map(()=>`$${this.paramIndex++}`).join(", ");i=`${t} IN (${e})`,this.params.push(...r)}break;case"LIKE":i=`${t} ${e} $${this.paramIndex}`,this.params.push(`%${r}%`),this.paramIndex++;break;default:i=`${t} ${e} $${this.paramIndex}`,this.params.push(r),this.paramIndex++}return this.conditions.push(i),this}equals(t,e,r=!1){return this.addCondition(t,"=",e,r)}gte(t,e,r=!1){return this.addCondition(t,">=",e,r)}lte(t,e,r=!1){return this.addCondition(t,"<=",e,r)}like(t,e,r=!1){return this.addCondition(t,"LIKE",e,r)}in(t,e,r=!1){return this.addCondition(t,"IN",e,r)}addRaw(t,...e){let r=e.map(()=>`$${this.paramIndex++}`),a=t.replace(/\?/g,()=>r.shift()||"?");return this.conditions.push(a),this.params.push(...e),this}buildWhere(){return 0===this.conditions.length?"":`WHERE ${this.conditions.join(" AND ")}`}getParams(){return this.params}getParamIndex(){return this.paramIndex}reset(){return this.conditions=[],this.params=[],this.paramIndex=1,this}static create(){return new e}}t.s(["QueryBuilder",()=>e])},513247,t=>{"use strict";var e=t.i(482395),r=t.i(145099);async function a(t,a){try{return await t()}catch(t){if(r.default.error(`Failed to ${a.operation}`,{...a,error:t?.message,stack:t?.stack}),t instanceof e.InternalServerError||"BadRequestError"===t.name||"NotFoundError"===t.name||"UnauthorizedError"===t.name)throw t;throw new e.InternalServerError(`Failed to ${a.operation}`)}}function i(t){return parseInt(t[0]?.count||"0",10)}t.s(["parseCount",()=>i,"withServiceErrorHandling",()=>a])},254698,t=>t.a(async(e,r)=>{try{var a=t.i(145099),i=t.i(205216),n=t.i(318325),s=t.i(513247),o=t.i(843001),d=e([i]);[i]=d.then?(await d)():d;class l{static async logActivity(t,e){try{await t.query(`
          INSERT INTO drop_ownership_activities (
            ownership_id, activity_type, actor_id, related_user_id, price, metadata
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `,[e.ownershipId,e.activityType,e.actorId,e.relatedUserId||null,e.price||null,(0,i.stringifyMetadata)(e.metadata)])}catch(t){a.default.error("Failed to log activity",{error:t?.message,input:e})}}static async getTokenActivity(t,e){return(0,s.withServiceErrorHandling)(async()=>{let r=(0,i.getDatabasePool)(),a=e?.limit||o.PAGINATION.ACTIVITY_LIMIT,n=e?.offset||0,d=await r.query(`
          SELECT COUNT(*) as count
          FROM drop_ownership_activities
          WHERE ownership_id = $1
        `,[t]),l=(0,s.parseCount)(d.rows);return{activities:(await r.query(`
          SELECT *
          FROM drop_ownership_activities
          WHERE ownership_id = $1
          ${o.QUERY_FRAGMENTS.ORDER_BY.CREATED_DESC}
          LIMIT $2 OFFSET $3
        `,[t,a,n])).rows.map(t=>({...t,metadata:(0,i.parseMetadata)(t.metadata)})),total:l}},{operation:"get token activity",tokenId:t})}static async getUserActivity(t,e){return(0,s.withServiceErrorHandling)(async()=>{let r=(0,i.getDatabasePool)(),a=e?.limit||o.PAGINATION.ACTIVITY_LIMIT,n=e?.offset||0,d=await r.query(`
          SELECT COUNT(*) as count
          FROM drop_ownership_activities
          WHERE actor_id = $1 OR related_user_id = $1
        `,[t]),l=(0,s.parseCount)(d.rows);return{activities:(await r.query(`
          SELECT *
          FROM drop_ownership_activities
          WHERE actor_id = $1 OR related_user_id = $1
          ORDER BY created_at DESC
          LIMIT $2 OFFSET $3
        `,[t,a,n])).rows.map(t=>({...t,metadata:(0,i.parseMetadata)(t.metadata)})),total:l}},{operation:"get user activity",userId:t})}static async getRecentActivity(t){return(0,s.withServiceErrorHandling)(async()=>{let e=(0,i.getDatabasePool)(),r=t?.limit||o.PAGINATION.ACTIVITY_LIMIT,a=t?.offset||0,d=n.QueryBuilder.create().equals("activity_type",t?.activityType,!0),l=d.buildWhere(),c=d.getParams(),_=await e.query(`
          SELECT COUNT(*) as count
          FROM drop_ownership_activities
          ${l}
        `,c),u=(0,s.parseCount)(_.rows);return{activities:(await e.query(`
          SELECT *
          FROM drop_ownership_activities
          ${l}
          ${o.QUERY_FRAGMENTS.ORDER_BY.CREATED_DESC}
          LIMIT $${c.length+1} OFFSET $${c.length+2}
        `,[...c,r,a])).rows.map(t=>({...t,metadata:(0,i.parseMetadata)(t.metadata)})),total:u}},{operation:"get recent activity"})}}t.s(["DropActivityService",()=>l]),r()}catch(t){r(t)}},!1)];

//# sourceMappingURL=src_lib_server_domains_drops_360af9e1._.js.map