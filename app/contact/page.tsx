import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/shared/navbar'
import Footer from '@/components/shared/footer'
import { Phone, MessageCircle, Clock, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export const metadata = { title: 'Contact — NS PrintXpress' }

export default async function ContactPage() {
  const supabase = createClient()
  const { data: settings } = await supabase.from('app_settings').select('key, value')

  const get = (key: string) => settings?.find(s => s.key === key)?.value || ''
  const phone = get('support_phone') || '9072881446'
  const wa = get('whatsapp_number') || '919072881446'
  const hours = get('business_hours') || 'Mon-Sat: 9AM - 8PM'

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-10 px-4 bg-gray-50">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Contact Support</h1>
          <p className="text-gray-500 mb-8">We&apos;re here to help. Reach us via call or WhatsApp.</p>

          <div className="grid gap-4">
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 rounded-full p-3">
                    <Phone className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">Call Us</p>
                    <p className="text-gray-500 text-sm">+91 {phone}</p>
                  </div>
                  <Button asChild>
                    <a href={`tel:+91${phone}`}>Call Now</a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 rounded-full p-3">
                    <MessageCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">WhatsApp Chat</p>
                    <p className="text-gray-500 text-sm">Quick support via WhatsApp</p>
                  </div>
                  <Button asChild className="bg-green-600 hover:bg-green-700">
                    <a href={`https://wa.me/${wa}?text=Hello, I need help with my order.`} target="_blank" rel="noopener noreferrer">
                      Chat Now
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-orange-100 rounded-full p-3">
                    <Clock className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Business Hours</p>
                    <p className="text-gray-500 text-sm">{hours}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6 text-center">
                <MapPin className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                <p className="font-semibold text-gray-800 mb-1">NS PrintXpress</p>
                <p className="text-sm text-gray-500">Professional Printing & Delivery Service</p>
                <p className="text-sm text-gray-500 mt-1">Fast • Reliable • Affordable</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
