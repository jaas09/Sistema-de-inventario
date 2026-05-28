// app/(dashboard)/recibir/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Package, 
  Calendar, 
  Building2, 
  User,
  FileText,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface RecepcionDetalle {
  id: string;
  tipo: string;
  numero_documento: string;
  fecha: string;
  almacen_destino: { nombre: string };
  proveedor_almacen: { nombre: string } | null;
  recibido_por: { nombre: string; apellido: string };
  observaciones: string;
  estado: string;
  productos: ProductoDetalle[];
}

interface ProductoDetalle {
  id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  cantidad_recibida: number;
  condicion: string;
  observacion: string;
  lote: { numero_lote: string; fecha_vencimiento: string } | null;
}

export default function RecepcionDetallePage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [recepcion, setRecepcion] = useState<RecepcionDetalle | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDetalle();
  }, []);

  const cargarDetalle = async () => {
    // Cargar encabezado de la recepción
    const { data: docData, error: docError } = await supabase
      .from('documentos_recepcion')
      .select(`
        id,
        tipo,
        numero_documento,
        created_at,
        observaciones,
        estado,
        almacen_destino:almacenes!almacen_destino_id(nombre),
        proveedor_almacen:almacenes!proveedor_almacen_id(nombre),
        recibido_por:usuarios!recibido_por(nombre, apellido)
      `)
      .eq('id', params.id)
      .single();

    if (docError) {
      console.error(docError);
      setCargando(false);
      return;
    }

    // Cargar productos
    const { data: productosData } = await supabase
      .from('documentos_recepcion_detalles')
      .select(`
        id,
        cantidad_recibida,
        condicion,
        observacion,
        presentacion:presentaciones(
          id,
          nombre,
          producto:productos(nombre)
        ),
        lote:lotes(numero_lote, fecha_vencimiento)
      `)
      .eq('documento_recepcion_id', params.id);

    const productos = productosData?.map(p => ({
      id: p.id,
      producto_nombre: p.presentacion?.producto?.nombre || 'N/A',
      presentacion_nombre: p.presentacion?.nombre || 'N/A',
      cantidad_recibida: p.cantidad_recibida,
      condicion: p.condicion,
      observacion: p.observacion,
      lote: p.lote
    })) || [];

    setRecepcion({
      id: docData.id,
      tipo: docData.tipo,
      numero_documento: docData.numero_documento,
      fecha: docData.created_at,
      almacen_destino: docData.almacen_destino,
      proveedor_almacen: docData.proveedor_almacen,
      recibido_por: docData.recibido_por,
      observaciones: docData.observaciones,
      estado: docData.estado,
      productos
    });

    setCargando(false);
  };

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!recepcion) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Recepción no encontrada</h2>
        <Button onClick={() => router.back()} className="mt-4">
          Volver
        </Button>
      </div>
    );
  }

  const tipoIcon = {
    compra: '🛒',
    transferencia: '🔄',
    devolucion: '↩️'
  }[recepcion.tipo];

  const tipoLabel = {
    compra: 'Compra a Proveedor',
    transferencia: 'Transferencia Interna',
    devolucion: 'Devolución'
  }[recepcion.tipo];

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            {tipoIcon} {tipoLabel}
          </h1>
          <p className="text-muted-foreground mt-1">
            Documento: {recepcion.numero_documento}
          </p>
        </div>
        <Badge className="ml-auto" variant={recepcion.estado === 'completado' ? 'default' : 'secondary'}>
          {recepcion.estado === 'completado' ? 'Completado' : 'Pendiente'}
        </Badge>
      </div>

      {/* Información General */}
      <Card>
        <CardHeader>
          <CardTitle>Información General</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <div className="flex items-start gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Fecha de Recepción</p>
              <p className="font-medium">
                {new Date(recepcion.fecha).toLocaleString('es-ES')}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Building2 className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Almacén Destino</p>
              <p className="font-medium">{recepcion.almacen_destino?.nombre}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <User className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Recibido por</p>
              <p className="font-medium">
                {recepcion.recibido_por?.nombre} {recepcion.recibido_por?.apellido}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Building2 className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">
                {recepcion.tipo === 'compra' ? 'Proveedor' : 
                 recepcion.tipo === 'transferencia' ? 'Almacén Origen' : 
                 'Devolución desde'}
              </p>
              <p className="font-medium">
                {recepcion.proveedor_almacen?.nombre || 'N/A'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Observaciones */}
      {recepcion.observaciones && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Observaciones Generales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{recepcion.observaciones}</p>
          </CardContent>
        </Card>
      )}

      {/* Productos */}
      <Card>
        <CardHeader>
          <CardTitle>Productos Recibidos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recepcion.productos.map((producto) => (
              <div key={producto.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-muted-foreground" />
                    <h3 className="font-medium">{producto.producto_nombre}</h3>
                    <Badge variant="outline" className="text-xs">
                      {producto.presentacion_nombre}
                    </Badge>
                  </div>
                  {producto.lote && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Lote: {producto.lote.numero_lote} • 
                      Vence: {new Date(producto.lote.fecha_vencimiento).toLocaleDateString('es-ES')}
                    </p>
                  )}
                  {producto.observacion && (
                    <p className="text-sm text-muted-foreground mt-1">
                      📝 {producto.observacion}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{producto.cantidad_recibida} unidades</p>
                  <Badge className={
                    producto.condicion === 'bueno' ? 'bg-green-100 text-green-800' :
                    producto.condicion === 'dañado' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {producto.condicion === 'bueno' ? '✅ Bueno' :
                     producto.condicion === 'dañado' ? '⚠️ Dañado' :
                     '❌ Vencido'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}