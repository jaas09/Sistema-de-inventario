// app/(dashboard)/enviar/[id]/page.tsx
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
  Truck,
  MapPin,
  FileText,
  CheckCircle2,
  AlertCircle,
  Printer
} from 'lucide-react';

interface EnvioDetalle {
  id: string;
  numero_documento: string;
  numero_entrega_dia: number;
  fecha_emision: string;
  fecha_real_entrega: string | null;
  estado: string;
  observaciones: string;
  numero_guia: string;
  almacen_origen: { nombre: string };
  almacen_destino: { nombre: string };
  preparado_por: { nombre: string; apellido: string };
  recibido_por: { nombre: string; apellido: string } | null;
  productos: ProductoEnvio[];
}

interface ProductoEnvio {
  id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  cantidad_enviada: number;
  cantidad_recibida: number | null;
  lote: { numero_lote: string; fecha_vencimiento: string } | null;
}

export default function EnvioDetallePage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [envio, setEnvio] = useState<EnvioDetalle | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDetalle();
  }, []);

  const cargarDetalle = async () => {
    // Cargar encabezado
    const { data: docData, error: docError } = await supabase
      .from('documentos_entrega')
      .select(`
        id,
        numero_documento,
        numero_entrega_dia,
        fecha_emision,
        fecha_real_entrega,
        estado,
        observaciones,
        numero_guia,
        almacen_origen:almacenes!almacen_origen_id(nombre),
        almacen_destino:almacenes!almacen_destino_id(nombre),
        preparado_por:usuarios!preparado_por(nombre, apellido),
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
      .from('documentos_entrega_detalles')
      .select(`
        id,
        cantidad_enviada,
        cantidad_recibida,
        presentacion:presentaciones(
          id,
          nombre,
          producto:productos(nombre)
        ),
        lote:lotes(numero_lote, fecha_vencimiento)
      `)
      .eq('documento_entrega_id', params.id);

    const productos = productosData?.map(p => ({
      id: p.id,
      producto_nombre: p.presentacion?.producto?.nombre || 'N/A',
      presentacion_nombre: p.presentacion?.nombre || 'N/A',
      cantidad_enviada: p.cantidad_enviada,
      cantidad_recibida: p.cantidad_recibida,
      lote: p.lote
    })) || [];

    setEnvio({
      id: docData.id,
      numero_documento: docData.numero_documento,
      numero_entrega_dia: docData.numero_entrega_dia,
      fecha_emision: docData.fecha_emision,
      fecha_real_entrega: docData.fecha_real_entrega,
      estado: docData.estado,
      observaciones: docData.observaciones,
      numero_guia: docData.numero_guia,
      almacen_origen: docData.almacen_origen,
      almacen_destino: docData.almacen_destino,
      preparado_por: docData.preparado_por,
      recibido_por: docData.recibido_por,
      productos
    });

    setCargando(false);
  };

  const imprimirLista = () => {
    window.print();
  };

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!envio) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Envío no encontrado</h2>
        <Button onClick={() => router.back()} className="mt-4">
          Volver
        </Button>
      </div>
    );
  }

  const getEstadoBadge = () => {
    switch(envio.estado) {
      case 'confirmado':
        return <Badge className="bg-blue-100 text-blue-800">Confirmado</Badge>;
      case 'en_transito':
        return <Badge className="bg-orange-100 text-orange-800">En Tránsito</Badge>;
      case 'entregado':
        return <Badge className="bg-green-100 text-green-800">Entregado</Badge>;
      case 'rechazado':
        return <Badge className="bg-red-100 text-red-800">Rechazado</Badge>;
      default:
        return <Badge>{envio.estado}</Badge>;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header imprimible */}
      <div className="printable-header hidden print:block mb-8">
        <h1 className="text-2xl font-bold">LISTA DE ENTREGA</h1>
        <p>{envio.numero_documento}</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              🚚 Envío de Productos
            </h1>
            <p className="text-muted-foreground mt-1">
              Documento: {envio.numero_documento} • #{envio.numero_entrega_dia}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={imprimirLista}>
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </Button>
          {getEstadoBadge()}
        </div>
      </div>

      {/* Información General */}
      <Card>
        <CardHeader>
          <CardTitle>Información del Envío</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <div className="flex items-start gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Fecha de Emisión</p>
              <p className="font-medium">
                {new Date(envio.fecha_emision).toLocaleString('es-ES')}
              </p>
            </div>
          </div>
          {envio.fecha_real_entrega && (
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Fecha de Entrega</p>
                <p className="font-medium">
                  {new Date(envio.fecha_real_entrega).toLocaleString('es-ES')}
                </p>
              </div>
            </div>
          )}
          <div className="flex items-start gap-2">
            <Building2 className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Desde</p>
              <p className="font-medium">{envio.almacen_origen?.nombre}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Hacia</p>
              <p className="font-medium">{envio.almacen_destino?.nombre}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <User className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Preparado por</p>
              <p className="font-medium">
                {envio.preparado_por?.nombre} {envio.preparado_por?.apellido}
              </p>
            </div>
          </div>
          {envio.recibido_por && (
            <div className="flex items-start gap-2">
              <User className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Recibido por</p>
                <p className="font-medium">
                  {envio.recibido_por?.nombre} {envio.recibido_por?.apellido}
                </p>
              </div>
            </div>
          )}
          {envio.numero_guia && (
            <div className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Número de Guía</p>
                <p className="font-medium font-mono">{envio.numero_guia}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Observaciones */}
      {envio.observaciones && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Observaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{envio.observaciones}</p>
          </CardContent>
        </Card>
      )}

      {/* Productos */}
      <Card>
        <CardHeader>
          <CardTitle>Productos Enviados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {envio.productos.map((producto) => (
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
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{producto.cantidad_enviada} unidades</p>
                  {producto.cantidad_recibida !== null && (
                    <p className={`text-sm ${producto.cantidad_recibida === producto.cantidad_enviada ? 'text-green-600' : 'text-orange-600'}`}>
                      Recibido: {producto.cantidad_recibida}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}