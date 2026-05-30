import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { PricingSettings, PaperSize, PrintType, SideType, BindingType, TrackingStatus } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateOrderId(): string {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `NPX${num}`
}

export function calculateOrderCost(
  pricing: PricingSettings,
  paperSize: PaperSize,
  printType: PrintType,
  sideType: SideType,
  bindingType: BindingType,
  copies: number,
  pages: number = 1
): { printCost: number; bindingCost: number; total: number } {
  let pricePerPage = 0
  if (paperSize === 'A4' && printType === 'bw') pricePerPage = pricing.a4_bw_price
  else if (paperSize === 'A4' && printType === 'color') pricePerPage = pricing.a4_color_price
  else pricePerPage = pricing.a3_price

  const effectivePages = sideType === 'double' ? Math.ceil(pages / 2) : pages
  const printCost = pricePerPage * effectivePages * copies

  let bindingCost = 0
  if (bindingType === 'spiral') bindingCost = pricing.spiral_binding_price
  else if (bindingType === 'stapled') bindingCost = pricing.stapled_price
  else if (bindingType === 'booklet') bindingCost = pricing.booklet_binding_price

  return { printCost, bindingCost, total: printCost + bindingCost }
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`
}

export function getStatusLabel(status: TrackingStatus): string {
  const labels: Record<TrackingStatus, string> = {
    order_received: 'Order Received',
    payment_verified: 'Payment Verified',
    printing: 'Printing',
    assigned_to_delivery: 'Assigned to Delivery',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
  }
  return labels[status]
}

export function getStatusStep(status: TrackingStatus): number {
  const steps: Record<TrackingStatus, number> = {
    order_received: 0,
    payment_verified: 1,
    printing: 2,
    assigned_to_delivery: 3,
    out_for_delivery: 4,
    delivered: 5,
  }
  return steps[status]
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const cleaned = phone.replace(/\D/g, '')
  const num = cleaned.startsWith('91') ? cleaned : `91${cleaned}`
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`
}

export function buildOrderConfirmationMessage(
  orderId: string,
  customerName: string,
  baseUrl: string,
  details: {
    paperSize: string
    printType: string
    copies: number
    total: number
    paymentMethod: string
  }
): string {
  const trackUrl = `${baseUrl}/track?order=${orderId}`
  const paymentText = details.paymentMethod === 'cod' ? 'Cash on Delivery' : 'QR Payment (Paid)'

  return `✅ *Order Confirmed — NS PrintXpress*

Hello ${customerName}! Your order has been placed successfully.

📋 *Order Details*
• Order ID: *${orderId}*
• Paper: ${details.paperSize}
• Print: ${details.printType === 'bw' ? 'Black & White' : 'Color'}
• Copies: ${details.copies}
• Payment: ${paymentText}
• Total: ₹${details.total.toFixed(2)}

🔗 *Track your order here:*
${trackUrl}

We will notify you at every step. Thank you for choosing NS PrintXpress! 🖨️`
}

export function buildStatusUpdateMessage(
  orderId: string,
  customerName: string,
  status: TrackingStatus,
  baseUrl: string
): string {
  const trackUrl = `${baseUrl}/track?order=${orderId}`
  const statusEmoji: Record<TrackingStatus, string> = {
    order_received: '📦',
    payment_verified: '✅',
    printing: '🖨️',
    assigned_to_delivery: '🚴',
    out_for_delivery: '🚚',
    delivered: '🎉',
  }
  const emoji = statusEmoji[status] || '📋'
  const label = {
    order_received: 'Order Received',
    payment_verified: 'Payment Verified',
    printing: 'Printing in Progress',
    assigned_to_delivery: 'Assigned to Delivery',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Order Delivered',
  }[status]

  return `${emoji} *NS PrintXpress Update*

Hello ${customerName}!

Your order *${orderId}* status:
*${label}*

${status === 'delivered' ? '🎉 Your order has been delivered! Thank you.' : `🔗 Track here: ${trackUrl}`}

NS PrintXpress 🖨️`
}
