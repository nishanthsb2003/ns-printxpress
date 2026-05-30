import Link from 'next/link'
import { Upload, Printer, Truck, Phone, MessageCircle, Search, ArrowRight, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Navbar from '@/components/shared/navbar'
import Footer from '@/components/shared/footer'

const steps = [
  { icon: Upload, title: 'Upload Documents', desc: 'PDF, DOC, DOCX, JPG, PNG — Max 50MB', color: 'bg-blue-100 text-blue-600' },
  { icon: Printer, title: 'Select Print Type', desc: 'A4/A3, Color/B&W, Binding options', color: 'bg-green-100 text-green-600' },
  { icon: CheckCircle, title: 'Pay Online / COD', desc: 'QR payment or Cash on Delivery', color: 'bg-purple-100 text-purple-600' },
  { icon: Truck, title: 'Get Delivered', desc: 'Fast delivery to your doorstep', color: 'bg-orange-100 text-orange-600' },
]

const features = [
  'A4 & A3 Printing',
  'Color & Black/White',
  'Spiral & Booklet Binding',
  'Same Day Delivery',
  'QR & COD Payment',
  'Real-time Tracking',
  'PDF, DOC, DOCX, JPG, PNG',
  'Max 50MB File Upload',
]

export default function HomePage() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919072881446'
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-green-600 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <Printer className="h-4 w-4" /> Fast & Reliable Printing Service
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
            Upload → Print → <span className="text-green-300">Delivered</span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Professional document printing delivered to your doorstep. No login required — just upload and order.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-blue-700 hover:bg-blue-50 font-semibold text-base">
              <Link href="/order">
                <Upload className="h-5 w-5 mr-2" /> Order Now
              </Link>
            </Button>
            <Button asChild size="lg" className="bg-white/15 border-2 border-white text-white hover:bg-white/25 font-semibold text-base backdrop-blur-sm">
              <Link href="/track">
                <Search className="h-5 w-5 mr-2" /> Track Order
              </Link>
            </Button>
            <Button asChild size="lg" className="bg-white/15 border-2 border-white text-white hover:bg-white/25 font-semibold text-base backdrop-blur-sm">
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-5 w-5 mr-2" /> WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-3">How It Works</h2>
          <p className="text-center text-gray-500 mb-10">Simple 4-step process to get your documents printed</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <Card key={i} className="text-center hover:shadow-md transition-shadow">
                <CardContent className="pt-8 pb-6">
                  <div className={`inline-flex p-4 rounded-full ${step.color} mb-4`}>
                    <step.icon className="h-7 w-7" />
                  </div>
                  <div className="text-xs font-bold text-gray-400 mb-1">STEP {i + 1}</div>
                  <h3 className="font-semibold text-gray-800 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500">{step.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-3">What We Offer</h2>
          <p className="text-center text-gray-500 mb-10">Everything you need for professional document printing</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-xl border bg-white hover:border-blue-200 hover:bg-blue-50 transition-colors">
                <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                <span className="text-sm font-medium text-gray-700">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-600 to-green-600 text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Print?</h2>
          <p className="text-blue-100 mb-8">Place your order now and get it delivered today.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-blue-700 hover:bg-blue-50 font-semibold">
              <Link href="/order">
                Place Order <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
            <Button asChild size="lg" className="bg-white/15 border-2 border-white text-white hover:bg-white/25 font-semibold">
              <Link href="/contact">
                <Phone className="h-5 w-5 mr-2" /> Contact Support
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
