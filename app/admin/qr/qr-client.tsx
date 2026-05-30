'use client'
import { useState } from 'react'
import { Upload, Loader2, QrCode, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import Image from 'next/image'

export default function QRClient({ currentUrl }: { currentUrl: string }) {
  const supabase = createClient()
  const { toast } = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState(currentUrl)
  const [loading, setLoading] = useState(false)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function handleUpload() {
    if (!file) return
    setLoading(true)
    try {
      const path = `qr-${Date.now()}.${file.name.split('.').pop()}`
      const { error: upErr } = await supabase.storage.from('qr-codes').upload(path, file, { upsert: true })
      if (upErr) throw upErr

      const { data: { publicUrl } } = supabase.storage.from('qr-codes').getPublicUrl(path)
      const { error: dbErr } = await supabase.from('app_settings').update({ value: publicUrl, updated_at: new Date().toISOString() }).eq('key', 'qr_image_url')
      if (dbErr) throw dbErr

      setPreview(publicUrl)
      setFile(null)
      toast({ title: 'QR Updated', description: 'QR code uploaded successfully' })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      toast({ title: 'Upload failed', description: msg, variant: 'destructive' })
    }
    setLoading(false)
  }

  return (
    <div className="pt-14 md:pt-0 max-w-md">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">QR Code Management</h1>
      <Card>
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><QrCode className="h-5 w-5 text-blue-600" /> Payment QR Code</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {preview ? (
            <div className="relative">
              <div className="flex justify-center border rounded-xl p-4 bg-gray-50">
                <Image src={preview} alt="QR Code" width={220} height={220} className="rounded-lg" />
              </div>
              {file && (
                <button onClick={() => { setFile(null); setPreview(currentUrl) }} className="absolute top-2 right-2 bg-white rounded-full p-1 shadow">
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-10 text-gray-400">
              <QrCode className="h-12 w-12 mb-2" />
              <p className="text-sm">No QR code uploaded</p>
            </div>
          )}

          <label className="flex items-center gap-3 border-2 border-dashed border-blue-200 rounded-xl p-4 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
            <Upload className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-gray-600">{file ? file.name : 'Click to select new QR image'}</span>
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>

          {file && (
            <Button className="w-full" onClick={handleUpload} disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Uploading...</> : 'Upload QR Code'}
            </Button>
          )}
          <p className="text-xs text-gray-400 text-center">This QR will be shown to customers during checkout</p>
        </CardContent>
      </Card>
    </div>
  )
}
