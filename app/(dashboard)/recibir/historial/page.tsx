// app/(dashboard)/recibir/historial/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Search, 
  Eye, 
  Package, 
  Calendar,
  Building2,
  FileText
} from 'lucide-react';

interface RecepcionHistorial {
  id: string;
  tipo: string;
  numero_documento: string;
  created_at: string;
  almacen_destino: { nombre: string };
  proveedor_almacen: { nombre: string } | null;
  recibido_por: { nombre: string; apellido: string };
  total_productos: number;
  total_unidades: number;
}

export default function HistorialRecepcionesPage() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [recepciones, setRecepciones] = useState<RecepcionHistorial[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    setUser(data.user);

    if (data.user) {
      // Obtener recepciones
      const { data: recepcionesData } = await supabase
        .from('documentos_recepcion')
        .select(`
          id,
          tipo,
          numero_documento,
          created_at,
          almacen_destino:almacenes!almacen_destino_id(nombre),
          proveedor_almacen:almacenes!proveedor_almacen_id(nombre),
          recibido_por:usuarios!recibido_por(nombre, apellido)
        `)
        .eq('tenant_id', data.user.tenant_id)
        .order('created_at', { ascending: false });

      // Contar productos por recepción
      const recepcionesConTotales = [];
      for (const rec of recepcionesData || []) {
        const { count: totalProductos } = await supabase
          .from('documentos_recepcion_detalles')
          .select('*', { count: 'exact', head: true })
          .eq('documento_recepcion_id', rec.id);

        const { data: detalles } = await supabase
          .from('documentos_recepcion_detalles')
          .select('cantidad_recibida')
          .eq('documento_recepcion_id', rec.id);

        const totalUnidades = detalles?.reduce((sum, d) => sum + (d.cantidad_recibida || 0), 0) || 0;

        recepcionesConTotales.push({
          ...rec,
          total_productos: totalProductos || 0,
          total_unidades: totalUnidades
        });
      }

      setRecepciones(recepcionesConTotales);
    }
    setCargando(false);
  };

  const filtrarRecepciones = () => {
    if (!busqueda) return recepciones;
    return recepciones.filter(r =>
      r.numero_documento.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.almacen_destino?.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );
  };

  const getTipoIcon = (tipo: string) => {
    switch(tipo) {
      case 'compra': return '🛒';
      case 'transferencia': return '🔄';
      case 'devolucion': return '↩️';
      default: return '📦';
    }
  };

  const getTipoLabel = (tipo: string) => {
    switch(tipo) {
      case 'compra': return 'Compra';
      case 'transferencia': return 'Transferencia';
      case 'devolucion': return 'Devolución';
      default: return 'Recepción';
    }
  };

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">📋 Historial de Recepciones</h1>
          <p className="text-muted-foreground mt-1">
            Todas las recepciones registradas en el sistema
          </p>
        </div>
        <Button onClick={() => router.push('/recibir')}>
          <Package className="w-4 h-4 mr-2" />
          Nueva Recepción
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buscar Recepciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar por número de documento o almacén..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Documento</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Origen/Proveedor</TableHead>
                <TableHead>Destino</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead>Recibido por</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrarRecepciones().map((rec) => (
                <TableRow key={rec.id} className="cursor-pointer hover:bg-gray-50">
                  <TableCell className="font-medium">
                    {rec.numero_documento}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {getTipoIcon(rec.tipo)} {getTipoLabel(rec.tipo)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-muted-foreground" />
                      {new Date(rec.created_at).toLocaleDateString('es-ES')}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-muted-foreground" />
                      {rec.proveedor_almacen?.nombre || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>{rec.almacen_destino?.nombre}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm">{rec.total_productos} productos</span>
                      <span className="text-xs text-muted-foreground">{rec.total_unidades} unidades</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {rec.recibido_por?.nombre} {rec.recibido_por?.apellido}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push(`/recibir/${rec.id}`)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {recepciones.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No hay recepciones registradas</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}