'use client'
import { useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import type { PricingSettings } from '@/types'

const FIELDS: { key: keyof PricingSettings; label: string; desc: string }[] = [
  { key: 'a4_bw_price', label: 'A4 Black & White (per page)', desc: '₹ per page' },
  { key: 'a4_color_price', label: 'A4 Color (per page)', desc: '₹ per page' },
  { key: 'a3_price', label: 'A3 (per page)', desc: '₹ per page' },
  { key: 'spiral_binding_price', label: 'Spiral Binding', desc: '₹ per order' },
  { key: 'stapled_price', label: 'Stapled', desc: '₹ per order' },
  { key: 'booklet_binding_price', label: 'Booklet Binding', desc: '₹ per order' },
  { key: 'base_delivery_charge', label: 'Base Delivery Charge', desc: '₹ flat rate' },
  { key: 'delivery_charge_per_km', label: 'Delivery Charge per KM', desc: '₹ per km' },
]

export default function PricingClient({ pricing: initial }: { pricing: PricingSettings | null }) {
  const supabase = createClient()
  const { toast } = useToast()
  const [form, setForm] = useState<Partial<PricingSettings>>(initial || {})
  const [loading, setLoading] = useState(false)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.from('pricing_settings').update({ ...form, updated_at: new Date().toISOString() }).eq('id', form.id!)
    if (error) toast({ title: 'Save failed', description: error.message, variant: 'destructive' })
    else toast({ title: 'Saved', description: 'Pricing updated successfully' })
    setLoading(false)
  }

  return (
    <div className="pt-14 md:pt-0 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Pricing Management</h1>
      <form onSubmit={handleSave}>
        <Card>
          <CardHeader><CardTitle className="text-lg">Print & Delivery Pricing</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {FIELDS.map(f => (
              <div key={f.key} className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <Label className="text-sm font-medium">{f.label}</Label>
                  <p className="text-xs text-gray-400">{f.desc}</p>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                  <Input
                    type="number" step="0.01" min="0"
                    className="pl-7"
                    value={(form[f.key] as number) || 0}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>
            ))}
            <Button type="submit" className="w-full mt-4" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</> : <><Save className="h-4 w-4 mr-2" /> Save Pricing</>}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
