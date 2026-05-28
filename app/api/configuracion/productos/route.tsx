import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyToken } from '@/lib/auth/utils';
import { cookies } from 'next/headers';

async function getTenantId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  try {
    const payload = verifyToken(token);
    return payload.tenant_id as string;
  } catch { return null; }
}

// GET /api/productos
export async function GET() {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('productos')
    .select(`
      id, nombre, descripcion, sku, codigo_barras, activo,
      categoria:categoria_id ( id, nombre ),
      unidad:unidad_id ( id, nombre, simbolo ),
      presentaciones ( id, nombre, cantidad, precio_compra, precio_venta, activo,
        unidad:unidad_id ( nombre, simbolo )
      )
    `)
    .eq('tenant_id', tenant_id)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/productos
export async function POST(request: NextRequest) {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = await request.json();
  const { nombre, descripcion, sku, codigo_barras, categoria_id, unidad_id, presentaciones } = body;

  // Validaciones
  if (!nombre || !sku || !categoria_id || !unidad_id) {
    return NextResponse.json({ error: 'Faltan campos obligatorios del producto.' }, { status: 400 });
  }
  if (!presentaciones || presentaciones.length === 0) {
    return NextResponse.json({ error: 'Debes agregar al menos una presentación.' }, { status: 400 });
  }
  for (const p of presentaciones) {
    if (!p.nombre || !p.cantidad || !p.unidad_id || !p.precio_compra || !p.precio_venta) {
      return NextResponse.json({ error: `Presentación "${p.nombre || 'sin nombre'}" tiene campos incompletos.` }, { status: 400 });
    }
  }

  const supabase = await createClient();

  // Verificar SKU único dentro del tenant
  const { data: skuExiste } = await supabase
    .from('productos')
    .select('id')
    .eq('tenant_id', tenant_id)
    .eq('sku', sku)
    .single();

  if (skuExiste) {
    return NextResponse.json({ error: `Ya existe un producto con el SKU "${sku}".` }, { status: 409 });
  }

  // Crear producto
  const { data: producto, error: prodError } = await supabase
    .from('productos')
    .insert({ tenant_id, nombre, descripcion: descripcion || null, sku, codigo_barras: codigo_barras || null, categoria_id, unidad_id, activo: true })
    .select('id')
    .single();

  if (prodError || !producto) {
    return NextResponse.json({ error: prodError?.message || 'Error al crear el producto.' }, { status: 500 });
  }

  // Crear presentaciones
  const presInsert = presentaciones.map((p: any) => ({
    producto_id: producto.id,
    nombre: p.nombre,
    cantidad: Number(p.cantidad),
    unidad_id: p.unidad_id,
    precio_compra: Number(p.precio_compra),
    precio_venta: Number(p.precio_venta),
    margen_ganancia: Number(p.precio_venta) > 0
      ? Number((((Number(p.precio_venta) - Number(p.precio_compra)) / Number(p.precio_venta)) * 100).toFixed(2))
      : 0,
    activo: true,
  }));

  const { error: presError } = await supabase.from('presentaciones').insert(presInsert);

  if (presError) {
    // Rollback manual: eliminar el producto si fallan las presentaciones
    await supabase.from('productos').delete().eq('id', producto.id);
    return NextResponse.json({ error: presError.message }, { status: 500 });
  }

  return NextResponse.json({ id: producto.id }, { status: 201 });
}