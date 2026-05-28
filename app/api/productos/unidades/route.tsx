



import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/productos/unidades
// Las unidades son globales (no tienen tenant_id)
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('unidades')
    .select('id, nombre, simbolo')
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}