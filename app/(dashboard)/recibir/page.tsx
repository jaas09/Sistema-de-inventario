// app/(dashboard)/recibir/page.tsx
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
  Search, 
  Plus, 
  Trash2, 
  Save,
  PackageCheck
} from 'lucide-react';

interface ProductoEncontrado {
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  sku: string;
  stock_actual: number;
}

interface ItemRecepcion {
  id: string;
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  cantidad: number;
}

export default function RecibirPage() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [user, setUser] = useState<any>(null);
  const [almacenActual, setAlmacenActual] = useState<any>(null);
  const [productos, setProductos] = useState<ItemRecepcion[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState<ProductoEncontrado[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    setUser(data.user);

    if (data.user) {
      const { data: almacenData } = await supabase
        .from('almacenes')
        .select('id, nombre')
        .eq('tenant_id', data.user.tenant_id)
        .eq('responsable_id', data.user.id)
        .maybeSingle();

      setAlmacenActual(almacenData);
    }
    setCargando(false);
  };

  const buscarProductos = async () => {
    if (!busqueda.trim()) return;

    const { data } = await supabase
      .from('presentaciones')
      .select(`
        id,
        nombre,
        sku,
        producto:productos(nombre)
      `)
      .or(`producto.nombre.ilike.%${busqueda}%,sku.ilike.%${busqueda}%`);

    if (data) {
      const resultados = data.map(item => ({
        presentacion_id: item.id,
        producto_nombre: item.producto?.nombre || 'N/A',
        presentacion_nombre: item.nombre,
        sku: item.sku,
        stock_actual: 0
      }));
      setResultadosBusqueda(resultados);
    }
  };

  const agregarProducto = (producto: ProductoEncontrado) => {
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
      cantidad: 1
    }]);
    setResultadosBusqueda([]);
    setBusqueda('');
  };

  const actualizarCantidad = (id: string, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;
    setProductos(productos.map(p =>
      p.id === id ? { ...p, cantidad: nuevaCantidad } : p
    ));
  };

  const eliminarProducto = (id: string) => {
    setProductos(productos.filter(p => p.id !== id));
  };

  const guardarRecepcion = async () => {
    if (productos.length === 0) {
      alert('Agrega al menos un producto');
      return;
    }

    const { data: documento, error } = await supabase
      .from('documentos_recepcion')
      .insert({
        tenant_id: user?.tenant_id,
        tipo: 'compra',
        almacen_destino_id: almacenActual.id,
        numero_documento: `REC-${Date.now()}`,
        recibido_por: user?.id,
        estado: 'completado'
      })
      .select()
      .single();

    if (error) {
      alert('Error al crear la recepción');
      return;
    }

    for (const producto of productos) {
      await supabase
        .from('documentos_recepcion_detalles')
        .insert({
          documento_recepcion_id: documento.id,
          presentacion_id: producto.presentacion_id,
          cantidad_recibida: producto.cantidad,
          condicion: 'bueno'
        });

      // Actualizar stock
      const { data: stock } = await supabase
        .from('stocks')
        .select('id, cantidad')
        .eq('almacen_id', almacenActual.id)
        .eq('presentacion_id', producto.presentacion_id)
        .single();

      if (stock) {
        await supabase
          .from('stocks')
          .update({ cantidad: stock.cantidad + producto.cantidad })
          .eq('id', stock.id);
      } else {
        await supabase
          .from('stocks')
          .insert({
            tenant_id: user?.tenant_id,
            almacen_id: almacenActual.id,
            presentacion_id: producto.presentacion_id,
            cantidad: producto.cantidad
          });
      }
    }

    alert('✅ Recepción guardada');
    router.push('/productos');
  };

  if (cargando) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  if (!almacenActual) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <h2 className="text-xl font-semibold">⚠️ No tienes un almacén asignado</h2>
            <Button onClick={() => router.push('/productos')} className="mt-4">Volver</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">📦 Recibir Productos</h1>
        <p className="text-muted-foreground mt-1">Almacén: {almacenActual?.nombre}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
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

        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>🛒 Productos a Recibir</CardTitle>
            </CardHeader>
            <CardContent>
              {productos.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No hay productos</p>
              ) : (
                <>
                  <div className="space-y-3">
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
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-4 bg-green-600" onClick={guardarRecepcion}>
                    <Save className="w-4 h-4 mr-2" />
                    Guardar Recepción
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