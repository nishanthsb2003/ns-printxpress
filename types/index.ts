export type TrackingStatus =
  | 'order_received'
  | 'payment_verified'
  | 'printing'
  | 'assigned_to_delivery'
  | 'out_for_delivery'
  | 'delivered'

export type PaymentMethod = 'qr' | 'cod'
export type PaymentStatus = 'pending' | 'verified' | 'failed'
export type PaperSize = 'A4' | 'A3'
export type PrintType = 'bw' | 'color'
export type SideType = 'single' | 'double'
export type BindingType = 'none' | 'spiral' | 'stapled' | 'booklet'

export interface Order {
  id: string
  order_id: string
  customer_name: string
  phone: string
  address: string
  maps_link: string | null
  paper_size: PaperSize
  print_type: PrintType
  side_type: SideType
  binding_type: BindingType
  copies: number
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  tracking_status: TrackingStatus
  total_amount: number
  delivery_charge: number
  estimated_delivery_time: string | null
  assigned_delivery_user: string | null
  document_url: string
  payment_screenshot_url: string | null
  created_at: string
}

export interface DeliveryUser {
  id: string
  name: string
  email: string
  phone: string
  is_active: boolean
  created_at: string
}

export interface PricingSettings {
  id: string
  a4_bw_price: number
  a4_color_price: number
  a3_price: number
  spiral_binding_price: number
  stapled_price: number
  booklet_binding_price: number
  delivery_charge_per_km: number
  base_delivery_charge: number
  updated_at: string
}

export interface AppSettings {
  id: string
  key: string
  value: string
  updated_at: string
}
