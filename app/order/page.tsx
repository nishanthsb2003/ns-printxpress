import Navbar from '@/components/shared/navbar'
import Footer from '@/components/shared/footer'
import OrderForm from './order-form'

export const metadata = { title: 'Place Order — NS PrintXpress' }
export const dynamic = 'force-dynamic'

export default function OrderPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-10 px-4 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Place Your Order</h1>
          <p className="text-gray-500 mb-8">Upload your document and select print options. No login required.</p>
          <OrderForm />
        </div>
      </main>
      <Footer />
    </div>
  )
}
