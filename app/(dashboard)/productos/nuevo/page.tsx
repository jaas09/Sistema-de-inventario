'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Plus, Trash2, AlertCircle, CheckCircle, Calendar } from 'lucide-react';
import Link from 'next/link';

// ─── Tipos ────────────────────────────────────────────────────────────────────

type Rol = 'super_admin' | 'gerente_general' | 'gerente_sucursal' | 'bodeguero';
type TipoDestino = 'ninguno' | 'almacen' | 'sucursal';

interface UsuarioSesion {
  id: string;
  nombre: string;
  apellido: string;
  rol: Rol;
  tenant_id: string;
  destino_forzado_id: string | null;
  destino_forzado_tipo: 'almacen' | 'sucursal' | null;
  destino_forzado_nombre: string | null;
}

interface Unidad {
  id: string;
  nombre: string;
  simbolo: string;
  categoria: string;
}

interface Categoria {
  id: string;
  nombre: string;
}

interface Sucursal {
  id: string;
  nombre: string;
  almacen_central_id: string | null;
}

interface Almacen {
  id: string;
  nombre: string;
  tipo: string;
}

interface Presentacion {
  _key: number;
  nombre: string;
  cantidad: string;
  unidad_id: string;
  precio_compra: string;
  precio_venta: string;
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const CATEGORIA_LABELS: Record<string, string> = {
  conteo:   'Conteo',
  empaque:  'Empaque',
  masa:     'Masa / Peso',
  volumen:  'Volumen',
  longitud: 'Longitud',
  area:     'Área',
  farmacia: 'Farmacia',
  gastro:   'Gastronomía',
};

// ─── Componente Principal ───────────────────────────────────────────────────────

export default function NuevoProductoPage() {
  const router = useRouter();
  
  // ✅ Cliente Supabase creado DENTRO del componente
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // ── Estados de sesión ─────────────────────────────────────────────────────
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [accesoDenegado, setAccesoDenegado] = useState(false);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  // ── Estados de datos BD ───────────────────────────────────────────────────
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [almacenes, setAlmacenes] = useState<Almacen[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);

  // ── Estados del formulario ──────────────────────────────────────────────────
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [sku, setSku] = useState('');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [unidadId, setUnidadId] = useState('');
  const [presentaciones, setPresentaciones] = useState<Presentacion[]>([]);
  const [keyCounter, setKeyCounter] = useState(0);

  // ── Estados de destino y stock ──────────────────────────────────────────────
  const [tipoDestino, setTipoDestino] = useState<TipoDestino>('ninguno');
  const [destinoId, setDestinoId] = useState('');
  const [cantidadInicial, setCantidadInicial] = useState('');
  const [cantidadMinima, setCantidadMinima] = useState('');

  // ── Estados de LOTE Y VENCIMIENTO (NUEVO) ──────────────────────────────────
  const [requiereLote, setRequiereLote] = useState(false);
  const [numeroLote, setNumeroLote] = useState('');
  const [fechaFabricacion, setFechaFabricacion] = useState('');
  const [fechaVencimiento, setFechaVencimiento] = useState('');

  // ── Estados de imagen ─────────────────────────────────────────────────────
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // ── Estados de UI ─────────────────────────────────────────────────────────
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  // ── 1. Cargar sesión ──────────────────────────────────────────────────────
  useEffect(() => {
    async function cargarSesion() {
      try {
        const res = await fetch('/api/auth/me', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store'
        });

        if (!res.ok) {
          setAccesoDenegado(true);
          return;
        }

        const data = await res.json();
        const u = data.user || data;

        if (!u?.id || !u?.rol) {
          setAccesoDenegado(true);
          return;
        }

        const rol = String(u.rol).trim();

        if (!['super_admin', 'gerente_general', 'gerente_sucursal', 'bodeguero'].includes(rol)) {
          setAccesoDenegado(true);
          return;
        }

        let destino_forzado_id: string | null = null;
        let destino_forzado_tipo: 'almacen' | 'sucursal' | null = null;
        let destino_forzado_nombre: string | null = null;

        if ((rol === 'gerente_sucursal' || rol === 'bodeguero') && u.tenant_id) {
          const { data: perfilData } = await supabase
            .from('perfiles')
            .select('sucursal_id, almacen_id')
            .eq('id', u.id)
            .single();

          if (rol === 'gerente_sucursal' && perfilData?.sucursal_id) {
            const { data: sucData } = await supabase
              .from('sucursales')
              .select('id, nombre')
              .eq('id', perfilData.sucursal_id)
              .single();
            destino_forzado_id = sucData?.id ?? null;
            destino_forzado_tipo = 'sucursal';
            destino_forzado_nombre = sucData?.nombre ?? null;
          } else if (rol === 'bodeguero' && perfilData?.almacen_id) {
            const { data: almData } = await supabase
              .from('almacenes')
              .select('id, nombre')
              .eq('id', perfilData.almacen_id)
              .single();
            destino_forzado_id = almData?.id ?? null;
            destino_forzado_tipo = 'almacen';
            destino_forzado_nombre = almData?.nombre ?? null;
          }
        }

        setUsuario({
          id: u.id,
          nombre: u.nombre || '',
          apellido: u.apellido || '',
          rol: rol as Rol,
          tenant_id: u.tenant_id,
          destino_forzado_id,
          destino_forzado_tipo,
          destino_forzado_nombre,
        });

      } catch (err) {
        console.error('Error cargando sesión:', err);
        setAccesoDenegado(true);
      } finally {
        setCargandoSesion(false);
      }
    }

    cargarSesion();
  }, [supabase]);

  // ── 2. Cargar datos de BD ─────────────────────────────────────────────────
  useEffect(() => {
    if (!usuario) return;

    async function cargarDatos() {
      const puedeElegir = ['super_admin', 'gerente_general'].includes(usuario!.rol);
      try {
        const [
          { data: uds },
          { data: cats },
          sucRes,
          almRes,
        ] = await Promise.all([
          supabase.from('v_unidades_activas').select('id, nombre, simbolo, categoria'),
          supabase.from('categorias').select('id, nombre').eq('tenant_id', usuario!.tenant_id).eq('activo', true).order('nombre'),
          puedeElegir
            ? supabase.from('sucursales').select('id, nombre, almacen_central_id').eq('tenant_id', usuario!.tenant_id).eq('activo', true).order('nombre')
            : Promise.resolve({ data: [] as Sucursal[] }),
          puedeElegir
            ? supabase.from('almacenes').select('id, nombre, tipo').eq('tenant_id', usuario!.tenant_id).eq('activo', true).order('nombre')
            : Promise.resolve({ data: [] as Almacen[] }),
        ]);

        setUnidades(uds ?? []);
        setCategorias(cats ?? []);
        setSucursales((sucRes.data ?? []) as Sucursal[]);
        setAlmacenes((almRes.data ?? []) as Almacen[]);
      } catch (err) {
        console.error('Error cargando datos:', err);
      } finally {
        setCargandoDatos(false);
      }
    }

    cargarDatos();
  }, [usuario, supabase]);

  // ── 3. Manejo de presentaciones ───────────────────────────────────────────
  const agregarPresentacion = useCallback(() => {
    const key = keyCounter + 1;
    setKeyCounter(key);
    setPresentaciones(prev => [...prev, { 
      _key: key, 
      nombre: '', 
      cantidad: '', 
      unidad_id: '', 
      precio_compra: '', 
      precio_venta: '' 
    }]);
  }, [keyCounter]);

  const actualizarPresentacion = useCallback((key: number, campo: keyof Omit<Presentacion, '_key'>, valor: string) => {
    setPresentaciones(prev => prev.map(p => 
      p._key === key ? { ...p, [campo]: valor } : p
    ));
  }, []);

  const eliminarPresentacion = useCallback((key: number) => {
    setPresentaciones(prev => prev.filter(p => p._key !== key));
  }, []);

  // ── 4. Manejo de imagen ─────────────────────────────────────────────────────
  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no puede superar los 5MB');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  // ── 5. Guardar producto ─────────────────────────────────────────────────────
  async function handleGuardar() {
    setError(null);

    // Validaciones básicas
    if (!nombre.trim()) { setError('El nombre del producto es obligatorio.'); return; }
    if (!sku.trim()) { setError('El SKU es obligatorio.'); return; }
    if (!categoriaId) { setError('Selecciona una categoría.'); return; }
    if (!unidadId) { setError('Selecciona una unidad base.'); return; }
    if (presentaciones.length === 0) { setError('Agrega al menos una presentación.'); return; }
    if (presentaciones.some(p => !p.nombre || !p.cantidad || !p.unidad_id || !p.precio_venta)) {
      setError('Completa nombre, cantidad, unidad y precio de venta en todas las presentaciones.'); 
      return;
    }

    const esForzado = !!usuario?.destino_forzado_tipo;
    if (esForzado && !usuario?.destino_forzado_id) {
      setError(`No tienes un ${usuario?.destino_forzado_tipo} asignado. Contacta al administrador.`); 
      return;
    }
    if (!esForzado && tipoDestino !== 'ninguno' && !destinoId) {
      setError('Selecciona el destino específico.'); 
      return;
    }
    if (!esForzado && tipoDestino !== 'ninguno' && !cantidadInicial) {
      setError('Ingresa la cantidad inicial de stock.'); 
      return;
    }

    // Validaciones de lote
    if (requiereLote) {
      if (!numeroLote.trim()) { setError('El número de lote es obligatorio cuando requiere control de lote.'); return; }
      if (!fechaVencimiento) { setError('La fecha de vencimiento es obligatoria cuando requiere control de lote.'); return; }
      if (new Date(fechaVencimiento) <= new Date()) { setError('La fecha de vencimiento debe ser futura.'); return; }
    }

    setGuardando(true);
    try {
      // Subir imagen si existe
      let imagenUrl: string | null = null;
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('productos')
          .upload(fileName, imageFile);

        if (uploadError) throw new Error('Error subiendo imagen: ' + uploadError.message);

        const { data: urlData } = supabase.storage
          .from('productos')
          .getPublicUrl(fileName);
        imagenUrl = urlData.publicUrl;
      }

      // Crear producto
      const { data: producto, error: errProd } = await supabase
        .from('productos')
        .insert({
          tenant_id: usuario!.tenant_id,
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || null,
          sku: sku.trim().toUpperCase(),
          codigo_barras: codigoBarras.trim() || null,
          categoria_id: categoriaId,
          unidad_id: unidadId,
          imagen_url: imagenUrl,
          activo: true,
        })
        .select('id')
        .single();

      if (errProd || !producto) throw new Error(errProd?.message ?? 'Error al crear el producto');

      // Guardar configuración de lote
      await supabase.from('productos_config').insert({
        producto_id: producto.id,
        requiere_lote: requiereLote,
        dias_alerta_vencimiento: 30,
        permite_venta_vencido: false,
      });

      // Crear presentaciones
      const { data: presCreadas, error: errPres } = await supabase
        .from('presentaciones')
        .insert(presentaciones.map(p => ({
          producto_id: producto.id,
          nombre: p.nombre.trim(),
          cantidad: parseFloat(p.cantidad),
          unidad_id: p.unidad_id,
          precio_compra: parseFloat(p.precio_compra || '0'),
          precio_venta: parseFloat(p.precio_venta),
          activo: true,
        })))
        .select('id');

      if (errPres || !presCreadas) throw new Error(errPres?.message ?? 'Error al crear las presentaciones');

      // Resolver almacén para stock
      let almacenStockId: string | null = null;
      if (esForzado) {
        if (usuario!.destino_forzado_tipo === 'almacen') {
          almacenStockId = usuario!.destino_forzado_id;
        } else {
          const { data: suc } = await supabase
            .from('sucursales')
            .select('almacen_central_id')
            .eq('id', usuario!.destino_forzado_id)
            .single();
          almacenStockId = suc?.almacen_central_id ?? null;
        }
      } else if (tipoDestino === 'almacen') {
        almacenStockId = destinoId;
      } else if (tipoDestino === 'sucursal') {
        const { data: suc } = await supabase
          .from('sucursales')
          .select('almacen_central_id')
          .eq('id', destinoId)
          .single();
        almacenStockId = suc?.almacen_central_id ?? null;
      }

      // Crear stock inicial y lote si aplica
      if (almacenStockId) {
        for (const pres of presCreadas) {
          // Insertar stock
          const { data: stockData, error: errStock } = await supabase
            .from('stocks')
            .insert({
              tenant_id: usuario!.tenant_id,
              almacen_id: almacenStockId,
              presentacion_id: pres.id,
              cantidad: parseFloat(cantidadInicial || '0'),
              cantidad_minima: parseFloat(cantidadMinima || '0'),
              cantidad_maxima: 0,
            })
            .select('id')
            .single();

          if (errStock) throw new Error(errStock.message);

          // Si requiere lote, crear lote y actualizar stock con lote_id
          if (requiereLote && stockData) {
            const { data: loteData, error: errLote } = await supabase
              .from('lotes')
              .insert({
                tenant_id: usuario!.tenant_id,
                presentacion_id: pres.id,
                almacen_id: almacenStockId,
                numero_lote: numeroLote.trim().toUpperCase(),
                fecha_fabricacion: fechaFabricacion || null,
                fecha_vencimiento: fechaVencimiento,
                cantidad_inicial: parseFloat(cantidadInicial || '0'),
                cantidad_actual: parseFloat(cantidadInicial || '0'),
                activo: true,
              })
              .select('id')
              .single();

            if (errLote) throw new Error('Error creando lote: ' + errLote.message);

            // Actualizar stock con lote_id
            await supabase
              .from('stocks')
              .update({ lote_id: loteData.id })
              .eq('id', stockData.id);
          }
        }
      }

      setExito(true);
      setTimeout(() => router.push('/productos'), 1500);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error inesperado.');
    } finally {
      setGuardando(false);
    }
  }

  // ── Selector de unidades agrupado ─────────────────────────────────────────
  const SelectUnidad = useCallback(({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
    const grupos = unidades.reduce<Record<string, Unidad[]>>((acc, u) => {
      const cat = u.categoria ?? 'otras';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(u);
      return acc;
    }, {});

    return (
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">Seleccionar unidad</option>
        {Object.entries(grupos).map(([cat, items]) => (
          <optgroup key={cat} label={CATEGORIA_LABELS[cat] ?? cat}>
            {items.map(u => (
              <option key={u.id} value={u.id}>{u.nombre} ({u.simbolo})</option>
            ))}
          </optgroup>
        ))}
      </select>
    );
  }, [unidades]);

  // ── Pantallas especiales ──────────────────────────────────────────────────
  if (cargandoSesion) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        Verificando acceso...
      </div>
    );
  }

  if (accesoDenegado) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <AlertCircle className="w-10 h-10 text-red-500" />
        <p className="text-lg font-medium">Acceso no permitido</p>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          Solo <strong>Bodeguero</strong>, <strong>Gerente de Sucursal</strong>, <strong>Gerente General</strong> y <strong>Super Admin</strong> pueden registrar productos.
        </p>
        <Link href="/dashboard">
          <Button variant="outline">Volver al inicio</Button>
        </Link>
      </div>
    );
  }

  if (exito) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-green-600">
        <CheckCircle className="w-10 h-10" />
        <p className="text-lg font-medium">Producto creado correctamente</p>
        <p className="text-sm text-muted-foreground">Redirigiendo...</p>
      </div>
    );
  }

  const puedeElegirDestino = usuario?.rol === 'super_admin' || usuario?.rol === 'gerente_general';

  // ── Render principal ──────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Link href="/productos" className="text-blue-600 hover:text-blue-700">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <span className="text-sm text-muted-foreground">Productos</span>
        <span className="text-sm text-muted-foreground">/</span>
        <span className="text-sm font-medium">Nuevo Producto</span>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Crear Nuevo Producto</h1>
          <p className="text-muted-foreground mt-2">Completa el formulario para registrar un nuevo producto</p>
        </div>
        {usuario && (
          <div className="text-right text-sm">
            <p className="text-muted-foreground">Sesión como</p>
            <p className="font-medium">{usuario.nombre} {usuario.apellido}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
              {usuario.rol.replace(/_/g, ' ')}
            </span>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna principal */}
        <div className="lg:col-span-2 space-y-6">

          {/* Información general */}
          <Card>
            <CardHeader><CardTitle>Información General</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre del Producto *</label>
                <Input 
                  placeholder="Ej: Aceite de Oliva Extra Virgen" 
                  value={nombre} 
                  onChange={e => setNombre(e.target.value)} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Descripción</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe el producto..." 
                  rows={3}
                  value={descripcion} 
                  onChange={e => setDescripcion(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">SKU *</label>
                  <Input 
                    placeholder="Ej: ACE-OLI-001" 
                    value={sku} 
                    onChange={e => setSku(e.target.value)} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Código de Barras</label>
                  <Input 
                    placeholder="Ej: 7791111111111" 
                    value={codigoBarras} 
                    onChange={e => setCodigoBarras(e.target.value)} 
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Categorización */}
          <Card>
            <CardHeader><CardTitle>Categorización</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Categoría *</label>
                  <select 
                    value={categoriaId} 
                    onChange={e => setCategoriaId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="">{cargandoDatos ? 'Cargando...' : 'Seleccionar categoría'}</option>
                    {categorias.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Unidad Base *</label>
                  {cargandoDatos ? (
                    <Input disabled placeholder="Cargando unidades..." />
                  ) : (
                    <SelectUnidad value={unidadId} onChange={setUnidadId} />
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    Unidad principal. Cada presentación puede tener la suya.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Presentaciones */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Presentaciones
                <Button type="button" variant="outline" size="sm" onClick={agregarPresentacion}>
                  <Plus className="w-4 h-4 mr-1" /> Agregar presentación
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Agrega las presentaciones del producto. La cantidad y unidad definen el tamaño de cada presentación.
              </p>
              {presentaciones.length === 0 && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    Sin presentaciones. Agrega al menos una para continuar.
                  </p>
                </div>
              )}
              {presentaciones.map(p => (
                <div key={p._key} className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50/50">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-muted-foreground">
                      Presentación {p._key}
                    </span>
                    <button 
                      type="button" 
                      onClick={() => eliminarPresentacion(p._key)} 
                      className="text-red-500 hover:text-red-700 p-1 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre *</label>
                    <Input 
                      placeholder="Ej: Botella 500ml" 
                      value={p.nombre} 
                      onChange={e => actualizarPresentacion(p._key, 'nombre', e.target.value)} 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Cantidad *</label>
                      <Input 
                        type="number" 
                        min="0" 
                        step="0.01" 
                        placeholder="500"
                        value={p.cantidad} 
                        onChange={e => actualizarPresentacion(p._key, 'cantidad', e.target.value)} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Unidad *</label>
                      <SelectUnidad 
                        value={p.unidad_id} 
                        onChange={v => actualizarPresentacion(p._key, 'unidad_id', v)} 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Precio Compra</label>
                      <Input 
                        type="number" 
                        min="0" 
                        step="0.01" 
                        placeholder="0.00"
                        value={p.precio_compra} 
                        onChange={e => actualizarPresentacion(p._key, 'precio_compra', e.target.value)} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Precio Venta *</label>
                      <Input 
                        type="number" 
                        min="0" 
                        step="0.01" 
                        placeholder="0.00"
                        value={p.precio_venta} 
                        onChange={e => actualizarPresentacion(p._key, 'precio_venta', e.target.value)} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Control de Lote y Vencimiento (NUEVO) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Control de Lote y Vencimiento
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="requiereLote"
                  checked={requiereLote}
                  onChange={e => setRequiereLote(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="requiereLote" className="text-sm font-medium cursor-pointer">
                  Este producto requiere control de lote y fecha de vencimiento
                </label>
              </div>

              {requiereLote && (
                <div className="space-y-4 border-l-2 border-blue-200 pl-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Número de Lote *
                      </label>
                      <Input
                        placeholder="Ej: L-2024-001"
                        value={numeroLote}
                        onChange={e => setNumeroLote(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Fecha de Fabricación
                      </label>
                      <Input
                        type="date"
                        value={fechaFabricacion}
                        onChange={e => setFechaFabricacion(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Fecha de Vencimiento *
                    </label>
                    <Input
                      type="date"
                      value={fechaVencimiento}
                      onChange={e => setFechaVencimiento(e.target.value)}
                      min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      El sistema alertará cuando este producto esté próximo a vencer.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Destino y stock */}
          <Card>
            <CardHeader><CardTitle>Destino y Stock Inicial</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {!puedeElegirDestino && usuario?.destino_forzado_tipo && (
                <>
                  <div className="bg-green-50 border border-green-200 rounded-md p-3 text-sm text-green-800">
                    El producto se registrará en tu <strong>{usuario.destino_forzado_tipo === 'almacen' ? 'almacén' : 'sucursal'}</strong> asignada.
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {usuario.destino_forzado_tipo === 'almacen' ? 'Almacén' : 'Sucursal'} asignada
                    </label>
                    <Input 
                      disabled 
                      value={usuario.destino_forzado_nombre ?? '—'} 
                      className="bg-gray-50 text-muted-foreground" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Cantidad inicial *</label>
                      <Input 
                        type="number" 
                        min="0" 
                        step="0.01" 
                        placeholder="0"
                        value={cantidadInicial} 
                        onChange={e => setCantidadInicial(e.target.value)} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Cantidad mínima</label>
                      <Input 
                        type="number" 
                        min="0" 
                        step="0.01" 
                        placeholder="0"
                        value={cantidadMinima} 
                        onChange={e => setCantidadMinima(e.target.value)} 
                      />
                    </div>
                  </div>
                </>
              )}

              {puedeElegirDestino && (
                <>
                  <p className="text-sm text-muted-foreground">
                    Puedes crear el producto sin asignarlo, o asignarlo ahora a un almacén o sucursal con stock inicial.
                  </p>
                  <div className="flex gap-2">
                    {(['ninguno', 'almacen', 'sucursal'] as TipoDestino[]).map(t => (
                      <button 
                        key={t} 
                        type="button"
                        onClick={() => { setTipoDestino(t); setDestinoId(''); }}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                          tipoDestino === t 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {t === 'ninguno' ? 'Sin asignación' : t === 'almacen' ? 'Almacén' : 'Sucursal'}
                      </button>
                    ))}
                  </div>

                  {tipoDestino === 'ninguno' && (
                    <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-sm text-amber-800">
                      El producto quedará en el catálogo sin stock. Puedes asignarlo después desde inventario.
                    </div>
                  )}

                  {(tipoDestino === 'almacen' || tipoDestino === 'sucursal') && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          {tipoDestino === 'almacen' ? 'Almacén' : 'Sucursal'} de destino *
                        </label>
                        <select 
                          value={destinoId} 
                          onChange={e => setDestinoId(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        >
                          <option value="">Seleccionar...</option>
                          {(tipoDestino === 'almacen' ? almacenes : sucursales).map(i => (
                            <option key={i.id} value={i.id}>
                              {i.nombre}{'tipo' in i ? ` · ${i.tipo}` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Cantidad inicial *</label>
                          <Input 
                            type="number" 
                            min="0" 
                            step="0.01" 
                            placeholder="0"
                            value={cantidadInicial} 
                            onChange={e => setCantidadInicial(e.target.value)} 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Cantidad mínima</label>
                          <Input 
                            type="number" 
                            min="0" 
                            step="0.01" 
                            placeholder="0"
                            value={cantidadMinima} 
                            onChange={e => setCantidadMinima(e.target.value)} 
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Columna lateral */}
        <div className="space-y-6">
          {/* Imagen */}
          <Card>
            <CardHeader><CardTitle>Imagen del Producto</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div 
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-colors"
                onClick={() => document.getElementById('file-input')?.click()}
              >
                {previewUrl ? (
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="mx-auto max-h-48 object-contain rounded" 
                  />
                ) : (
                  <>
                    <div className="text-4xl mb-2">📸</div>
                    <p className="text-sm font-medium">Haz clic o arrastra una imagen</p>
                    <p className="text-xs text-muted-foreground mt-1">JPG, PNG • Máx. 5MB</p>
                  </>
                )}
              </div>

              <input 
                id="file-input"
                type="file" 
                accept="image/*" 
                className="hidden"
                onChange={handleImageChange}
              />

              {imageFile && (
                <p className="text-xs text-green-600 text-center">✓ Imagen lista para subir</p>
              )}
            </CardContent>
          </Card>

          {/* Botones */}
          <div className="space-y-2 flex flex-col">
            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700" 
              onClick={handleGuardar} 
              disabled={guardando}
            >
              {guardando ? 'Guardando...' : 'Crear Producto'}
            </Button>
            <Link href="/productos">
              <Button variant="outline" className="w-full">Cancelar</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}