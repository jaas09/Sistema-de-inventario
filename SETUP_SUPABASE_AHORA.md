# SETUP SUPABASE - HAZ ESTO AHORA (15 minutos)

## Error Actual
```
GET /api/auth/login 401 (Unauthorized)
```

**Causa:** El archivo `.env.local` NO existe o está vacío.

**Solución:** Crear el archivo con tus credenciales de Supabase.

---

## PASO 1: Obtener Credenciales de Supabase (5 min)

### 1.1 Abre tu proyecto Supabase
- Ve a: https://supabase.com
- Haz clic en tu proyecto

### 1.2 Ve a Settings
- En el panel izquierdo, abajo, haz clic en **Settings** (engranaje)

### 1.3 Haz clic en "API"
- En el menú superior, haz clic en **API**

### 1.4 Copia dos valores
Busca en la pantalla estos dos textos:

**A) Project URL**
```
Debería verse así: https://xxxxxxxx.supabase.co
```

**B) anon public**
```
Debería ser un string largo que empieza con: eyJhbGciOiJIUzI1NiIs...
```

Copia ambos en un bloc de notas.

---

## PASO 2: Crear Archivo .env.local (3 min)

### 2.1 En tu computadora
- Abre tu carpeta del proyecto: `/vercel/share/v0-project/`

### 2.2 Crea un archivo nuevo
- Botón derecho
- "Nuevo archivo"
- Llámalo: `.env.local`

### 2.3 Pega el contenido
Abre el archivo y pega esto:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
JWT_SECRET=mi-clave-secreta-123
NODE_ENV=development
```

### 2.4 Reemplaza los valores
- Reemplaza `https://xxxxxxxx.supabase.co` con tu **Project URL**
- Reemplaza `eyJhbGciOiJIUzI1NiIs...` con tu **anon public**

### 2.5 Guarda
- Presiona Ctrl+S

---

## PASO 3: Verificar Usuario en Supabase (3 min)

El usuario `admin@test.com` debe existir en tu tabla `usuarios`.

### 3.1 En Supabase
- Ve a **SQL Editor**
- Haz clic en **+ New Query**

### 3.2 Ejecuta esto:
```sql
SELECT id, email, nombre, rol FROM usuarios WHERE email = 'admin@test.com';
```

### 3.3 Revisa el resultado
- Si ves una fila con `admin@test.com`, ¡bien! El usuario existe.
- Si NO ves nada, ve al **PASO 4**.

---

## PASO 4: Crear Usuario (SI NO EXISTE) (4 min)

### 4.1 Generar contraseña hasheada
- Ve a: https://bcrypt.online/
- En el campo de arriba, escribe: `password123`
- Haz clic en **Hash**
- Copia el resultado (un string largo)

### 4.2 Obtén el tenant_id
En Supabase SQL Editor, ejecuta:
```sql
SELECT id FROM tenants LIMIT 1;
```

Copia el `id` que aparece.

### 4.3 Crear el usuario
En SQL Editor, ejecuta esto (reemplazando <...>):

```sql
INSERT INTO usuarios (
  tenant_id,
  email,
  nombre,
  apellido,
  rol,
  contrasena_hash,
  activo
) VALUES (
  '<REEMPLAZA_CON_TENANT_ID>',
  'admin@test.com',
  'Admin',
  'Sistema',
  'super_admin',
  '<REEMPLAZA_CON_HASH_BCRYPT>',
  true
);
```

**Ejemplo REAL:**
```sql
INSERT INTO usuarios (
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
  'Sistema',
  'super_admin',
  '$2a$10$K1h3r4/SVFGjqd7aYEsOb.XMnLqXHCJ2xCxBXWP6c6S2mXJvk7xZm',
  true
);
```

Haz clic en **RUN**.

---

## PASO 5: Reiniciar Servidor (2 min)

En tu terminal:
```bash
# Presiona Ctrl+C para detener el servidor
# Luego ejecuta:
pnpm dev
```

---

## PASO 6: PROBAR (3 min)

### 6.1 Abre el navegador
```
http://localhost:3000
```

### 6.2 Deberías ver login
Si ves la página de login, ¡bien!

### 6.3 Intenta loguear
- Email: `admin@test.com`
- Password: `password123`
- Haz clic en "Iniciar Sesión"

### 6.4 Si funciona ✅
Deberías ver:
- El dashboard carga
- Ves la barra lateral
- Puedes hacer clic en "Cerrar sesión"
- Te redirige a login

### 6.5 Si NO funciona ❌
- Verifica que `.env.local` existe en la carpeta del proyecto
- Verifica que copiaste bien las credenciales
- Verifica que el usuario existe en Supabase
- Revisa la consola del navegador (F12) para errores

---

## Checklist Final

- [ ] `.env.local` creado con credenciales
- [ ] Usuario `admin@test.com` existe en Supabase
- [ ] Servidor reiniciado (`pnpm dev`)
- [ ] Puedo ver la página de login en `http://localhost:3000`
- [ ] Puedo loguear con admin@test.com / password123
- [ ] Veo el dashboard después de loguear
- [ ] El botón "Cerrar sesión" funciona

---

Si todo esto funciona, avisa y paso a lo siguiente: **Crear Página de Recepción de Productos**.

¡Vamos!
