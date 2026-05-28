// app/(dashboard)/entregar/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { createBrowserClient } from '@supabase/ssr';
import { 
  Search, 
  Plus, 
  Trash2, 
  Truck, 
  Package, 
  AlertCircle,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface ProductoBusqueda {
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  sku: string;
  stock_actual: number;
  lote_id: string | null;
  numero_lote: string | null;
  fecha_vencimiento: string | null;
}

interface ItemCarrito {
  id: string;
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  lote_id: string | null;
  numero_lote: string | null;
  fecha_vencimiento: string | null;
  cantidad: number;
  stock_disponible: number;
}

export default function EntregarProductosPage() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [user, setUser] = useState<any>(null);
  const [almacenes, setAlmacenes] = useState<any[]>([]);
  const [almacenOrigenId, setAlmacenOrigenId] = useState('');
  const [almacenDestinoId, setAlmacenDestinoId] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState<ProductoBusqueda[]>([]);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [observaciones, setObservaciones] = useState('');
  const [cargando, setCargando] = useState(false);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    cargarUsuarioYAlmacenes();
  }, []);

  const cargarUsuarioYAlmacenes = async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    setUser(data.user);

    // Cargar almacenes
    const { data: almacenesData } = await supabase
      .from('almacenes')
      .select('id, nombre, tipo')
      .eq('tenant_id', data.user?.tenant_id)
      .eq('activo', true);

    setAlmacenes(almacenesData || []);
    if (almacenesData?.length) {
      const central = almacenesData.find(a => a.tipo === 'central');
      if (central) setAlmacenOrigenId(central.id);
    }
  };

  const buscarProductos = async () => {
    if (!busqueda.trim() || !almacenOrigenId) return;
    
    setBuscando(true);
    const { data, error } = await supabase
      .rpc('buscar_productos_para_entrega', {
        p_almacen_id: almacenOrigenId,
        p_busqueda: busqueda
      });

    if (data) setResultadosBusqueda(data);
    setBuscando(false);
  };

  const agregarAlCarrito = (producto: ProductoBusqueda) => {
    const existe = carrito.find(item => item.presentacion_id === producto.presentacion_id);
    
    if (existe) {
      setCarrito(carrito.map(item =>
        item.presentacion_id === producto.presentacion_id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCarrito([...carrito, {
        id: crypto.randomUUID(),
        presentacion_id: producto.presentacion_id,
        producto_nombre: producto.producto_nombre,
        presentacion_nombre: producto.presentacion_nombre,
        lote_id: producto.lote_id,
        numero_lote: producto.numero_lote,
        fecha_vencimiento: producto.fecha_vencimiento,
        cantidad: 1,
        stock_disponible: producto.stock_actual
      }]);
    }
    setBusqueda('');
    setResultadosBusqueda([]);
  };

  const actualizarCantidad = (id: string, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;
    setCarrito(carrito.map(item =>
      item.id === id 
        ? { ...item, cantidad: Math.min(nuevaCantidad, item.stock_disponible) }
        : item
    ));
  };

  const eliminarDelCarrito = (id: string) => {
    setCarrito(carrito.filter(item => item.id !== id));
  };

  const crearEntrega = async () => {
    if (!almacenDestinoId || carrito.length === 0) {
      alert('Selecciona un destino y agrega productos');
      return;
    }

    setCargando(true);
    const response = await fetch('/api/entregas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        almacen_origen_id: almacenOrigenId,
        almacen_destino_id: almacenDestinoId,
        productos: carrito.map(item => ({
          presentacion_id: item.presentacion_id,
          lote_id: item.lote_id,
          cantidad: item.cantidad
        })),
        observaciones
      })
    });

    if (response.ok) {
      const data = await response.json();
      router.push(`/entregar/${data.id}`);
    } else {
      alert('Error al crear la entrega');
    }
    setCargando(false);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">📦 Entregar Productos</h1>
          <p className="text-muted-foreground mt-1">
            Selecciona productos y genera una orden de entrega a sucursal
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel izquierdo: Selección de productos */}
        <div className="lg:col-span-2 space-y-6">
          {/* Selección de almacenes */}
          <Card>
            <CardHeader>
              <CardTitle>Origen y Destino</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Almacén Origen</Label>
                <select 
                  className="w-full p-2 border rounded-md"
                  value={almacenOrigenId}
                  onChange={(e) => setAlmacenOrigenId(e.target.value)}
                >
                  {almacenes.map(a => (
                    <option key={a.id} value={a.id}>{a.nombre} ({a.tipo})</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Almacén Destino (Sucursal)</Label>
                <select 
                  className="w-full p-2 border rounded-md"
                  value={almacenDestinoId}
                  onChange={(e) => setAlmacenDestinoId(e.target.value)}
                >
                  <option value="">Seleccionar destino</option>
                  {almacenes.filter(a => a.tipo === 'sucursal').map(a => (
                    <option key={a.id} value={a.id}>{a.nombre}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Búsqueda de productos */}
          <Card>
            <CardHeader>
              <CardTitle>Buscar Productos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Buscar por nombre, SKU o código de barras..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && buscarProductos()}
                />
                <Button onClick={buscarProductos} disabled={buscando}>
                  <Search className="w-4 h-4 mr-2" />
                  Buscar
                </Button>
              </div>

              {/* Resultados de búsqueda */}
              {resultadosBusqueda.length > 0 && (
                <div className="mt-4 space-y-2">
                  {resultadosBusqueda.map((prod) => (
                    <div key={prod.presentacion_id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{prod.producto_nombre}</p>
                        <p className="text-sm text-muted-foreground">
                          {prod.presentacion_nombre} • SKU: {prod.sku}
                        </p>
                        {prod.numero_lote && (
                          <p className="text-xs text-muted-foreground">
                            Lote: {prod.numero_lote} • Vence: {prod.fecha_vencimiento}
                          </p>
                        )}
                        <p className="text-sm text-green-600">Stock: {prod.stock_actual} unidades</p>
                      </div>
                      <Button onClick={() => agregarAlCarrito(prod)} size="sm">
                        <Plus className="w-4 h-4 mr-1" />
                        Agregar
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Panel derecho: Carrito */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>🛒 Productos a Entregar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {carrito.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No hay productos agregados
                </p>
              ) : (
                <>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {carrito.map((item) => (
                      <div key={item.id} className="p-3 border rounded-lg">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.producto_nombre}</p>
                            <p className="text-xs text-muted-foreground">{item.presentacion_nombre}</p>
                            {item.numero_lote && (
                              <p className="text-xs text-muted-foreground">Lote: {item.numero_lote}</p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => eliminarDelCarrito(item.id)}
                            className="text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                              disabled={item.cantidad <= 1}
                            >
                              -
                            </Button>
                            <span className="w-12 text-center font-medium">{item.cantidad}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                              disabled={item.cantidad >= item.stock_disponible}
                            >
                              +
                            </Button>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Stock: {item.stock_disponible}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="space-y-2">
                      <Label>Observaciones</Label>
                      <textarea
                        className="w-full p-2 border rounded-md"
                        rows={3}
                        value={observaciones}
                        onChange={(e) => setObservaciones(e.target.value)}
                        placeholder="Notas adicionales sobre esta entrega..."
                      />
                    </div>

                    <Button
                      className="w-full mt-4"
                      onClick={crearEntrega}
                      disabled={cargando || carrito.length === 0 || !almacenDestinoId}
                    >
                      {cargando ? (
                        'Creando Entrega...'
                      ) : (
                        <>
                          <Truck className="w-4 h-4 mr-2" />
                          Generar Orden de Entrega
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}