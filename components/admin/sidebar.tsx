'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, ShoppingBag, DollarSign, QrCode, Settings, Users, Truck, LogOut, Printer, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const links = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/pricing', label: 'Pricing', icon: DollarSign },
  { href: '/admin/qr', label: 'QR Code', icon: QrCode },
  { href: '/admin/delivery-users', label: 'Delivery Staff', icon: Truck },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  const NavLinks = () => (
    <>
      {links.map(l => (
        <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
          className={cn('flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
            pathname === l.href ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900')}>
          <l.icon className="h-5 w-5" />
          {l.label}
        </Link>
      ))}
    </>
  )

  return (
    <>
      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-blue-600">
          <Printer className="h-5 w-5" /> Admin Panel
        </div>
        <button onClick={() => setOpen(!open)}>{open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
      </div>
      {open && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setOpen(false)}>
          <div className="bg-white w-64 h-full p-4 space-y-1" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 font-bold text-blue-600 px-4 py-3 mb-2">
              <Printer className="h-5 w-5" /> NS PrintXpress
            </div>
            <NavLinks />
            <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full mt-4">
              <LogOut className="h-5 w-5" /> Logout
            </button>
          </div>
        </div>
      )}
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r p-4 space-y-1">
        <div className="flex items-center gap-2 font-bold text-blue-600 px-4 py-3 mb-4">
          <Printer className="h-5 w-5" /> NS PrintXpress
        </div>
        <NavLinks />
        <div className="flex-1" />
        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full">
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </aside>
    </>
  )
}
