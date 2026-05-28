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

// GET /api/productos/categorias
export async function GET() {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categorias')
    .select('id, nombre, descripcion, activo')
    .eq('tenant_id', tenant_id)
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/productos/categorias
export async function POST(request: NextRequest) {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const { nombre, descripcion } = await request.json();

  if (!nombre) return NextResponse.json({ error: 'El nombre es obligatorio.' }, { status: 400 });

  const supabase = await createClient();

  // Verificar que no exista con el mismo nombre en este tenant
  const { data: existe } = await supabase
    .from('categorias')
    .select('id')
    .eq('tenant_id', tenant_id)
    .eq('nombre', nombre)
    .single();

  if (existe) return NextResponse.json({ error: 'Ya existe una categoría con ese nombre.' }, { status: 409 });

  const { data, error } = await supabase
    .from('categorias')
    .insert({ tenant_id, nombre, descripcion: descripcion || null, activo: true })
    .select('id, nombre, descripcion')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}