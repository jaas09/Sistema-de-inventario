# Guía de Configuración de Supabase

Esta guía te ayudará a configurar Supabase para usar la base de datos completa en producción.

## 1. Crear Cuenta en Supabase

1. Ve a [supabase.com](https://supabase.com)
2. Haz clic en "Sign Up"
3. Crea tu cuenta (con GitHub o email)
4. Verifica tu email

## 2. Crear un Nuevo Proyecto

1. En el dashboard, haz clic en "New Project"
2. Completa los datos:
   - **Project Name**: "Supermarket Management" (o tu nombre)
   - **Database Password**: Genera una contraseña segura
   - **Region**: Selecciona la más cercana a ti (ej: `sa-east-1` para Sudamérica)
3. Haz clic en "Create new project"
4. Espera a que se initialize (5-10 minutos)

## 3. Obtener Credenciales

Una vez creado el proyecto:

1. Ve a **Settings > API**
2. Copia:
   - **Project URL**: Será tu `NEXT_PUBLIC_SUPABASE_URL`
   - **Project API Key (anon)**: Será tu `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Ejemplo:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xyzabc.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Crear la Estructura de Base de Datos

### Opción A: Usando SQL Editor (Recomendado)

1. Ve a **SQL Editor** en el panel izquierdo
2. Haz clic en **New Query**
3. Copia el contenido del archivo `database.sql` completo
4. Pega el SQL en el editor
5. Haz clic en **RUN**

### Opción B: Crear Tablas Manualmente

Si prefieres, puedes crear las tablas una por una. Aquí están los comandos principales:

#### Tabla de Tenants (Empresas)

```sql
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
```

#### Tabla de Usuarios

```sql
CREATE TABLE IF NOT EXISTS public.usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  email VARCHAR(255) NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  apellido VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  rol VARCHAR(50) NOT NULL,
  contrasena_hash VARCHAR(255),
  activo BOOLEAN DEFAULT true,
  ultimo_acceso TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);
```

[Continúa con las otras tablas...]

## 5. Habilitar Autenticación

1. Ve a **Authentication** en el panel izquierdo
2. Haz clic en **Providers**
3. Habilita los proveedores que necesites:
   - **Email/Password** (recomendado para empezar)
   - GitHub (opcional)
   - Google (opcional)
4. Ve a **Email Templates** y personaliza si lo deseas

## 6. Crear Bucket de Storage

1. Ve a **Storage** en el panel izquierdo
2. Haz clic en **Create a new bucket**
3. Nombre: `productos` (para imágenes de productos)
4. Deja las opciones por defecto
5. Haz clic en **Create bucket**

### Configurar Permisos de Storage

1. Selecciona el bucket `productos`
2. Ve a **Policies**
3. Haz clic en **New Policy**
4. Configura para permitir lectura pública y escritura autenticada

## 7. Habilitar Row Level Security (RLS)

Para máxima seguridad:

1. Ve a **Authentication > Policies**
2. Para cada tabla, habilita RLS
3. Crea políticas que permitan a los usuarios solo ver datos de su `tenant_id`

Ejemplo de política para `productos`:

```sql
CREATE POLICY "Users can view products from their tenant"
  ON public.productos
  FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM public.usuarios WHERE id = auth.uid()));
```

## 8. Actualizar .env.local

Copia tus credenciales al archivo `.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui

# JWT Secret (cambiar en producción)
JWT_SECRET=tu-clave-secreta-cambiar-en-produccion

# Node Environment
NODE_ENV=development
```

## 9. Crear Tenant de Prueba

1. Ve a **SQL Editor** y ejecuta:

```sql
-- Crear tenant
INSERT INTO public.tenants (nombre, rut, razon_social, email, telefono, ciudad, region)
VALUES (
  'Mi Supermercado',
  '12345678-9',
  'Mi Supermercado S.A.',
  'admin@misupermercado.com',
  '+56912345678',
  'Santiago',
  'Metropolitana'
);

-- Copiar el ID del tenant y usarlo en el siguiente comando

-- Crear usuario
INSERT INTO public.usuarios (tenant_id, email, nombre, apellido, rol, contrasena_hash, activo)
VALUES (
  'tu-tenant-id-aqui',
  'admin@test.com',
  'Admin',
  'System',
  'super_admin',
  -- Hash de 'password123' (usa bcryptjs para generar)
  '$2a$10$...',
  true
);
```

## 10. Integración en la App

Una vez configurado:

1. Reinicia el servidor de desarrollo: `pnpm dev`
2. La app usará automáticamente Supabase
3. Las credenciales de demo dejarán de funcionar
4. Crea tus propios usuarios usando el panel de Supabase o la app

## Troubleshooting

### Error: "Invalid API Key"
- Verifica que copiaste correctamente la anon key
- Intenta generar una nueva en Settings > API

### Error: "Connection refused"
- Verifica que la URL de Supabase es correcta
- Chequea que tu proyecto en Supabase está activo

### Las tablas no se crean
- Verifica que pegaste el SQL completo
- Revisa los mensajes de error en SQL Editor
- Asegúrate de estar usando la versión correcta de PostgreSQL

### Storage no funciona
- Verifica que el bucket está público si quieres URLs públicas
- Para URLs privadas, configura signed URLs en el código
- Revisa los permisos del bucket

## Seguridad en Producción

Antes de desplegar a producción:

1. [ ] Cambiar `JWT_SECRET` a una clave segura
2. [ ] Habilitar RLS en todas las tablas
3. [ ] Configurar CORS en Supabase
4. [ ] Usar variables de entorno seguras en el servidor
5. [ ] Activar backups automáticos
6. [ ] Configurar SSL/TLS
7. [ ] Revisar políticas de autenticación
8. [ ] Auditar acceso a datos sensibles

## Backups y Recuperación

1. Ve a **Settings > Backups**
2. Los backups automáticos se hacen cada noche (plan gratis)
3. Descarga un backup antes de cambios importantes

## Monitoreo

1. Ve a **Database** para ver:
   - Uso de memoria
   - Conexiones activas
   - Queries lentas
2. Configura alertas en **Settings > Monitoring**

## Recursos Adicionales

- [Documentación de Supabase](https://supabase.com/docs)
- [CLI de Supabase](https://supabase.com/docs/guides/cli)
- [Ejemplos y Tutoriales](https://supabase.com/docs/guides)
