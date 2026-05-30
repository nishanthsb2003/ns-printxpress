import { Suspense } from 'react'
import Navbar from '@/components/shared/navbar'
import Footer from '@/components/shared/footer'
import TrackForm from './track-form'

export const metadata = { title: 'Track Order — NS PrintXpress' }
export const dynamic = 'force-dynamic'

export default function TrackPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-10 px-4 bg-gray-50">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Track Your Order</h1>
          <p className="text-gray-500 mb-8">Enter your Order ID or Phone Number to track your order.</p>
          <Suspense fallback={<div className="text-center py-8 text-gray-400">Loading...</div>}>
            <TrackForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}
