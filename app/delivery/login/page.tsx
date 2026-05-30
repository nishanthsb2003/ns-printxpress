import DeliveryLoginForm from './login-form'
import { Truck, Printer } from 'lucide-react'

export const metadata = { title: 'Delivery Login — NS PrintXpress' }

export default function DeliveryLoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl mb-4 shadow-lg">
            <Truck className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-white">Delivery Portal</h1>
          <p className="text-green-200 text-sm mt-1 flex items-center justify-center gap-1">
            <Printer className="h-4 w-4" /> NS PrintXpress
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-1">Welcome back</h2>
          <p className="text-gray-500 text-sm mb-6">Sign in to view your assigned deliveries</p>
          <DeliveryLoginForm />
        </div>

        <p className="text-center text-green-200 text-xs mt-6">
          Only authorized delivery staff can access this portal
        </p>
      </div>
    </div>
  )
}
