'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Phone, MapPin, Package, Truck, CheckCircle, LogOut,
  MessageCircle, Loader2, Clock, IndianRupee, FileText,
  Navigation, RefreshCw, ChevronDown, ChevronUp, User
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency, buildWhatsAppLink } from '@/lib/utils'
import type { Order, DeliveryUser, TrackingStatus } from '@/types'

const STATUS_FLOW: { value: TrackingStatus; label: string; icon: typeof Package; bg: string; text: string; border: string }[] = [
  { value: 'assigned_to_delivery', label: 'Picked Up', icon: Package, bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-400' },
  { value: 'out_for_delivery', label: 'Out for Delivery', icon: Truck, bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-400' },
  { value: 'delivered', label: 'Delivered ✓', icon: CheckCircle, bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-400' },
]

function OrderCard({ order, onUpdate, updating }: {
  order: Order
  onUpdate: (orderId: string, status: TrackingStatus) => void
  updating: string | null
}) {
  const [expanded, setExpanded] = useState(false)
  const waMsg = `Hi ${order.customer_name}! 👋 I'm your NS PrintXpress delivery person. I'll be delivering your order *${order.order_id}* shortly. Please be available at your address.`
  const waLink = buildWhatsAppLink(order.phone, waMsg)
  const isUpdating = updating === order.order_id

  const currentStep = STATUS_FLOW.findIndex(s => s.value === order.tracking_status)

  return (
    <Card className="overflow-hidden border-l-4 border-l-green-500">
      <CardContent className="p-0">
        {/* Order Header */}
        <div className="p-4 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-green-700 text-lg">{order.order_id}</span>
                <Badge variant={order.tracking_status === 'out_for_delivery' ? 'warning' : 'info'} className="text-xs">
                  {order.tracking_status.replace(/_/g, ' ')}
                </Badge>
              </div>
              <p className="font-semibold text-gray-800 mt-1">{order.customer_name}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-bold text-green-700 text-lg">{formatCurrency(order.total_amount)}</p>
              <p className={`text-xs font-semibold px-2 py-0.5 rounded-full ${order.payment_method === 'cod' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                {order.payment_method === 'cod' ? '💵 Collect Cash' : '✅ Already Paid'}
              </p>
            </div>
          </div>

          {/* Address */}
          <div className="mt-3 bg-gray-50 rounded-xl p-3">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
              <p className="text-sm text-gray-700 leading-relaxed">{order.address}</p>
            </div>
            {order.estimated_delivery_time && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-blue-600">
                <Clock className="h-3.5 w-3.5" />
                <span>Deliver by: <strong>{order.estimated_delivery_time}</strong></span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2 mt-3">
            <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 h-10">
              <a href={`tel:${order.phone}`}>
                <Phone className="h-4 w-4 mr-1" /> Call
              </a>
            </Button>
            <Button asChild size="sm" className="bg-green-600 hover:bg-green-700 h-10">
              <a href={waLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4 mr-1" /> Chat
              </a>
            </Button>
            {order.maps_link && order.maps_link.trim() !== '' ? (
              <Button asChild size="sm" className="bg-purple-600 hover:bg-purple-700 h-10">
                <a
                  href={order.maps_link.startsWith('http') ? order.maps_link : `https://${order.maps_link}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation className="h-4 w-4 mr-1" /> Maps
                </a>
              </Button>
            ) : (
              <Button asChild size="sm" className="bg-purple-600 hover:bg-purple-700 h-10">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation className="h-4 w-4 mr-1" /> Maps
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Status Update Bar */}
        <div className="border-t bg-gray-50 p-3">
          <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Update Status</p>
          <div className="grid grid-cols-3 gap-2">
            {STATUS_FLOW.map((s, i) => {
              const isActive = order.tracking_status === s.value
              const isPast = i < currentStep
              return (
                <button
                  key={s.value}
                  onClick={() => !isActive && onUpdate(order.order_id, s.value)}
                  disabled={isUpdating || isActive}
                  className={`relative p-2.5 rounded-xl text-xs font-semibold transition-all border-2 flex flex-col items-center gap-1
                    ${isActive ? `${s.bg} ${s.text} ${s.border} shadow-sm` : isPast ? 'bg-gray-100 text-gray-400 border-gray-200' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'}
                    disabled:cursor-not-allowed`}
                >
                  {isUpdating && isActive ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <s.icon className="h-4 w-4" />
                  )}
                  <span className="leading-tight text-center">{s.label}</span>
                  {isActive && <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />}
                </button>
              )
            })}
          </div>
        </div>

        {/* COD Reminder */}
        {order.payment_method === 'cod' && order.tracking_status === 'out_for_delivery' && (
          <div className="mx-3 mb-3 bg-orange-50 border border-orange-200 rounded-xl p-3 flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-orange-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-orange-800">Collect {formatCurrency(order.total_amount)} cash</p>
              <p className="text-xs text-orange-600">Cash on Delivery — collect before handing over</p>
            </div>
          </div>
        )}

        {/* Expandable Order Details */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-4 py-2.5 border-t text-xs text-gray-500 hover:bg-gray-50 transition-colors"
        >
          <span className="flex items-center gap-1"><FileText className="h-3.5 w-3.5" /> Order Details</span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {expanded && (
          <div className="px-4 pb-4 border-t bg-white">
            <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-xs text-gray-400">Paper Size</p>
                <p className="font-semibold">{order.paper_size}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-xs text-gray-400">Print Type</p>
                <p className="font-semibold">{order.print_type === 'bw' ? 'Black & White' : 'Color'}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-xs text-gray-400">Sides</p>
                <p className="font-semibold capitalize">{order.side_type} Side</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-xs text-gray-400">Binding</p>
                <p className="font-semibold capitalize">{order.binding_type === 'none' ? 'No Binding' : order.binding_type}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-xs text-gray-400">Copies</p>
                <p className="font-semibold">{order.copies}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5">
                <p className="text-xs text-gray-400">Order Date</p>
                <p className="font-semibold">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function DeliveryDashboardClient({
  deliveryUser,
  activeOrders: initialActive,
  completedOrders: initialCompleted,
}: {
  deliveryUser: DeliveryUser
  activeOrders: Order[]
  completedOrders: Order[]
}) {
  const supabase = createClient()
  const { toast } = useToast()
  const router = useRouter()
  const [activeOrders, setActiveOrders] = useState(initialActive)
  const [completedOrders, setCompletedOrders] = useState(initialCompleted)
  const [updating, setUpdating] = useState<string | null>(null)
  const [tab, setTab] = useState<'active' | 'done'>('active')
  const [refreshing, setRefreshing] = useState(false)

  async function updateStatus(orderId: string, status: TrackingStatus) {
    setUpdating(orderId)
    const extra = status === 'delivered' ? { payment_status: 'verified' } : {}
    const { error } = await supabase.from('orders').update({ tracking_status: status, ...extra }).eq('order_id', orderId)
    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' })
    } else {
      if (status === 'delivered') {
        const order = activeOrders.find(o => o.order_id === orderId)
        if (order) {
          setActiveOrders(prev => prev.filter(o => o.order_id !== orderId))
          setCompletedOrders(prev => [{ ...order, tracking_status: 'delivered' }, ...prev])
        }
        toast({ title: '✅ Delivered!', description: `Order ${orderId} marked as delivered` })
      } else {
        setActiveOrders(prev => prev.map(o => o.order_id === orderId ? { ...o, tracking_status: status } : o))
        toast({ title: 'Status Updated', description: `Order ${orderId} → ${status.replace(/_/g, ' ')}` })
      }
    }
    setUpdating(null)
  }

  async function handleRefresh() {
    setRefreshing(true)
    router.refresh()
    setTimeout(() => setRefreshing(false), 1000)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/delivery/login')
  }

  const todayDelivered = completedOrders.filter(o => {
    const d = new Date(o.created_at)
    const today = new Date()
    return d.toDateString() === today.toDateString()
  }).length

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-base leading-tight">{deliveryUser.name}</p>
                <p className="text-green-200 text-xs">{deliveryUser.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleRefresh} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              <button onClick={handleLogout} className="flex items-center gap-1 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full text-sm transition-colors">
                <LogOut className="h-4 w-4" /> Out
              </button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2 mt-3">
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-2xl font-bold">{activeOrders.length}</p>
              <p className="text-green-200 text-xs">Active</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-2xl font-bold">{activeOrders.filter(o => o.tracking_status === 'out_for_delivery').length}</p>
              <p className="text-green-200 text-xs">On Route</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-2xl font-bold">{todayDelivered}</p>
              <p className="text-green-200 text-xs">Done Today</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-2xl mx-auto px-4 pt-4">
        <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm">
          <button
            onClick={() => setTab('active')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === 'active' ? 'bg-green-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Truck className="h-4 w-4" />
            Active Deliveries
            {activeOrders.length > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${tab === 'active' ? 'bg-white/20' : 'bg-green-100 text-green-700'}`}>
                {activeOrders.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('done')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === 'done' ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <CheckCircle className="h-4 w-4" />
            Completed
            {completedOrders.length > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${tab === 'done' ? 'bg-white/20' : 'bg-gray-100 text-gray-600'}`}>
                {completedOrders.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-8">
        {tab === 'active' && (
          <>
            {activeOrders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-10 w-10 text-green-500" />
                </div>
                <h3 className="font-bold text-gray-800 text-lg mb-1">All Clear!</h3>
                <p className="text-gray-500 text-sm">No active deliveries assigned right now.</p>
                <p className="text-gray-400 text-xs mt-2">Pull down to refresh or check back later.</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={handleRefresh}>
                  <RefreshCw className="h-4 w-4 mr-1" /> Refresh
                </Button>
              </div>
            ) : (
              activeOrders.map(order => (
                <OrderCard key={order.id} order={order} onUpdate={updateStatus} updating={updating} />
              ))
            )}
          </>
        )}

        {tab === 'done' && (
          <>
            {completedOrders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No completed deliveries yet</p>
              </div>
            ) : (
              completedOrders.map(order => (
                <Card key={order.id} className="overflow-hidden border-l-4 border-l-gray-300 opacity-80">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-600">{order.order_id}</span>
                          <Badge variant="success" className="text-xs">Delivered</Badge>
                        </div>
                        <p className="font-medium text-gray-700 mt-1">{order.customer_name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{order.address}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-gray-700">{formatCurrency(order.total_amount)}</p>
                        <p className="text-xs text-gray-500 capitalize mt-1">{order.payment_method === 'cod' ? 'COD' : 'QR Paid'}</p>
                        <div className="flex items-center gap-1 mt-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-xs text-green-600 font-medium">Done</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </>
        )}
      </div>
    </div>
  )
}
