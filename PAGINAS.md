# Estructura de Páginas - Qué Es Cada Una

## Páginas Principales

### 1. LOGIN (`/auth/login`)
**Para quién:** Todos
**Qué hace:** 
- Pantalla para ingresar email y contraseña
- Verifica que el usuario existe en Supabase
- Crea una sesión segura
- **ESTADO:** Necesita que configures .env.local

---

### 2. DASHBOARD (`/`)
**Para quién:** Todos (muestra diferente según rol)
**Qué hace:**
- Página de inicio después de loguear
- Muestra información rápida
- Accesos a otras funciones
- **ESTADO:** Funciona (necesita login primero)

---

### 3. RECEPCION DE PRODUCTOS (`/productos/nuevo`)
**Para quién:** Almacén / Bodeguero
**Qué hace:**
- Registrar nuevos productos que llegan al almacén
- Crear categorías
- Cargar foto del producto
- Guardar en Supabase
- **ESTADO:** Necesita conexión BD real

**Ejemplo:** 
El proveedor trae 100 botellas de Coca-Cola. El bodeguero:
1. Abre "Recepción de Productos"
2. Llena: Nombre, precio, cantidad, categoría
3. Toma foto del código de barras
4. Hace clic en "Guardar"
5. Producto aparece en inventario

---

### 4. LISTADO DE PRODUCTOS (`/productos`)
**Para quién:** Todos
**Qué hace:**
- Ver todos los productos en el sistema
- Buscar por nombre
- Editar precio
- Eliminar productos
- Ver cuántos hay en stock
- **ESTADO:** Necesita conexión BD real

**Ejemplo:**
El cajero abre esta página para ver qué productos vende y cuántos tiene.

---

### 5. VENTAS/CAJA (`/ventas/caja`)
**Para quién:** Cajero
**Qué hace:**
- Sistema de caja (punto de venta)
- Buscar productos por nombre o código
- Agregar a carrito
- Calcular total
- Registrar pago (efectivo, tarjeta, otro)
- Generar ticket
- **ESTADO:** Necesita conexión BD real

**Ejemplo:**
1. Cliente compra: leche, pan, huevo
2. Cajero busca cada uno
3. Los agrega al carrito
4. Sistema calcula total: $25.50
5. Cliente paga con efectivo
6. Se imprime ticket y se registra la venta

---

### 6. INVENTARIO (`/inventario`)
**Para quién:** Gerente / Administrador
**Qué hace:**
- Ver stock actual de cada producto
- Alertas de stock bajo
- Productos próximos a vencer
- Ajustar cantidades manualmente
- **ESTADO:** Necesita conexión BD real

**Ejemplo:**
1. Gerente ve que la leche tiene solo 5 botellas
2. Sistema avisa "STOCK BAJO"
3. Gerente ordena más leche al proveedor

---

### 7. CONFIGURACION (`/configuracion`)
**Para quién:** Admin/Gerente
**Qué hace:**
- Crear sucursales (ej: Local Centro, Local Norte)
- Crear almacenes (bodega, área de ventas)
- Crear usuarios (cajeros, bodegueros)
- Asignar roles (admin, gerente, cajero, bodeguero)
- **ESTADO:** Necesita conexión BD real

**Ejemplo:**
Tienes dos locales:
- Local Centro: 2 cajeros, 1 bodeguero
- Local Norte: 1 cajero, 1 bodeguero

Todo se configura aquí.

---

## Por Dónde Empezar

### PRIORIDAD 1 (Hoy)
1. Configurar `.env.local` con credenciales Supabase ← **ESTO PRIMERO**
2. Que funcione el LOGIN
3. Probar que se conecta a Supabase

### PRIORIDAD 2 (Mañana)
1. Crear productos (Recepción)
2. Ver productos (Listado)
3. Registrar ventas (Caja)

### PRIORIDAD 3 (Próximos días)
1. Inventario
2. Configuración

---

## Cómo Está el Código Ahora

| Página | Estado | Qué Falta |
|--------|--------|----------|
| Login | 🔴 Error 401 | Credenciales Supabase |
| Dashboard | ✅ Listo | Solo login primero |
| Recepción | 🟡 Esqueleto | Conexión BD |
| Listado | 🟡 Esqueleto | Conexión BD |
| Caja | 🟡 Esqueleto | Conexión BD |
| Inventario | 🟡 Esqueleto | Conexión BD |
| Configuración | 🟡 Esqueleto | Conexión BD |

---

## Qué Tienes Que Hacer Ahora

### PASO 1: Configurar Variables de Entorno (15 min)

1. Ve a tu proyecto en Supabase: https://supabase.com
2. Haz clic en "Settings" (engranaje abajo a la izquierda)
3. Haz clic en "API"
4. Copia estos dos valores:
   - **Project URL**
   - **anon public key**
5. En tu computadora, crea un archivo llamado `.env.local` en la carpeta del proyecto
6. Pega esto (pero con TUS valores de Supabase):

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
JWT_SECRET=mi-clave-secreta-super-segura
NODE_ENV=development
```

7. Reinicia el servidor (Ctrl+C y luego `pnpm dev`)

### PASO 2: Verificar el Usuario en Supabase (10 min)

1. En Supabase, ve a "SQL Editor"
2. Haz clic en "New Query"
3. Ejecuta esto para ver si el usuario admin existe:

```sql
SELECT id, email, nombre, rol FROM usuarios WHERE email = 'admin@test.com';
```

Si no sale nada, hay que crear el usuario (te lo explico en PASO 3).

### PASO 3: Crear Usuario Admin (Si no existe) (10 min)

Necesitas hacer hash de una contraseña:

1. Ve a: https://bcrypt.online/
2. Escribe la contraseña: `password123`
3. Haz clic en "Hash"
4. Copia el resultado (un string largo)
5. En Supabase, abre SQL Editor > New Query
6. Ejecuta (cambiando los valores entre <>):

```sql
-- Primero obtén un tenant_id
SELECT id FROM tenants LIMIT 1;

-- Luego crea el usuario (reemplaza <>)
INSERT INTO usuarios (
  tenant_id,
  email,
  nombre,
  apellido,
  rol,
  contrasena_hash,
  activo
) VALUES (
  '<TENANT_ID_QUE_COPIASTE>',
  'admin@test.com',
  'Admin',
  'Sistema',
  'super_admin',
  '<HASH_BCRYPT_QUE_COPIASTE>',
  true
);
```

---

## Siguientes Pasos (Te los Doy Después)

Una vez que el LOGIN FUNCIONE, te daré:
- Paso a paso para crear la página de RECEPCION de productos
- Paso a paso para crear la página de LISTADO de productos
- Paso a paso para crear la página de CAJA
- Y así sucesivamente

---

## Resumen Rápido

**Ahora mismo tienes que:**
1. Crear `.env.local`
2. Copiar credenciales Supabase
3. Reiniciar servidor
4. Loguear con admin@test.com / password123

**Cuando eso funcione:**
- Nos pasamos a crear productos
- Luego ventas
- Luego las demás funciones
