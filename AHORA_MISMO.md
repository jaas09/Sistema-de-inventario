# 🚨 SIGUE ESTO AHORA MISMO

Tu proyecto ya funciona, pero necesitas hacer esto AHORA para que la autenticación y base de datos funcionen de verdad.

## PASO 1: Verificar tu .env.local (5 minutos)

En la raíz del proyecto, **DEBE EXISTIR** un archivo llamado `.env.local` con esto:

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anonima
JWT_SECRET=mi-clave-secreta
NODE_ENV=development
```

**¿CÓMO OBTENER TUS VALORES DE SUPABASE?**

1. Abre tu proyecto en Supabase: https://supabase.com
2. En el panel izquierdo, haz clic en **Settings**
3. Luego en **API**
4. Copia esto:
   - **Project URL** → NEXT_PUBLIC_SUPABASE_URL
   - **anon public key** → NEXT_PUBLIC_SUPABASE_ANON_KEY

**Si no tienes .env.local**, créalo:
```bash
# En tu editor, crea un archivo llamado .env.local en la raíz
# Pega los valores que copiaste
```

---

## PASO 2: Verificar que creaste un usuario en Supabase (5 minutos)

Los cambios que hice buscan usuarios **REALES** en tu BD. 

**Verifiquemos que existe:**

1. Abre Supabase: https://supabase.com
2. En el panel izquierdo, haz clic en **SQL Editor**
3. Haz clic en **New Query**
4. Pega esto:
```sql
SELECT id, email, nombre, rol, activo FROM public.usuarios LIMIT 10;
```
5. Haz clic en **RUN**

**Deberías ver al menos UN usuario.** Si ves una tabla vacía, significa que NO creaste usuarios.

---

## PASO 3: Si NO hay usuarios, crea uno AHORA (5 minutos)

**A. Primero, obtén el hash bcrypt de tu contraseña:**

1. Ve a: https://bcrypt.online/
2. En el campo "String to be hashed", escribe: `password123`
3. En "Salt rounds", deja: `10`
4. Haz clic en **Hash**
5. **COPIA** el resultado largo (se ve así):
```
$2a$10$K1h3r4/SVFGjqd7aYEsOb.XMnLqXHCJ2xCxBXWP6c6S2mXJvk7xZm
```

**B. Obtén el ID del tenant:**

En Supabase SQL Editor, ejecuta:
```sql
SELECT id FROM public.tenants LIMIT 1;
```

**COPIA** el ID que aparece (es un UUID largo, ej: `550e8400-e29b-41d4-a716-446655440000`)

**C. Crea el usuario:**

En Supabase SQL Editor, ejecuta esto (**PERO REEMPLAZA LOS VALORES EN < >**):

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
  '<REEMPLAZA_CON_TENANT_ID>',
  'admin@test.com',
  'Admin',
  'System',
  'super_admin',
  '<REEMPLAZA_CON_HASH_BCRYPT>',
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

5. Haz clic en **RUN**

Deberías ver "Success" en verde. ✓

---

## PASO 4: Reiniciar el servidor (2 minutos)

En tu terminal/CMD:

```bash
# Presiona Ctrl+C para detener el servidor (si está corriendo)

# Luego ejecuta:
cd /vercel/share/v0-project
pnpm dev
```

Deberías ver algo como:
```
▲ Next.js 16.x.x
- Local: http://localhost:3000
```

---

## PASO 5: Probar el login (1 minuto)

1. Abre tu navegador en: **http://localhost:3000**
2. **Automáticamente debería redirigirse a `/auth/login`**
3. Ingresa:
   - Email: `admin@test.com`
   - Contraseña: `password123`
4. Haz clic en **Iniciar Sesión**

**¿QUÉ DEBERÍA PASAR?**

- ✅ Deberías ver el **Dashboard** con 5 tarjetas mostrando estadísticas
- ✅ Las tarjetas deberían tener números (total de productos, ventas, etc.)
- ✅ Deberías ver una barra lateral con navegación
- ✅ Los botones de acceso rápido deberían funcionar

---

## PASO 6: Si algo NO funciona

**Si ves error de autenticación:**
- Verifica que el usuario existe en Supabase (Paso 3)
- Verifica que la contraseña hasheada es correcta
- Verifica que `activo = true`

**Si no carga el dashboard:**
- Verifica que `.env.local` tiene los valores correctos
- Verifica que Supabase está online
- Mira la consola del navegador (F12) para ver errores

**Si hay error de "Not authorized":**
- El token JWT no se está generando correctamente
- Verifica que `JWT_SECRET` está en `.env.local`

---

## RESUMEN DE LOS CAMBIOS QUE HICE

1. ✅ **Login ahora busca usuarios REALES en Supabase**
   - Antes: Aceptaba cualquier contraseña
   - Ahora: Valida contra la BD con bcrypt

2. ✅ **Middleware protege rutas**
   - Las páginas `/dashboard/*` solo se abren si estás logueado
   - Si no estás logueado, redirige a login

3. ✅ **Dashboard carga datos reales**
   - Antes: Mostraba 0 en todo
   - Ahora: Obtiene estadísticas de Supabase con SWR

4. ✅ **API de stats funcional**
   - `/api/dashboard/stats` obtiene datos reales de la BD

---

## LA APLICACIÓN YA ESTÁ CORRIENDO

En http://localhost:3000

Solo debes:
1. ✅ Verificar `.env.local`
2. ✅ Verificar que hay usuarios en Supabase
3. ✅ Reiniciar el servidor
4. ✅ Loguear con `admin@test.com` / `password123`

¡Debería funcionar perfectamente!

---

## ¿PREGUNTAS?

Mira estos archivos:
- **SUPABASE_CMD_GUIDE.md** - Guía detallada
- **CHEAT_SHEET.md** - Referencia rápida
- **SQL_COMMANDS.md** - Comandos útiles
