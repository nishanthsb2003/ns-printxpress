import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminSidebar from '@/components/admin/sidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Allow login page without auth
  return (
    <div className="min-h-screen bg-gray-50">
      {user ? (
        <div className="flex">
          <AdminSidebar />
          <main className="flex-1 md:ml-64 p-6">{children}</main>
        </div>
      ) : (
        children
      )}
    </div>
  )
}
