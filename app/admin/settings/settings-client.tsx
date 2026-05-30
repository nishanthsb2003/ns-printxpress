'use client'
import { useState } from 'react'
import { Save, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import type { AppSettings } from '@/types'

const EDITABLE = [
  { key: 'support_phone', label: 'Support Phone Number', placeholder: '9072881446' },
  { key: 'whatsapp_number', label: 'WhatsApp Number (with country code)', placeholder: '919072881446' },
  { key: 'business_hours', label: 'Business Hours', placeholder: 'Mon-Sat: 9AM - 8PM' },
  { key: 'estimated_delivery_time', label: 'Default Estimated Delivery Time', placeholder: '2-4 hours' },
  { key: 'shop_name', label: 'Shop Name', placeholder: 'NS PrintXpress' },
]

export default function SettingsClient({ settings: initial }: { settings: AppSettings[] }) {
  const supabase = createClient()
  const { toast } = useToast()
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(initial.map(s => [s.key, s.value]))
  )
  const [loading, setLoading] = useState(false)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const updates = EDITABLE.map(f => supabase.from('app_settings').update({ value: values[f.key] || '', updated_at: new Date().toISOString() }).eq('key', f.key))
    const results = await Promise.all(updates)
    const hasError = results.some(r => r.error)
    if (hasError) toast({ title: 'Save failed', description: 'Some settings could not be saved', variant: 'destructive' })
    else toast({ title: 'Saved', description: 'Settings updated successfully' })
    setLoading(false)
  }

  return (
    <div className="pt-14 md:pt-0 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">App Settings</h1>
      <form onSubmit={handleSave}>
        <Card>
          <CardHeader><CardTitle className="text-lg">General Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {EDITABLE.map(f => (
              <div key={f.key} className="space-y-1.5">
                <Label>{f.label}</Label>
                <Input placeholder={f.placeholder} value={values[f.key] || ''} onChange={e => setValues(prev => ({ ...prev, [f.key]: e.target.value }))} />
              </div>
            ))}
            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</> : <><Save className="h-4 w-4 mr-2" /> Save Settings</>}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
