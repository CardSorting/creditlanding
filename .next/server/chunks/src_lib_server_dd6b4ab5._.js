module.exports=[638591,e=>{"use strict";var r=e.i(145099),t=e.i(523205);class d{static async sendNotification(d,o){try{let{QueueManager:i}=await e.A(315645),s=i.getQueue("order-notifications"),a="order_confirmation"===d?"order_confirmation":"order_shipped"===d?"order_shipped":"order_delivered"===d?"order_delivered":"order_cancelled"===d?"order_cancelled":"return_refunded"===d?"order_refunded":"order_confirmation";await s.add("order-notification",{type:a,orderId:o.order.id,orderNumber:o.order.order_number||o.order.id.slice(0,8),userId:o.order.user_id,recipientEmail:o.order.shipping_email,data:{order:o.order,status:o.status,trackingNumber:o.trackingNumber,returnId:o.returnId,...o}},{maxAttempts:2,retryDelay:3e3,retryBackoff:!0,defaultTimeout:15e3,priority:0,tags:["notification",d,`order-${o.order.id}`]}),r.default.debug("Order notification queued",{type:d,orderId:o.order.id,orderNumber:o.order.order_number}),(0,t.emitDomainEvent)(t.DomainEventType.ORDER_UPDATED,{orderId:o.order.id,notificationType:d,data:o})}catch(e){r.default.error("Failed to queue notification",{error:e?.message,stack:e?.stack,type:d,orderId:o.order.id})}}static getTemplate(e,r){let t=r.order,d=t.order_number||t.id.slice(0,8);switch(e){case"order_confirmation":return{type:e,subject:`Order Confirmation - ${d}`,body:`Thank you for your order!

Order Number: ${d}
Status: ${t.status}

We've received your order and will process it shortly.`,htmlBody:this.getHtmlTemplate("Order Confirmation",d,t.status)};case"order_status_update":return{type:e,subject:`Order Update - ${d}`,body:`Your order status has been updated.

Order Number: ${d}
New Status: ${r.status}

Thank you for your patience.`,htmlBody:this.getHtmlTemplate("Order Status Update",d,r.status||t.status)};case"order_shipped":return{type:e,subject:`Your Order Has Shipped - ${d}`,body:`Great news! Your order has been shipped.

Order Number: ${d}
Tracking Number: ${r.trackingNumber||"N/A"}

You can track your order using the tracking number above.`,htmlBody:this.getHtmlTemplate("Order Shipped",d,"shipped",r.trackingNumber)};case"order_delivered":return{type:e,subject:`Order Delivered - ${d}`,body:`Your order has been delivered!

Order Number: ${d}

We hope you love your purchase. Thank you for shopping with us!`,htmlBody:this.getHtmlTemplate("Order Delivered",d,"delivered")};case"order_cancelled":return{type:e,subject:`Order Cancelled - ${d}`,body:`Your order has been cancelled.

Order Number: ${d}

If you have any questions, please contact our support team.`,htmlBody:this.getHtmlTemplate("Order Cancelled",d,"cancelled")};case"return_requested":return{type:e,subject:`Return Request Received - ${d}`,body:`We've received your return request.

Order Number: ${d}
Return ID: ${r.returnId}

We'll review your request and get back to you soon.`,htmlBody:this.getHtmlTemplate("Return Requested",d,"return_requested")};case"return_approved":return{type:e,subject:`Return Approved - ${d}`,body:`Your return request has been approved.

Order Number: ${d}
Return ID: ${r.returnId}

Please ship the item back using the provided return label.`,htmlBody:this.getHtmlTemplate("Return Approved",d,"return_approved")};case"return_refunded":return{type:e,subject:`Refund Processed - ${d}`,body:`Your refund has been processed.

Order Number: ${d}
Return ID: ${r.returnId}
Refund Amount: $${r.refundAmount||0}

The refund will appear in your account within 5-10 business days.`,htmlBody:this.getHtmlTemplate("Refund Processed",d,"refunded",void 0,r.refundAmount)};default:return{type:e,subject:`Order Update - ${d}`,body:`Your order has been updated.

Order Number: ${d}`,htmlBody:this.getHtmlTemplate("Order Update",d,t.status)}}}static getHtmlTemplate(e,r,t,d,o){return`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${e}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">${e}</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 16px;">Order Number: <strong>${r}</strong></p>
          ${t?`<p style="font-size: 16px;">Status: <strong>${t}</strong></p>`:""}
          ${d?`<p style="font-size: 16px;">Tracking Number: <strong>${d}</strong></p>`:""}
          ${void 0!==o?`<p style="font-size: 16px;">Refund Amount: <strong>$${o}</strong></p>`:""}
          <p style="margin-top: 30px; font-size: 14px; color: #666;">
            Thank you for your business!
          </p>
        </div>
      </body>
      </html>
    `}static async sendOrderConfirmation(e){await this.sendNotification("order_confirmation",{order:e})}static async sendStatusUpdate(e,r){await this.sendNotification("order_status_update",{order:e,status:r})}static async sendShippingNotification(e,r){await this.sendNotification("order_shipped",{order:e,trackingNumber:r})}static async sendDeliveryNotification(e){await this.sendNotification("order_delivered",{order:e})}static async sendCancellationNotification(e){await this.sendNotification("order_cancelled",{order:e})}}e.s(["OrderNotificationService",()=>d])},315645,e=>{e.v(r=>Promise.all(["server/chunks/[root-of-the-server]__f881d617._.js","server/chunks/[root-of-the-server]__dbbef445._.js","server/chunks/src_lib_server_4f09a930._.js","server/chunks/_c1bb9a7e._.js","server/chunks/src_lib_server_91d220d0._.js"].map(r=>e.l(r))).then(()=>r(850980)))}];

//# sourceMappingURL=src_lib_server_dd6b4ab5._.js.map