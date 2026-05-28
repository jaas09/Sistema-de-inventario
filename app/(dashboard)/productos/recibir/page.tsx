// app/(dashboard)/recibir/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { createBrowserClient } from '@supabase/ssr';
import { BarcodeScanner } from '@/components/scanner/BarcodeScanner';
import { 
  Package, 
  Truck, 
  Search, 
  Plus, 
  Trash2, 
  Save,
  AlertCircle,
  CheckCircle2,
  XCircle,
  FileText,
  Calendar,
  Building2,
  User
} from 'lucide-react';

interface ProductoEncontrado {
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  sku: string;
  codigo_barras: string | null;
  stock_actual: number;
  lote_id: string | null;
  numero_lote: string | null;
  fecha_vencimiento: string | null;
}

interface ItemRecepcion {
  id: string;
  presentacion_id: string;
  producto_nombre: string;
  presentacion_nombre: string;
  sku: string;
  codigo_barras: string | null;
  lote_id: string | null;
  numero_lote: string | null;
  fecha_vencimiento: string | null;
  cantidad: number;
  precio_compra: number;
  condicion: 'bueno' | 'dañado' | 'vencido';
  observacion: string;
}

export default function RecibirProductosPage() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [user, setUser] = useState<any>(null);
  const [almacenActual, setAlmacenActual] = useState<any>(null);
  const [tipoRecepcion, setTipoRecepcion] = useState<'compra' | 'transferencia' | 'devolucion'>('compra');
  const [proveedorAlmacen, setProveedorAlmacen] = useState('');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [observacionGeneral, setObservacionGeneral] = useState('');
  const [productos, setProductos] = useState<ItemRecepcion[]>([]);
  const [busquedaManual, setBusquedaManual] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState<ProductoEncontrado[]>([]);
  const [mostrarScanner, setMostrarScanner] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarUsuarioYAlmacen();
  }, []);

  const cargarUsuarioYAlmacen = async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    setUser(data.user);

    if (data.user) {
      // Obtener el almacén del bodeguero
      const { data: almacenData } = await supabase
        .from('almacenes')
        .select('id, nombre, tipo')
        .eq('tenant_id', data.user.tenant_id)
        .eq('responsable_id', data.user.id)
        .maybeSingle();

      if (almacenData) {
        setAlmacenActual(almacenData);
      } else {
        // Si no tiene almacén asignado, mostrar error
        alert('No tienes un almacén asignado. Contacta al administrador.');
      }
    }
  };

  const buscarProductos = async () => {
    if (!busquedaManual.trim()) return;

    const response = await fetch(`/api/entregas/buscar-productos?q=${encodeURIComponent(busquedaManual)}&almacen_id=${almacenActual?.id}`);
    const data = await response.json();
    setResultadosBusqueda(data);
  };

  const buscarPorCodigoBarras = async (codigo: string) => {
    setMostrarScanner(false);
    
    const response = await fetch(`/api/productos/buscar-por-codigo?codigo=${encodeURIComponent(codigo)}&tenant_id=${user?.tenant_id}`);
    const data = await response.json();

    if (data && data.presentacion_id) {
      // Verificar si ya está en la lista
      const existe = productos.find(p => p.presentacion_id === data.presentacion_id);
      if (existe) {
        alert('Este producto ya está en la lista. Actualiza la cantidad directamente.');
        return;
      }

      // Agregar al carrito
      const nuevoProducto: ItemRecepcion = {
        id: crypto.randomUUID(),
        presentacion_id: data.presentacion_id,
        producto_nombre: data.producto_nombre,
        presentacion_nombre: data.presentacion_nombre,
        sku: data.sku,
        codigo_barras: data.codigo_barras,
        lote_id: null,
        numero_lote: null,
        fecha_vencimiento: null,
        cantidad: 1,
        precio_compra: data.precio_compra || 0,
        condicion: 'bueno',
        observacion: ''
      };
      setProductos([...productos, nuevoProducto]);
    } else {
      alert('Producto no encontrado. ¿Deseas crearlo?');
      // Aquí podrías abrir un modal para crear producto rápido
    }
  };

  const agregarProductoBusqueda = (producto: ProductoEncontrado) => {
    const existe = productos.find(p => p.presentacion_id === producto.presentacion_id);
    if (existe) {
      alert('Este producto ya está en la lista');
      return;
    }

    const nuevoProducto: ItemRecepcion = {
      id: crypto.randomUUID(),
      presentacion_id: producto.presentacion_id,
      producto_nombre: producto.producto_nombre,
      presentacion_nombre: producto.presentacion_nombre,
      sku: producto.sku,
      codigo_barras: producto.codigo_barras,
      lote_id: producto.lote_id,
      numero_lote: producto.numero_lote,
      fecha_vencimiento: producto.fecha_vencimiento,
      cantidad: 1,
      precio_compra: 0,
      condicion: 'bueno',
      observacion: ''
    };
    setProductos([...productos, nuevoProducto]);
    setResultadosBusqueda([]);
    setBusquedaManual('');
  };

  const actualizarCantidad = (id: string, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;
    setProductos(productos.map(p =>
      p.id === id ? { ...p, cantidad: nuevaCantidad } : p
    ));
  };

  const actualizarCondicion = (id: string, condicion: 'bueno' | 'dañado' | 'vencido') => {
    setProductos(productos.map(p =>
      p.id === id ? { ...p, condicion } : p
    ));
  };

  const actualizarObservacion = (id: string, observacion: string) => {
    setProductos(productos.map(p =>
      p.id === id ? { ...p, observacion } : p
    ));
  };

  const eliminarProducto = (id: string) => {
    setProductos(productos.filter(p => p.id !== id));
  };

  const guardarRecepcion = async () => {
    if (!almacenActual || productos.length === 0) {
      alert('Debes agregar al menos un producto');
      return;
    }

    setGuardando(true);
    
    // 1. Crear documento de recepción
    const { data: documento, error: docError } = await supabase
      .from('documentos_recepcion')
      .insert({
        tenant_id: user?.tenant_id,
        tipo: tipoRecepcion,
        almacen_destino_id: almacenActual.id,
        proveedor_almacen_id: proveedorAlmacen || null,
        numero_documento: numeroDocumento || `REC-${Date.now()}`,
        observaciones: observacionGeneral,
        recibido_por: user?.id,
        estado: 'completado'
      })
      .select()
      .single();

    if (docError) {
      console.error(docError);
      alert('Error al crear el documento');
      setGuardando(false);
      return;
    }

    // 2. Guardar detalles y actualizar stock
    for (const producto of productos) {
      // Guardar detalle
      await supabase
        .from('documentos_recepcion_detalles')
        .insert({
          documento_recepcion_id: documento.id,
          presentacion_id: producto.presentacion_id,
          lote_id: producto.lote_id,
          cantidad_recibida: producto.cantidad,
          condicion: producto.condicion,
          observacion: producto.observacion,
          precio_compra: producto.precio_compra
        });

      // Actualizar stock
      const { data: stockActual } = await supabase
        .from('stocks')
        .select('id, cantidad')
        .eq('almacen_id', almacenActual.id)
        .eq('presentacion_id', producto.presentacion_id)
        .maybeSingle();

      if (stockActual) {
        // Actualizar stock existente
        await supabase
          .from('stocks')
          .update({ 
            cantidad: stockActual.cantidad + producto.cantidad,
            updated_at: new Date().toISOString()
          })
          .eq('id', stockActual.id);
      } else {
        // Crear nuevo registro de stock
        await supabase
          .from('stocks')
          .insert({
            tenant_id: user?.tenant_id,
            almacen_id: almacenActual.id,
            presentacion_id: producto.presentacion_id,
            cantidad: producto.cantidad,
            cantidad_minima: 0,
            cantidad_maxima: 0
          });
      }

      // Registrar movimiento
      await supabase
        .from('movimientos_stock')
        .insert({
          tenant_id: user?.tenant_id,
          tipo_movimiento: 'entrada',
          documento_recepcion_id: documento.id,
          almacen_id: almacenActual.id,
          presentacion_id: producto.presentacion_id,
          lote_id: producto.lote_id,
          cantidad: producto.cantidad,
          usuario_id: user?.id
        });
    }

    alert('✅ Recepción guardada exitosamente');
    router.push('/recibir/historial');
    setGuardando(false);
  };

  const totalProductos = productos.reduce((sum, p) => sum + p.cantidad, 0);
  const totalItems = productos.length;

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">📦 Recibir Productos</h1>
          <p className="text-muted-foreground mt-1">
            Almacén: {almacenActual?.nombre || 'Cargando...'}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push('/recibir/historial')}>
          <FileText className="w-4 h-4 mr-2" />
          Historial
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel izquierdo - Formulario y búsqueda */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tipo de recepción */}
          <Card>
            <CardHeader>
              <CardTitle>Información de la Recepción</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Tipo de Recepción</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <Button
                    type="button"
                    variant={tipoRecepcion === 'compra' ? 'default' : 'outline'}
                    onClick={() => setTipoRecepcion('compra')}
                    className="w-full"
                  >
                    🛒 Compra
                  </Button>
                  <Button
                    type="button"
                    variant={tipoRecepcion === 'transferencia' ? 'default' : 'outline'}
                    onClick={() => setTipoRecepcion('transferencia')}
                    className="w-full"
                  >
                    🔄 Transferencia
                  </Button>
                  <Button
                    type="button"
                    variant={tipoRecepcion === 'devolucion' ? 'default' : 'outline'}
                    onClick={() => setTipoRecepcion('devolucion')}
                    className="w-full"
                  >
                    ↩️ Devolución
                  </Button>
                </div>
              </div>

              <div>
                <Label>
                  {tipoRecepcion === 'compra' ? 'Proveedor' : 
                   tipoRecepcion === 'transferencia' ? 'Almacén Origen' : 
                   'Sucursal/Cliente'}
                </Label>
                <Input
                  placeholder={tipoRecepcion === 'compra' ? "Nombre del proveedor" : 
                              tipoRecepcion === 'transferencia' ? "Seleccionar almacén" : 
                              "Nombre de quien devuelve"}
                  value={proveedorAlmacen}
                  onChange={(e) => setProveedorAlmacen(e.target.value)}
                />
              </div>

              <div>
                <Label>Número de Documento (Factura/Guía)</Label>
                <Input
                  placeholder="Ej: FACT-001, GUI-123"
                  value={numeroDocumento}
                  onChange={(e) => setNumeroDocumento(e.target.value)}
                />
              </div>

              <div>
                <Label>Observaciones Generales</Label>
                <textarea
                  className="w-full p-2 border rounded-md"
                  rows={2}
                  value={observacionGeneral}
                  onChange={(e) => setObservacionGeneral(e.target.value)}
                  placeholder="Notas adicionales sobre esta recepción..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Buscador de productos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Agregar Productos</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setMostrarScanner(!mostrarScanner)}
                >
                  {mostrarScanner ? 'Ocultar Scanner' : '📷 Escanear Código'}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mostrarScanner && (
                <BarcodeScanner
                  onScan={buscarPorCodigoBarras}
                  onClose={() => setMostrarScanner(false)}
                />
              )}

              <div className="flex gap-2">
                <Input
                  placeholder="Buscar por nombre, SKU o código de barras..."
                  value={busquedaManual}
                  onChange={(e) => setBusquedaManual(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && buscarProductos()}
                />
                <Button onClick={buscarProductos}>
                  <Search className="w-4 h-4 mr-2" />
                  Buscar
                </Button>
              </div>

              {/* Resultados de búsqueda */}
              {resultadosBusqueda.length > 0 && (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {resultadosBusqueda.map((prod) => (
                    <div key={prod.presentacion_id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex-1">
                        <p className="font-medium">{prod.producto_nombre}</p>
                        <p className="text-sm text-muted-foreground">
                          {prod.presentacion_nombre} • SKU: {prod.sku}
                        </p>
                        {prod.codigo_barras && (
                          <p className="text-xs text-muted-foreground font-mono">
                            Código: {prod.codigo_barras}
                          </p>
                        )}
                        {prod.numero_lote && (
                          <p className="text-xs text-muted-foreground">
                            Lote: {prod.numero_lote} • Vence: {prod.fecha_vencimiento}
                          </p>
                        )}
                        <p className="text-sm text-blue-600">Stock actual: {prod.stock_actual} unidades</p>
                      </div>
                      <Button onClick={() => agregarProductoBusqueda(prod)} size="sm">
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

        {/* Panel derecho - Carrito de productos */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>🛒 Productos a Recibir</span>
                <Badge variant="secondary">{totalItems} items</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {productos.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No hay productos agregados</p>
                  <p className="text-sm">Busca o escanea productos para agregar</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {productos.map((item) => (
                      <div key={item.id} className="p-3 border rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.producto_nombre}</p>
                            <p className="text-xs text-muted-foreground">{item.presentacion_nombre}</p>
                            <p className="text-xs font-mono text-muted-foreground">SKU: {item.sku}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => eliminarProducto(item.id)}
                            className="text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="space-y-2 mt-2">
                          {/* Cantidad */}
                          <div className="flex items-center justify-between">
                            <Label className="text-xs">Cantidad:</Label>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                              >
                                -
                              </Button>
                              <span className="w-12 text-center font-medium">{item.cantidad}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                              >
                                +
                              </Button>
                            </div>
                          </div>

                          {/* Condición */}
                          <div>
                            <Label className="text-xs">Condición:</Label>
                            <div className="grid grid-cols-3 gap-1 mt-1">
                              <button
                                className={`px-2 py-1 text-xs rounded ${item.condicion === 'bueno' ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-gray-100'}`}
                                onClick={() => actualizarCondicion(item.id, 'bueno')}
                              >
                                ✅ Bueno
                              </button>
                              <button
                                className={`px-2 py-1 text-xs rounded ${item.condicion === 'dañado' ? 'bg-orange-100 text-orange-700 border border-orange-300' : 'bg-gray-100'}`}
                                onClick={() => actualizarCondicion(item.id, 'dañado')}
                              >
                                ⚠️ Dañado
                              </button>
                              <button
                                className={`px-2 py-1 text-xs rounded ${item.condicion === 'vencido' ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-gray-100'}`}
                                onClick={() => actualizarCondicion(item.id, 'vencido')}
                              >
                                ❌ Vencido
                              </button>
                            </div>
                          </div>

                          {/* Observación por producto */}
                          <Input
                            type="text"
                            placeholder="Observación (opcional)"
                            value={item.observacion}
                            onChange={(e) => actualizarObservacion(item.id, e.target.value)}
                            className="text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Total productos:</span>
                      <span className="font-medium">{totalItems}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-4">
                      <span>Total unidades:</span>
                      <span className="font-medium">{totalProductos}</span>
                    </div>

                    <Button
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={guardarRecepcion}
                      disabled={guardando || productos.length === 0}
                    >
                      {guardando ? (
                        'Guardando...'
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Guardar Recepción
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