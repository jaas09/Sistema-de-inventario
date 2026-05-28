// app/(dashboard)/enviar/page.tsx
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
  Package, 
  Truck, 
  Search, 
  Plus, 
  Trash2, 
  Send,
  PackageCheck
} from 'lucide-react';

interface ProductoEnStock {
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  sku: string;
  stock_actual: number;
  lote_id: string | null;
  numero_lote: string | null;
  fecha_vencimiento: string | null;
}

interface ItemEnvio {
  id: string;
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  lote_id: string | null;
  numero_lote: string | null;
  cantidad: number;
  stock_disponible: number;
}

export default function EnviarPage() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [user, setUser] = useState<any>(null);
  const [almacenOrigen, setAlmacenOrigen] = useState<any>(null);
  const [almacenesDestino, setAlmacenesDestino] = useState<any[]>([]);
  const [almacenDestinoId, setAlmacenDestinoId] = useState('');
  const [productos, setProductos] = useState<ItemEnvio[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState<ProductoEnStock[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    setUser(data.user);

    if (data.user) {
      // Obtener almacén del bodeguero
      const { data: almacenData } = await supabase
        .from('almacenes')
        .select('id, nombre, tipo')
        .eq('tenant_id', data.user.tenant_id)
        .eq('responsable_id', data.user.id)
        .maybeSingle();

      if (almacenData) {
        setAlmacenOrigen(almacenData);
      }

      // Obtener sucursales destino
      const { data: destinos } = await supabase
        .from('almacenes')
        .select('id, nombre')
        .eq('tenant_id', data.user.tenant_id)
        .eq('tipo', 'sucursal');

      setAlmacenesDestino(destinos || []);
    }
    setCargando(false);
  };

  const buscarProductos = async () => {
    if (!busqueda.trim() || !almacenOrigen) return;

    const { data } = await supabase
      .from('stocks')
      .select(`
        cantidad,
        presentacion:presentaciones!inner(
          id,
          nombre,
          sku,
          producto:productos!inner(nombre)
        ),
        lote:lotes(id, numero_lote, fecha_vencimiento)
      `)
      .eq('almacen_id', almacenOrigen.id)
      .gt('cantidad', 0)
      .or(`presentacion.producto.nombre.ilike.%${busqueda}%,presentacion.sku.ilike.%${busqueda}%`);

    if (data) {
      const resultados = data.map(item => ({
        presentacion_id: item.presentacion.id,
        producto_nombre: item.presentacion.producto.nombre,
        presentacion_nombre: item.presentacion.nombre,
        sku: item.presentacion.sku,
        stock_actual: item.cantidad,
        lote_id: item.lote?.id || null,
        numero_lote: item.lote?.numero_lote || null,
        fecha_vencimiento: item.lote?.fecha_vencimiento || null
      }));
      setResultadosBusqueda(resultados);
    }
  };

  const agregarProducto = (producto: ProductoEnStock) => {
    const existe = productos.find(p => p.presentacion_id === producto.presentacion_id);
    if (existe) {
      alert('Producto ya agregado');
      return;
    }

    setProductos([...productos, {
      id: crypto.randomUUID(),
      presentacion_id: producto.presentacion_id,
      producto_nombre: producto.producto_nombre,
      presentacion_nombre: producto.presentacion_nombre,
      lote_id: producto.lote_id,
      numero_lote: producto.numero_lote,
      cantidad: 1,
      stock_disponible: producto.stock_actual
    }]);
    setResultadosBusqueda([]);
    setBusqueda('');
  };

  const actualizarCantidad = (id: string, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;
    setProductos(productos.map(p =>
      p.id === id ? { ...p, cantidad: Math.min(nuevaCantidad, p.stock_disponible) } : p
    ));
  };

  const eliminarProducto = (id: string) => {
    setProductos(productos.filter(p => p.id !== id));
  };

  const crearEnvio = async () => {
    if (!almacenDestinoId || productos.length === 0) {
      alert('Selecciona un destino y agrega productos');
      return;
    }

    // Generar número de documento
    const hoy = new Date();
    const fechaStr = hoy.toISOString().split('T')[0];
    const numeroDocumento = `ENV-${fechaStr}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;

    // Crear documento
    const { data: documento, error } = await supabase
      .from('documentos_entrega')
      .insert({
        tenant_id: user?.tenant_id,
        numero_documento: numeroDocumento,
        numero_entrega_dia: 1,
        fecha_emision: hoy.toISOString(),
        almacen_origen_id: almacenOrigen.id,
        almacen_destino_id: almacenDestinoId,
        preparado_por: user?.id,
        estado: 'confirmado'
      })
      .select()
      .single();

    if (error) {
      alert('Error al crear el envío');
      return;
    }

    // Guardar detalles y actualizar stock
    for (const producto of productos) {
      await supabase
        .from('documentos_entrega_detalles')
        .insert({
          documento_entrega_id: documento.id,
          presentacion_id: producto.presentacion_id,
          lote_id: producto.lote_id,
          cantidad_enviada: producto.cantidad
        });

      // Actualizar stock (disminuir)
      const { data: stock } = await supabase
        .from('stocks')
        .select('id, cantidad')
        .eq('almacen_id', almacenOrigen.id)
        .eq('presentacion_id', producto.presentacion_id)
        .single();

      if (stock) {
        await supabase
          .from('stocks')
          .update({ cantidad: stock.cantidad - producto.cantidad })
          .eq('id', stock.id);
      }
    }

    alert('✅ Envío creado exitosamente');
    router.push(`/enviar/${documento.id}`);
  };

  if (cargando) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  if (!almacenOrigen) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <h2 className="text-xl font-semibold">⚠️ No tienes un almacén asignado</h2>
            <p className="text-muted-foreground mt-2">Contacta al administrador.</p>
            <Button onClick={() => router.push('/productos')} className="mt-4">Volver</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">🚚 Enviar Productos</h1>
        <p className="text-muted-foreground mt-1">Desde: {almacenOrigen?.nombre}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel izquierdo */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Destino</CardTitle>
            </CardHeader>
            <CardContent>
              <select
                className="w-full p-2 border rounded-md"
                value={almacenDestinoId}
                onChange={(e) => setAlmacenDestinoId(e.target.value)}
              >
                <option value="">Seleccionar sucursal destino</option>
                {almacenesDestino.map(a => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Buscar Productos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Buscar por nombre o SKU..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && buscarProductos()}
                />
                <Button onClick={buscarProductos}>
                  <Search className="w-4 h-4 mr-2" />
                  Buscar
                </Button>
              </div>

              {resultadosBusqueda.length > 0 && (
                <div className="mt-4 space-y-2">
                  {resultadosBusqueda.map((prod) => (
                    <div key={prod.presentacion_id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{prod.producto_nombre}</p>
                        <p className="text-sm text-muted-foreground">{prod.presentacion_nombre} • SKU: {prod.sku}</p>
                        <p className="text-sm text-green-600">Stock: {prod.stock_actual}</p>
                      </div>
                      <Button onClick={() => agregarProducto(prod)} size="sm">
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

        {/* Panel derecho - Carrito */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>🛒 Productos a Enviar</CardTitle>
            </CardHeader>
            <CardContent>
              {productos.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No hay productos agregados</p>
              ) : (
                <>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {productos.map((item) => (
                      <div key={item.id} className="p-3 border rounded-lg">
                        <div className="flex justify-between">
                          <div>
                            <p className="font-medium">{item.producto_nombre}</p>
                            <p className="text-xs text-muted-foreground">{item.presentacion_nombre}</p>
                          </div>
                          <Button variant="ghost" size="sm" onClick={() => eliminarProducto(item.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}>-</Button>
                            <span className="w-12 text-center">{item.cantidad}</span>
                            <Button size="sm" variant="outline" onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}>+</Button>
                          </div>
                          <span className="text-xs text-muted-foreground">Stock: {item.stock_disponible}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-4 bg-blue-600" onClick={crearEnvio}>
                    <Send className="w-4 h-4 mr-2" />
                    Crear Envío
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}