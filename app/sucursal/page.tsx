// app/(dashboard)/sucursal/recibir/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { createBrowserClient } from '@supabase/ssr';
import { 
  PackageCheck, 
  Clock, 
  CheckCircle2, 
  Search,
  Eye,
  AlertTriangle,
  Calendar,
  Truck,
  Building2
} from 'lucide-react';

interface EntregaPendiente {
  id: string;
  numero_documento: string;
  numero_entrega_dia: number;
  fecha_emision: string;
  fecha_programada: string | null;
  almacen_origen: { nombre: string };
  preparado_por: { nombre: string; apellido: string } | null;
  observaciones: string;
  total_productos: number;
  total_unidades: number;
}

export default function SucursalRecibirPage() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [user, setUser] = useState<any>(null);
  const [sucursal, setSucursal] = useState<any>(null);
  const [entregasPendientes, setEntregasPendientes] = useState<EntregaPendiente[]>([]);
  const [entregasRecibidas, setEntregasRecibidas] = useState<EntregaPendiente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      const data = await res.json();
      setUser(data.user);

      if (!data.user) return;

      // Obtener sucursal del gerente
      const { data: sucursalData } = await supabase
        .from('sucursales')
        .select('id, nombre, direccion')
        .eq('tenant_id', data.user.tenant_id)
        .eq('gerente_id', data.user.id)
        .maybeSingle();

      if (sucursalData) {
        setSucursal(sucursalData);

        // Obtener el almacén de la sucursal
        const { data: almacenData } = await supabase
          .from('almacenes')
          .select('id')
          .eq('tenant_id', data.user.tenant_id)
          .eq('nombre', sucursalData.nombre)
          .maybeSingle();

        if (almacenData) {
          // Obtener entregas pendientes
          const { data: pendientes } = await supabase
            .from('documentos_entrega')
            .select(`
              id,
              numero_documento,
              numero_entrega_dia,
              fecha_emision,
              fecha_programada,
              observaciones,
              almacen_origen:almacenes!almacen_origen_id(nombre),
              preparado_por:usuarios!preparado_por(nombre, apellido)
            `)
            .eq('almacen_destino_id', almacenData.id)
            .in('estado', ['confirmado', 'en_transito'])
            .order('fecha_emision', { ascending: false });

          // Obtener entregas ya recibidas
          const { data: recibidas } = await supabase
            .from('documentos_entrega')
            .select(`
              id,
              numero_documento,
              numero_entrega_dia,
              fecha_emision,
              fecha_real_entrega,
              almacen_origen:almacenes!almacen_origen_id(nombre),
              preparado_por:usuarios!preparado_por(nombre, apellido)
            `)
            .eq('almacen_destino_id', almacenData.id)
            .eq('estado', 'entregado')
            .order('fecha_real_entrega', { ascending: false })
            .limit(20);

          // Contar productos por entrega
          const entregasConTotales = async (entregas: any[]) => {
            const result = [];
            for (const entrega of entregas) {
              const { count: totalProductos } = await supabase
                .from('documentos_entrega_detalles')
                .select('*', { count: 'exact', head: true })
                .eq('documento_entrega_id', entrega.id);

              const { data: detalles } = await supabase
                .from('documentos_entrega_detalles')
                .select('cantidad_enviada')
                .eq('documento_entrega_id', entrega.id);

              const totalUnidades = detalles?.reduce((sum, d) => sum + (d.cantidad_enviada || 0), 0) || 0;

              result.push({
                ...entrega,
                total_productos: totalProductos || 0,
                total_unidades: totalUnidades
              });
            }
            return result;
          };

          setEntregasPendientes(await entregasConTotales(pendientes || []));
          setEntregasRecibidas(await entregasConTotales(recibidas || []));
        }
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setCargando(false);
    }
  };

  const filtrarEntregas = (entregas: EntregaPendiente[]) => {
    if (!busqueda) return entregas;
    return entregas.filter(e => 
      e.numero_documento.toLowerCase().includes(busqueda.toLowerCase()) ||
      e.almacen_origen?.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );
  };

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!sucursal) {
    return (
      <div className="flex justify-center items-center h-64">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No tienes una sucursal asignada</h2>
            <p className="text-muted-foreground">
              Contacta al administrador para asignarte una sucursal.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">📋 Recepción de Productos</h1>
        <p className="text-muted-foreground mt-1">
          Sucursal: {sucursal.nombre} • {sucursal.direccion}
        </p>
      </div>

      {/* Buscador */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar por número de documento o sucursal de origen..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="pendientes" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pendientes" className="flex gap-2">
            <Clock className="w-4 h-4" />
            Pendientes ({entregasPendientes.length})
          </TabsTrigger>
          <TabsTrigger value="recibidas" className="flex gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Recibidas ({entregasRecibidas.length})
          </TabsTrigger>
        </TabsList>

        {/* Entregas Pendientes */}
        <TabsContent value="pendientes">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtrarEntregas(entregasPendientes).map((entrega) => (
              <Card key={entrega.id} className="hover:shadow-lg transition-shadow border-orange-200">
                <CardHeader className="bg-orange-50">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">
                      {entrega.numero_documento}
                    </CardTitle>
                    <Badge variant="outline" className="bg-orange-100">
                      #{entrega.numero_entrega_dia}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                  <div className="flex items-start gap-2">
                    <Building2 className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Desde:</p>
                      <p className="font-medium">{entrega.almacen_origen?.nombre || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Fecha de envío:</p>
                      <p className="font-medium">
                        {new Date(entrega.fecha_emision).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Truck className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Preparado por:</p>
                      <p className="font-medium">
                        {entrega.preparado_por ? 
                          `${entrega.preparado_por.nombre} ${entrega.preparado_por.apellido}` : 
                          'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-sm">📦 {entrega.total_productos} productos</span>
                    <span className="text-sm">📊 {entrega.total_unidades} unidades</span>
                  </div>

                  {entrega.observaciones && (
                    <p className="text-sm text-muted-foreground bg-gray-50 p-2 rounded">
                      📝 {entrega.observaciones}
                    </p>
                  )}

                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700 mt-2"
                    onClick={() => router.push(`/sucursal/recibir/${entrega.id}`)}
                  >
                    <PackageCheck className="w-4 h-4 mr-2" />
                    Confirmar Recepción
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {entregasPendientes.length === 0 && (
            <Card className="bg-gray-50">
              <CardContent className="py-8 text-center text-muted-foreground">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-green-500" />
                <p>No hay entregas pendientes</p>
                <p className="text-sm">Todas las entregas han sido recibidas</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Entregas Recibidas */}
        <TabsContent value="recibidas">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtrarEntregas(entregasRecibidas).map((entrega) => (
              <Card key={entrega.id} className="bg-gray-50">
                <CardHeader>
                  <CardTitle className="text-lg">
                    {entrega.numero_documento}
                  </CardTitle>
                  <Badge variant="secondary" className="w-fit bg-green-100 text-green-800">
                    Recibido
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Desde:</p>
                    <p className="font-medium">{entrega.almacen_origen?.nombre || 'N/A'}</p>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-sm">📦 {entrega.total_productos} productos</span>
                    <span className="text-sm">📊 {entrega.total_unidades} unidades</span>
                  </div>
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={() => router.push(`/sucursal/recibir/${entrega.id}?view=only`)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Ver Detalle
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}