// app/(dashboard)/layout.tsx
import { Sidebar } from '@/components/layout/Sidebar'
import { Analytics } from '@vercel/analytics/next'

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 bg-gray-50 overflow-auto">
        {children}
      </main>
      {process.env.NODE_ENV === 'production' && <Analytics />}
    </div>
  )
}