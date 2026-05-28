import { Sidebar } from '@/components/layout/Sidebar';

export default function RootPage() {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex flex-col flex-1 lg:pl-64">
        {/* Top navigation */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-white border-b border-gray-200 px-4 py-3 sm:px-6 lg:px-8">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Mi Supermercado</h2>
            <p className="text-xs text-gray-600">Sucursal Principal</p>
          </div>
          <div className="text-sm text-gray-600">
            {new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          {/* Importar el dashboard aquí */}
          <DashboardContent />
        </main>
      </div>
    </div>
  );
}

// Componente del dashboard
function DashboardContent() {
  return (
    <div className="space-y-8">
      {/* Título */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Bienvenido al sistema de gestión de supermercado</p>
      </div>

      {/* Accesos rápidos */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Accesos Rápidos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <a href="/productos/nuevo" className="block">
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer h-full">
              <h3 className="font-semibold">Nuevo Producto</h3>
              <p className="text-sm text-gray-600 mt-1">Agregar un nuevo producto al catálogo</p>
            </div>
          </a>

          <a href="/productos" className="block">
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer h-full">
              <h3 className="font-semibold">Ver Productos</h3>
              <p className="text-sm text-gray-600 mt-1">Catálogo completo de productos</p>
            </div>
          </a>

          <a href="/ventas/caja" className="block">
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer h-full">
              <h3 className="font-semibold">Nueva Venta</h3>
              <p className="text-sm text-gray-600 mt-1">Registrar una venta en caja</p>
            </div>
          </a>

          <a href="/inventario" className="block">
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer h-full">
              <h3 className="font-semibold">Inventario</h3>
              <p className="text-sm text-gray-600 mt-1">Consultar y ajustar stock</p>
            </div>
          </a>

          <a href="/configuracion" className="block">
            <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer h-full">
              <h3 className="font-semibold">Configuración</h3>
              <p className="text-sm text-gray-600 mt-1">Sucursales, almacenes y usuarios</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
