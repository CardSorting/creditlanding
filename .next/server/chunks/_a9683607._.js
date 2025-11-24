module.exports=[59952,t=>{"use strict";var a=t.i(254799);let e={randomUUID:a.default.randomUUID},r=new Uint8Array(256),i=r.length,s=[];for(let t=0;t<256;++t)s.push((t+256).toString(16).slice(1));t.s(["v4",0,function(t,l,n){if(e.randomUUID&&!l&&!t)return e.randomUUID();let o=(t=t||{}).random||(t.rng||function(){return i>r.length-16&&(a.default.randomFillSync(r),i=0),r.slice(i,i+=16)})();if(o[6]=15&o[6]|64,o[8]=63&o[8]|128,l){n=n||0;for(let t=0;t<16;++t)l[n+t]=o[t];return l}return function(t,a=0){return s[t[a+0]]+s[t[a+1]]+s[t[a+2]]+s[t[a+3]]+"-"+s[t[a+4]]+s[t[a+5]]+"-"+s[t[a+6]]+s[t[a+7]]+"-"+s[t[a+8]]+s[t[a+9]]+"-"+s[t[a+10]]+s[t[a+11]]+s[t[a+12]]+s[t[a+13]]+s[t[a+14]]+s[t[a+15]]}(o)}],59952)},392536,t=>{"use strict";var a=t.i(482395);function e(t){if("number"!=typeof t||isNaN(t)||!isFinite(t))throw new a.BadRequestError("Credit amount must be a valid number");if(!Number.isInteger(t))throw new a.BadRequestError("Credit amount must be an integer");if(0===t)throw new a.BadRequestError("Amount must be non-zero");if(t>1e9||t<-1e9)throw new a.BadRequestError("Credit amount must be between -1000000000 and 1000000000")}function r(t){e(t)}function i(t){if(!t||"string"!=typeof t||0===t.trim().length)throw new a.BadRequestError("User ID is required")}t.s(["validateCreditAmount",()=>e,"validateTransactionAmount",()=>r,"validateUserId",()=>i])},267975,t=>{"use strict";var a=t.i(482395),e=t.i(392536);class r{static async recordTransaction(t,r,i,s,l={}){if((0,e.validateUserId)(r),(0,e.validateTransactionAmount)(i),!["purchase_debit","sale_credit","credit_grant","refund"].includes(s))throw new a.BadRequestError(`Invalid transaction type: ${s}`);if(Math.abs(i)>1e9)throw new a.BadRequestError("Transaction amount exceeds maximum allowed");let n=await t.query(`
        INSERT INTO credit_transactions (
          user_id, amount, type, related_listing_id, counterparty_id, description
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
      `,[r,i,s,l.relatedListingId||null,l.counterpartyId||null,l.description||null]);if(!n.rows[0]||!n.rows[0].id)throw new a.InternalServerError("Failed to record transaction");return n.rows[0].id}static async getTransactions(r,i=25,s){(0,e.validateUserId)(r);let{neonDatabase:l}=await t.A(149309),n=l.getPool(),o=s||(n?await n.connect():null);if(!o)throw new a.InternalServerError("Database connection not available");try{return(await o.query(`
          SELECT * FROM credit_transactions
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT $2
        `,[r,i])).rows}finally{!s&&o&&o.release()}}static async getTransactionsWithFilters(r,i,s){(0,e.validateUserId)(r);let{neonDatabase:l}=await t.A(149309),n=l.getPool(),o=s||(n?await n.connect():null);if(!o)throw new a.InternalServerError("Database connection not available");let d=Math.min(Math.max(i.limit||25,1),1e3),u=Math.max(i.offset||0,0);if(i.startDate&&i.endDate&&i.startDate>i.endDate)throw new a.BadRequestError("Start date must be before end date");if(i.type&&!["purchase_debit","sale_credit","credit_grant","refund"].includes(i.type))throw new a.BadRequestError(`Invalid transaction type: ${i.type}`);try{let t=`
        SELECT * FROM credit_transactions
        WHERE user_id = $1
      `,a=[r],e=2;return i.type&&(t+=` AND type = $${e}`,a.push(i.type),e++),i.startDate&&(t+=` AND created_at >= $${e}`,a.push(i.startDate),e++),i.endDate&&(t+=` AND created_at <= $${e}`,a.push(i.endDate),e++),t+=` ORDER BY created_at DESC LIMIT $${e} OFFSET $${e+1}`,a.push(d,u),(await o.query(t,a)).rows}finally{!s&&o&&o.release()}}}t.s(["TransactionService",()=>r])},707514,t=>t.a(async(a,e)=>{try{var r=t.i(872294),i=a([r]);async function s(t){let a=r.neonDatabase.getPool();if(!a)throw Error("Database pool not available");let e=await a.connect();try{await e.query("BEGIN");try{let a=await t(e);return await e.query("COMMIT"),a}catch(t){throw await e.query("ROLLBACK"),t}}finally{e.release()}}[r]=i.then?(await i)():i,t.s(["withTransaction",()=>s]),e()}catch(t){e(t)}},!1),778093,t=>t.a(async(a,e)=>{try{var r=t.i(872294),i=t.i(482395),s=t.i(145099),l=t.i(707514),n=t.i(570692),o=t.i(832605),d=t.i(254428),u=a([r,l,n]);[r,l,n]=u.then?(await u)():u;class c{static async createListing(t,a){if(a.priceCredits<10)throw new i.BadRequestError("Minimum price is 10 credits");if(a.priceCredits>1e5)throw new i.BadRequestError("Maximum price is 100000 credits");if(!a.title||a.title.length<3)throw new i.BadRequestError("Title must be at least 3 characters");if(a.title.length>255)throw new i.BadRequestError("Title cannot exceed 255 characters");return await (0,l.withTransaction)(async e=>{let r=await e.query(`SELECT id, user_id, style_prompt, output_image_url, status, created_at, original_creator_id, attribution_type
         FROM avatar_forge_requests
         WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,[a.avatarId,t]);if(0===r.rows.length)throw new i.NotFoundError("Avatar not found or you do not own this avatar");let l=r.rows[0];if("completed"!==l.status)throw new i.BadRequestError("Only completed avatars can be listed");if(!l.output_image_url)throw new i.BadRequestError("Avatar must have an output image to be listed");if((await e.query(`SELECT id FROM avatar_listings 
         WHERE avatar_id = $1 AND seller_id = $2 AND status = 'active'`,[a.avatarId,t])).rows.length>0)throw new i.BadRequestError("This avatar is already listed");let n=(await e.query(`INSERT INTO avatar_listings (
          avatar_id, seller_id, seller_handle, title, description, price_credits, status
        ) VALUES ($1, $2, $3, $4, $5, $6, 'active')
        RETURNING *`,[a.avatarId,t,a.sellerHandle||null,a.title,a.description||null,a.priceCredits])).rows[0];return s.default.info("Avatar listing created",{listingId:n.id,avatarId:a.avatarId,sellerId:t,priceCredits:a.priceCredits}),{...n,avatar:{id:l.id,userId:l.user_id,stylePrompt:l.style_prompt,outputImageUrl:l.output_image_url,status:l.status,createdAt:l.created_at,originalCreatorId:l.original_creator_id,attributionType:l.attribution_type}}})}static async getListings(t={}){let a=r.neonDatabase.getPool();if(!a)throw Error("Database pool not available");let{status:e="active",sellerId:i,minPrice:s,maxPrice:l,search:n,sortBy:o="created",sortOrder:d="desc",limit:u=20,offset:c=0,attributionType:_,originalCreatorOnly:p}=t,E=[],h=[],w=1;if("all"!==e&&(E.push(`al.status = $${w++}`),h.push(e)),i&&(E.push(`al.seller_id = $${w++}`),h.push(i)),void 0!==s&&(E.push(`al.price_credits >= $${w++}`),h.push(s)),void 0!==l&&(E.push(`al.price_credits <= $${w++}`),h.push(l)),n){let t=n.trim();t.length>=3?(E.push(`(
          to_tsvector('english', COALESCE(al.title, '') || ' ' || COALESCE(al.description, '') || ' ' || COALESCE(afr.style_prompt, '')) 
          @@ plainto_tsquery('english', $${w})
        )`),h.push(t)):(E.push(`(al.title ILIKE $${w} OR al.description ILIKE $${w} OR afr.style_prompt ILIKE $${w})`),h.push(`%${t}%`)),w++}_&&(Array.isArray(_)&&_.length>0?(E.push(`afr.attribution_type = ANY($${w++}::varchar[])`),h.push(_)):"string"==typeof _&&(E.push(`afr.attribution_type = $${w++}`),h.push(_))),p&&E.push("afr.attribution_type = 'original'");let v=E.length>0?`WHERE ${E.join(" AND ")}`:"",g="al.created_at DESC",f="";if("price"===o?g=`al.price_credits ${d.toUpperCase()}`:"sales"===o?g=`al.total_sales ${d.toUpperCase()}`:"created"===o?g=`al.created_at ${d.toUpperCase()}`:"trending"===o?(g=`(
        COUNT(DISTINCT CASE WHEN ap.created_at >= NOW() - INTERVAL '7 days' THEN ap.id END)::numeric / 7.0
      ) ${d.toUpperCase()}, al.total_sales DESC`,f="LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id"):"volume"===o&&(g=`COALESCE(SUM(ap.credits_spent), 0) ${d.toUpperCase()}`,f="LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id"),n&&n.trim().length>=3){let t=h.findIndex(t=>"string"==typeof t&&(t.includes(n.trim())||n.trim().includes(t)));if(t>=0){let a=`ts_rank_cd(
          setweight(to_tsvector('english', COALESCE(al.title, '')), 'A') ||
          setweight(to_tsvector('english', COALESCE(al.description, '')), 'B') ||
          setweight(to_tsvector('english', COALESCE(afr.style_prompt, '')), 'C'),
          plainto_tsquery('english', $${t+1})
        )`;g=`${a} DESC, ${g}`}}let y=await a.query(`SELECT COUNT(*) as total
       FROM avatar_listings al
       INNER JOIN avatar_forge_requests afr ON al.avatar_id = afr.id
       ${v}`,h),I=parseInt(y.rows[0].total,10),$=f||"";return{listings:(await a.query(`SELECT 
        al.*,
        afr.id as avatar_id,
        afr.user_id as avatar_user_id,
        afr.style_prompt,
        afr.output_image_url,
        afr.status as avatar_status,
        afr.created_at as avatar_created_at,
        afr.original_creator_id,
        afr.attribution_type
       FROM avatar_listings al
       INNER JOIN avatar_forge_requests afr ON al.avatar_id = afr.id
       ${$}
       ${v}
       ${"trending"===o||"volume"===o?"GROUP BY al.id, afr.id":""}
       ORDER BY ${g}
       LIMIT $${w++} OFFSET $${w++}`,[...h,u,c])).rows.map(t=>({id:t.id,avatar_id:t.avatar_id,seller_id:t.seller_id,seller_handle:t.seller_handle,title:t.title,description:t.description,price_credits:t.price_credits,status:t.status,total_sales:t.total_sales,created_at:t.created_at,updated_at:t.updated_at,avatar:{id:t.avatar_id,userId:t.avatar_user_id,stylePrompt:t.style_prompt,outputImageUrl:t.output_image_url,status:t.avatar_status,createdAt:t.avatar_created_at,originalCreatorId:t.original_creator_id,attributionType:t.attribution_type}})),total:I,limit:u,offset:c}}static async purchaseListing(t,a,e){return await (0,l.withTransaction)(async r=>{let l=await r.query("SELECT * FROM avatar_listings WHERE id = $1 FOR UPDATE",[t]);if(0===l.rows.length)throw new i.NotFoundError("Listing not found");let n=l.rows[0];if("active"!==n.status)throw new i.BadRequestError("Listing is not active");if(n.seller_id===a)throw new i.BadRequestError("Cannot purchase your own listing");if(await o.CreditService.getBalance(a,r)<n.price_credits)throw new i.BadRequestError("Insufficient credits");if(e&&(await r.query(`SELECT id FROM avatar_purchases 
           WHERE listing_id = $1 AND buyer_id = $2 AND idempotency_key = $3`,[t,a,e])).rows.length>0)throw new i.BadRequestError("Duplicate purchase detected");let u=await d.PurchaseOperations.processPurchaseCredits(r,{buyerId:a,sellerId:n.seller_id,amount:n.price_credits,listingId:n.id,listingTitle:n.title,description:`Purchased avatar "${n.title}"`}),c=await r.query(`INSERT INTO avatar_purchases (
          listing_id, avatar_id, buyer_id, seller_id, credits_spent, idempotency_key
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id`,[n.id,n.avatar_id,a,n.seller_id,n.price_credits,e||null]);return await r.query(`UPDATE avatar_listings 
         SET total_sales = total_sales + 1, status = 'sold', updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,[n.id]),s.default.info("Avatar purchase completed",{purchaseId:c.rows[0].id,listingId:t,buyerId:a,sellerId:n.seller_id,priceCredits:n.price_credits}),{purchaseId:c.rows[0].id,buyerWallet:u.buyerWallet,sellerWallet:u.sellerWallet}})}static async getCreatorStats(t){let a=r.neonDatabase.getPool();if(!a)throw Error("Database pool not available");let e=await a.query(`SELECT 
        COUNT(*) as total_listings,
        COALESCE(SUM(total_sales), 0)::int as total_sales,
        COALESCE(SUM(total_sales * price_credits), 0)::int as total_revenue,
        COALESCE(AVG(price_credits), 0)::int as avg_price
       FROM avatar_listings
       WHERE seller_id = $1`,[t]),i=await a.query(`SELECT COUNT(*) as count
       FROM avatar_forge_requests
       WHERE user_id = $1 AND deleted_at IS NULL AND status = 'completed'`,[t]),s=e.rows[0],l=i.rows[0];return{userId:t,totalListings:parseInt(s.total_listings,10),totalSales:parseInt(s.total_sales,10),totalRevenue:parseInt(s.total_revenue,10),averagePrice:Math.round(parseFloat(s.avg_price)),avatarCount:parseInt(l.count,10)}}static async getTopCreators(t=10){let a=r.neonDatabase.getPool();if(!a)throw Error("Database pool not available");return(await a.query(`SELECT 
        al.seller_id as user_id,
        al.seller_handle,
        COUNT(DISTINCT al.id) as total_listings,
        COALESCE(SUM(al.total_sales), 0)::int as total_sales,
        COALESCE(SUM(al.total_sales * al.price_credits), 0)::int as total_revenue,
        COALESCE(AVG(al.price_credits), 0)::int as avg_price,
        COUNT(DISTINCT afr.id) as avatar_count
       FROM avatar_listings al
       LEFT JOIN avatar_forge_requests afr ON afr.user_id = al.seller_id AND afr.deleted_at IS NULL AND afr.status = 'completed'
       WHERE al.status = 'active' OR al.status = 'sold'
       GROUP BY al.seller_id, al.seller_handle
       ORDER BY total_revenue DESC, total_sales DESC
       LIMIT $1`,[t])).rows.map(t=>({userId:t.user_id,totalListings:parseInt(t.total_listings,10),totalSales:parseInt(t.total_sales,10),totalRevenue:parseInt(t.total_revenue,10),averagePrice:Math.round(parseFloat(t.avg_price)),avatarCount:parseInt(t.avatar_count,10),seller_handle:t.seller_handle}))}}t.s(["AvatarMarketplaceService",()=>c]),e()}catch(t){e(t)}},!1)];

//# sourceMappingURL=_a9683607._.js.map