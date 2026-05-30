import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PricingClient from './pricing-client'

export const metadata = { title: 'Pricing — Admin' }

export default async function PricingPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data: pricing } = await supabase.from('pricing_settings').select('*').single()
  return <PricingClient pricing={pricing} />
}
