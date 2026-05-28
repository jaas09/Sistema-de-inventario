// D:\proyecto danis\supermarket-app2\app\(dashboard)\enviar\historial\page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Eye, Calendar, Building2, Package } from 'lucide-react';

interface Envio {
  id: string;
  numero_documento: string;
  numero_entrega_dia: number;
  fecha_emision: string;
  fecha_real_entrega: string | null;
  estado: string;
  almacen_origen: { nombre: string };
  almacen_destino: { nombre: string };
  total_productos: number;
  total_unidades: number;
}

export default function EnvioHistorialPage() {
  const router = useRouter();
  const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => { cargarEnvios(); }, []);

  const cargarEnvios = async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    if (data.user) {
      const { data: enviosData } = await supabase
        .from('documentos_entrega')
        .select('id, numero_documento, numero_entrega_dia, fecha_emision, fecha_real_entrega, estado, almacen_origen:almacenes!almacen_origen_id(nombre), almacen_destino:almacenes!almacen_destino_id(nombre)')
        .eq('tenant_id', data.user.tenant_id)
        .order('fecha_emision', { ascending: false });

      const enviosConTotales = [];
      for (const env of enviosData || []) {
        const { count: totalProductos } = await supabase.from('documentos_entrega_detalles').select('*', { count: 'exact', head: true }).eq('documento_entrega_id', env.id);
        const { data: detalles } = await supabase.from('documentos_entrega_detalles').select('cantidad_enviada').eq('documento_entrega_id', env.id);
        const totalUnidades = detalles?.reduce((sum, d) => sum + (d.cantidad_enviada || 0), 0) || 0;
        enviosConTotales.push({ ...env, total_productos: totalProductos || 0, total_unidades: totalUnidades });
      }
      setEnvios(enviosConTotales);
    }
    setCargando(false);
  };

  const getEstadoBadge = (estado: string) => {
    switch(estado) {
      case 'confirmado': return <Badge className="bg-blue-100 text-blue-800">Confirmado</Badge>;
      case 'en_transito': return <Badge className="bg-orange-100 text-orange-800">En Tránsito</Badge>;
      case 'entregado': return <Badge className="bg-green-100 text-green-800">Entregado</Badge>;
      default: return <Badge>{estado}</Badge>;
    }
  };

  const filtered = envios.filter(e => e.numero_documento.toLowerCase().includes(busqueda.toLowerCase()));

  if (cargando) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6 p-6">
      <div><h1 className="text-3xl font-bold tracking-tight">📋 Historial de Envíos</h1><p className="text-muted-foreground mt-1">Todos los envíos realizados</p></div>
      <Card><CardContent className="pt-6"><div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Buscar por número de documento..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="pl-10" /></div></CardContent></Card>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((envio) => (
          <Card key={envio.id} className="hover:shadow-lg transition-shadow">
            <CardHeader><CardTitle className="text-lg">{envio.numero_documento}</CardTitle>{getEstadoBadge(envio.estado)}</CardHeader>
            <CardContent className="space-y-3">
              <div><p className="text-sm text-muted-foreground">Desde:</p><p className="font-medium">{envio.almacen_origen?.nombre}</p></div>
              <div><p className="text-sm text-muted-foreground">Hacia:</p><p className="font-medium">{envio.almacen_destino?.nombre}</p></div>
              <div><p className="text-sm text-muted-foreground">Fecha:</p><p className="font-medium">{new Date(envio.fecha_emision).toLocaleDateString('es-ES')}</p></div>
              <div className="flex justify-between text-sm"><span>📦 {envio.total_productos} productos</span><span>📊 {envio.total_unidades} unidades</span></div>
              <Button variant="outline" className="w-full" onClick={() => router.push(`/enviar/${envio.id}`)}><Eye className="w-4 h-4 mr-2" />Ver Detalle</Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <Card className="bg-gray-50"><CardContent className="py-8 text-center text-muted-foreground"><Package className="w-12 h-12 mx-auto mb-2 opacity-50" /><p>No hay envíos registrados</p></CardContent></Card>}
    </div>
  );
}