import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DeliveryUsersClient from './delivery-users-client'

export const metadata = { title: 'Delivery Staff — Admin' }

export default async function DeliveryUsersPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data: users } = await supabase.from('delivery_users').select('*').order('created_at', { ascending: false })
  return <DeliveryUsersClient users={users || []} />
}
