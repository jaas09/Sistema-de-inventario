// app/(dashboard)/layout.tsx
import { Analytics } from '@vercel/analytics/next';
import { Sidebar } from '@/components/layout/Sidebar';
 
export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 bg-gray-50 overflow-auto">
        {children}
      </main>
      {process.env.NODE_ENV === 'production' && <Analytics />}
    </div>
  );
}