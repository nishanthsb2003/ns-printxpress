'use client'
import { useState } from 'react'
import { Plus, Trash2, Loader2, UserCheck, UserX, ExternalLink, Copy, Eye, EyeOff, Mail, Phone, User, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import type { DeliveryUser } from '@/types'

export default function DeliveryUsersClient({ users: initial }: { users: DeliveryUser[] }) {
  const supabase = createClient()
  const { toast } = useToast()
  const [users, setUsers] = useState(initial)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const dashboardUrl = typeof window !== 'undefined' ? `${window.location.origin}/delivery/login` : '/delivery/login'

  function copyLink() {
    navigator.clipboard.writeText(dashboardUrl)
    toast({ title: 'Copied', description: 'Delivery login link copied' })
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
    if (!form.phone.trim()) e.phone = 'Phone is required'
    else if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter valid phone number'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Minimum 6 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)

    try {
      const res = await fetch('/api/create-delivery-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast({ title: 'Failed to create staff', description: data.error, variant: 'destructive' })
        setLoading(false)
        return
      }

      setUsers(prev => [data.user, ...prev])
      setOpen(false)
      setForm({ name: '', email: '', phone: '', password: '', confirm: '' })
      setErrors({})
      toast({
        title: '✅ Staff Created',
        description: `${form.name} can now log in at /delivery/login`,
      })
    } catch {
      toast({ title: 'Error', description: 'Something went wrong. Try again.', variant: 'destructive' })
    }
    setLoading(false)
  }

  async function toggleActive(user: DeliveryUser) {
    const { error } = await supabase.from('delivery_users').update({ is_active: !user.is_active }).eq('id', user.id)
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return }
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_active: !u.is_active } : u))
    toast({ title: user.is_active ? 'Deactivated' : 'Activated', description: `${user.name} is now ${user.is_active ? 'inactive' : 'active'}` })
  }

  async function deleteUser(user: DeliveryUser) {
    if (!confirm(`Delete ${user.name}? They will lose dashboard access.`)) return
    const { error } = await supabase.from('delivery_users').delete().eq('id', user.id)
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return }
    setUsers(prev => prev.filter(u => u.id !== user.id))
    toast({ title: 'Deleted', description: `${user.name} removed` })
  }

  function set(key: string, val: string) {
    setForm(f => ({ ...f, [key]: val }))
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }))
  }

  return (
    <div className="pt-14 md:pt-0">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Delivery Staff ({users.length})</h1>
        <Button onClick={() => setOpen(true)} className="bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4 mr-2" /> Add Staff
        </Button>
      </div>

      {/* Dashboard Link */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
        <p className="text-sm font-semibold text-green-800 mb-1">📱 Delivery Staff Login Link</p>
        <p className="text-xs text-green-600 mb-3">Share this with delivery staff to access their dashboard.</p>
        <div className="flex items-center gap-2">
          <code className="flex-1 text-xs bg-white border border-green-200 rounded-lg px-3 py-2 text-green-700 truncate">
            {dashboardUrl}
          </code>
          <Button size="sm" variant="outline" onClick={copyLink} className="shrink-0 border-green-300">
            <Copy className="h-4 w-4 mr-1" /> Copy
          </Button>
          <Button size="sm" asChild className="shrink-0 bg-green-600 hover:bg-green-700">
            <a href="/delivery/login" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-1" /> Open
            </a>
          </Button>
        </div>
      </div>

      {/* Staff List */}
      <div className="space-y-3">
        {users.map(u => (
          <Card key={u.id} className={`transition-opacity ${!u.is_active ? 'opacity-60' : ''}`}>
            <CardContent className="pt-4 pb-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${u.is_active ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <User className={`h-5 w-5 ${u.is_active ? 'text-green-600' : 'text-gray-400'}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-800">{u.name}</p>
                      <Badge variant={u.is_active ? 'success' : 'outline'}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                      <Mail className="h-3.5 w-3.5" /> {u.email}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Phone className="h-3.5 w-3.5" /> {u.phone}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Added {new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleActive(u)}
                    title={u.is_active ? 'Deactivate' : 'Activate'}
                    className={u.is_active ? 'text-orange-500 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}
                  >
                    {u.is_active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-500 hover:bg-red-50"
                    onClick={() => deleteUser(u)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {!users.length && (
          <div className="text-center py-16 bg-white rounded-xl border">
            <User className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No delivery staff yet</p>
            <p className="text-gray-400 text-sm mt-1">Click "Add Staff" to create the first one</p>
          </div>
        )}
      </div>

      {/* Add Staff Dialog */}
      <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setForm({ name: '', email: '', phone: '', password: '', confirm: '' }); setErrors({}) } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-green-600" /> Add Delivery Staff
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 mt-2">
            {/* Name */}
            <div className="space-y-1.5">
              <Label className="font-medium">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="e.g. Ravi Kumar"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  className={`pl-9 ${errors.name ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label className="font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="email"
                  placeholder="ravi@example.com"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                  className={`pl-9 ${errors.email ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label className="font-medium">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                  className={`pl-9 ${errors.phone ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label className="font-medium">Login Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  className={`pl-9 pr-10 ${errors.password ? 'border-red-400' : ''}`}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <Label className="font-medium">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={form.confirm}
                  onChange={e => set('confirm', e.target.value)}
                  className={`pl-9 pr-10 ${errors.confirm ? 'border-red-400' : ''}`}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirm && <p className="text-xs text-red-500">{errors.confirm}</p>}
            </div>

            {/* Info box */}
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700 flex gap-2">
              <span className="text-base">ℹ️</span>
              <span>This creates their login account instantly. Share the email + password with the staff member so they can log in at <strong>/delivery/login</strong>.</span>
            </div>

            <Button type="submit" className="w-full h-11 bg-green-600 hover:bg-green-700 font-semibold" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating Account...</> : 'Create Staff Account'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
