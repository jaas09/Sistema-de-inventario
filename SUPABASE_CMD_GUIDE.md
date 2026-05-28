# Guía Paso a Paso: Crear Base de Datos en Supabase desde tu CMD

Esta es la guía más simple y directa para crear la BD en Supabase sin complicaciones.

## PASO 1: Crear Cuenta y Proyecto en Supabase (5 minutos)

### 1.1 Ir a Supabase
```
Abre tu navegador y ve a: https://supabase.com
```

### 1.2 Sign Up (Crear Cuenta)
- Haz clic en **Sign Up**
- Crea una cuenta con **GitHub** o **Email** (lo más fácil es con GitHub)
- Si usas email, verifica tu correo

### 1.3 Crear Nuevo Proyecto
Una vez logueado:
1. Haz clic en **New Project**
2. Llena el formulario:
   - **Name**: `supermarket` (o el nombre que prefieras)
   - **Database Password**: Genera una contraseña SEGURA (cópiala en un bloc de notas)
   - **Region**: Selecciona `South America - São Paulo` (la más cercana)
3. Haz clic en **Create new project**
4. **ESPERA 5-10 MINUTOS** mientras se crea el proyecto

---

## PASO 2: Obtener Credenciales (2 minutos)

Cuando el proyecto esté listo:

1. En el panel izquierdo, ve a **Settings** (ícono de engranaje)
2. En la sección de settings, haz clic en **API**
3. Busca estas dos cosas y **cópialas en un bloc de notas**:

```
NEXT_PUBLIC_SUPABASE_URL = https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Guarda esto en un lugar seguro**, lo necesitarás pronto.

---

## PASO 3: Ejecutar el SQL en Supabase (5 minutos)

### 3.1 Abrir SQL Editor
1. En el panel izquierdo, haz clic en **SQL Editor** (icono de base de datos)
2. Haz clic en **New Query** (botón azul)

### 3.2 Copiar y Pegar el SQL Completo

1. En tu proyecto Node.js, abre el archivo: **`database.sql`**
2. **SELECCIONA TODO** (Ctrl+A)
3. **CÓPIALO** (Ctrl+C)
4. En el SQL Editor de Supabase, **PEGA EL SQL** (Ctrl+V)

Debería verse así:
```sql
-- ============================================================================
-- SISTEMA DE GESTIÓN DE SUPERMERCADO - ESQUEMA DE BASE DE DATOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ...
```

### 3.3 Ejecutar el SQL

1. Haz clic en el botón **RUN** (o presiona Ctrl+Enter)
2. Espera a que se ejecute (5-10 segundos)
3. **Si todo está bien**, verás un mensaje verde: "Success"

**Si hay error:**
- Lee el mensaje de error
- Intenta de nuevo (a veces es un problema de timing)
- Si persiste, copia el error en los docs

---

## PASO 4: Crear el Archivo .env.local (2 minutos)

### 4.1 Ubicación

En tu proyecto Node.js, crea o edita el archivo `.env.local` en la **raíz del proyecto**

Ruta: `/vercel/share/v0-project/.env.local`

### 4.2 Contenido

Copia y pega esto, pero **REEMPLAZA LOS VALORES** con los que guardaste en Paso 2:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# JWT Secret (cambiar en producción a algo más seguro)
JWT_SECRET=tu-clave-secreta-aqui-cambiar-en-produccion

# Node Environment
NODE_ENV=development
```

**Ejemplo real:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdef123456.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZjEyMzQ1NiIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjE5MTYxMDAwMDB9
JWT_SECRET=my-super-secret-key-123
NODE_ENV=development
```

**NOTA IMPORTANTE:** 
- No compartas estos valores en GitHub o en internet
- Si alguien ve tu ANON_KEY, aunque es "anon", se puede abusar
- Está bien para desarrollo, pero en producción usa variables de entorno seguras

---

## PASO 5: Crear Usuario Admin de Prueba (5 minutos)

### 5.1 Generar Hash de Contraseña

Necesitas generar un hash bcrypt de la contraseña. Usa esta herramienta online:
**https://bcrypt.online/**

1. Ve a esa página
2. En **String to be hashed**, escribe: `password123`
3. En **Salt rounds**, deja: `10`
4. Haz clic en **Hash**
5. Copia el resultado (es un string largo)

Será algo como: `$2a$10$K1h3r4/...`

### 5.2 Obtener el Tenant ID

Necesitas saber qué ID tiene el tenant que creó el SQL.

1. En Supabase, ve a **SQL Editor**
2. Haz clic en **New Query**
3. Escribe:
```sql
SELECT id, nombre FROM public.tenants LIMIT 5;
```
4. Haz clic en **RUN**
5. Copia el **id** del primer resultado (es un UUID como: `550e8400-e29b-41d4-a716-446655440000`)

### 5.3 Crear el Usuario Admin

1. En SQL Editor, haz clic en **New Query**
2. Pega esto (pero **REEMPLAZA** los valores en `< >`):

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
  '<TENANT_ID_AQUI>',
  'admin@test.com',
  'Admin',
  'System',
  'super_admin',
  '<HASH_BCRYPT_AQUI>',
  true
);
```

**Ejemplo real:**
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
  '550e8400-e29b-41d4-a716-446655440000',
  'admin@test.com',
  'Admin',
  'System',
  'super_admin',
  '$2a$10$K1h3r4/SVFGjqd7aYEsOb.XMnLqXHCJ2xCxBXWP6c6S2mXJvk7xZm',
  true
);
```

3. Haz clic en **RUN**
4. Debería decir "Success"

---

## PASO 6: Probar la Conexión (5 minutos)

### 6.1 Reiniciar el Servidor

En tu terminal/CMD, donde corre la app:

```bash
# Detén el servidor actual (Ctrl+C)
# Luego ejecuta:
pnpm dev
```

### 6.2 Abrir en el Navegador

1. Abre: **http://localhost:3000**
2. Te debería redirigir a: **http://localhost:3000/auth/login**
3. Intenta loguear con:
   - Email: `admin@test.com`
   - Password: `password123`

### 6.3 ¿Funcionó?

**Si dice "Login exitoso":**
- ¡Felicidades! Tu BD está conectada correctamente

**Si hay error:**
- Verifica que los valores en `.env.local` son correctos
- Verifica que el SQL se ejecutó exitosamente
- Verifica que el usuario admin fue creado (consulta en SQL Editor)

---

## PASO 7: Habilitar Storage para Imágenes (3 minutos)

### 7.1 Crear Bucket de Storage

1. En Supabase, ve a **Storage** (panel izquierdo)
2. Haz clic en **Create a new bucket**
3. En el campo **Bucket name**, escribe: `productos`
4. Deja las demás opciones por defecto
5. Haz clic en **Create bucket**

### 7.2 Configurar Permisos (Opcional pero Recomendado)

Para que las imágenes sean públicas:

1. Selecciona el bucket `productos`
2. Ve a la pestaña **Policies**
3. Haz clic en **New Policy**
4. Selecciona **For queries with select**
5. En el SQL, reemplaza con:
```sql
true
```
6. Haz clic en **Review**
7. Luego **Save**

Esto permite que todos puedan ver las imágenes sin autenticación.

---

## PASO 8: Habilitar RLS (Row Level Security) - SEGURIDAD (5 minutos)

### 8.1 Habilitar RLS en Tabla de Usuarios

1. Ve a **SQL Editor**
2. Haz clic en **New Query**
3. Pega:
```sql
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only see their own tenant"
  ON public.usuarios
  FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM public.usuarios WHERE id = auth.uid()));
```
4. Haz clic en **RUN**

### 8.2 Lo Mismo para Productos

```sql
ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only see products from their tenant"
  ON public.productos
  FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM public.usuarios WHERE id = auth.uid()));
```

**Nota:** Para desarrollo, puedes saltar RLS. Pero para producción es IMPORTANTE.

---

## PASO 9: Verificar Todo Está Correcto (2 minutos)

En Supabase, ve a **Database** (panel izquierdo) y verifica:

- [ ] **Tables**: Deberías ver 20 tablas
- [ ] **Unidades**: Deberías ver 7 unidades insertadas (un, kg, g, l, ml, m, cm)
- [ ] **Tenants**: Deberías ver 1 tenant
- [ ] **Usuarios**: Deberías ver al menos 1 usuario (admin)

---

## SOLUCIÓN DE PROBLEMAS

### Error: "Syntax error in SQL"
- Copia de nuevo el SQL completo
- Asegúrate de pegarlo TODO (no solo un fragmento)
- Intenta ejecutar en trozos si persiste

### Error: "UUID is invalid"
- Verifica que el TENANT_ID que copiaste es un UUID válido
- Debería verse como: `550e8400-e29b-41d4-a716-446655440000`

### Error: "Column 'contrasena_hash' doesn't exist"
- Verifica que la tabla `usuarios` fue creada correctamente
- Ejecuta: `SELECT * FROM public.usuarios LIMIT 1;` para ver las columnas

### Error: "Connection refused" en la app
- Verifica que `.env.local` tiene los valores correctos
- Verifica que NEXT_PUBLIC_SUPABASE_URL NO tiene espacios
- Reinicia el servidor: `pnpm dev`

### Las imágenes no se ven
- Verifica que el bucket `productos` está creado
- Verifica los permisos del bucket
- Usa la URL completa: `https://tu-proyecto.supabase.co/storage/v1/object/public/productos/imagen.jpg`

---

## COMANDOS RÁPIDOS DE REFERENCIA

### Verificar Tablas Creadas
```sql
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```

### Ver Usuarios
```sql
SELECT id, email, nombre, rol FROM public.usuarios;
```

### Ver Productos
```sql
SELECT id, nombre, sku FROM public.productos;
```

### Ver Stocks
```sql
SELECT * FROM public.stocks;
```

### Ver Ventas
```sql
SELECT * FROM public.ventas ORDER BY created_at DESC;
```

### Limpiar Datos de Prueba
```sql
-- CUIDADO: Esto borra TODO
DELETE FROM public.ventas;
DELETE FROM public.productos;
DELETE FROM public.usuarios;
DELETE FROM public.tenants;
```

---

## CHECKLIST FINAL

- [ ] Proyecto creado en Supabase
- [ ] SQL ejecutado exitosamente (20 tablas creadas)
- [ ] `.env.local` creado con credenciales
- [ ] Usuario admin creado
- [ ] Servidor iniciado con `pnpm dev`
- [ ] Login funciona en http://localhost:3000/auth/login
- [ ] Bucket `productos` creado
- [ ] RLS habilitado (opcional pero recomendado)

---

## SIGUIENTES PASOS

Una vez todo esté funcionando:

1. Crea más usuarios desde la app
2. Experimenta creando productos
3. Lee la documentación en `ROADMAP.md` para implementar más funciones
4. Implementa transferencias entre almacenes
5. Sistema de reportes

¡Felicidades! Tu base de datos está lista para el desarrollo.
