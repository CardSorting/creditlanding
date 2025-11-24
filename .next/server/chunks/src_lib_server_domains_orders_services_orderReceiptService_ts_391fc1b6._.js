module.exports=[46644,e=>e.a(async(t,r)=>{try{var o=e.i(872294),i=e.i(482395),n=e.i(145099),a=e.i(631061),s=t([o,a]);[o,a]=s.then?(await s)():s;class p{static async generateReceiptData(e){let t=o.neonDatabase.getPool();if(!t)throw new i.InternalServerError("Database connection not available");try{let r=await t.query(`
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,[e]);if(0===r.rows.length)throw new i.NotFoundError("Order not found");let o=r.rows[0],n=await a.OrderLineItemsService.getLineItems(e),s=this.generateReceiptNumber(o.created_at);return{order:o,lineItems:n,receiptNumber:s,receiptDate:new Date,subtotal:0,discount:0,shipping:0,tax:0,total:0}}catch(t){if(t instanceof i.NotFoundError)throw t;throw n.default.error("Failed to generate receipt data",{error:t?.message,stack:t?.stack,orderId:e}),new i.InternalServerError("Failed to generate receipt data")}}static generateReceiptNumber(e){let t=e.getFullYear(),r=(Date.now()%1e6).toString().padStart(6,"0");return`RCP-${t}-${r}`}static generateThankYouNote(e){let t=e.split(" ")[0];return`
      <div class="thank-you-note">
        <h3>Thank You for Choosing Us, ${t}!</h3>
        <p>We are genuinely grateful for your trust in our products and services. Your decision to place this order with us means the world to our team, and we are honored to serve you.</p>
        <p>Every order receives our meticulous attention to detail. Our fulfillment team has carefully selected, inspected, and prepared your items to ensure they meet our high standards of quality. We take pride in delivering products that not only meet but exceed your expectations.</p>
        <p>Your complete satisfaction is our unwavering commitment. Whether you have questions about your order, need assistance with your purchase, or would like to share feedback about your experience, our dedicated customer success team is ready to help. We're here to ensure your experience with us is exceptional in every way.</p>
        <p class="signature">With sincere gratitude and appreciation,<br><strong>Your Customer Success Team</strong><br><span style="font-size: 14px; opacity: 0.9;">We're here for you, always.</span></p>
      </div>
    `}static async generateHTMLReceipt(e){let t=await this.generateReceiptData(e),r=t.order,o=t.lineItems.reduce((e,t)=>e+t.quantity,0)||r.quantity;return`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Receipt ${t.receiptNumber}</title>
        <style>
          body { 
            font-family: 'Georgia', 'Times New Roman', serif; 
            margin: 0; 
            padding: 20px; 
            color: #333; 
            background-color: #fafafa;
          }
          .receipt-container {
            max-width: 700px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          }
          .receipt-header { 
            text-align: center;
            border-bottom: 2px solid #667eea; 
            padding-bottom: 25px; 
            margin-bottom: 30px; 
          }
          .receipt-title { 
            font-size: 42px; 
            color: #667eea; 
            margin: 0; 
            font-weight: bold;
            letter-spacing: 2px;
          }
          .receipt-subtitle {
            font-size: 16px;
            color: #666;
            margin-top: 10px;
            font-style: italic;
          }
          .receipt-number { 
            font-size: 18px; 
            color: #666; 
            margin-top: 15px; 
            font-weight: 600;
          }
          .receipt-info { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 30px; 
            flex-wrap: wrap;
          }
          .receipt-section { 
            flex: 1; 
            min-width: 250px;
            margin-bottom: 20px;
          }
          .receipt-section h3 { 
            margin-top: 0; 
            color: #667eea; 
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 1px;
            border-bottom: 2px solid #667eea;
            padding-bottom: 8px;
            margin-bottom: 15px;
          }
          .receipt-section p { 
            margin: 8px 0; 
            font-size: 14px;
            line-height: 1.8;
          }
          .receipt-section strong {
            color: #111;
            font-weight: 600;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 30px 0; 
            background: white;
          }
          th, td { 
            padding: 14px; 
            text-align: left; 
            border-bottom: 1px solid #e5e7eb; 
          }
          th { 
            background-color: #667eea; 
            color: white; 
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 0.5px;
          }
          tr:hover {
            background-color: #f9fafb;
          }
          .text-right { 
            text-align: right; 
          }
          .text-center {
            text-align: center;
          }
          .total-row { 
            font-weight: bold; 
            font-size: 18px; 
            background-color: #f3f4f6;
          }
          .thank-you-note {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 12px;
            margin: 40px 0;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
          }
          .thank-you-note h3 {
            margin-top: 0;
            font-size: 28px;
            color: white;
            border: none;
            padding: 0;
            text-transform: none;
            letter-spacing: normal;
            margin-bottom: 15px;
          }
          .thank-you-note p {
            font-size: 16px;
            line-height: 1.8;
            margin: 15px 0;
            color: rgba(255, 255, 255, 0.95);
          }
          .thank-you-note .signature {
            margin-top: 25px;
            font-style: italic;
            text-align: right;
          }
          .thank-you-note .signature strong {
            color: white;
          }
          .payment-info {
            background: #f9fafb;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin: 30px 0;
            border-radius: 4px;
          }
          .payment-info h4 {
            margin-top: 0;
            color: #667eea;
          }
          .footer { 
            margin-top: 50px; 
            padding-top: 20px; 
            border-top: 2px solid #e5e7eb; 
            color: #666; 
            font-size: 12px; 
            text-align: center;
            line-height: 1.8;
          }
          .order-status {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .status-pending { background: #fef3c7; color: #92400e; }
          .status-processing { background: #dbeafe; color: #1e40af; }
          .status-shipped { background: #e0e7ff; color: #3730a3; }
          .status-delivered { background: #d1fae5; color: #065f46; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="receipt-header">
            <h1 class="receipt-title">ORDER RECEIPT</h1>
            <div class="receipt-subtitle">Official confirmation of your purchase and payment record</div>
            <div class="receipt-number" style="margin-top: 20px;">Receipt Number: <strong style="font-family: monospace; font-size: 20px;">${t.receiptNumber}</strong></div>
            <div style="margin-top: 20px; color: #666; line-height: 1.8;">
              <div><strong>Order Number:</strong> <span style="font-family: monospace;">${r.order_number||r.id.slice(0,8)}</span></div>
              <div><strong>Order Date:</strong> ${t.receiptDate.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</div>
              <div><strong>Current Status:</strong> <span class="order-status status-${r.status}">${r.status.charAt(0).toUpperCase()+r.status.slice(1)}</span></div>
            </div>
          </div>

          <div class="receipt-info">
            <div class="receipt-section">
              <h3>Shipping & Contact Information</h3>
              <p style="margin-bottom: 12px;"><strong style="font-size: 16px;">${r.shipping_name}</strong></p>
              <p style="margin: 6px 0; color: #555;">📧 ${r.shipping_email}</p>
              <div style="margin-top: 12px; line-height: 1.7;">
                <p style="margin: 4px 0;">${r.shipping_address_line1}</p>
                ${r.shipping_address_line2?`<p style="margin: 4px 0;">${r.shipping_address_line2}</p>`:""}
                <p style="margin: 4px 0;">${r.shipping_city}, ${r.shipping_state} ${r.shipping_postal_code}</p>
                <p style="margin: 4px 0;">${r.shipping_country}</p>
              </div>
              ${r.shipping_phone?`<p style="margin-top: 12px; margin-bottom: 0;"><strong>Contact Phone:</strong> ${r.shipping_phone}</p>`:""}
            </div>
            <div class="receipt-section">
              <h3>Order Details & Fulfillment</h3>
              <p style="margin-bottom: 8px;"><strong>Product Name:</strong> ${r.design_set_name||"Custom Design Set"}</p>
              <p style="margin-bottom: 8px;"><strong>Product Variant:</strong> ${r.variant_type.charAt(0).toUpperCase()+r.variant_type.slice(1)} Style</p>
              <p style="margin-bottom: 8px;"><strong>Quantity:</strong> ${o} ${1===o?"unit":"units"}</p>
              ${r.tracking_number?`
                <div style="margin-top: 12px; padding: 12px; background: #f0f9ff; border-left: 3px solid #3b82f6; border-radius: 4px;">
                  <p style="margin: 0 0 6px 0;"><strong>Shipment Tracking:</strong></p>
                  <p style="margin: 0; font-family: monospace; font-weight: 600; font-size: 15px; color: #1e40af;">${r.tracking_number}</p>
                  <p style="margin: 8px 0 0 0; font-size: 12px; color: #64748b;"><em>Use this number to track your shipment's progress</em></p>
                </div>
              `:`
                <div style="margin-top: 12px; padding: 12px; background: #fef3c7; border-left: 3px solid #f59e0b; border-radius: 4px;">
                  <p style="margin: 0; font-size: 13px; color: #92400e;"><em>📦 Your order is being prepared with care. Tracking information will be sent to your email once your order ships.</em></p>
                </div>
              `}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Details</th>
                <th class="text-center">Quantity</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              ${t.lineItems.length>0?t.lineItems.map(e=>`
                  <tr>
                    <td><strong>${r.design_set_name||"Custom Design Set"}</strong><br><span style="font-size: 12px; color: #666;">Premium quality product</span></td>
                    <td>${e.variant_type.charAt(0).toUpperCase()+e.variant_type.slice(1)} Style Variant<br><span style="font-size: 12px; color: #666;">As specified in order</span></td>
                    <td class="text-center" style="font-weight: 600;">${e.quantity}</td>
                    <td class="text-right">$${(e.unit_price||0).toFixed(2)}</td>
                    <td class="text-right" style="font-weight: 600;">$${(e.total_price||0).toFixed(2)}</td>
                  </tr>
                `).join(""):`
                  <tr>
                    <td><strong>${r.design_set_name||"Custom Design Set"}</strong><br><span style="font-size: 12px; color: #666;">Premium quality product</span></td>
                    <td>${r.variant_type.charAt(0).toUpperCase()+r.variant_type.slice(1)} Style Variant<br><span style="font-size: 12px; color: #666;">As specified in order</span></td>
                    <td class="text-center" style="font-weight: 600;">${r.quantity}</td>
                    <td class="text-right">$0.00</td>
                    <td class="text-right" style="font-weight: 600;">$0.00</td>
                  </tr>
                `}
            </tbody>
            <tfoot>
              <tr style="border-top: 2px solid #e5e7eb;">
                <td colspan="4" class="text-right" style="padding-top: 20px;"><strong>Subtotal (Before Tax & Shipping):</strong></td>
                <td class="text-right" style="padding-top: 20px;"><strong>$${t.subtotal.toFixed(2)}</strong></td>
              </tr>
              ${t.discount>0?`
                <tr>
                  <td colspan="4" class="text-right"><strong style="color: #10b981;">Discount Applied:</strong></td>
                  <td class="text-right"><strong style="color: #10b981;">-$${t.discount.toFixed(2)}</strong></td>
                </tr>
              `:""}
              <tr>
                <td colspan="4" class="text-right"><strong>Shipping & Handling:</strong></td>
                <td class="text-right"><strong>$${t.shipping.toFixed(2)}</strong></td>
              </tr>
              <tr>
                <td colspan="4" class="text-right"><strong>Tax (if applicable):</strong></td>
                <td class="text-right"><strong>$${t.tax.toFixed(2)}</strong></td>
              </tr>
              <tr class="total-row" style="border-top: 3px solid #667eea;">
                <td colspan="4" class="text-right" style="padding-top: 20px; padding-bottom: 20px;"><strong style="font-size: 20px;">TOTAL AMOUNT PAID:</strong></td>
                <td class="text-right" style="padding-top: 20px; padding-bottom: 20px;"><strong style="font-size: 22px; color: #667eea;">$${t.total.toFixed(2)}</strong></td>
              </tr>
            </tfoot>
          </table>

          <div class="payment-info">
            <h4>💳 Payment & Transaction Information</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px;">
              <div>
                <p style="margin-bottom: 6px; font-size: 13px; color: #666; text-transform: uppercase; letter-spacing: 0.5px;">Payment Method</p>
                <p style="margin: 0; font-weight: 600; font-size: 15px;">${"delivered"===r.status?"✓ Payment Processed Successfully":"Payment Processing"}</p>
              </div>
              <div>
                <p style="margin-bottom: 6px; font-size: 13px; color: #666; text-transform: uppercase; letter-spacing: 0.5px;">Transaction Status</p>
                <p style="margin: 0; font-weight: 600; font-size: 15px;">${"delivered"===r.status?"✓ Confirmed & Completed":"⏳ Processing"}</p>
              </div>
            </div>
            ${"delivered"===r.status?`
              <div style="margin-top: 15px; padding: 12px; background: #d1fae5; border-left: 3px solid #10b981; border-radius: 4px;">
                <p style="margin: 0; font-size: 13px; color: #065f46;"><strong>✓ Payment Confirmed:</strong> Your payment has been successfully processed and your order has been fulfilled.</p>
              </div>
            `:`
              <div style="margin-top: 15px; padding: 12px; background: #dbeafe; border-left: 3px solid #3b82f6; border-radius: 4px;">
                <p style="margin: 0; font-size: 13px; color: #1e40af;"><strong>⏳ Payment Processing:</strong> Your payment is being processed. You will receive confirmation once it is complete.</p>
              </div>
            `}
          </div>

          ${this.generateThankYouNote(r.shipping_name)}

          <div class="footer">
            <div style="margin-bottom: 25px; padding: 20px; background: #f9fafb; border-radius: 8px;">
              <p style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #111;">💬 Customer Support</p>
              <p style="margin: 0 0 8px 0; line-height: 1.7;">Our dedicated customer success team is ready to assist you with any questions, concerns, or feedback about your order. We're committed to ensuring your complete satisfaction.</p>
              <p style="margin: 8px 0 0 0;"><strong>Contact Us:</strong> ${r.shipping_email} | Visit our support center for immediate assistance</p>
            </div>
            
            <div style="margin-bottom: 20px; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
              <p style="margin: 0 0 8px 0; font-weight: 600; color: #92400e;">📋 Important Information</p>
              <p style="margin: 0; font-size: 13px; line-height: 1.7; color: #78350f;">Please retain this receipt for your records. This document serves as your official proof of purchase and is required for returns, exchanges, warranty claims, or any order-related inquiries. We recommend saving a digital copy or printing this receipt for your files.</p>
            </div>
            
            <p style="margin: 20px 0 0 0; font-size: 11px; color: #999; text-align: center; line-height: 1.6;">
              This receipt was automatically generated on ${t.receiptDate.toLocaleString("en-US",{month:"long",day:"numeric",year:"numeric",hour:"2-digit",minute:"2-digit"})}<br>
              <span style="margin-top: 5px; display: block;">Thank you for your business. We appreciate your trust in us.</span>
            </p>
          </div>
        </div>
      </body>
      </html>
    `}static async generatePDFReceipt(e){let t=Date.now();if(!e||"string"!=typeof e||0===e.trim().length)throw n.default.warn("Invalid orderId provided for receipt generation",{orderId:e}),new i.BadRequestError("Invalid order ID provided");let r=e.trim();n.default.info("Receipt generation requested",{orderId:r});try{let e,o;try{e=await this.generateHTMLReceipt(r)}catch(e){if(e instanceof i.NotFoundError||e instanceof i.BadRequestError)throw n.default.warn("Receipt generation failed - known error",{orderId:r,error:e.message,errorType:e.constructor.name}),e;throw n.default.error("Failed to generate HTML receipt",{orderId:r,error:e?.message,stack:e?.stack}),new i.InternalServerError("Failed to generate receipt content")}if(!e||"string"!=typeof e||0===e.trim().length)throw n.default.error("Generated HTML receipt is empty",{orderId:r}),new i.InternalServerError("Generated receipt content is empty");e.includes("<!DOCTYPE html>")||e.includes("<html")||n.default.warn("Generated HTML may be malformed",{orderId:r,htmlLength:e.length});try{o=Buffer.from(e,"utf-8")}catch(t){throw n.default.error("Failed to create buffer from HTML",{orderId:r,error:t?.message,htmlLength:e.length}),new i.InternalServerError("Failed to encode receipt content")}if(!o||0===o.length)throw n.default.error("Created buffer is empty",{orderId:r}),new i.InternalServerError("Receipt buffer creation failed");let a=Date.now()-t;return n.default.info("Receipt generated successfully",{orderId:r,size:o.length,htmlLength:e.length,duration:`${a}ms`}),o}catch(o){let e=Date.now()-t;if(o instanceof i.NotFoundError||o instanceof i.BadRequestError||o instanceof i.InternalServerError)throw n.default.warn("Receipt generation failed - operational error",{orderId:r,error:o.message,errorType:o.constructor.name,duration:`${e}ms`}),o;throw n.default.error("Unexpected error during receipt generation",{orderId:r,error:o?.message,stack:o?.stack,duration:`${e}ms`}),new i.InternalServerError("An unexpected error occurred while generating the receipt")}}}e.s(["OrderReceiptService",()=>p]),r()}catch(e){r(e)}},!1)];

//# sourceMappingURL=src_lib_server_domains_orders_services_orderReceiptService_ts_391fc1b6._.js.map