// hooks/useAuth.ts
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { Rol, Permiso } from '@/lib/auth/permissions';
import { tienePermiso } from '@/lib/auth/permissions';

interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: Rol;
  tenant_id: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function cargarUsuario() {
      try {
        const res = await fetch('/api/auth/me', {
          credentials: 'include',
          cache: 'no-store',
        });

        if (!res.ok) {
          setUser(null);
          if (pathname !== '/auth/login') {
            router.push('/auth/login');
          }
          return;
        }

        const data = await res.json();
        setUser(data.user);
      } catch (error) {
        console.error('Error cargando usuario:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    cargarUsuario();
  }, [pathname, router]);

  const can = (permiso: Permiso): boolean => {
    if (!user) return false;
    return tienePermiso(user.rol, permiso);
  };

  const isRole = (rol: Rol): boolean => {
    return user?.rol === rol;
  };

  return {
    user,
    loading,
    isAuthenticated: !!user,
    can,
    isRole,
    rol: user?.rol,
  };
}