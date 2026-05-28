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

// GET /api/configuracion/sucursales
export async function GET() {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('sucursales')
    .select(`
      id, nombre, direccion, ciudad, telefono, email, activo, gerente_id,
      gerente:gerente_id ( nombre, apellido )
    `)
    .eq('tenant_id', tenant_id)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/configuracion/sucursales
export async function POST(request: NextRequest) {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = await request.json();
  const { nombre, direccion, ciudad, telefono, email, gerente_id } = body;

  if (!nombre || !direccion) {
    return NextResponse.json({ error: 'Nombre y dirección son obligatorios.' }, { status: 400 });
  }
  if (!gerente_id) {
    return NextResponse.json({ error: 'Debes asignar un gerente de sucursal.' }, { status: 400 });
  }

  const supabase = await createClient();

  // Verificar que el gerente existe, pertenece al tenant y tiene rol gerente_sucursal
  const { data: gerente, error: gerenteError } = await supabase
    .from('usuarios')
    .select('id, rol')
    .eq('id', gerente_id)
    .eq('tenant_id', tenant_id)
    .eq('rol', 'gerente_sucursal')
    .eq('activo', true)
    .single();

  if (gerenteError || !gerente) {
    return NextResponse.json({ error: 'El gerente seleccionado no es válido.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('sucursales')
    .insert({
      tenant_id, nombre, direccion,
      ciudad: ciudad || null,
      telefono: telefono || null,
      email: email || null,
      gerente_id,
    })
    .select(`
      id, nombre, direccion, ciudad, telefono, email, activo, gerente_id,
      gerente:gerente_id ( nombre, apellido )
    `)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}