// Tipos para la base de datos Supabase
// Auto-generados basados en el esquema SQL

// Enums
export type UserRole = 'super_admin' | 'gerente_general' | 'gerente_sucursal' | 'cajero' | 'bodeguero' | 'contador';
export type TransferenceStatus = 'pendiente' | 'enviado' | 'recibido' | 'rechazado';
export type SalesStatus = 'pendiente' | 'completada' | 'anulada';
export type PaymentMethod = 'efectivo' | 'tarjeta_debito' | 'tarjeta_credito' | 'cheque' | 'transferencia' | 'otro';

// Tablas principales
export interface Tenant {
  id: string;
  nombre: string;
  rut: string;
  razon_social: string;
  email: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  region: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Usuario {
  id: string;
  tenant_id: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  rol: UserRole;
  contrasena_hash: string;
  activo: boolean;
  ultimo_acceso?: string;
  created_at: string;
  updated_at: string;
}

export interface Sucursal {
  id: string;
  tenant_id: string;
  nombre: string;
  direccion: string;
  ciudad: string;
  telefono: string;
  email: string;
  almacen_central_id: string;
  gerente_id?: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Almacen {
  id: string;
  tenant_id: string;
  nombre: string;
  direccion: string;
  tipo: 'central' | 'sucursal';
  responsable_id?: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Categoria {
  id: string;
  tenant_id: string;
  nombre: string;
  descripcion?: string;
  icono?: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Unidad {
  id: string;
  nombre: string;
  simbolo: string;
  activo: boolean;
}

export interface Producto {
  id: string;
  tenant_id: string;
  nombre: string;
  descripcion?: string;
  sku: string;
  codigo_barras?: string;
  categoria_id: string;
  unidad_id: string;
  imagen_url?: string;
  icono_url?: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Presentacion {
  id: string;
  producto_id: string;
  nombre: string;
  cantidad: number;
  unidad_id: string;
  precio_compra: number;
  precio_venta: number;
  margen_ganancia: number;
  impuesto_id?: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Impuesto {
  id: string;
  tenant_id: string;
  nombre: string;
  porcentaje: number;
  activo: boolean;
}

export interface Stock {
  id: string;
  tenant_id: string;
  almacen_id: string;
  presentacion_id: string;
  cantidad: number;
  cantidad_minima: number;
  cantidad_maxima: number;
  updated_at: string;
}

export interface Lote {
  id: string;
  tenant_id: string;
  presentacion_id: string;
  numero_lote: string;
  fecha_fabricacion: string;
  fecha_vencimiento: string;
  cantidad_inicial: number;
  cantidad_actual: number;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Venta {
  id: string;
  tenant_id: string;
  numero_factura: string;
  sucursal_id: string;
  cajero_id: string;
  cliente_id?: string;
  total_sin_impuesto: number;
  total_impuesto: number;
  descuento: number;
  total: number;
  estado: SalesStatus;
  observaciones?: string;
  created_at: string;
  updated_at: string;
}

export interface VentaDetalle {
  id: string;
  venta_id: string;
  presentacion_id: string;
  cantidad: number;
  precio_unitario: number;
  impuesto: number;
  subtotal: number;
  created_at: string;
}

export interface Pago {
  id: string;
  venta_id: string;
  metodo: PaymentMethod;
  monto: number;
  referencia?: string;
  created_at: string;
}

export interface CajaMovimiento {
  id: string;
  tenant_id: string;
  caja_id: string;
  tipo: 'apertura' | 'cierre' | 'ingreso' | 'egreso';
  monto: number;
  concepto: string;
  usuario_id: string;
  created_at: string;
}

export interface Transferencia {
  id: string;
  tenant_id: string;
  almacen_origen_id: string;
  almacen_destino_id: string;
  usuario_origen_id: string;
  usuario_destino_id?: string;
  estado: TransferenceStatus;
  observaciones?: string;
  created_at: string;
  updated_at: string;
}

export interface TransferenciaDetalle {
  id: string;
  transferencia_id: string;
  presentacion_id: string;
  cantidad: number;
  cantidad_recibida?: number;
  created_at: string;
}

export interface Cliente {
  id: string;
  tenant_id: string;
  nombre: string;
  rut?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

// Tipos para respuestas API
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Contexto de usuario autenticado
export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: UserRole;
  tenant_id: string;
  sucursal_id?: string;
  iat: number;
  exp: number;
}
