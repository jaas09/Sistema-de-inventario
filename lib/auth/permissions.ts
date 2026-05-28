// lib/auth/permissions.ts

export type Rol = 
  | 'cajero' 
  | 'bodeguero' 
  | 'gerente_sucursal' 
  | 'gerente_general' 
  | 'super_admin';

export interface MenuItem {
  href: string;
  label: string;
  icon: string;
  roles: Rol[];
}

export const MENU_ITEMS: MenuItem[] = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    roles: ['gerente_general', 'super_admin', 'gerente_sucursal']
  },
  {
    href: '/ventas',
    label: 'Ventas',
    icon: 'ShoppingCart',
    roles: ['cajero', 'gerente_sucursal', 'gerente_general', 'super_admin']
  },
  {
    href: '/productos',
    label: 'Productos',
    icon: 'Package',
    roles: ['bodeguero', 'gerente_sucursal', 'gerente_general', 'super_admin']
  },
  {
    href: '/productos/nuevo',
    label: 'Nuevo Producto',
    icon: 'PackagePlus',
    roles: ['bodeguero', 'gerente_general', 'super_admin']
  },
  {
    href: '/recibir',
    label: 'Recibir Productos',
    icon: 'Truck',
    roles: ['bodeguero', 'gerente_general', 'super_admin']
  },
  {
    href: '/enviar',
    label: 'Enviar Productos',
    icon: 'PackageCheck',
    roles: ['bodeguero', 'gerente_general', 'super_admin']
  },
  {
    href: '/sucursal/recibir',
    label: 'Recibir Envíos',
    icon: 'ClipboardList',
    roles: ['gerente_sucursal']
  },
  {
    href: '/productos/buscar',
    label: 'Buscar Productos',
    icon: 'Search',
    roles: ['cajero']
  },
  {
    href: '/inventario',
    label: 'Inventario',
    icon: 'Warehouse',
    roles: ['gerente_sucursal', 'gerente_general', 'super_admin']
  },
  {
    href: '/cajeros',
    label: 'Cajeros',
    icon: 'Users',
    roles: ['gerente_sucursal', 'gerente_general', 'super_admin']
  },
  {
    href: '/reportes',
    label: 'Reportes',
    icon: 'BarChart3',
    roles: ['gerente_general', 'super_admin']
  },
  {
    href: '/configuraciones',
    label: 'Configuraciones',
    icon: 'Settings',
    roles: ['gerente_general', 'super_admin']
  },
];

export const MENU_POR_ROL: Record<Rol, MenuItem[]> = {
  cajero: MENU_ITEMS.filter(item => item.roles.includes('cajero')),
  bodeguero: MENU_ITEMS.filter(item => item.roles.includes('bodeguero')),
  gerente_sucursal: MENU_ITEMS.filter(item => item.roles.includes('gerente_sucursal')),
  gerente_general: MENU_ITEMS.filter(item => item.roles.includes('gerente_general')),
  super_admin: MENU_ITEMS,
};

export const REDIRECT_POR_ROL: Record<Rol, string> = {
  cajero: '/ventas',
  bodeguero: '/recibir',
  gerente_sucursal: '/sucursal/recibir',
  gerente_general: '/dashboard',
  super_admin: '/dashboard',
};

export const PERMISOS = {
  crear_producto: ['bodeguero', 'gerente_general', 'super_admin'],
  editar_producto: ['bodeguero', 'gerente_sucursal', 'gerente_general', 'super_admin'],
  eliminar_producto: ['gerente_general', 'super_admin'],
  ver_ventas: ['cajero', 'gerente_sucursal', 'gerente_general', 'super_admin'],
  crear_venta: ['cajero', 'gerente_sucursal', 'gerente_general', 'super_admin'],
  gestionar_cajeros: ['gerente_sucursal', 'gerente_general', 'super_admin'],
  ver_reportes: ['gerente_general', 'super_admin'],
  configurar_sistema: ['gerente_general', 'super_admin'],
  recibir_productos: ['bodeguero', 'gerente_general', 'super_admin'],
  enviar_productos: ['bodeguero', 'gerente_general', 'super_admin'],
  recibir_envios_sucursal: ['gerente_sucursal'],
};