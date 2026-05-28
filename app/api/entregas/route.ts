// app/api/entregas/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const body = await request.json();
  const { almacen_origen_id, almacen_destino_id, numero_guia, observaciones, productos } = body;

  // Obtener usuario actual
  const { data: { user } } = await supabase.auth.getUser();
  
  // Generar número de documento
  const hoy = new Date();
  const fechaStr = hoy.toISOString().split('T')[0];
  const { count: entregaCount } = await supabase
    .from('documentos_entrega')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', `${fechaStr}T00:00:00`)
    .lte('created_at', `${fechaStr}T23:59:59`);
  
  const numeroEntrega = (entregaCount || 0) + 1;
  const numeroDocumento = `ENT-${fechaStr}-${String(numeroEntrega).padStart(4, '0')}`;

  // Crear documento
  const { data: documento, error: docError } = await supabase
    .from('documentos_entrega')
    .insert({
      tenant_id: user?.user_metadata?.tenant_id,
      numero_documento: numeroDocumento,
      numero_entrega_dia: numeroEntrega,
      fecha_emision: hoy.toISOString(),
      almacen_origen_id,
      almacen_destino_id,
      preparado_por: user?.id,
      observaciones,
      estado: 'confirmado',
      numero_guia
    })
    .select()
    .single();

  if (docError) {
    return NextResponse.json({ error: docError.message }, { status: 500 });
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
      .eq('almacen_id', almacen_origen_id)
      .eq('presentacion_id', producto.presentacion_id)
      .single();

    if (stock) {
      await supabase
        .from('stocks')
        .update({ cantidad: stock.cantidad - producto.cantidad })
        .eq('id', stock.id);
    }
  }

  return NextResponse.json({ id: documento.id, numero_documento: numeroDocumento });
}