import Link from 'next/link'
import { Printer, Phone, MessageCircle } from 'lucide-react'

export default function Footer() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919072881446'
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 mt-16">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-lg mb-3">
            <Printer className="h-5 w-5 text-blue-400" />
            NS PrintXpress
          </div>
          <p className="text-sm text-gray-400">Upload → Print → Delivered to your doorstep.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/order" className="hover:text-white transition-colors">Place Order</Link></li>
            <li><Link href="/track" className="hover:text-white transition-colors">Track Order</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Contact</h4>
          <div className="space-y-2 text-sm">
            <a href="tel:+919072881446" className="flex items-center gap-2 hover:text-white transition-colors">
              <Phone className="h-4 w-4" /> +91 90728 81446
            </a>
            <a href={`https://wa.me/919072881446`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors">
              <MessageCircle className="h-4 w-4" /> WhatsApp Chat
            </a>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 mt-8 pt-6 border-t border-gray-800 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} NS PrintXpress. All rights reserved.
      </div>
    </footer>
  )
}
