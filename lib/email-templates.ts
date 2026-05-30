export function orderConfirmationEmail(params: {
  customerName: string
  orderId: string
  paperSize: string
  printType: string
  sideType: string
  bindingType: string
  copies: number
  total: number
  paymentMethod: string
  address: string
  trackUrl: string
}): { subject: string; html: string } {
  const {
    customerName, orderId, paperSize, printType, sideType,
    bindingType, copies, total, paymentMethod, address, trackUrl,
  } = params

  const printLabel = printType === 'bw' ? 'Black & White' : 'Color'
  const sideLabel = sideType === 'single' ? 'Single Side' : 'Double Side'
  const bindingLabel = bindingType === 'none' ? 'No Binding' : bindingType.charAt(0).toUpperCase() + bindingType.slice(1)
  const paymentLabel = paymentMethod === 'cod' ? 'Cash on Delivery' : 'QR Payment (Paid)'

  const subject = `✅ Order Confirmed — ${orderId} | NS PrintXpress`

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Order Confirmed</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#2563eb,#16a34a);padding:32px 24px;text-align:center;">
              <p style="margin:0;font-size:28px;">🖨️</p>
              <h1 style="margin:8px 0 4px;color:#ffffff;font-size:22px;font-weight:700;">NS PrintXpress</h1>
              <p style="margin:0;color:rgba(255,255,255,0.85);font-size:14px;">Order Confirmation</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px 24px;">
              <p style="margin:0 0 16px;font-size:16px;color:#374151;">Hello <strong>${customerName}</strong>,</p>
              <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">
                Your order has been placed successfully! We'll start processing it right away.
              </p>

              <!-- Order ID Box -->
              <div style="background:#eff6ff;border:2px solid #bfdbfe;border-radius:12px;padding:16px;text-align:center;margin-bottom:24px;">
                <p style="margin:0 0 4px;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">Order ID</p>
                <p style="margin:0;font-size:32px;font-weight:800;color:#2563eb;letter-spacing:2px;">${orderId}</p>
              </div>

              <!-- Order Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:12px;overflow:hidden;margin-bottom:24px;">
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;">
                  <table width="100%"><tr>
                    <td style="font-size:13px;color:#6b7280;">Paper Size</td>
                    <td style="font-size:13px;color:#111827;font-weight:600;text-align:right;">${paperSize}</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;">
                  <table width="100%"><tr>
                    <td style="font-size:13px;color:#6b7280;">Print Type</td>
                    <td style="font-size:13px;color:#111827;font-weight:600;text-align:right;">${printLabel}</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;">
                  <table width="100%"><tr>
                    <td style="font-size:13px;color:#6b7280;">Sides</td>
                    <td style="font-size:13px;color:#111827;font-weight:600;text-align:right;">${sideLabel}</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;">
                  <table width="100%"><tr>
                    <td style="font-size:13px;color:#6b7280;">Binding</td>
                    <td style="font-size:13px;color:#111827;font-weight:600;text-align:right;">${bindingLabel}</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;">
                  <table width="100%"><tr>
                    <td style="font-size:13px;color:#6b7280;">Copies</td>
                    <td style="font-size:13px;color:#111827;font-weight:600;text-align:right;">${copies}</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;">
                  <table width="100%"><tr>
                    <td style="font-size:13px;color:#6b7280;">Payment</td>
                    <td style="font-size:13px;color:#111827;font-weight:600;text-align:right;">${paymentLabel}</td>
                  </tr></table>
                </td></tr>
                <tr><td style="padding:14px 16px;background:#f0fdf4;">
                  <table width="100%"><tr>
                    <td style="font-size:15px;color:#374151;font-weight:700;">Total Amount</td>
                    <td style="font-size:18px;color:#16a34a;font-weight:800;text-align:right;">₹${total.toFixed(2)}</td>
                  </tr></table>
                </td></tr>
              </table>

              <!-- Delivery Address -->
              <div style="background:#f9fafb;border-radius:12px;padding:14px 16px;margin-bottom:24px;">
                <p style="margin:0 0 6px;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;">Delivery Address</p>
                <p style="margin:0;font-size:14px;color:#374151;line-height:1.5;">${address}</p>
              </div>

              <!-- Track Button -->
              <div style="text-align:center;margin-bottom:24px;">
                <a href="${trackUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:700;">
                  🔍 Track My Order
                </a>
              </div>

              <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;line-height:1.6;">
                Or copy this link: <a href="${trackUrl}" style="color:#2563eb;">${trackUrl}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 24px;text-align:center;border-top:1px solid #e5e7eb;">
              <p style="margin:0 0 4px;font-size:13px;color:#6b7280;">Questions? Contact us on WhatsApp</p>
              <p style="margin:0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} NS PrintXpress. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  return { subject, html }
}

export function statusUpdateEmail(params: {
  customerName: string
  orderId: string
  status: string
  statusLabel: string
  trackUrl: string
}): { subject: string; html: string } {
  const { customerName, orderId, statusLabel, trackUrl } = params

  const statusEmoji: Record<string, string> = {
    order_received: '📦', payment_verified: '✅', printing: '🖨️',
    assigned_to_delivery: '🚴', out_for_delivery: '🚚', delivered: '🎉',
  }
  const emoji = statusEmoji[params.status] || '📋'
  const subject = `${emoji} Order ${orderId} — ${statusLabel} | NS PrintXpress`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:linear-gradient(135deg,#2563eb,#16a34a);padding:28px 24px;text-align:center;">
            <p style="margin:0;font-size:40px;">${emoji}</p>
            <h1 style="margin:8px 0 4px;color:#ffffff;font-size:20px;font-weight:700;">${statusLabel}</h1>
            <p style="margin:0;color:rgba(255,255,255,0.85);font-size:13px;">Order ${orderId}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 24px;">
            <p style="margin:0 0 20px;font-size:16px;color:#374151;">Hello <strong>${customerName}</strong>,</p>
            <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">
              Your NS PrintXpress order status has been updated to <strong style="color:#2563eb;">${statusLabel}</strong>.
            </p>
            ${params.status === 'delivered'
              ? `<div style="background:#f0fdf4;border:2px solid #bbf7d0;border-radius:12px;padding:16px;text-align:center;margin-bottom:24px;">
                  <p style="margin:0;font-size:16px;color:#16a34a;font-weight:700;">🎉 Your order has been delivered!</p>
                  <p style="margin:8px 0 0;font-size:13px;color:#6b7280;">Thank you for choosing NS PrintXpress.</p>
                </div>`
              : `<div style="text-align:center;margin-bottom:24px;">
                  <a href="${trackUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:700;">
                    🔍 Track My Order
                  </a>
                </div>
                <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;">
                  <a href="${trackUrl}" style="color:#2563eb;">${trackUrl}</a>
                </p>`
            }
          </td>
        </tr>
        <tr>
          <td style="background:#f9fafb;padding:16px 24px;text-align:center;border-top:1px solid #e5e7eb;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} NS PrintXpress</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`

  return { subject, html }
}
