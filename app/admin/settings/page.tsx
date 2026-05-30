import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SettingsClient from './settings-client'

export const metadata = { title: 'Settings — Admin' }

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data: settings } = await supabase.from('app_settings').select('*')
  return <SettingsClient settings={settings || []} />
}
