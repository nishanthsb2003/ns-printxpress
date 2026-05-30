'use client'
import { useState } from 'react'
import { Search, Eye, Trash2, Download, ExternalLink, Loader2, RefreshCw, MapPin, Phone, MessageCircle, CheckCircle2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { getStatusLabel, formatCurrency, buildWhatsAppLink, buildStatusUpdateMessage } from '@/lib/utils'
import { statusUpdateEmail } from '@/lib/email-templates'
import { useToast } from '@/hooks/use-toast'
import type { Order, TrackingStatus } from '@/types'
import { useRouter } from 'next/navigation'

const STATUSES: TrackingStatus[] = ['order_received', 'payment_verified', 'printing', 'assigned_to_delivery', 'out_for_delivery', 'delivered']

const statusColor: Record<TrackingStatus, string> = {
  order_received: 'info', payment_verified: 'info', printing: 'warning',
  assigned_to_delivery: 'warning', out_for_delivery: 'warning', delivered: 'success',
}

export default function AdminOrdersClient({ orders: initial, deliveryUsers }: {
  orders: Order[]
  deliveryUsers: { id: string; name: string; phone: string }[]
}) {
  const supabase = createClient()
  const { toast } = useToast()
  const router = useRouter()
  const [orders, setOrders] = useState(initial)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [tab, setTab] = useState<'active' | 'completed'>('active')
  const [selected, setSelected] = useState<Order | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [estTime, setEstTime] = useState('')
  const [assignedUser, setAssignedUser] = useState('')

  const activeOrders = orders.filter(o => o.tracking_status !== 'delivered')
  const completedOrders = orders.filter(o => o.tracking_status === 'delivered')

  const baseList = tab === 'active' ? activeOrders : completedOrders

  const filtered = baseList.filter(o => {
    const matchSearch = !search || o.order_id.toLowerCase().includes(search.toLowerCase()) || o.customer_name.toLowerCase().includes(search.toLowerCase()) || o.phone.includes(search)
    const matchStatus = filterStatus === 'all' || o.tracking_status === filterStatus
    return matchSearch && matchStatus
  })

  async function updateStatus(orderId: string, status: TrackingStatus, extra?: { estimated_delivery_time?: string; assigned_delivery_user?: string; payment_status?: string }) {
    setUpdating(orderId)
    const { error } = await supabase.from('orders').update({ tracking_status: status, ...extra }).eq('order_id', orderId)
    if (error) { toast({ title: 'Update failed', description: error.message, variant: 'destructive' }) }
    else {
      const patch = {
        tracking_status: status,
        ...(extra?.estimated_delivery_time !== undefined ? { estimated_delivery_time: extra.estimated_delivery_time } : {}),
        ...(extra?.assigned_delivery_user !== undefined ? { assigned_delivery_user: extra.assigned_delivery_user } : {}),
        ...(extra?.payment_status !== undefined ? { payment_status: extra.payment_status as import('@/types').PaymentStatus } : {}),
      }
      setOrders(prev => prev.map(o => o.order_id === orderId ? { ...o, ...patch } : o))
      if (selected?.order_id === orderId) setSelected(prev => prev ? { ...prev, ...patch } : null)
      toast({ title: 'Updated', description: `Order ${orderId} updated` })
      // Auto-switch to completed tab when delivered
      if (status === 'delivered') { setSelected(null); setTab('completed') }    }
    setUpdating(null)
  }

  async function deleteOrder(orderId: string) {
    if (!confirm(`Delete order ${orderId}? This cannot be undone.`)) return
    const { error } = await supabase.from('orders').delete().eq('order_id', orderId)
    if (error) { toast({ title: 'Delete failed', description: error.message, variant: 'destructive' }) }
    else { setOrders(prev => prev.filter(o => o.order_id !== orderId)); toast({ title: 'Deleted' }) }
  }

  async function getSignedUrl(path: string) {
    const { data } = await supabase.storage.from('documents').createSignedUrl(path, 3600)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
    else toast({ title: 'Error', description: 'Could not get document URL', variant: 'destructive' })
  }

  async function getScreenshotUrl(path: string) {
    const { data } = await supabase.storage.from('payment-screenshots').createSignedUrl(path, 3600)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
    else toast({ title: 'Error', description: 'Could not get screenshot URL', variant: 'destructive' })
  }

  function openOrder(order: Order) {
    setSelected(order)
    setEstTime(order.estimated_delivery_time || '')
    setAssignedUser(order.assigned_delivery_user || '')
  }

  const deliveryUserName = (id: string | null) => deliveryUsers.find(d => d.id === id)?.name || '—'

  return (
    <div className="pt-14 md:pt-0">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
        <Button variant="outline" size="sm" onClick={() => router.refresh()}>
          <RefreshCw className="h-4 w-4 mr-1" /> Refresh
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab('active')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'active' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          <Package className="h-4 w-4" /> Active
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === 'active' ? 'bg-white/20' : 'bg-gray-200'}`}>{activeOrders.length}</span>
        </button>
        <button onClick={() => setTab('completed')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'completed' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          <CheckCircle2 className="h-4 w-4" /> Task Submitted
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === 'completed' ? 'bg-white/20' : 'bg-gray-200'}`}>{completedOrders.length}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="Search by Order ID, name, phone..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {tab === 'active' && (
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Filter status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {STATUSES.filter(s => s !== 'delivered').map(s => <SelectItem key={s} value={s}>{getStatusLabel(s)}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Order List */}
      <div className="space-y-3">
        {filtered.map(order => (
          <Card key={order.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-4 pb-4">
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-bold text-blue-600 text-base">{order.order_id}</span>
                    <Badge variant={statusColor[order.tracking_status] as 'info' | 'warning' | 'success'}>
                      {getStatusLabel(order.tracking_status)}
                    </Badge>
                    <Badge variant={order.payment_status === 'verified' ? 'success' : order.payment_status === 'failed' ? 'destructive' : 'warning'}>
                      {order.payment_status}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold text-gray-800">{order.customer_name}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                    <Phone className="h-3 w-3" /> {order.phone}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{order.address}</p>
                  {order.maps_link && (
                    <a href={order.maps_link.startsWith('http') ? order.maps_link : `https://${order.maps_link}`}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline mt-0.5">
                      <MapPin className="h-3 w-3" /> View Location
                    </a>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} ·
                    {order.paper_size} {order.print_type === 'bw' ? 'B/W' : 'Color'} · {order.copies} copies · <strong>{formatCurrency(order.total_amount)}</strong>
                  </p>
                  {order.assigned_delivery_user && (
                    <p className="text-xs text-green-600 mt-0.5">Delivery: {deliveryUserName(order.assigned_delivery_user)}</p>
                  )}
                </div>
                {/* Action Buttons — always visible */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white w-full" onClick={() => openOrder(order)}>
                    <Eye className="h-4 w-4 mr-1" /> View
                  </Button>
                  <Button size="sm" variant="outline" className="w-full" onClick={() => getSignedUrl(order.document_url)}>
                    <Download className="h-4 w-4 mr-1" /> Doc
                  </Button>
                  {order.payment_screenshot_url && (
                    <Button size="sm" variant="outline" className="w-full" onClick={() => getScreenshotUrl(order.payment_screenshot_url!)}>
                      <Eye className="h-4 w-4 mr-1" /> Pay
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="text-red-500 hover:bg-red-50 w-full" onClick={() => deleteOrder(order.order_id)}>
                    <Trash2 className="h-4 w-4 mr-1" /> Del
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {!filtered.length && (
          <div className="text-center py-16 text-gray-400">
            <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>{tab === 'completed' ? 'No completed orders yet' : 'No active orders found'}</p>
          </div>
        )}
      </div>

      {/* Order Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Order <span className="text-blue-600">{selected?.order_id}</span>
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              {/* Customer Info */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <h4 className="font-semibold text-sm text-gray-700">Customer Details</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><p className="text-gray-400 text-xs">Name</p><p className="font-medium">{selected.customer_name}</p></div>
                  <div>
                    <p className="text-gray-400 text-xs">Phone</p>
                    <a href={`tel:${selected.phone}`} className="font-medium text-blue-600 flex items-center gap-1">
                      <Phone className="h-3 w-3" />{selected.phone}
                    </a>
                  </div>
                  <div className="col-span-2"><p className="text-gray-400 text-xs">Address</p><p className="font-medium">{selected.address}</p></div>
                </div>
                {/* Location Buttons */}
                <div className="flex gap-2 pt-1">
                  {selected.maps_link && selected.maps_link.trim() !== '' ? (
                    <Button asChild size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
                      <a
                        href={selected.maps_link.startsWith('http') ? selected.maps_link : `https://${selected.maps_link}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MapPin className="h-4 w-4 mr-1" /> Open Customer Location
                      </a>
                    </Button>
                  ) : (
                    <Button asChild size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MapPin className="h-4 w-4 mr-1" /> Search on Maps
                      </a>
                    </Button>
                  )}
                  <Button asChild size="sm" className="flex-1 bg-green-600 hover:bg-green-700">
                    <a href={buildWhatsAppLink(selected.phone, buildStatusUpdateMessage(selected.order_id, selected.customer_name, selected.tracking_status, process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')))} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4 mr-1" /> WhatsApp
                    </a>
                  </Button>
                </div>
              </div>

              {/* Print Details */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Print Details</h4>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div><p className="text-gray-400 text-xs">Paper</p><p className="font-medium">{selected.paper_size}</p></div>
                  <div><p className="text-gray-400 text-xs">Print</p><p className="font-medium">{selected.print_type === 'bw' ? 'B/W' : 'Color'}</p></div>
                  <div><p className="text-gray-400 text-xs">Sides</p><p className="font-medium capitalize">{selected.side_type}</p></div>
                  <div><p className="text-gray-400 text-xs">Binding</p><p className="font-medium capitalize">{selected.binding_type}</p></div>
                  <div><p className="text-gray-400 text-xs">Copies</p><p className="font-medium">{selected.copies}</p></div>
                  <div><p className="text-gray-400 text-xs">Payment</p><p className="font-medium capitalize">{selected.payment_method === 'cod' ? 'COD' : 'QR'}</p></div>
                </div>
                <div className="flex justify-between items-center mt-3 pt-3 border-t">
                  <span className="text-sm text-gray-500">Total Amount</span>
                  <span className="text-lg font-bold text-blue-600">{formatCurrency(selected.total_amount)}</span>
                </div>
              </div>

              {/* Files */}
              <div className="flex gap-2">
                <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={() => getSignedUrl(selected.document_url)}>
                  <Download className="h-4 w-4 mr-1" /> Download Document
                </Button>
                {selected.payment_screenshot_url && (
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => getScreenshotUrl(selected.payment_screenshot_url!)}>
                    <Eye className="h-4 w-4 mr-1" /> Payment Proof
                  </Button>
                )}
              </div>

              {/* Update Section */}
              <div className="space-y-3 border-t pt-4">
                <h4 className="font-semibold text-sm text-gray-700">Update Order</h4>
                <div className="space-y-1.5">
                  <Label className="text-xs">Order Status</Label>
                  <Select value={selected.tracking_status} onValueChange={v => setSelected(prev => prev ? { ...prev, tracking_status: v as TrackingStatus } : null)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{getStatusLabel(s)}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Payment Status</Label>
                  <Select value={selected.payment_status} onValueChange={v => setSelected(prev => prev ? { ...prev, payment_status: v as import('@/types').PaymentStatus } : null)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="verified">Verified</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Assign Delivery Person</Label>
                  <Select value={assignedUser} onValueChange={setAssignedUser}>
                    <SelectTrigger><SelectValue placeholder="Select delivery person" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {deliveryUsers.map(d => <SelectItem key={d.id} value={d.id}>{d.name} · {d.phone}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Estimated Delivery Time</Label>
                  <Input placeholder="e.g. Today 5PM, 2-4 hours" value={estTime} onChange={e => setEstTime(e.target.value)} />
                </div>
                <Button className="w-full" disabled={!!updating}
                  onClick={() => updateStatus(selected.order_id, selected.tracking_status, {
                    estimated_delivery_time: estTime || undefined,
                    assigned_delivery_user: assignedUser === 'none' ? undefined : assignedUser || undefined,
                    payment_status: selected.payment_status,
                  })}>
                  {updating === selected.order_id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
