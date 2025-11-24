module.exports=[808742,e=>{"use strict";var t=e.i(145099);class a{static rateLimitStore=new Map;static cleanupInterval=null;static initialize(){this.cleanupInterval||(this.cleanupInterval=setInterval(()=>{this.cleanupExpiredEntries()},3e5),t.default.info("Advanced rate limiter initialized"))}static checkRateLimit(e,t){let a=t.keyPrefix?`${t.keyPrefix}:${e}`:e,i=new Date,s=this.rateLimitStore.get(a);return(!s||i>=s.resetTime)&&(s={count:0,resetTime:new Date(i.getTime()+t.windowMs),firstRequest:i},this.rateLimitStore.set(a,s)),s.count++,{allowed:s.count<=t.maxRequests,remaining:Math.max(0,t.maxRequests-s.count),resetTime:s.resetTime,limit:t.maxRequests}}static checkUserRateLimit(e,t,a){let i=`user:${e}:${t}`;return this.checkRateLimit(i,{...a,keyPrefix:"user"})}static checkIPRateLimit(e,t,a){let i=`${e}:${t}`;return this.checkRateLimit(i,{...a,keyPrefix:"ip"})}static checkEndpointRateLimit(e,t){return this.checkRateLimit(e,{...t,keyPrefix:"endpoint"})}static checkMultiTierRateLimit(e,t,a,i,s){let r={},n=!0;return s.user&&(r.user=this.checkUserRateLimit(e,i,s.user),r.user.allowed||(n=!1)),s.ip&&(r.ip=this.checkIPRateLimit(t,a,s.ip),r.ip.allowed||(n=!1)),s.endpoint&&(r.endpoint=this.checkEndpointRateLimit(a,s.endpoint),r.endpoint.allowed||(n=!1)),{allowed:n,results:r}}static resetRateLimit(e,t){let a=t?`${t}:${e}`:e;this.rateLimitStore.delete(a)}static getRateLimitStatus(e,t){let a=t?`${t}:${e}`:e;return this.rateLimitStore.get(a)||null}static cleanupExpiredEntries(){let e=new Date,a=0;for(let[t,i]of this.rateLimitStore.entries())e>=i.resetTime&&(this.rateLimitStore.delete(t),a++);a>0&&t.default.debug("Rate limit cleanup completed",{cleaned:a,remaining:this.rateLimitStore.size})}static getStats(){return{totalEntries:this.rateLimitStore.size,memoryUsage:this.estimateMemoryUsage()}}static estimateMemoryUsage(){return 200*this.rateLimitStore.size}}a.initialize(),e.s(["AdvancedRateLimiter",()=>a])},25128,e=>{"use strict";e.i(145099),e.s([])},336472,e=>{"use strict";var t=e.i(145099);class a{name;config;fallback;state;failures;successes;lastFailureTime;lastSuccessTime;totalRequests;totalFailures;resetTimer;constructor(e,t,a){this.name=e,this.config=t,this.fallback=a,this.state="closed",this.failures=0,this.successes=0,this.totalRequests=0,this.totalFailures=0}async execute(e){if(this.totalRequests++,"open"===this.state&&this.lastFailureTime)if(Date.now()-this.lastFailureTime.getTime()>=this.config.resetTimeout)this.state="half_open",this.successes=0,t.default.info("Circuit breaker transitioning to half-open",{name:this.name});else{if(this.fallback)return t.default.warn("Circuit breaker open, using fallback",{name:this.name,state:this.state}),await Promise.resolve(this.fallback());throw Error(`Circuit breaker is OPEN for ${this.name}`)}try{let t=await e();return this.onSuccess(),t}catch(e){throw this.onFailure(),e}}onSuccess(){this.lastSuccessTime=new Date,this.successes++,"half_open"===this.state?this.successes>=this.config.successThreshold&&this.close():"closed"===this.state&&this.resetFailureCount()}onFailure(){this.totalFailures++,this.lastFailureTime=new Date,this.failures++,"half_open"===this.state?this.open():"closed"===this.state&&this.failures>=this.config.failureThreshold&&this.open()}open(){this.state="open",this.successes=0,t.default.warn("Circuit breaker opened",{name:this.name,failures:this.failures,threshold:this.config.failureThreshold}),this.resetTimer&&clearTimeout(this.resetTimer),this.resetTimer=setTimeout(()=>{this.state="half_open",this.successes=0,t.default.info("Circuit breaker attempting recovery",{name:this.name})},this.config.resetTimeout)}close(){this.state="closed",this.resetFailureCount(),t.default.info("Circuit breaker closed",{name:this.name})}resetFailureCount(){this.failures=0}getStats(){return{state:this.state,failures:this.failures,successes:this.successes,lastFailureTime:this.lastFailureTime,lastSuccessTime:this.lastSuccessTime,totalRequests:this.totalRequests,totalFailures:this.totalFailures}}reset(){this.state="closed",this.failures=0,this.successes=0,this.lastFailureTime=void 0,this.lastSuccessTime=void 0,this.resetTimer&&(clearTimeout(this.resetTimer),this.resetTimer=void 0),t.default.info("Circuit breaker reset",{name:this.name})}}class i{static breakers=new Map;static getBreaker(e,t,i){if(!this.breakers.has(e)){let s={failureThreshold:5,successThreshold:2,timeout:6e4,resetTimeout:3e4,...t};this.breakers.set(e,new a(e,s,i))}return this.breakers.get(e)}static getAllStats(){let e={};for(let[t,a]of this.breakers.entries())e[t]=a.getStats();return e}static resetAll(){for(let e of this.breakers.values())e.reset()}}e.s(["CircuitBreakerManager",()=>i])},8318,e=>{"use strict";var t=e.i(145099);class a{static traces=new Map;static activeSpans=new Map;static maxTraces=1e3;static startTrace(e,t){let a=this.generateId(),i=this.generateId(),s={name:e,context:{traceId:a,spanId:i},startTime:Date.now(),attributes:t||{},events:[],status:"ok"},r={traceId:a,spans:[s],startTime:Date.now()};return this.traces.set(a,r),this.activeSpans.set(i,s),this.cleanupOldTraces(),s.context}static startSpan(e,t,a){let i=this.generateId(),s={name:e,context:{traceId:t.traceId,spanId:i,parentSpanId:t.spanId},startTime:Date.now(),attributes:a||{},events:[],status:"ok"},r=this.traces.get(t.traceId);return r&&r.spans.push(s),this.activeSpans.set(i,s),s.context}static endSpan(e,a="ok",i){let s=this.activeSpans.get(e.spanId);if(!s)return void t.default.warn("Span not found",{spanId:e.spanId});s.endTime=Date.now(),s.status=a,i&&(s.error=i,this.addEvent(e,"error",{error:i.message,stack:i.stack})),this.activeSpans.delete(e.spanId);let r=s.endTime-s.startTime;t.default.debug("Span completed",{traceId:e.traceId,spanId:e.spanId,name:s.name,duration:r,status:a})}static addEvent(e,t,a){let i=this.activeSpans.get(e.spanId);i&&i.events.push({name:t,timestamp:Date.now(),attributes:a})}static setAttribute(e,t,a){let i=this.activeSpans.get(e.spanId);i&&(i.attributes[t]=a)}static getTrace(e){return this.traces.get(e)}static getAllTraces(){return Array.from(this.traces.values())}static generateId(){return`${Date.now()}-${Math.random().toString(36).substr(2,9)}`}static cleanupOldTraces(){if(this.traces.size<=this.maxTraces)return;let e=Array.from(this.traces.entries()).sort((e,t)=>e[1].startTime-t[1].startTime),a=e.slice(0,e.length-this.maxTraces);for(let[e]of a)this.traces.delete(e);t.default.debug("Cleaned up old traces",{removed:a.length,remaining:this.traces.size})}static exportTrace(e){let t=this.traces.get(e);return t?{traceId:t.traceId,spans:t.spans.map(e=>({traceId:e.context.traceId,spanId:e.context.spanId,parentSpanId:e.context.parentSpanId,name:e.name,startTime:e.startTime,endTime:e.endTime,attributes:e.attributes,events:e.events,status:e.status}))}:null}}e.s([])},181204,e=>{"use strict";var t=e.i(145099);class a{static recommendationCache=new Map;static cacheTTL=18e5;static async getHybridRecommendations(e,t,a=10){let i=`hybrid:${e}:${t||"none"}`,s=this.recommendationCache.get(i);if(s)return s.slice(0,a);let[r,n]=await Promise.all([t?[]:this.getCollaborativeRecommendations(e,2*a),t?this.getContentBasedRecommendations(t,2*a):[]]),l=this.combineRecommendations(r,n).slice(0,a);return this.recommendationCache.set(i,l),setTimeout(()=>{this.recommendationCache.delete(i)},this.cacheTTL),l}static async getCollaborativeRecommendations(a,i=10){let{neonDatabase:s}=await e.A(149309),r=s.getPool();if(!r)return t.default.warn("Database unavailable for collaborative recommendations",{userId:a}),[];let n=await r.connect();try{let t=(await n.query("SELECT listing_id FROM design_set_purchases WHERE buyer_id = $1",[a])).rows.map(e=>e.listing_id);if(0===t.length)return this.getTrendingListings(i);let s=await n.query(`WITH user_purchases AS (
          SELECT buyer_id, ARRAY_AGG(listing_id) as purchased_listings
          FROM design_set_purchases
          WHERE buyer_id != $1
          GROUP BY buyer_id
        ),
        current_user_purchases AS (
          SELECT ARRAY_AGG(listing_id) as purchased_listings
          FROM design_set_purchases
          WHERE buyer_id = $1
        )
        SELECT 
          up.buyer_id,
          (
            SELECT COUNT(*) FROM unnest(up.purchased_listings) AS listing_id
            WHERE listing_id = ANY((SELECT purchased_listings FROM current_user_purchases))
          )::float / 
          NULLIF(
            (SELECT COUNT(*) FROM unnest(up.purchased_listings || (SELECT purchased_listings FROM current_user_purchases)) AS listing_id),
            0
          ) as similarity
        FROM user_purchases up
        WHERE array_length(up.purchased_listings, 1) > 0
        ORDER BY similarity DESC
        LIMIT 20`,[a]);if(0===s.rows.length)return[];let r=s.rows.filter(e=>e.similarity>.1).map(e=>e.buyer_id);if(0===r.length)return[];let l=new Map;for(let e of s.rows)l.set(e.buyer_id,parseFloat(e.similarity||"0"));let c=await n.query(`SELECT 
          ml.id,
          COUNT(DISTINCT dsp.buyer_id) as purchase_count
        FROM design_set_purchases dsp
        INNER JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        WHERE dsp.buyer_id = ANY($1::varchar[])
          AND dsp.listing_id != ALL($2::uuid[])
          AND ml.status = 'active'
          AND ml.deleted_at IS NULL
        GROUP BY ml.id
        ORDER BY purchase_count DESC
        LIMIT $3`,[r,t,i]),o=c.rows.map(e=>e.id);if(0===o.length)return[];let{ListingQueryService:d}=await e.A(584892),u=o.map(e=>d.getListingById(e,void 0,n,!1));return(await Promise.all(u)).filter(e=>null!==e).map(e=>{let t=c.rows.find(t=>t.id===e.id),a=parseInt(t?.purchase_count||"0",10),i=s.rows.filter(e=>r.includes(e.buyer_id)).reduce((e,t)=>e+parseFloat(t.similarity||"0"),0)/r.length,n=(.7*i+.3*Math.min(a/10,1))*100;return{listing:e,score:n,reason:`Purchased by ${a} users with similar taste`,type:"collaborative"}}).sort((e,t)=>t.score-e.score)}catch(e){return t.default.error("Failed to get collaborative recommendations",{userId:a,error:e instanceof Error?e.message:String(e)}),[]}finally{n.release()}}static async getContentBasedRecommendations(a,i=10){let{neonDatabase:s}=await e.A(149309),r=s.getPool();if(!r)return t.default.warn("Database unavailable for content-based recommendations",{listingId:a}),[];let n=await r.connect();try{let t=await n.query(`SELECT 
          ml.*,
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tag_names
        FROM marketplace_listings ml
        LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
        LEFT JOIN tags t ON t.id = lt.tag_id
        WHERE ml.id = $1 AND ml.deleted_at IS NULL
        GROUP BY ml.id`,[a]);if(0===t.rows.length)return[];let s=t.rows[0];s.tag_names;let r=s.price_credits,l=s.seller_id,c={min:Math.max(0,.5*r),max:2*r},o=await n.query(`WITH source_tags AS (
          SELECT ARRAY_AGG(t.name) as tag_names
          FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = $1
        ),
        candidate_listings AS (
          SELECT 
            ml.*,
            ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tag_names,
            (
              SELECT COUNT(*) FROM unnest(ARRAY_AGG(t.name)) AS tag_name
              WHERE tag_name = ANY((SELECT tag_names FROM source_tags))
            )::float / NULLIF(array_length(ARRAY_AGG(t.name), 1), 0) as tag_similarity,
            CASE 
              WHEN ml.seller_id = $2 THEN 0.3
              ELSE 0
            END as seller_bonus,
            CASE
              WHEN ml.price_credits BETWEEN $3 AND $4 THEN 0.2
              WHEN ml.price_credits BETWEEN $5 AND $6 THEN 0.1
              ELSE 0
            END as price_similarity
          FROM marketplace_listings ml
          LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
          LEFT JOIN tags t ON t.id = lt.tag_id
          WHERE ml.id != $1
            AND ml.status = 'active'
            AND ml.deleted_at IS NULL
          GROUP BY ml.id
          HAVING (
            SELECT COUNT(*) FROM unnest(ARRAY_AGG(t.name)) AS tag_name
            WHERE tag_name = ANY((SELECT tag_names FROM source_tags))
          ) > 0
        )
        SELECT 
          id,
          tag_similarity,
          seller_bonus,
          price_similarity,
          (tag_similarity + seller_bonus + price_similarity) as total_score
        FROM candidate_listings
        ORDER BY total_score DESC, total_sales DESC
        LIMIT $7`,[a,l,c.min,c.max,.7*r,1.5*r,i]),d=o.rows.map(e=>e.id);if(0===d.length)return[];let{ListingQueryService:u}=await e.A(584892),h=d.map(e=>u.getListingById(e,void 0,n,!1));return(await Promise.all(h)).filter(e=>null!==e).map(e=>{let t=o.rows.find(t=>t.id===e.id),a=[];return t?.tag_similarity&&t.tag_similarity>0&&a.push("similar tags"),t?.seller_bonus&&t.seller_bonus>0&&a.push("same seller"),t?.price_similarity&&t.price_similarity>0&&a.push("similar price"),{listing:e,score:100*(t?.total_score||0),reason:a.length>0?`Similar: ${a.join(", ")}`:"Similar listing",type:"content"}})}catch(e){return t.default.error("Failed to get content-based recommendations",{listingId:a,error:e instanceof Error?e.message:String(e)}),[]}finally{n.release()}}static combineRecommendations(e,t){let a=new Map;for(let t of e){let e=a.get(t.listing.id);e?(e.score=.6*e.score+.6*t.score,e.type="hybrid",e.reason=`${e.reason}, ${t.reason}`):a.set(t.listing.id,{...t,score:.6*t.score})}for(let e of t){let t=a.get(e.listing.id);t?(t.score=t.score+.4*e.score,t.type="hybrid",t.reason=`${t.reason}, ${e.reason}`):a.set(e.listing.id,{...e,score:.4*e.score})}return Array.from(a.values()).sort((e,t)=>t.score-e.score)}static async getTrendingListings(a=10){let{neonDatabase:i}=await e.A(149309),s=i.getPool();if(!s)return t.default.warn("Database unavailable for trending listings"),[];let r=await s.connect();try{let t=new Date,i=new Date(t.getTime()-6048e5),s=await r.query(`WITH recent_sales AS (
          SELECT 
            listing_id,
            COUNT(*) as sales_count,
            MAX(created_at) as last_sale
          FROM design_set_purchases
          WHERE created_at >= $1
          GROUP BY listing_id
        )
        SELECT 
          ml.id,
          COALESCE(rs.sales_count, 0) as recent_sales,
          ml.total_sales,
          EXTRACT(EPOCH FROM ($2 - COALESCE(rs.last_sale, ml.created_at))) / 86400 as days_since_last_sale,
          (
            COALESCE(rs.sales_count, 0) * 10 + 
            ml.total_sales * 0.1 +
            CASE WHEN rs.last_sale IS NOT NULL THEN 5 ELSE 0 END -
            LEAST(EXTRACT(EPOCH FROM ($2 - COALESCE(rs.last_sale, ml.created_at))) / 86400, 7) * 0.5
          ) as trending_score
        FROM marketplace_listings ml
        LEFT JOIN recent_sales rs ON rs.listing_id = ml.id
        WHERE ml.status = 'active'
          AND ml.deleted_at IS NULL
        ORDER BY trending_score DESC
        LIMIT $3`,[i,t,a]),n=s.rows.map(e=>e.id);if(0===n.length)return[];let{ListingQueryService:l}=await e.A(584892),c=n.map(e=>l.getListingById(e,void 0,r,!1));return(await Promise.all(c)).filter(e=>null!==e).map(e=>{let t=s.rows.find(t=>t.id===e.id);return{listing:e,score:t?.trending_score||0,reason:`Trending: ${t?.recent_sales||0} sales in last 7 days`,type:"content"}})}catch(e){return t.default.error("Failed to get trending listings",{error:e instanceof Error?e.message:String(e)}),[]}finally{r.release()}}static async getPersonalizedRecommendations(a,i,s=10){let{neonDatabase:r}=await e.A(149309),n=r.getPool();if(!n)return t.default.warn("Database unavailable for personalized recommendations",{userId:a}),[];let l=await n.connect();try{let t=["ml.status = $1","ml.deleted_at IS NULL"],r=["active"],n=2;i.tags&&i.tags.length>0&&(r.push(i.tags),t.push(`EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id
            AND t.name = ANY($${n}::varchar[])
        )`),n++),i.priceRange&&(r.push(i.priceRange.min),r.push(i.priceRange.max),t.push(`ml.price_credits BETWEEN $${n} AND $${n+1}`),n+=2),i.sellers&&i.sellers.length>0&&(r.push(i.sellers),t.push(`ml.seller_id = ANY($${n}::varchar[])`),n++);let c=(await l.query("SELECT listing_id FROM design_set_purchases WHERE buyer_id = $1",[a])).rows.map(e=>e.listing_id);c.length>0&&(r.push(c),t.push(`ml.id != ALL($${n}::uuid[])`),n++);let o=(await l.query(`SELECT 
          AVG(ml.price_credits) as avg_price,
          ARRAY_AGG(DISTINCT t.name) FILTER (WHERE t.name IS NOT NULL) as preferred_tags,
          ARRAY_AGG(DISTINCT ml.seller_id) FILTER (WHERE ml.seller_id IS NOT NULL) as preferred_sellers
        FROM design_set_purchases dsp
        INNER JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
        LEFT JOIN tags t ON t.id = lt.tag_id
        WHERE dsp.buyer_id = $1
        GROUP BY dsp.buyer_id`,[a])).rows[0]||{},d=o.preferred_tags||[],u=o.preferred_sellers||[],h=parseFloat(o.avg_price||"0"),m="",g=[],p=n;u.length>0?(g.push(u),m+=`CASE WHEN ml.seller_id = ANY($${p}::varchar[]) THEN 0.3 ELSE 0 END + `,p++):m+="0 + ",d.length>0?(g.push(d),m+=`CASE WHEN EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id
            AND t.name = ANY($${p}::varchar[])
        ) THEN 0.2 ELSE 0 END + `,p++):m+="0 + ",h>0?(g.push(.7*h,1.5*h),m+=`CASE WHEN ml.price_credits BETWEEN $${p} AND $${p+1} THEN 0.1 ELSE 0 END + `,p+=2):m+="0 + ",m+="ml.total_sales * 0.01 as recommendation_score";let E=`
        SELECT 
          ml.id,
          ${m}
        FROM marketplace_listings ml
        WHERE ${t.join(" AND ")}
        ORDER BY recommendation_score DESC, ml.total_sales DESC, ml.created_at DESC
        LIMIT $${p}`,f=[...r,...g,s],_=await l.query(E,f),v=_.rows.map(e=>e.id);if(0===v.length)return[];let{ListingQueryService:T}=await e.A(584892),y=v.map(e=>T.getListingById(e,void 0,l,!1));return(await Promise.all(y)).filter(e=>null!==e).map(e=>{let t=_.rows.find(t=>t.id===e.id),a=[];return i.tags&&i.tags.length>0&&a.push("matching tags"),i.priceRange&&a.push("price range"),i.sellers&&i.sellers.length>0&&a.push("preferred sellers"),{listing:e,score:100*parseFloat(t?.recommendation_score||"0"),reason:a.length>0?`Personalized: ${a.join(", ")}`:"Personalized based on your preferences",type:"content"}})}catch(e){return t.default.error("Failed to get personalized recommendations",{userId:a,error:e instanceof Error?e.message:String(e)}),[]}finally{l.release()}}static clearCache(){this.recommendationCache.clear()}static getCacheStats(){return{size:this.recommendationCache.size,keys:Array.from(this.recommendationCache.keys())}}}e.s([])},568635,e=>e.a(async(t,a)=>{try{var i=e.i(145099),s=e.i(283921),r=t([s]);[s]=r.then?(await r)():r;class n{static experiments=new Map;static assignments=new Map;static conversions=[];static createExperiment(e){if(e.variants.length<2)throw Error("Experiment must have at least 2 variants");if(!e.trafficSplit){let t=100/e.variants.length;for(let a of(e.trafficSplit={},e.variants))e.trafficSplit[a]=t}let t=Object.values(e.trafficSplit).reduce((e,t)=>e+t,0);if(Math.abs(t-100)>.01)throw Error("Traffic split must sum to 100%");e.enabled=!1!==e.enabled,this.experiments.set(e.name,e),i.default.info("Experiment created",{name:e.name,variants:e.variants,trafficSplit:e.trafficSplit})}static getVariant(e,t){let a=`${e}:${t}`,i=this.assignments.get(a);if(i)return i.variant;let r=this.experiments.get(e);if(!r||!r.enabled)return r?.variants[0]||"control";let n=new Date;if(r.startDate&&n<r.startDate||r.endDate&&n>r.endDate)return r.variants[0];let l=this.hash(`${e}:${t}`)%1e4/1e4,c=0;for(let i of r.variants)if(c+=(r.trafficSplit[i]||0)/100,l<c){let r={experiment:e,variant:i,userId:t,assignedAt:new Date};return this.assignments.set(a,r),s.AnalyticsService.trackEvent("ab_test.assigned",{experiment:e,variant:i,userId:t},t).catch(console.error),i}return r.variants[0]}static async trackConversion(e,t,a){let r=`${e}:${t}`,n=this.assignments.get(r);if(!n)return void i.default.warn("Conversion tracked for unassigned user",{experiment:e,userId:t,conversion:a});let l={experiment:e,variant:n.variant,userId:t,conversion:a,timestamp:new Date};this.conversions.push(l),await s.AnalyticsService.trackEvent("ab_test.conversion",{experiment:e,variant:n.variant,conversion:a,userId:t},t),i.default.debug("Conversion tracked",{experiment:e,variant:n.variant,conversion:a,userId:t})}static getResults(e){let t=this.experiments.get(e);if(!t)throw Error(`Experiment not found: ${e}`);let a={};for(let e of t.variants)a[e]=0;for(let t of this.assignments.values())t.experiment===e&&(a[t.variant]=(a[t.variant]||0)+1);let i={};for(let e of t.variants)i[e]=0;for(let t of this.conversions)t.experiment===e&&(i[t.variant]=(i[t.variant]||0)+1);let s={};for(let e of t.variants){let t=a[e]||0,r=i[e]||0,n=t>0?r/t*100:0,l=this.calculateConfidence(t,r);s[e]={participants:t,conversions:r,conversionRate:n,confidence:l}}let r=this.determineWinner(s),n=this.calculateSignificance(s);return{experiment:e,variants:s,winner:r,significance:n}}static hash(e){let t=0;for(let a=0;a<e.length;a++){let i=e.charCodeAt(a);t=(t<<5)-t+i,t&=t}return Math.abs(t)}static calculateConfidence(e,t){if(0===e)return 0;let a=t/e,i=1.96*Math.sqrt(a*(1-a)/e);return Math.min(100,Math.max(0,(1-i)*100))}static determineWinner(e){let t=Object.entries(e).filter(([e,t])=>t.participants>=100).sort(([e,t],[a,i])=>i.conversionRate-t.conversionRate);if(0===t.length)return;let[a,i]=t[0];if(!(i.confidence<80))return a}static calculateSignificance(e){let t=Object.values(e);if(t.length<2)return 0;let[a,i]=t;if(!a||!i)return 0;let s=Math.abs(i.conversionRate-a.conversionRate);return Math.min(100,10*s)}static getExperiments(){return Array.from(this.experiments.values())}static setExperimentEnabled(e,t){let a=this.experiments.get(e);a&&(a.enabled=t,i.default.info("Experiment enabled/disabled",{experiment:e,enabled:t}))}}e.s([]),a()}catch(e){a(e)}},!1),10486,e=>e.a(async(t,a)=>{try{e.i(145099);var i=e.i(872294);e.i(336472),e.i(808742),e.i(799087);var s=t([i]);[i]=s.then?(await s)():s,e.s([]),a()}catch(e){a(e)}},!1),906952,e=>{"use strict";e.i(145099),e.s([])},785656,e=>{"use strict";var t=e.i(523205),a=e.i(145099);class i{handlers=new Map;eventQueue=[];processing=!1;register(e,t){this.handlers.has(e)||this.handlers.set(e,[]),this.handlers.get(e).push(t),this.handlers.get(e).sort((e,t)=>(t.priority||0)-(e.priority||0)),a.default.debug("Event handler registered",{eventType:e,async:t.async})}async handle(t){let i=this.handlers.get(t.type)||[];if(0!==i.length)for(let s of i)if(s.async)try{let{QueueManager:i}=await e.A(315645),r=i.getQueue("event-handlers");await r.add("event-handler",{eventType:t.type,event:t,handlerId:s.handler.name},{maxAttempts:s.retries||3,retryDelay:s.retryDelay||1e3,retryBackoff:!0,defaultTimeout:3e4,priority:s.priority||1,tags:["event-handler",t.type,s.handler.name||"anonymous"]}),a.default.debug("Event handler queued",{eventType:t.type,handlerId:s.handler.name})}catch(e){a.default.error("Failed to queue event handler",{eventType:t.type,error:e instanceof Error?e.message:String(e)}),this.eventQueue.push({event:t,config:s}),this.processQueue()}else await this.executeHandler(t,s)}async executeHandler(e,t){let i=t.retries||0,s=t.retryDelay||1e3;for(let r=0;r<=i;r++)try{await t.handler(e);return}catch(t){if(r===i)throw a.default.error("Event handler failed after retries",{eventType:e.type,attempts:r+1,error:t}),t;a.default.warn("Event handler failed, retrying",{eventType:e.type,attempt:r+1,error:t}),await this.delay(s*(r+1))}}async processQueue(){if(!this.processing&&0!==this.eventQueue.length){for(this.processing=!0;this.eventQueue.length>0;){let e=this.eventQueue.shift();if(e)try{await this.executeHandler(e.event,e.config)}catch(t){a.default.error("Async event handler failed",{eventType:e.event.type,error:t})}}this.processing=!1}}delay(e){return new Promise(t=>setTimeout(t,e))}getHandlers(e){return this.handlers.get(e)||[]}}let s=new i;for(let e of Object.values(t.DomainEventType))t.domainEvents.on(e,(...t)=>{let i=t[0];s.handle(i).catch(t=>{a.default.error("Error handling event",{eventType:e,error:t})})});function r(e,t,a){s.register(e,{handler:t,...a})}e.s(["registerEventHandler",()=>r])},442559,e=>e.a(async(t,a)=>{try{var i=e.i(785656),s=e.i(145099),r=e.i(799087),n=e.i(629413),l=t([n]);function c(){(0,i.registerEventHandler)(i.DomainEventType.LISTING_CREATED,async e=>{let{listingId:t}=e.payload;try{await r.ListingCacheManager.invalidateListing(t),await r.ListingCacheManager.invalidateAllQueries(),s.default.debug("Listing created event handled",{listingId:t})}catch(e){s.default.error("Failed to handle listing created event",{listingId:t,error:e instanceof Error?e.message:String(e)})}},{async:!0,priority:10,retries:3}),(0,i.registerEventHandler)(i.DomainEventType.LISTING_UPDATED,async e=>{let{listingId:t}=e.payload;try{await r.ListingCacheManager.invalidateListing(t),await r.ListingCacheManager.invalidateQuery({sellerId:e.payload.sellerId}),s.default.debug("Listing updated event handled",{listingId:t})}catch(e){s.default.error("Failed to handle listing updated event",{listingId:t,error:e instanceof Error?e.message:String(e)})}},{async:!0,priority:10,retries:3}),(0,i.registerEventHandler)(i.DomainEventType.LISTING_PURCHASED,async e=>{let{purchaseId:t,listingId:a,buyerId:i,sellerId:l,amount:c}=e.payload;try{await r.ListingCacheManager.invalidateListing(a),await n.SearchQueryTrackingService.trackPurchase({listingId:a,buyerId:i,sellerId:l,amount:c}),s.default.debug("Purchase completed event handled",{purchaseId:t,listingId:a})}catch(e){s.default.error("Failed to handle purchase completed event",{purchaseId:t,error:e instanceof Error?e.message:String(e)})}},{async:!0,priority:5,retries:3}),s.default.info("Marketplace event consumers initialized")}[n]=l.then?(await l)():l,e.s(["initializeMarketplaceEventConsumers",()=>c]),a()}catch(e){a(e)}},!1),692331,e=>e.a(async(t,a)=>{try{e.s([]),e.i(145099);var i=e.i(442559),s=e.i(169175),r=t([i,s]);[i,s]=r.then?(await r)():r,a()}catch(e){a(e)}},!1),169175,e=>e.a(async(t,a)=>{try{e.s(["ModernMarketplace",()=>d]),e.i(808742),e.i(25128),e.i(336472),e.i(8318),e.i(60496),e.i(181204);var i=e.i(666474),s=e.i(283921),r=e.i(568635),n=e.i(10486);e.i(906952),e.i(53266);var l=e.i(442559),c=e.i(692331),o=t([i,s,r,n,l,c]);[i,s,r,n,l,c]=o.then?(await o)():o;let d={rateLimiter:AdvancedRateLimiter,fraudDetection:FraudDetectionService,circuitBreaker:CircuitBreakerManager,tracing:TracingService,autocomplete:SearchAutocompleteService,recommendations:RecommendationEngine,messageQueue:MarketplaceMessageQueue,analytics:AnalyticsService,abTesting:ABTestingService,health:HealthCheckService,audit:AuditLogger,events:MarketplaceEventPublisher};a()}catch(e){a(e)}},!1)];

//# sourceMappingURL=src_lib_server_6b8e2d87._.js.map