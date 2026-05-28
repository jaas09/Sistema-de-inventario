// D:\proyecto danis\supermarket-app2\app\(dashboard)\sucursal\recibir\page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clock, CheckCircle2, Search, Eye, PackageCheck, Building2, Calendar } from 'lucide-react';

interface Entrega {
  id: string;
  numero_documento: string;
  numero_entrega_dia: number;
  fecha_emision: string;
  estado: string;
  almacen_origen: { nombre: string };
  preparado_por: { nombre: string; apellido: string } | null;
  total_productos: number;
  total_unidades: number;
}

export default function SucursalRecibirPage() {
  const router = useRouter();
  const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const [user, setUser] = useState<any>(null);
  const [entregasPendientes, setEntregasPendientes] = useState<Entrega[]>([]);
  const [entregasRecibidas, setEntregasRecibidas] = useState<Entrega[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => { cargarDatos(); }, []);

  const cargarDatos = async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    setUser(data.user);
    if (data.user) {
      const { data: almacenData } = await supabase.from('almacenes').select('id').eq('tenant_id', data.user.tenant_id).eq('responsable_id', data.user.id).maybeSingle();
      if (almacenData) {
        const { data: pendientes } = await supabase.from('documentos_entrega').select('id, numero_documento, numero_entrega_dia, fecha_emision, estado, almacen_origen:almacenes!almacen_origen_id(nombre), preparado_por:usuarios!preparado_por(nombre, apellido)').eq('almacen_destino_id', almacenData.id).in('estado', ['confirmado', 'en_transito']).order('fecha_emision', { ascending: false });
        const { data: recibidas } = await supabase.from('documentos_entrega').select('id, numero_documento, numero_entrega_dia, fecha_emision, estado, almacen_origen:almacenes!almacen_origen_id(nombre), preparado_por:usuarios!preparado_por(nombre, apellido)').eq('almacen_destino_id', almacenData.id).eq('estado', 'entregado').order('fecha_emision', { ascending: false }).limit(20);
        
        const procesarEntregas = async (entregas: any[]) => {
          const result = [];
          for (const ent of entregas || []) {
            const { count: totalProductos } = await supabase.from('documentos_entrega_detalles').select('*', { count: 'exact', head: true }).eq('documento_entrega_id', ent.id);
            const { data: detalles } = await supabase.from('documentos_entrega_detalles').select('cantidad_enviada').eq('documento_entrega_id', ent.id);
            const totalUnidades = detalles?.reduce((sum, d) => sum + (d.cantidad_enviada || 0), 0) || 0;
            result.push({ ...ent, total_productos: totalProductos || 0, total_unidades: totalUnidades });
          }
          return result;
        };
        setEntregasPendientes(await procesarEntregas(pendientes || []));
        setEntregasRecibidas(await procesarEntregas(recibidas || []));
      }
    }
    setCargando(false);
  };

  const filtrar = (entregas: Entrega[]) => entregas.filter(e => e.numero_documento.toLowerCase().includes(busqueda.toLowerCase()));

  if (cargando) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6 p-6">
      <div><h1 className="text-3xl font-bold tracking-tight">📋 Recepción de Productos</h1><p className="text-muted-foreground mt-1">Confirma la recepción de productos enviados a tu sucursal</p></div>
      <Card><CardContent className="pt-6"><div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Buscar por número de documento..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="pl-10" /></div></CardContent></Card>
      <Tabs defaultValue="pendientes"><TabsList className="grid w-full grid-cols-2"><TabsTrigger value="pendientes"><Clock className="w-4 h-4 mr-2" />Pendientes ({entregasPendientes.length})</TabsTrigger><TabsTrigger value="recibidas"><CheckCircle2 className="w-4 h-4 mr-2" />Recibidas ({entregasRecibidas.length})</TabsTrigger></TabsList>
        <TabsContent value="pendientes"><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrar(entregasPendientes).map((e) => (<Card key={e.id}><CardHeader><CardTitle className="text-lg">{e.numero_documento}</CardTitle><Badge variant="outline">#{e.numero_entrega_dia}</Badge></CardHeader><CardContent><div><p className="text-sm text-muted-foreground">Desde:</p><p className="font-medium">{e.almacen_origen?.nombre}</p></div><div><p className="text-sm text-muted-foreground">Fecha:</p><p className="font-medium">{new Date(e.fecha_emision).toLocaleDateString('es-ES')}</p></div><div className="flex justify-between"><span>📦 {e.total_productos} productos</span><span>📊 {e.total_unidades} unidades</span></div><Button className="w-full mt-3 bg-green-600" onClick={() => router.push(`/sucursal/recibir/${e.id}`)}><PackageCheck className="w-4 h-4 mr-2" />Confirmar Recepción</Button></CardContent></Card>))}
          {entregasPendientes.length === 0 && <Card><CardContent className="py-8 text-center"><CheckCircle2 className="w-12 h-12 mx-auto text-green-500 mb-2" /><p>No hay entregas pendientes</p></CardContent></Card>}
        </div></TabsContent>
        <TabsContent value="recibidas"><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrar(entregasRecibidas).map((e) => (<Card key={e.id} className="bg-gray-50"><CardHeader><CardTitle className="text-lg">{e.numero_documento}</CardTitle><Badge className="bg-green-100 text-green-800">Recibido</Badge></CardHeader><CardContent><div><p className="text-sm text-muted-foreground">Desde:</p><p className="font-medium">{e.almacen_origen?.nombre}</p></div><div className="flex justify-between"><span>📦 {e.total_productos} productos</span><span>📊 {e.total_unidades} unidades</span></div><Button variant="outline" className="w-full mt-3" onClick={() => router.push(`/sucursal/recibir/${e.id}?view=only`)}><Eye className="w-4 h-4 mr-2" />Ver Detalle</Button></CardContent></Card>))}
        </div></TabsContent>
      </Tabs>
    </div>
  );
}