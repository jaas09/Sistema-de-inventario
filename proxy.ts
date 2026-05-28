// proxy.ts (RAÍZ DEL PROYECTO) - Next.js 16
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth/utils';
import type { Rol } from './lib/auth/permissions';

const RUTAS_PUBLICAS = [
  '/auth/login',
  '/auth/register',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/me',
  '/_next',
  '/favicon.ico',
  '/icon',
  '/icon-light',
  '/icon-dark',
  '/apple-icon',
];

// ✅ CORREGIDO: Rutas reales según tu estructura
const HOME_POR_ROL: Record<Rol, string> = {
  cajero: '/ventas',
  bodeguero: '/productos/nuevo',
  gerente_sucursal: '/inventario',
  gerente_general: '/',  // Dashboard raíz
  super_admin: '/',        // Dashboard raíz
};

const RUTAS_POR_ROL: Record<Rol, string[]> = {
  cajero: ['/ventas', '/api/ventas'],
  bodeguero: ['/productos', '/inventario', '/api/productos', '/api/inventario'],
  gerente_sucursal: ['/inventario', '/productos', '/ventas', '/api/inventario', '/api/productos', '/api/ventas'],
  gerente_general: ['/', '/productos', '/inventario', '/ventas', '/configuracion', '/api/productos', '/api/inventario', '/api/ventas', '/api/configuracion'],
  super_admin: [], // Todo permitido
};

function esRutaPublica(pathname: string): boolean {
  return RUTAS_PUBLICAS.some(ruta => pathname.startsWith(ruta));
}

function rutaPermitida(pathname: string, rol: Rol): boolean {
  if (rol === 'super_admin') return true;
  const rutasPermitidas = RUTAS_POR_ROL[rol] || [];
  return rutasPermitidas.some(ruta => pathname === ruta || pathname.startsWith(ruta + '/'));
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (esRutaPublica(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth_token')?.value;

  if (!token) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const user = verifyToken(token);

  if (!user) {
    const response = NextResponse.redirect(new URL('/auth/login', request.url));
    response.cookies.delete('auth_token');
    return response;
  }

  const rol = user.rol as Rol;
  const homeUrl = HOME_POR_ROL[rol] || '/';

  // ✅ CORREGIDO: Solo redirigir / si el home NO es /
  if (pathname === '/' && homeUrl !== '/') {
    return NextResponse.redirect(new URL(homeUrl, request.url));
  }

  // Si ya está en su home permitido, dejar pasar
  if (pathname === homeUrl || pathname.startsWith(homeUrl + '/')) {
    return NextResponse.next();
  }

  // Verificar permisos para otras rutas
  if (!rutaPermitida(pathname, rol)) {
    return NextResponse.redirect(new URL(homeUrl, request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', user.id);
  requestHeaders.set('x-user-rol', user.rol);
  requestHeaders.set('x-tenant-id', user.tenant_id);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}