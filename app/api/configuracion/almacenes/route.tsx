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
  } catch { 
    return null; 
  }
}

// GET - CORREGIDO: NO debe tener request.json()
export async function GET() {
  const tenant_id = await getTenantId();
  console.log('🏭 tenant_id:', tenant_id);
  
  // ✅ ELIMINA estas líneas si existen:
  // const body = await request.json();
  // console.log('📦 body recibido:', body)
  
  if (!tenant_id) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('almacenes')
    .select('*')
    .eq('tenant_id', tenant_id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error GET almacenes:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json(data);
}

// POST - CORRECTO: SÍ puede tener request.json()
export async function POST(request: NextRequest) {
  const tenant_id = await getTenantId();
  
  if (!tenant_id) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    console.log('📦 body recibido:', body);
    
    const { nombre, direccion, tipo } = body;

    // Validaciones
    if (!nombre || !direccion || !tipo) {
      return NextResponse.json(
        { error: 'Nombre, dirección y tipo son obligatorios.' }, 
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Verificar si ya existe un almacén con ese nombre
    const { data: existe } = await supabase
      .from('almacenes')
      .select('id')
      .eq('tenant_id', tenant_id)
      .eq('nombre', nombre)
      .single();

    if (existe) {
      return NextResponse.json(
        { error: 'Ya existe un almacén con ese nombre.' }, 
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from('almacenes')
      .insert({ 
        tenant_id, 
        nombre, 
        direccion, 
        tipo,
        activo: true 
      })
      .select('*')
      .single();

    if (error) {
      console.error('Error POST almacenes:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(data, { status: 201 });
    
  } catch (error) {
    console.error('Error en POST almacenes:', error);
    return NextResponse.json(
      { error: 'Error al procesar la solicitud' }, 
      { status: 500 }
    );
  }
}