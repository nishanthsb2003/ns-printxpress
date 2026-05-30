import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import QRClient from './qr-client'

export const metadata = { title: 'QR Code — Admin' }

export default async function QRPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data } = await supabase.from('app_settings').select('value').eq('key', 'qr_image_url').single()
  return <QRClient currentUrl={data?.value || ''} />
}
