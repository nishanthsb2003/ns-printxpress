import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminOrdersClient from './orders-client'

export const metadata = { title: 'Orders — Admin' }

export default async function AdminOrdersPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  const [{ data: orders }, { data: deliveryUsers }] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('delivery_users').select('id, name, phone').eq('is_active', true),
  ])

  return <AdminOrdersClient orders={orders || []} deliveryUsers={deliveryUsers || []} />
}
