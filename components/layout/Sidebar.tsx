// components/layout/Sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  PackagePlus,
  Truck,
  PackageCheck,
  Search,
  Warehouse,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Loader2,
  ArrowLeftRight,
  ClipboardList,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Rol } from '@/lib/auth/permissions';
import { MENU_POR_ROL, MENU_ITEMS } from '@/lib/auth/permissions';

// Íconos disponibles
const ICONS: Record<string, React.ElementType> = {
  LayoutDashboard,
  ShoppingCart,
  Package,
  PackagePlus,
  Truck,
  PackageCheck,
  Search,
  Warehouse,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ArrowLeftRight,
  ClipboardList,
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    async function cargarUsuario() {
      try {
        const res = await fetch('/api/auth/me', {
          credentials: 'include',
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          
          // Debug: Guardar información para mostrar
          const menuDelRol = MENU_POR_ROL[data.user?.rol as Rol] || [];
          setDebugInfo({
            rol: data.user?.rol,
            tenant_id: data.user?.tenant_id,
            menuItemsCount: menuDelRol.length,
            menuItems: menuDelRol.map(item => item.href),
            todasLasRutasDisponibles: MENU_ITEMS.map(item => ({
              href: item.href,
              label: item.label,
              roles: item.roles
            })),
            rutasQueDeberiaVer: ['/recibir', '/enviar'],
            rutasQueVe: menuDelRol.some(item => item.href === '/recibir')
          });
        }
      } catch (error) {
        console.error('Error cargando usuario:', error);
      } finally {
        setLoadingUser(false);
      }
    }
    cargarUsuario();
  }, []);

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingUser) {
    return (
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow items-center justify-center bg-white border-r border-gray-200">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  const menuItems = MENU_POR_ROL[user.rol as Rol] || [];
  const rolLabel = (user.rol as string).replace(/_/g, ' ').toUpperCase();

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white border-r border-gray-200 px-6 py-4">
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">SuperMkt</h1>
              <p className="text-xs text-muted-foreground">{rolLabel}</p>
            </div>
          </div>
        </div>

        {/* PANEL DE DEBUG (solo visible para admin/super_admin) */}
        {(user.rol === 'super_admin' || user.rol === 'gerente_general') && debugInfo && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-xs">
            <details>
              <summary className="font-semibold cursor-pointer">🔧 Debug Info</summary>
              <div className="mt-2 space-y-1">
                <p><strong>Rol:</strong> {debugInfo.rol}</p>
                <p><strong>Total items menú:</strong> {debugInfo.menuItemsCount}</p>
                <p><strong>¿Ve /recibir?:</strong> {debugInfo.rutasQueVe ? '✅ Sí' : '❌ No'}</p>
                <p><strong>Rutas en menú:</strong></p>
                <ul className="pl-4 list-disc">
                  {debugInfo.menuItems.map((ruta: string) => (
                    <li key={ruta}>{ruta}</li>
                  ))}
                </ul>
              </div>
            </details>
          </div>
        )}

        {/* Menú filtrado por rol */}
        <nav className="flex flex-1 flex-col space-y-1">
          {menuItems.map((item) => {
            const Icon = ICONS[item.icon] || Package;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-100 text-blue-900'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer con usuario */}
        <div className="space-y-4 border-t border-gray-200 pt-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
              {user.nombre?.[0]}{user.apellido?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user.nombre} {user.apellido}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
              <p className="text-xs text-gray-400 mt-0.5">Rol: {user.rol}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={isLoading}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            <span>{isLoading ? 'Cerrando...' : 'Cerrar sesión'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}