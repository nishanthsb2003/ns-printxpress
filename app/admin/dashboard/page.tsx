import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ShoppingBag, Clock, Printer, Truck, CheckCircle, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

export const metadata = { title: 'Dashboard — Admin' }

async function getStats(supabase: ReturnType<typeof createClient>) {
  const { data: orders } = await supabase.from('orders').select('tracking_status, total_amount, payment_status')
  if (!orders) return null
  return {
    total: orders.length,
    pending: orders.filter(o => o.tracking_status === 'order_received').length,
    printing: orders.filter(o => o.tracking_status === 'printing').length,
    outForDelivery: orders.filter(o => o.tracking_status === 'out_for_delivery').length,
    delivered: orders.filter(o => o.tracking_status === 'delivered').length,
    revenue: orders.filter(o => o.payment_status === 'verified').reduce((s, o) => s + (o.total_amount || 0), 0),
  }
}

export default async function AdminDashboard() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  const stats = await getStats(supabase)
  const { data: recentOrders } = await supabase.from('orders').select('order_id, customer_name, tracking_status, total_amount, created_at').order('created_at', { ascending: false }).limit(5)

  const cards = [
    { label: 'Total Orders', value: stats?.total || 0, icon: ShoppingBag, color: 'bg-blue-100 text-blue-600' },
    { label: 'Pending', value: stats?.pending || 0, icon: Clock, color: 'bg-yellow-100 text-yellow-600' },
    { label: 'Printing', value: stats?.printing || 0, icon: Printer, color: 'bg-purple-100 text-purple-600' },
    { label: 'Out for Delivery', value: stats?.outForDelivery || 0, icon: Truck, color: 'bg-orange-100 text-orange-600' },
    { label: 'Delivered', value: stats?.delivered || 0, icon: CheckCircle, color: 'bg-green-100 text-green-600' },
    { label: 'Revenue', value: formatCurrency(stats?.revenue || 0), icon: TrendingUp, color: 'bg-indigo-100 text-indigo-600' },
  ]

  const statusColors: Record<string, string> = {
    order_received: 'bg-blue-100 text-blue-700',
    payment_verified: 'bg-cyan-100 text-cyan-700',
    printing: 'bg-purple-100 text-purple-700',
    assigned_to_delivery: 'bg-yellow-100 text-yellow-700',
    out_for_delivery: 'bg-orange-100 text-orange-700',
    delivered: 'bg-green-100 text-green-700',
  }

  return (
    <div className="pt-14 md:pt-0">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map((c, i) => (
          <Card key={i}>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${c.color}`}><c.icon className="h-5 w-5" /></div>
                <div>
                  <p className="text-xs text-gray-500">{c.label}</p>
                  <p className="text-xl font-bold text-gray-800">{c.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <h2 className="font-semibold text-gray-700 mb-4">Recent Orders</h2>
          <div className="space-y-3">
            {recentOrders?.map(o => (
              <div key={o.order_id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div>
                  <p className="font-semibold text-sm text-gray-800">{o.order_id}</p>
                  <p className="text-xs text-gray-500">{o.customer_name}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[o.tracking_status] || 'bg-gray-100 text-gray-600'}`}>
                    {o.tracking_status.replace(/_/g, ' ')}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{formatCurrency(o.total_amount)}</p>
                </div>
              </div>
            ))}
            {!recentOrders?.length && <p className="text-center text-gray-400 text-sm py-4">No orders yet</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
