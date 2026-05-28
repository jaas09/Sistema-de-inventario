import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyAuth } from '@/lib/auth/utils';

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const supabase = await createClient();
    const tenantId = auth.tenant_id;

    // Obtener estadísticas
    const [
      { count: totalProductos },
      { count: totalVentas },
      { count: totalInventario },
    ] = await Promise.all([
      supabase
        .from('productos')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId),
      supabase
        .from('ventas')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId),
      supabase
        .from('inventario')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId),
    ]);

    // Obtener últimas 5 ventas
    const { data: ultimasVentas } = await supabase
      .from('ventas')
      .select('id, fecha, total, estado')
      .eq('tenant_id', tenantId)
      .order('fecha', { ascending: false })
      .limit(5);

    // Obtener productos con bajo stock
    const { data: productosAgotados } = await supabase
      .from('inventario')
      .select('productos(nombre), cantidad_minima, cantidad')
      .eq('tenant_id', tenantId)
      .lt('cantidad', 'cantidad_minima')
      .limit(5);

    return NextResponse.json({
      stats: {
        totalProductos: totalProductos || 0,
        totalVentas: totalVentas || 0,
        totalInventario: totalInventario || 0,
      },
      ultimasVentas: ultimasVentas || [],
      productosAgotados: productosAgotados || [],
    });
  } catch (error) {
    console.error('[v0] Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Error obteniendo estadísticas' },
      { status: 500 }
    );
  }
}
