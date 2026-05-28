-- ============================================================================
-- SISTEMA DE GESTIÓN DE SUPERMERCADO - ESQUEMA DE BASE DE DATOS
-- ============================================================================
-- Este archivo contiene el esquema completo de la base de datos para el
-- sistema de gestión de supermercado. Cópialo y pégalo en Supabase SQL Editor.
-- ============================================================================

-- 1. TABLA DE TENANTS (Empresas/Negocios)
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(255) NOT NULL,
  rut VARCHAR(50) UNIQUE NOT NULL,
  razon_social VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  telefono VARCHAR(20),
  direccion TEXT,
  ciudad VARCHAR(100),
  region VARCHAR(100),
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TABLA DE USUARIOS
CREATE TABLE IF NOT EXISTS public.usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  apellido VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  rol VARCHAR(50) NOT NULL CHECK (rol IN ('super_admin', 'gerente_general', 'gerente_sucursal', 'cajero', 'bodeguero', 'contador')),
  contrasena_hash VARCHAR(255),
  activo BOOLEAN DEFAULT true,
  ultimo_acceso TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

-- 3. TABLA DE SUCURSALES
CREATE TABLE IF NOT EXISTS public.sucursales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  direccion TEXT NOT NULL,
  ciudad VARCHAR(100),
  telefono VARCHAR(20),
  email VARCHAR(255),
  almacen_central_id UUID,
  gerente_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABLA DE ALMACENES
CREATE TABLE IF NOT EXISTS public.almacenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  direccion TEXT,
  tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('central', 'sucursal')),
  responsable_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABLA DE CATEGORÍAS
CREATE TABLE IF NOT EXISTS public.categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  icono VARCHAR(255),
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, nombre)
);

-- 6. TABLA DE UNIDADES DE MEDIDA
CREATE TABLE IF NOT EXISTS public.unidades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(100) NOT NULL UNIQUE,
  simbolo VARCHAR(10) NOT NULL UNIQUE,
  activo BOOLEAN DEFAULT true
);

-- Insertar unidades estándar
INSERT INTO public.unidades (nombre, simbolo) VALUES
  ('Unidad', 'un'),
  ('Kilogramo', 'kg'),
  ('Gramo', 'g'),
  ('Litro', 'l'),
  ('Mililitro', 'ml'),
  ('Metro', 'm'),
  ('Centímetro', 'cm')
ON CONFLICT DO NOTHING;

-- 7. TABLA DE PRODUCTOS
CREATE TABLE IF NOT EXISTS public.productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  sku VARCHAR(100) NOT NULL,
  codigo_barras VARCHAR(255),
  categoria_id UUID NOT NULL REFERENCES public.categorias(id) ON DELETE RESTRICT,
  unidad_id UUID NOT NULL REFERENCES public.unidades(id) ON DELETE RESTRICT,
  imagen_url VARCHAR(500),
  icono_url VARCHAR(500),
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, sku)
);

-- 8. TABLA DE PRESENTACIONES
CREATE TABLE IF NOT EXISTS public.presentaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id UUID NOT NULL REFERENCES public.productos(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  cantidad NUMERIC(10, 2) NOT NULL,
  unidad_id UUID NOT NULL REFERENCES public.unidades(id) ON DELETE RESTRICT,
  precio_compra NUMERIC(12, 2) NOT NULL DEFAULT 0,
  precio_venta NUMERIC(12, 2) NOT NULL DEFAULT 0,
  margen_ganancia NUMERIC(5, 2),
  impuesto_id UUID,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. TABLA DE IMPUESTOS
CREATE TABLE IF NOT EXISTS public.impuestos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  nombre VARCHAR(100) NOT NULL,
  porcentaje NUMERIC(5, 2) NOT NULL,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. TABLA DE STOCK
CREATE TABLE IF NOT EXISTS public.stocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  almacen_id UUID NOT NULL REFERENCES public.almacenes(id) ON DELETE CASCADE,
  presentacion_id UUID NOT NULL REFERENCES public.presentaciones(id) ON DELETE CASCADE,
  cantidad NUMERIC(12, 2) DEFAULT 0,
  cantidad_minima NUMERIC(12, 2) DEFAULT 0,
  cantidad_maxima NUMERIC(12, 2) DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(almacen_id, presentacion_id)
);

-- 11. TABLA DE LOTES
CREATE TABLE IF NOT EXISTS public.lotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  presentacion_id UUID NOT NULL REFERENCES public.presentaciones(id) ON DELETE CASCADE,
  numero_lote VARCHAR(100) NOT NULL,
  fecha_fabricacion DATE,
  fecha_vencimiento DATE NOT NULL,
  cantidad_inicial NUMERIC(12, 2) NOT NULL,
  cantidad_actual NUMERIC(12, 2) NOT NULL,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, numero_lote)
);

-- 12. TABLA DE CLIENTES
CREATE TABLE IF NOT EXISTS public.clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  rut VARCHAR(50),
  email VARCHAR(255),
  telefono VARCHAR(20),
  direccion TEXT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 13. TABLA DE VENTAS
CREATE TABLE IF NOT EXISTS public.ventas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  numero_factura VARCHAR(100) NOT NULL,
  sucursal_id UUID NOT NULL REFERENCES public.sucursales(id) ON DELETE RESTRICT,
  cajero_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
  cliente_id UUID REFERENCES public.clientes(id) ON DELETE SET NULL,
  total_sin_impuesto NUMERIC(12, 2) DEFAULT 0,
  total_impuesto NUMERIC(12, 2) DEFAULT 0,
  descuento NUMERIC(12, 2) DEFAULT 0,
  total NUMERIC(12, 2) DEFAULT 0,
  estado VARCHAR(50) NOT NULL DEFAULT 'completada' CHECK (estado IN ('pendiente', 'completada', 'anulada')),
  observaciones TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, numero_factura)
);

-- 14. TABLA DE DETALLES DE VENTA
CREATE TABLE IF NOT EXISTS public.ventas_detalles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id UUID NOT NULL REFERENCES public.ventas(id) ON DELETE CASCADE,
  presentacion_id UUID NOT NULL REFERENCES public.presentaciones(id) ON DELETE RESTRICT,
  cantidad NUMERIC(12, 2) NOT NULL,
  precio_unitario NUMERIC(12, 2) NOT NULL,
  impuesto NUMERIC(12, 2) DEFAULT 0,
  subtotal NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 15. TABLA DE PAGOS
CREATE TABLE IF NOT EXISTS public.pagos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id UUID NOT NULL REFERENCES public.ventas(id) ON DELETE CASCADE,
  metodo VARCHAR(50) NOT NULL CHECK (metodo IN ('efectivo', 'tarjeta_debito', 'tarjeta_credito', 'cheque', 'transferencia', 'otro')),
  monto NUMERIC(12, 2) NOT NULL,
  referencia VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 16. TABLA DE CAJAS (Apertura/Cierre)
CREATE TABLE IF NOT EXISTS public.cajas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  sucursal_id UUID NOT NULL REFERENCES public.sucursales(id) ON DELETE RESTRICT,
  cajero_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
  monto_inicial NUMERIC(12, 2) NOT NULL DEFAULT 0,
  monto_final NUMERIC(12, 2),
  estado VARCHAR(50) NOT NULL DEFAULT 'abierta' CHECK (estado IN ('abierta', 'cerrada')),
  apertura_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  cierre_at TIMESTAMP WITH TIME ZONE
);

-- 17. TABLA DE MOVIMIENTOS DE CAJA
CREATE TABLE IF NOT EXISTS public.cajas_movimientos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  caja_id UUID NOT NULL REFERENCES public.cajas(id) ON DELETE CASCADE,
  tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('apertura', 'cierre', 'ingreso', 'egreso')),
  monto NUMERIC(12, 2) NOT NULL,
  concepto VARCHAR(255),
  usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 18. TABLA DE TRANSFERENCIAS
CREATE TABLE IF NOT EXISTS public.transferencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  almacen_origen_id UUID NOT NULL REFERENCES public.almacenes(id) ON DELETE RESTRICT,
  almacen_destino_id UUID NOT NULL REFERENCES public.almacenes(id) ON DELETE RESTRICT,
  usuario_origen_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
  usuario_destino_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'enviado', 'recibido', 'rechazado')),
  observaciones TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 19. TABLA DE DETALLES DE TRANSFERENCIA
CREATE TABLE IF NOT EXISTS public.transferencias_detalles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transferencia_id UUID NOT NULL REFERENCES public.transferencias(id) ON DELETE CASCADE,
  presentacion_id UUID NOT NULL REFERENCES public.presentaciones(id) ON DELETE RESTRICT,
  cantidad NUMERIC(12, 2) NOT NULL,
  cantidad_recibida NUMERIC(12, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 20. TABLA DE AUDITORÍA
CREATE TABLE IF NOT EXISTS public.auditoria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  tabla VARCHAR(100) NOT NULL,
  operacion VARCHAR(50) NOT NULL CHECK (operacion IN ('INSERT', 'UPDATE', 'DELETE')),
  registro_id UUID NOT NULL,
  cambios JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================================================

CREATE INDEX idx_usuarios_tenant_id ON public.usuarios(tenant_id);
CREATE INDEX idx_usuarios_email ON public.usuarios(email);
CREATE INDEX idx_productos_tenant_id ON public.productos(tenant_id);
CREATE INDEX idx_productos_categoria_id ON public.productos(categoria_id);
CREATE INDEX idx_stocks_almacen_id ON public.stocks(almacen_id);
CREATE INDEX idx_stocks_presentacion_id ON public.stocks(presentacion_id);
CREATE INDEX idx_ventas_tenant_id ON public.ventas(tenant_id);
CREATE INDEX idx_ventas_sucursal_id ON public.ventas(sucursal_id);
CREATE INDEX idx_ventas_created_at ON public.ventas(created_at);
CREATE INDEX idx_transferencias_tenant_id ON public.transferencias(tenant_id);
CREATE INDEX idx_transferencias_estado ON public.transferencias(estado);
CREATE INDEX idx_auditoria_tenant_id ON public.auditoria(tenant_id);

-- ============================================================================
-- DATOS DE PRUEBA
-- ============================================================================

-- Crear tenant demo
INSERT INTO public.tenants (nombre, rut, razon_social, email, telefono, ciudad, region, activo)
VALUES (
  'Mi Supermercado',
  '12345678-9',
  'Mi Supermercado S.A.',
  'admin@misupermercado.com',
  '+56912345678',
  'Santiago',
  'Metropolitana',
  true
) ON CONFLICT DO NOTHING;

-- Obtener el ID del tenant (necesitarás hacer esto manualmente o en dos pasos)
-- Crear usuario demo después de obtener el tenant_id

-- ============================================================================
-- FIN DEL ESQUEMA
-- ============================================================================

-- Para completar la configuración:
-- 1. Copia el tenant_id del INSERT anterior
-- 2. Inserta un usuario admin reemplazando <TENANT_ID>:
--
-- INSERT INTO public.usuarios (
--   tenant_id, email, nombre, apellido, rol, contrasena_hash, activo
-- ) VALUES (
--   '<TENANT_ID>',
--   'admin@test.com',
--   'Admin',
--   'System',
--   'super_admin',
--   '$2a$10$abc...', -- Hash de contraseña con bcrypt
--   true
-- );
--
-- Para generar el hash de contraseña, usa:
-- const hash = await bcrypt.hash('password123', 10);

COMMIT;
