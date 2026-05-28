'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { createBrowserClient } from '@supabase/ssr';
import { 
  Package, 
  Warehouse, 
  Store, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle2,
  Clock,
  CalendarX,
  TrendingDown
} from 'lucide-react';

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Producto {
  id: string;
  nombre: string;
  sku: string;
  descripcion: string;
  imagen_url: string | null;
  activo: boolean;
  categoria: { nombre: string } | null;
}

interface StockItem {
  cantidad: number;
  cantidad_minima: number;
  almacen: { id: string; nombre: string; tipo: string } | null;
  presentacion: {
    id: string;
    nombre: string;
    precio_venta: number;
    producto: { id: string; nombre: string; sku: string } | null;
  } | null;
  lote: {
    id: string;
    numero_lote: string;
    fecha_vencimiento: string;
    cantidad_actual: number;
  } | null;
}

interface AlertaVencimiento {
  producto_id: string;
  producto_nombre: string;
  sku: string;
  imagen_url: string | null;
  presentacion_nombre: string;
  almacen_nombre: string;
  almacen_tipo: string;
  numero_lote: string;
  fecha_vencimiento: string;
  cantidad_actual: number;
  dias_restantes: number;
  nivel_alerta: string;
}

// ─── Componente Principal ─────────────────────────────────────────────────────

export default function ProductosPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [productos, setProductos] = useState<Producto[]>([]);
  const [stockAlmacenes, setStockAlmacenes] = useState<StockItem[]>([]);
  const [stockSucursales, setStockSucursales] = useState<StockItem[]>([]);
  const [alertas, setAlertas] = useState<AlertaVencimiento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [tenantId, setTenantId] = useState<string | null>(null);

  useEffect(() => {
    async function cargarDatos() {
      try {
        // 1. Obtener sesión para tenant_id
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (!res.ok) return;
        const userData = await res.json();
        const tenant_id = userData.user?.tenant_id || userData.tenant_id;
        setTenantId(tenant_id);

        if (!tenant_id) return;

        // 2. Cargar todo en paralelo
        const [
          { data: prods },
          { data: stockAlm },
          { data: stockSuc },
          { data: alertasData },
        ] = await Promise.all([
          // Productos del catálogo
          supabase
            .from('productos')
            .select(`id, nombre, sku, descripcion, imagen_url, activo, categoria:categorias(nombre)`)
            .eq('tenant_id', tenant_id)
            .eq('activo', true)
            .order('nombre'),

          // Stock en almacenes centrales
          supabase
            .from('stocks')
            .select(`
              cantidad,
              cantidad_minima,
              almacen:almacenes(id, nombre, tipo),
              presentacion:presentaciones(
                id, nombre, precio_venta,
                producto:productos(id, nombre, sku)
              ),
              lote:lotes(id, numero_lote, fecha_vencimiento, cantidad_actual)
            `)
            .eq('almacen.tipo', 'central')
            .gt('cantidad', 0),

          // Stock en sucursales
          supabase
            .from('stocks')
            .select(`
              cantidad,
              cantidad_minima,
              almacen:almacenes(id, nombre, tipo),
              presentacion:presentaciones(
                id, nombre, precio_venta,
                producto:productos(id, nombre, sku)
              ),
              lote:lotes(id, numero_lote, fecha_vencimiento, cantidad_actual)
            `)
            .eq('almacen.tipo', 'sucursal')
            .gt('cantidad', 0),

          // Alertas de vencimiento
          supabase.rpc('obtener_alertas_vencimiento', {
            p_tenant_id: tenant_id,
            p_dias_alerta: 30
          }),
        ]);

        setProductos(prods || []);
        setStockAlmacenes(stockAlm || []);
        setStockSucursales(stockSuc || []);
        setAlertas(alertasData || []);
      } catch (error) {
        console.error("Error cargando productos:", error);
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, [supabase]);

  // ── Helpers ───────────────────────────────────────────────────────────────

  function getEstadoStock(cantidad: number, minima: number) {
    if (cantidad <= 0) return { label: 'Agotado', color: 'bg-red-100 text-red-800 border-red-200', icon: AlertCircle };
    if (cantidad <= minima) return { label: 'Crítico', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: AlertTriangle };
    if (cantidad <= minima * 2) return { label: 'Bajo', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: TrendingDown };
    return { label: 'Normal', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle2 };
  }

  function getEstadoVencimiento(dias: number, nivel: string) {
    if (nivel === 'VENCIDO') return { label: 'VENCIDO', color: 'bg-red-600 text-white', icon: CalendarX };
    if (nivel === 'CRITICO') return { label: 'Crítico', color: 'bg-red-100 text-red-800 border-red-300', icon: AlertCircle };
    if (nivel === 'PROXIMO') return { label: 'Próximo', color: 'bg-amber-100 text-amber-800 border-amber-300', icon: Clock };
    return { label: 'OK', color: 'bg-green-100 text-green-800 border-green-300', icon: CheckCircle2 };
  }

  function formatearFecha(fecha: string) {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Productos</h1>
          <p className="text-muted-foreground mt-1">
            Gestiona tu catálogo, stock y alertas de vencimiento
          </p>
        </div>
        <Link href="/productos/nuevo">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Package className="w-4 h-4 mr-2" />
            Nuevo Producto
          </Button>
        </Link>
      </div>

      {/* Alertas de Vencimiento (Dashboard) */}
      {alertas.length > 0 && (
        <Card className="border-red-200 bg-red-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-red-800 text-lg">
              <AlertTriangle className="w-5 h-5" />
              Alertas de Vencimiento ({alertas.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {alertas.slice(0, 6).map((alerta, idx) => {
                const estado = getEstadoVencimiento(alerta.dias_restantes, alerta.nivel_alerta);
                const Icono = estado.icon;
                return (
                  <div 
                    key={idx} 
                    className={`rounded-lg border p-4 ${estado.color.replace('text-', 'border-').split(' ')[1]} bg-white`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icono className="w-4 h-4" />
                        <Badge className={estado.color}>{estado.label}</Badge>
                      </div>
                      <span className="text-xs font-mono text-muted-foreground">
                        {alerta.sku}
                      </span>
                    </div>
                    <h4 className="font-semibold text-sm mb-1">{alerta.producto_nombre}</h4>
                    <p className="text-xs text-muted-foreground mb-2">
                      {alerta.presentacion_nombre} • {alerta.almacen_nombre}
                    </p>
                    <div className="flex items-center justify-between text-xs">
                      <span>Lote: <strong>{alerta.numero_lote}</strong></span>
                      <span className={alerta.dias_restantes < 0 ? 'text-red-600 font-bold' : ''}>
                        {alerta.dias_restantes < 0 
                          ? `Vencido hace ${Math.abs(alerta.dias_restantes)} días`
                          : `Vence en ${alerta.dias_restantes} días`
                        }
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      📦 {alerta.cantidad_actual} unidades
                    </div>
                  </div>
                );
              })}
            </div>
            {alertas.length > 6 && (
              <p className="text-center text-sm text-muted-foreground mt-4">
                + {alertas.length - 6} alertas más...
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general" className="flex gap-2">
            <Package className="w-4 h-4" />
            Catálogo General
          </TabsTrigger>
          <TabsTrigger value="almacenes" className="flex gap-2">
            <Warehouse className="w-4 h-4" />
            Stock Almacenes
          </TabsTrigger>
          <TabsTrigger value="sucursales" className="flex gap-2">
            <Store className="w-4 h-4" />
            Stock Sucursales
          </TabsTrigger>
        </TabsList>

        {/* ==================== CATÁLOGO GENERAL ==================== */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Productos Registrados ({productos.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {productos.map((p) => (
                  <Card key={p.id} className="hover:shadow-lg transition-shadow overflow-hidden">
                    <div className="relative">
                      {p.imagen_url ? (
                        <img
                          src={p.imagen_url}
                          alt={p.nombre}
                          className="w-full h-40 object-cover"
                        />
                      ) : (
                        <div className="w-full h-40 bg-gray-100 flex items-center justify-center">
                          <Package className="w-12 h-12 text-gray-300" />
                        </div>
                      )}
                      {/* Badge de categoría */}
                      <Badge className="absolute top-2 left-2 bg-white/90 text-gray-700">
                        {p.categoria?.nombre || 'Sin categoría'}
                      </Badge>
                    </div>
                    <CardContent className="pt-4">
                      <h3 className="font-semibold text-sm mb-1 line-clamp-2">{p.nombre}</h3>
                      <p className="text-xs font-mono text-muted-foreground mb-2">SKU: {p.sku}</p>
                      <div className="flex items-center justify-between">
                        <Link href={`/productos/${p.id}`}>
                          <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                            Ver detalle →
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ==================== STOCK POR ALMACÉN ==================== */}
        <TabsContent value="almacenes">
          <Card>
            <CardHeader>
              <CardTitle>Stock en Almacenes Centrales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-3 font-medium">Producto</th>
                      <th className="text-left p-3 font-medium">Presentación</th>
                      <th className="text-left p-3 font-medium">Almacén</th>
                      <th className="text-right p-3 font-medium">Stock</th>
                      <th className="text-left p-3 font-medium">Estado</th>
                      <th className="text-left p-3 font-medium">Lote / Vencimiento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {stockAlmacenes.map((item, idx) => {
                      const estado = getEstadoStock(item.cantidad, item.cantidad_minima);
                      const EstadoIcon = estado.icon;
                      return (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="p-3">
                            <div className="font-medium">{item.presentacion?.producto?.nombre}</div>
                            <div className="text-xs text-muted-foreground">{item.presentacion?.producto?.sku}</div>
                          </td>
                          <td className="p-3 text-muted-foreground">{item.presentacion?.nombre}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-1">
                              <Warehouse className="w-3 h-3 text-blue-500" />
                              {item.almacen?.nombre}
                            </div>
                          </td>
                          <td className="p-3 text-right font-mono">
                            {item.cantidad}
                          </td>
                          <td className="p-3">
                            <Badge className={estado.color}>
                              <EstadoIcon className="w-3 h-3 mr-1" />
                              {estado.label}
                            </Badge>
                          </td>
                          <td className="p-3">
                            {item.lote ? (
                              <div className="text-xs">
                                <div className="font-medium">Lote: {item.lote.numero_lote}</div>
                                <div className={item.lote.fecha_vencimiento && new Date(item.lote.fecha_vencimiento) <= new Date(Date.now() + 7 * 86400000) ? 'text-red-600 font-medium' : 'text-muted-foreground'}>
                                  <CalendarX className="w-3 h-3 inline mr-1" />
                                  Vence: {formatearFecha(item.lote.fecha_vencimiento)}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">Sin lote</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ==================== STOCK POR SUCURSAL ==================== */}
        <TabsContent value="sucursales">
          <Card>
            <CardHeader>
              <CardTitle>Stock en Sucursales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-3 font-medium">Producto</th>
                      <th className="text-left p-3 font-medium">Presentación</th>
                      <th className="text-left p-3 font-medium">Sucursal</th>
                      <th className="text-right p-3 font-medium">Stock</th>
                      <th className="text-left p-3 font-medium">Estado</th>
                      <th className="text-left p-3 font-medium">Lote / Vencimiento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {stockSucursales.map((item, idx) => {
                      const estado = getEstadoStock(item.cantidad, item.cantidad_minima);
                      const EstadoIcon = estado.icon;
                      return (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="p-3">
                            <div className="font-medium">{item.presentacion?.producto?.nombre}</div>
                            <div className="text-xs text-muted-foreground">{item.presentacion?.producto?.sku}</div>
                          </td>
                          <td className="p-3 text-muted-foreground">{item.presentacion?.nombre}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-1">
                              <Store className="w-3 h-3 text-green-500" />
                              {item.almacen?.nombre}
                            </div>
                          </td>
                          <td className="p-3 text-right font-mono">
                            {item.cantidad}
                          </td>
                          <td className="p-3">
                            <Badge className={estado.color}>
                              <EstadoIcon className="w-3 h-3 mr-1" />
                              {estado.label}
                            </Badge>
                          </td>
                          <td className="p-3">
                            {item.lote ? (
                              <div className="text-xs">
                                <div className="font-medium">Lote: {item.lote.numero_lote}</div>
                                <div className={item.lote.fecha_vencimiento && new Date(item.lote.fecha_vencimiento) <= new Date(Date.now() + 7 * 86400000) ? 'text-red-600 font-medium' : 'text-muted-foreground'}>
                                  <CalendarX className="w-3 h-3 inline mr-1" />
                                  Vence: {formatearFecha(item.lote.fecha_vencimiento)}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">Sin lote</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}