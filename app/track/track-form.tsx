'use client'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, Package, CheckCircle, Printer, Truck, MapPin, Phone, Clock, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { getStatusLabel, getStatusStep, formatCurrency } from '@/lib/utils'
import type { Order, TrackingStatus } from '@/types'

const STATUS_STEPS: TrackingStatus[] = ['order_received', 'payment_verified', 'printing', 'assigned_to_delivery', 'out_for_delivery', 'delivered']

const STEP_ICONS = [Package, CheckCircle, Printer, Truck, Truck, CheckCircle]

function StatusBadge({ status }: { status: TrackingStatus }) {
  const colors: Record<TrackingStatus, string> = {
    order_received: 'info', payment_verified: 'info', printing: 'warning',
    assigned_to_delivery: 'warning', out_for_delivery: 'warning', delivered: 'success',
  }
  return <Badge variant={colors[status] as 'info' | 'warning' | 'success'}>{getStatusLabel(status)}</Badge>
}

export default function TrackForm() {
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('order') || '')
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const [deliveryName, setDeliveryName] = useState('')
  const [deliveryPhone, setDeliveryPhone] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const orderParam = searchParams.get('order')
    if (orderParam) handleSearch(undefined, orderParam)
  }, [])

  async function handleSearch(e?: React.FormEvent, overrideQuery?: string) {
    e?.preventDefault()
    const q = (overrideQuery || query).trim()
    if (!q) return
    setLoading(true); setError(''); setOrder(null)
    const supabase = createClient()
    let data: Order | null = null

    const byId = await supabase.from('orders').select('*').eq('order_id', q).single()
    if (byId.data) { data = byId.data }
    else {
      const byPhone = await supabase.from('orders').select('*').eq('phone', q).order('created_at', { ascending: false }).limit(1).single()
      if (byPhone.data) data = byPhone.data
    }

    if (!data) { setError('No order found. Check your Order ID or phone number.'); setLoading(false); return }
    setOrder(data)

    if (data.assigned_delivery_user) {
      const { data: du } = await supabase.from('delivery_users').select('name, phone').eq('id', data.assigned_delivery_user).single()
      if (du) { setDeliveryName(du.name); setDeliveryPhone(du.phone) }
    }
    setLoading(false)
  }

  const currentStep = order ? getStatusStep(order.tracking_status) : -1

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <Input placeholder="Order ID (e.g. NPX1234) or Phone Number" value={query} onChange={e => setQuery(e.target.value)} className="flex-1" />
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4 text-center text-red-600 text-sm">{error}</CardContent>
        </Card>
      )}

      {order && (
        <div className="space-y-4">
          {/* Order Header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="text-2xl font-bold text-blue-600">{order.order_id}</p>
                  <p className="text-sm text-gray-500 mt-1">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <StatusBadge status={order.tracking_status} />
              </div>
            </CardContent>
          </Card>

          {/* Progress Tracker */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-gray-700 mb-6">Order Progress</h3>
              <div className="space-y-4">
                {STATUS_STEPS.map((step, i) => {
                  const Icon = STEP_ICONS[i]
                  const done = i <= currentStep
                  const active = i === currentStep
                  return (
                    <div key={step} className="flex items-center gap-4">
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${done ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'} ${active ? 'ring-4 ring-blue-100' : ''}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium text-sm ${done ? 'text-gray-800' : 'text-gray-400'}`}>{getStatusLabel(step)}</p>
                        {active && order.estimated_delivery_time && step !== 'delivered' && (
                          <p className="text-xs text-blue-500 flex items-center gap-1 mt-0.5"><Clock className="h-3 w-3" /> Est. {order.estimated_delivery_time}</p>
                        )}
                      </div>
                      {done && <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-gray-700 mb-4">Order Details</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-gray-500">Paper Size</p><p className="font-medium">{order.paper_size}</p></div>
                <div><p className="text-gray-500">Print Type</p><p className="font-medium">{order.print_type === 'bw' ? 'Black & White' : 'Color'}</p></div>
                <div><p className="text-gray-500">Sides</p><p className="font-medium">{order.side_type === 'single' ? 'Single Side' : 'Double Side'}</p></div>
                <div><p className="text-gray-500">Binding</p><p className="font-medium capitalize">{order.binding_type === 'none' ? 'No Binding' : order.binding_type}</p></div>
                <div><p className="text-gray-500">Copies</p><p className="font-medium">{order.copies}</p></div>
                <div><p className="text-gray-500">Payment</p><p className="font-medium capitalize">{order.payment_method === 'qr' ? 'QR Payment' : 'Cash on Delivery'}</p></div>
                <div><p className="text-gray-500">Total Amount</p><p className="font-bold text-blue-600">{formatCurrency(order.total_amount)}</p></div>
                <div><p className="text-gray-500">Payment Status</p><p className={`font-medium capitalize ${order.payment_status === 'verified' ? 'text-green-600' : order.payment_status === 'failed' ? 'text-red-600' : 'text-yellow-600'}`}>{order.payment_status}</p></div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Info */}
          {(deliveryName || order.estimated_delivery_time) && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-700 mb-3">Delivery Information</h3>
                <div className="space-y-2 text-sm">
                  {order.estimated_delivery_time && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock className="h-4 w-4 text-green-600" />
                      <span>Estimated: <strong>{order.estimated_delivery_time}</strong></span>
                    </div>
                  )}
                  {deliveryName && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Truck className="h-4 w-4 text-green-600" />
                      <span>Delivery Person: <strong>{deliveryName}</strong></span>
                    </div>
                  )}
                  {deliveryPhone && (
                    <a href={`tel:${deliveryPhone}`} className="flex items-center gap-2 text-blue-600 hover:underline">
                      <Phone className="h-4 w-4" />
                      <span>{deliveryPhone}</span>
                    </a>
                  )}
                  {order.maps_link && (
                    <a href={order.maps_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline">
                      <MapPin className="h-4 w-4" />
                      <span>View on Maps</span>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
