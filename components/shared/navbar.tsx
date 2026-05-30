'use client'
import Link from 'next/link'
import { Printer, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
          <Printer className="h-6 w-6" />
          NS PrintXpress
        </Link>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/order" className="text-gray-600 hover:text-blue-600 transition-colors">Order Now</Link>
          <Link href="/track" className="text-gray-600 hover:text-blue-600 transition-colors">Track Order</Link>
          <Link href="/contact" className="text-gray-600 hover:text-blue-600 transition-colors">Contact</Link>
          <Button asChild size="sm">
            <Link href="/order">Place Order</Link>
          </Button>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t bg-white px-4 py-4 flex flex-col gap-4 text-sm font-medium">
          <Link href="/order" onClick={() => setOpen(false)} className="text-gray-700 hover:text-blue-600">Order Now</Link>
          <Link href="/track" onClick={() => setOpen(false)} className="text-gray-700 hover:text-blue-600">Track Order</Link>
          <Link href="/contact" onClick={() => setOpen(false)} className="text-gray-700 hover:text-blue-600">Contact</Link>
          <Button asChild size="sm" className="w-full">
            <Link href="/order" onClick={() => setOpen(false)}>Place Order</Link>
          </Button>
        </div>
      )}
    </nav>
  )
}
