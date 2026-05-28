# Comandos SQL Rápidos para Copiar y Pegar

Todos los comandos SQL que necesitas, listos para usar en Supabase SQL Editor.

## 1. CREAR TODO (El Comando Principal)

**Esto crea TODA la base de datos en un solo comando:**

Abre el archivo `database.sql` en tu editor, copia TODO, y pégalo en Supabase SQL Editor.

```bash
# Si estás en la terminal:
cat database.sql
```

Luego pega en Supabase SQL Editor y presiona RUN.

---

## 2. VERIFICAR QUE ESTÁ TODO CREADO

### Ver todas las tablas creadas

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

**Debería mostrar 20 tablas:**
- almacenes
- auditoria
- cajas
- cajas_movimientos
- categorias
- clientes
- impuestos
- lotes
- pagos
- presentaciones
- productos
- stocks
- sucursales
- tenants
- transferencias
- transferencias_detalles
- unidades
- usuarios
- ventas
- ventas_detalles

### Ver todas las unidades de medida creadas

```sql
SELECT * FROM public.unidades;
```

**Debería mostrar 7 unidades:**
- un (Unidad)
- kg (Kilogramo)
- g (Gramo)
- l (Litro)
- ml (Mililitro)
- m (Metro)
- cm (Centímetro)

---

## 3. CREAR TENANT (Empresa)

### Opción A: Crear un nuevo tenant

```sql
INSERT INTO public.tenants (
  nombre, 
  rut, 
  razon_social, 
  email, 
  telefono, 
  ciudad, 
  region
) VALUES (
  'Mi Supermercado',
  '12345678-9',
  'Mi Supermercado S.A.',
  'admin@misupermercado.com',
  '+56912345678',
  'Santiago',
  'Metropolitana'
);
```

### Ver todos los tenants y sus IDs

```sql
SELECT id, nombre, email, activo 
FROM public.tenants;
```

**Guarda el ID (UUID) del tenant que necesites para los siguientes pasos.**

---

## 4. CREAR USUARIO

**IMPORTANTE:** Necesitas generar el hash bcrypt en https://bcrypt.online/

Pasos:
1. Ve a https://bcrypt.online/
2. En "String to be hashed" escribe: `password123`
3. Salt rounds: `10`
4. Haz clic en "Hash"
5. Copia el resultado (ej: `$2a$10$K1h3r4/SVFGjqd7aYEsOb.XMnLqXHCJ2xCxBXWP6c6S2mXJvk7xZm`)

### Crear usuario admin

```sql
INSERT INTO public.usuarios (
  tenant_id, 
  email, 
  nombre, 
  apellido, 
  rol, 
  contrasena_hash, 
  activo
) VALUES (
  'REEMPLAZA_CON_TENANT_ID',
  'admin@test.com',
  'Admin',
  'System',
  'super_admin',
  'REEMPLAZA_CON_HASH_BCRYPT',
  true
);
```

### Crear más usuarios

```sql
-- Usuario Gerente
INSERT INTO public.usuarios (
  tenant_id, 
  email, 
  nombre, 
  apellido, 
  rol, 
  contrasena_hash, 
  activo
) VALUES (
  'TENANT_ID',
  'gerente@test.com',
  'Juan',
  'García',
  'gerente_general',
  'HASH_BCRYPT',
  true
);

-- Usuario Cajero
INSERT INTO public.usuarios (
  tenant_id, 
  email, 
  nombre, 
  apellido, 
  rol, 
  contrasena_hash, 
  activo
) VALUES (
  'TENANT_ID',
  'cajero@test.com',
  'María',
  'López',
  'cajero',
  'HASH_BCRYPT',
  true
);

-- Usuario Bodeguero
INSERT INTO public.usuarios (
  tenant_id, 
  email, 
  nombre, 
  apellido, 
  rol, 
  contrasena_hash, 
  activo
) VALUES (
  'TENANT_ID',
  'bodeguero@test.com',
  'Pedro',
  'Martínez',
  'bodeguero',
  'HASH_BCRYPT',
  true
);
```

### Ver todos los usuarios

```sql
SELECT id, email, nombre, apellido, rol, activo 
FROM public.usuarios
ORDER BY created_at DESC;
```

---

## 5. CREAR SUCURSALES

```sql
-- Sucursal Principal
INSERT INTO public.sucursales (
  tenant_id,
  nombre,
  direccion,
  ciudad,
  telefono,
  email
) VALUES (
  'TENANT_ID',
  'Sucursal Centro',
  'Av. Principal 123',
  'Santiago',
  '+56912345678',
  'centro@misupermercado.com'
);

-- Sucursal 2
INSERT INTO public.sucursales (
  tenant_id,
  nombre,
  direccion,
  ciudad,
  telefono,
  email
) VALUES (
  'TENANT_ID',
  'Sucursal Norte',
  'Av. Norte 456',
  'Santiago',
  '+56987654321',
  'norte@misupermercado.com'
);
```

### Ver sucursales

```sql
SELECT id, nombre, direccion, ciudad 
FROM public.sucursales;
```

---

## 6. CREAR ALMACENES

```sql
-- Almacén Central
INSERT INTO public.almacenes (
  tenant_id,
  nombre,
  direccion,
  tipo
) VALUES (
  'TENANT_ID',
  'Almacén Central',
  'Bodega Principal, Sector A',
  'central'
);

-- Almacén de Sucursal
INSERT INTO public.almacenes (
  tenant_id,
  nombre,
  direccion,
  tipo
) VALUES (
  'TENANT_ID',
  'Almacén Sucursal Centro',
  'Bodega Sucursal Centro',
  'sucursal'
);
```

### Ver almacenes

```sql
SELECT id, nombre, tipo, activo 
FROM public.almacenes;
```

---

## 7. CREAR CATEGORÍAS

```sql
INSERT INTO public.categorias (
  tenant_id,
  nombre,
  descripcion
) VALUES
  ('TENANT_ID', 'Alimentos Secos', 'Productos secos envasados'),
  ('TENANT_ID', 'Bebidas', 'Bebidas alcohólicas y no alcohólicas'),
  ('TENANT_ID', 'Lácteos', 'Productos lácteos y derivados'),
  ('TENANT_ID', 'Frutas y Verduras', 'Productos frescos'),
  ('TENANT_ID', 'Carnes y Pescados', 'Proteínas de origen animal'),
  ('TENANT_ID', 'Congelados', 'Productos congelados'),
  ('TENANT_ID', 'Higiene', 'Productos de higiene personal'),
  ('TENANT_ID', 'Limpieza', 'Productos de limpieza');
```

### Ver categorías

```sql
SELECT id, nombre FROM public.categorias;
```

---

## 8. CREAR PRODUCTOS

**Primero obtén los IDs de categoría ejecutando:**
```sql
SELECT id, nombre FROM public.categorias;
```

Luego crea productos:

```sql
-- Producto 1
INSERT INTO public.productos (
  tenant_id,
  nombre,
  descripcion,
  sku,
  codigo_barras,
  categoria_id,
  unidad_id
) VALUES (
  'TENANT_ID',
  'Arroz 5Kg',
  'Arroz blanco de grano largo',
  'ARR-001',
  '7501234567890',
  'CATEGORIA_ID',
  (SELECT id FROM public.unidades WHERE nombre = 'Kilogramo')
);

-- Producto 2
INSERT INTO public.productos (
  tenant_id,
  nombre,
  descripcion,
  sku,
  codigo_barras,
  categoria_id,
  unidad_id
) VALUES (
  'TENANT_ID',
  'Leche 1L',
  'Leche fluida entera',
  'LEC-001',
  '7501234567891',
  'CATEGORIA_ID',
  (SELECT id FROM public.unidades WHERE nombre = 'Litro')
);
```

### Ver productos

```sql
SELECT id, nombre, sku, codigo_barras 
FROM public.productos;
```

---

## 9. CREAR PRESENTACIONES

**Primero obtén los IDs de productos:**
```sql
SELECT id, nombre FROM public.productos;
```

```sql
-- Presentación de Arroz
INSERT INTO public.presentaciones (
  producto_id,
  nombre,
  cantidad,
  unidad_id,
  precio_compra,
  precio_venta,
  margen_ganancia
) VALUES (
  'PRODUCTO_ID',
  'Bolsa 5kg',
  5,
  (SELECT id FROM public.unidades WHERE nombre = 'Kilogramo'),
  3000,
  5990,
  99.67
);

-- Presentación de Leche
INSERT INTO public.presentaciones (
  producto_id,
  nombre,
  cantidad,
  unidad_id,
  precio_compra,
  precio_venta,
  margen_ganancia
) VALUES (
  'PRODUCTO_ID',
  'Botella 1L',
  1,
  (SELECT id FROM public.unidades WHERE nombre = 'Litro'),
  1200,
  2490,
  107.5
);
```

### Ver presentaciones

```sql
SELECT id, nombre, precio_venta 
FROM public.presentaciones;
```

---

## 10. CREAR STOCK

**Necesitas IDs de almacén y presentación:**

```sql
-- Insertar stock para un almacén y presentación
INSERT INTO public.stocks (
  tenant_id,
  almacen_id,
  presentacion_id,
  cantidad,
  cantidad_minima,
  cantidad_maxima
) VALUES (
  'TENANT_ID',
  'ALMACEN_ID',
  'PRESENTACION_ID',
  100,  -- cantidad actual
  20,   -- mínimo
  500   -- máximo
);
```

### Ver stock de un almacén

```sql
SELECT 
  s.id,
  p.nombre,
  s.cantidad,
  s.cantidad_minima,
  s.cantidad_maxima
FROM public.stocks s
JOIN public.presentaciones pr ON s.presentacion_id = pr.id
JOIN public.productos p ON pr.producto_id = p.id
WHERE s.almacen_id = 'ALMACEN_ID';
```

---

## 11. CREAR CLIENTES

```sql
INSERT INTO public.clientes (
  tenant_id,
  nombre,
  rut,
  email,
  telefono,
  direccion
) VALUES (
  'TENANT_ID',
  'Juan Pérez',
  '12345678-9',
  'juan@example.com',
  '+56912345678',
  'Calle Principal 123'
);
```

---

## 12. CREAR VENTA

**Es más complejo porque tiene detalles. Se recomienda hacer desde la app.**

Pero si quieres crear desde SQL:

```sql
-- 1. Crear la venta
INSERT INTO public.ventas (
  tenant_id,
  numero_factura,
  sucursal_id,
  cajero_id,
  cliente_id,
  total_sin_impuesto,
  total_impuesto,
  descuento,
  total,
  estado
) VALUES (
  'TENANT_ID',
  'FAC-001',
  'SUCURSAL_ID',
  'USUARIO_CAJERO_ID',
  'CLIENTE_ID',
  5990,
  1078,
  0,
  7068,
  'completada'
);

-- 2. Obtener el ID de la venta que acabamos de crear
SELECT id FROM public.ventas WHERE numero_factura = 'FAC-001';

-- 3. Crear detalle de venta
INSERT INTO public.ventas_detalles (
  venta_id,
  presentacion_id,
  cantidad,
  precio_unitario,
  impuesto,
  subtotal
) VALUES (
  'VENTA_ID',
  'PRESENTACION_ID',
  1,
  5990,
  1078,
  7068
);

-- 4. Crear pago
INSERT INTO public.pagos (
  venta_id,
  metodo,
  monto
) VALUES (
  'VENTA_ID',
  'efectivo',
  7068
);
```

---

## 13. LIMPIAR Y RESETEAR

### Ver cuántos registros hay en cada tabla

```sql
SELECT 'tenants' as tabla, COUNT(*) as registros FROM public.tenants
UNION ALL
SELECT 'usuarios', COUNT(*) FROM public.usuarios
UNION ALL
SELECT 'sucursales', COUNT(*) FROM public.sucursales
UNION ALL
SELECT 'almacenes', COUNT(*) FROM public.almacenes
UNION ALL
SELECT 'categorias', COUNT(*) FROM public.categorias
UNION ALL
SELECT 'productos', COUNT(*) FROM public.productos
UNION ALL
SELECT 'presentaciones', COUNT(*) FROM public.presentaciones
UNION ALL
SELECT 'stocks', COUNT(*) FROM public.stocks
UNION ALL
SELECT 'ventas', COUNT(*) FROM public.ventas
UNION ALL
SELECT 'clientes', COUNT(*) FROM public.clientes
ORDER BY tabla;
```

### Borrar todo (PELIGROSO - Solo en desarrollo)

```sql
-- CUIDADO: Esto borra TODO
TRUNCATE TABLE public.ventas_detalles CASCADE;
TRUNCATE TABLE public.pagos CASCADE;
TRUNCATE TABLE public.ventas CASCADE;
TRUNCATE TABLE public.cajas_movimientos CASCADE;
TRUNCATE TABLE public.cajas CASCADE;
TRUNCATE TABLE public.transferencias_detalles CASCADE;
TRUNCATE TABLE public.transferencias CASCADE;
TRUNCATE TABLE public.stocks CASCADE;
TRUNCATE TABLE public.lotes CASCADE;
TRUNCATE TABLE public.presentaciones CASCADE;
TRUNCATE TABLE public.productos CASCADE;
TRUNCATE TABLE public.categorias CASCADE;
TRUNCATE TABLE public.clientes CASCADE;
TRUNCATE TABLE public.almacenes CASCADE;
TRUNCATE TABLE public.sucursales CASCADE;
TRUNCATE TABLE public.usuarios CASCADE;
TRUNCATE TABLE public.tenants CASCADE;
TRUNCATE TABLE public.auditoria CASCADE;
```

---

## 14. CONSULTAS ÚTILES

### Ver todas las ventas de hoy

```sql
SELECT 
  v.numero_factura,
  v.total,
  v.created_at,
  u.nombre as cajero
FROM public.ventas v
JOIN public.usuarios u ON v.cajero_id = u.id
WHERE DATE(v.created_at) = TODAY()
ORDER BY v.created_at DESC;
```

### Ver productos con bajo stock

```sql
SELECT 
  p.nombre,
  s.cantidad,
  s.cantidad_minima,
  a.nombre as almacen
FROM public.stocks s
JOIN public.presentaciones pr ON s.presentacion_id = pr.id
JOIN public.productos p ON pr.producto_id = p.id
JOIN public.almacenes a ON s.almacen_id = a.id
WHERE s.cantidad < s.cantidad_minima;
```

### Ver ingresos por día

```sql
SELECT 
  DATE(v.created_at) as fecha,
  SUM(v.total) as total_ingresos,
  COUNT(*) as cantidad_ventas
FROM public.ventas v
WHERE v.estado = 'completada'
GROUP BY DATE(v.created_at)
ORDER BY fecha DESC;
```

---

## NOTAS IMPORTANTES

1. **TENANT_ID**: Siempre reemplaza con un UUID válido del tenant
2. **Hash Bcrypt**: Usa https://bcrypt.online/ para generar
3. **IDs UUID**: Los IDs son automáticos (gen_random_uuid()), no los inventes
4. **Errores comunes**:
   - Comillas sin cerrar
   - Valores faltantes
   - IDs inexistentes (verifica que existan primero)
5. **Transacciones**: Si un INSERT falla, los anteriores pueden quedar
6. **Índices**: Se crean automáticamente para optimización

¡Suerte!
