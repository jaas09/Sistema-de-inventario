import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyToken } from '@/lib/auth/utils';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

const ROLES_VALIDOS = ['super_admin', 'gerente_general', 'gerente_sucursal', 'cajero', 'bodeguero', 'contador'];

async function getTenantId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  try {
    const payload = verifyToken(token);
    return payload.tenant_id as string;
  } catch { return null; }
}

// GET /api/configuracion/usuarios
export async function GET() {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('usuarios')
    .select('id, nombre, apellido, email, telefono, rol, activo')
    .eq('tenant_id', tenant_id)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/configuracion/usuarios
export async function POST(request: NextRequest) {
  const tenant_id = await getTenantId();
  if (!tenant_id) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = await request.json();
  const { nombre, apellido, email, telefono, rol, contrasena } = body;

  if (!nombre || !apellido || !email || !contrasena) {
    return NextResponse.json({ error: 'Nombre, apellido, email y contraseña son obligatorios.' }, { status: 400 });
  }
  if (!ROLES_VALIDOS.includes(rol)) {
    return NextResponse.json({ error: 'Rol inválido.' }, { status: 400 });
  }
  if (contrasena.length < 6) {
    return NextResponse.json({ error: 'La contraseña debe tener al menos 6 caracteres.' }, { status: 400 });
  }

  const contrasena_hash = await bcrypt.hash(contrasena, 10);

  const supabase = await createClient();

  // Verificar que el email no exista en este tenant
  const { data: existe } = await supabase
    .from('usuarios')
    .select('id')
    .eq('tenant_id', tenant_id)
    .eq('email', email)
    .single();

  if (existe) {
    return NextResponse.json({ error: 'Ya existe un usuario con ese email.' }, { status: 409 });
  }

  const { data, error } = await supabase
    .from('usuarios')
    .insert({ tenant_id, nombre, apellido, email, telefono: telefono || null, rol, contrasena_hash, activo: true })
    .select('id, nombre, apellido, email, rol, activo')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}