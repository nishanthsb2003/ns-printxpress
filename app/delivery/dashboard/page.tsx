import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DeliveryDashboardClient from './dashboard-client'

export const metadata = { title: 'My Deliveries — NS PrintXpress' }
export const dynamic = 'force-dynamic'

export default async function DeliveryDashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/delivery/login')

  // Find delivery user record by email
  const { data: deliveryUser } = await supabase
    .from('delivery_users')
    .select('*')
    .eq('email', user.email!)
    .single()

  if (!deliveryUser) redirect('/delivery/login')

  // Get ALL assigned orders (active + completed today)
  const { data: activeOrders } = await supabase
    .from('orders')
    .select('*')
    .eq('assigned_delivery_user', deliveryUser.id)
    .neq('tracking_status', 'delivered')
    .order('created_at', { ascending: false })

  const { data: completedOrders } = await supabase
    .from('orders')
    .select('*')
    .eq('assigned_delivery_user', deliveryUser.id)
    .eq('tracking_status', 'delivered')
    .order('created_at', { ascending: false })
    .limit(20)

  return (
    <DeliveryDashboardClient
      deliveryUser={deliveryUser}
      activeOrders={activeOrders || []}
      completedOrders={completedOrders || []}
    />
  )
}
