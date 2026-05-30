'use client'
import { useState, useEffect } from 'react'
import { Upload, FileText, X, CheckCircle, MessageCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { generateOrderId, calculateOrderCost, formatCurrency, buildWhatsAppLink, buildOrderConfirmationMessage } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import type { PricingSettings, PaperSize, PrintType, SideType, BindingType } from '@/types'
import Image from 'next/image'

const ACCEPTED = '.pdf,.doc,.docx,.jpg,.jpeg,.png'
const MAX_SIZE = 50 * 1024 * 1024 // 50MB

export default function OrderForm() {
  const supabase = createClient()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [pricing, setPricing] = useState<PricingSettings | null>(null)
  const [qrUrl, setQrUrl] = useState('')
  const [docFile, setDocFile] = useState<File | null>(null)
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null)

  const [form, setForm] = useState({
    name: '', phone: '', address: '', maps_link: '',
    paper_size: 'A4' as PaperSize,
    print_type: 'bw' as PrintType,
    side_type: 'single' as SideType,
    binding_type: 'none' as BindingType,
    copies: 1,
    payment_method: 'cod' as 'qr' | 'cod',
  })

  useEffect(() => {
    async function load() {
      const [{ data: p }, { data: s }] = await Promise.all([
        supabase.from('pricing_settings').select('*').single(),
        supabase.from('app_settings').select('*').eq('key', 'qr_image_url').single(),
      ])
      if (p) setPricing(p)
      if (s) setQrUrl(s.value)
    }
    load()
  }, [])

  const cost = pricing ? calculateOrderCost(pricing, form.paper_size, form.print_type, form.side_type, form.binding_type, form.copies) : null
  const total = cost ? cost.total + (pricing?.base_delivery_charge || 0) : 0

  function set(key: string, val: unknown) { setForm(f => ({ ...f, [key]: val })) }

  function handleDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > MAX_SIZE) { toast({ title: 'File too large', description: 'Maximum file size is 50MB', variant: 'destructive' }); return }
    setDocFile(f)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!docFile) { toast({ title: 'Document required', description: 'Please upload a document', variant: 'destructive' }); return }
    if (!form.name || !form.phone || !form.address) { toast({ title: 'Missing details', description: 'Fill all required fields', variant: 'destructive' }); return }
    if (!form.maps_link || !form.maps_link.startsWith('http')) { toast({ title: 'Location required', description: 'Please provide a valid Google Maps link', variant: 'destructive' }); return }    if (form.payment_method === 'qr' && !screenshotFile) { toast({ title: 'Screenshot required', description: 'Upload payment screenshot', variant: 'destructive' }); return }

    setLoading(true)
    try {
      const oid = generateOrderId()
      const ext = docFile.name.split('.').pop()
      const docPath = `${oid}/document.${ext}`
      const { error: docErr } = await supabase.storage.from('documents').upload(docPath, docFile)
      if (docErr) throw docErr

      let screenshotPath = null
      if (screenshotFile) {
        const sExt = screenshotFile.name.split('.').pop()
        const sPath = `${oid}/payment.${sExt}`
        const { error: sErr } = await supabase.storage.from('payment-screenshots').upload(sPath, screenshotFile)
        if (sErr) throw sErr
        screenshotPath = sPath
      }

      const { error: orderErr } = await supabase.from('orders').insert({
        order_id: oid,
        customer_name: form.name,
        phone: form.phone,
        address: form.address,
        maps_link: form.maps_link || null,
        paper_size: form.paper_size,
        print_type: form.print_type,
        side_type: form.side_type,
        binding_type: form.binding_type,
        copies: form.copies,
        payment_method: form.payment_method,
        payment_status: 'pending',
        tracking_status: 'order_received',
        total_amount: total,
        delivery_charge: pricing?.base_delivery_charge || 0,
        document_url: docPath,
        payment_screenshot_url: screenshotPath,
      })
      if (orderErr) throw orderErr

      setOrderId(oid)
      setSuccess(true)

      const origin = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')
      const trackUrl = `${origin}/track?order=${oid}`

      // Capture details before state reset
      const customerName = form.name
      const customerPhone = form.phone

      // Send WhatsApp confirmation to customer
      const customerMsg = buildOrderConfirmationMessage(oid, customerName, origin, {
        paperSize: form.paper_size,
        printType: form.print_type,
        copies: form.copies,
        total,
        paymentMethod: form.payment_method,
      })
      const customerWaLink = buildWhatsAppLink(customerPhone, customerMsg)
      window.open(customerWaLink, '_blank')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      toast({ title: 'Order failed', description: msg, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    const origin = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')
    const trackUrl = `${origin}/track?order=${orderId}`
    const waMsg = buildOrderConfirmationMessage(orderId, 'there', origin, {
      paperSize: form.paper_size,
      printType: form.print_type,
      copies: form.copies,
      total,
      paymentMethod: form.payment_method,
    })
    const waLink = buildWhatsAppLink(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919072881446', waMsg)
    return (
      <Card className="text-center py-8">
        <CardContent>
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Order Placed!</h2>
          <p className="text-gray-500 mb-5">Your order has been received. A WhatsApp confirmation was sent to your number.</p>

          {/* Order ID */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
            <p className="text-xs text-gray-500 mb-1">Your Order ID</p>
            <p className="text-4xl font-bold text-blue-600 tracking-wider">{orderId}</p>
            <p className="text-xs text-gray-400 mt-1">Save this to track your order</p>
          </div>

          {/* Tracking Link */}
          <div className="bg-gray-50 border rounded-xl p-3 mb-5 text-left">
            <p className="text-xs text-gray-500 mb-1">Tracking Link</p>
            <div className="flex items-center gap-2">
              <code className="text-xs text-blue-600 flex-1 truncate">{trackUrl}</code>
              <button
                onClick={() => { navigator.clipboard.writeText(trackUrl); }}
                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-lg hover:bg-blue-200 shrink-0"
              >
                Copy
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="bg-green-600 hover:bg-green-700">
              <a href={waLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4 mr-2" /> Contact Support on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-50">
              <a href={trackUrl}>Track My Order</a>
            </Button>
            <Button variant="ghost" onClick={() => {
              setSuccess(false); setDocFile(null); setScreenshotFile(null)
              setForm({ name: '', phone: '', address: '', maps_link: '', paper_size: 'A4', print_type: 'bw', side_type: 'single', binding_type: 'none', copies: 1, payment_method: 'cod' })
            }}>
              New Order
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Document Upload */}
      <Card>
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><FileText className="h-5 w-5 text-blue-600" /> Upload Document</CardTitle></CardHeader>
        <CardContent>
          {!docFile ? (
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-200 rounded-xl p-10 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
              <Upload className="h-10 w-10 text-blue-400 mb-3" />
              <p className="font-medium text-gray-700">Click to upload document</p>
              <p className="text-sm text-gray-400 mt-1">PDF, DOC, DOCX, JPG, PNG — Max 50MB</p>
              <input type="file" accept={ACCEPTED} onChange={handleDoc} className="hidden" />
            </label>
          ) : (
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-200">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-green-600" />
                <div>
                  <p className="font-medium text-gray-800 text-sm">{docFile.name}</p>
                  <p className="text-xs text-gray-500">{(docFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <button type="button" onClick={() => setDocFile(null)} className="text-gray-400 hover:text-red-500">
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Print Options */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Print Options</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Paper Size</Label>
            <Select value={form.paper_size} onValueChange={v => set('paper_size', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="A4">A4</SelectItem>
                <SelectItem value="A3">A3</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Print Type</Label>
            <Select value={form.print_type} onValueChange={v => set('print_type', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="bw">Black & White</SelectItem>
                <SelectItem value="color">Color</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Sides</Label>
            <Select value={form.side_type} onValueChange={v => set('side_type', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single Side</SelectItem>
                <SelectItem value="double">Double Side</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Binding</Label>
            <Select value={form.binding_type} onValueChange={v => set('binding_type', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Binding</SelectItem>
                <SelectItem value="spiral">Spiral Binding</SelectItem>
                <SelectItem value="stapled">Stapled</SelectItem>
                <SelectItem value="booklet">Booklet Binding</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Copies</Label>
            <Input type="number" min={1} max={100} value={form.copies} onChange={e => set('copies', parseInt(e.target.value) || 1)} />
          </div>
        </CardContent>
      </Card>

      {/* Cost Breakdown */}
      {cost && pricing && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-4">
            <h3 className="font-semibold text-gray-700 mb-3">Cost Breakdown</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">Print Cost</span><span>{formatCurrency(cost.printCost)}</span></div>
              {cost.bindingCost > 0 && <div className="flex justify-between"><span className="text-gray-600">Binding</span><span>{formatCurrency(cost.bindingCost)}</span></div>}
              <div className="flex justify-between"><span className="text-gray-600">Delivery</span><span>{formatCurrency(pricing.base_delivery_charge)}</span></div>
              <div className="flex justify-between font-bold text-base border-t pt-2 mt-2"><span>Total</span><span className="text-blue-600">{formatCurrency(total)}</span></div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Customer Details */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Your Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input placeholder="Your name" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Phone Number *</Label>
              <Input placeholder="10-digit mobile number" value={form.phone} onChange={e => set('phone', e.target.value)} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Delivery Address *</Label>
            <Input placeholder="Full address with landmark" value={form.address} onChange={e => set('address', e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label>Google Maps Location Link <span className="text-red-500">*</span></Label>
            <Input
              placeholder="https://maps.app.goo.gl/... or https://maps.google.com/..."
              value={form.maps_link}
              onChange={e => set('maps_link', e.target.value)}
              required
            />
            {form.maps_link && !form.maps_link.startsWith('http') && (
              <p className="text-xs text-red-500">⚠️ Link must start with https://</p>
            )}
            {form.maps_link && form.maps_link.startsWith('http') && (
              <p className="text-xs text-green-600">✓ Location link added</p>
            )}
            <p className="text-xs text-gray-400">Open Google Maps → share your location → copy the link</p>
          </div>
        </CardContent>
      </Card>

      {/* Payment */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Payment Method</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {(['qr', 'cod'] as const).map(m => (
              <button key={m} type="button" onClick={() => set('payment_method', m)}
                className={`p-4 rounded-xl border-2 text-center transition-all ${form.payment_method === m ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'}`}>
                <p className="font-semibold text-gray-800">{m === 'qr' ? 'QR Payment' : 'Cash on Delivery'}</p>
                <p className="text-xs text-gray-500 mt-1">{m === 'qr' ? 'Pay via UPI/QR' : 'Pay when delivered'}</p>
              </button>
            ))}
          </div>

          {form.payment_method === 'qr' && (
            <div className="space-y-4">
              {qrUrl && (
                <div className="flex justify-center">
                  <div className="border rounded-xl p-4 bg-white">
                    <Image src={qrUrl} alt="Payment QR" width={200} height={200} className="rounded-lg" />
                    <p className="text-center text-sm text-gray-500 mt-2">Scan to pay</p>
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                <Label>Upload Payment Screenshot *</Label>
                {!screenshotFile ? (
                  <label className="flex items-center gap-3 border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-colors">
                    <Upload className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-500">Click to upload screenshot</span>
                    <input type="file" accept="image/*" onChange={e => setScreenshotFile(e.target.files?.[0] || null)} className="hidden" />
                  </label>
                ) : (
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-200">
                    <span className="text-sm text-gray-700">{screenshotFile.name}</span>
                    <button type="button" onClick={() => setScreenshotFile(null)}><X className="h-4 w-4 text-gray-400 hover:text-red-500" /></button>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full text-base" disabled={loading}>
        {loading ? <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Placing Order...</> : 'Place Order'}
      </Button>
    </form>
  )
}
