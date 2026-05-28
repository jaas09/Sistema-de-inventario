// app/ventas/caja/page.tsx
'use client';

import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

export default function VentasCajaPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Caja de Ventas</h1>
      <p className="text-muted-foreground">
        Bienvenido, {user?.nombre}. Esta es tu estación de ventas.
      </p>
      {/* Aquí va tu interfaz de caja */}
    </div>
  );
}