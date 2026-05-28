# ✅ CHECKLIST - Verifica que TODO funciona

Usa esta lista para verificar que tu sistema está funcionando correctamente.

## Antes de empezar

- [ ] Ya creé la base de datos en Supabase (ejecuté el SQL)
- [ ] Ya tengo un proyecto en Supabase (https://supabase.com)
- [ ] Mi archivo `.env.local` existe en la raíz del proyecto

## Archivo .env.local

```
NEXT_PUBLIC_SUPABASE_URL=https://....supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
JWT_SECRET=mi-clave-secreta
NODE_ENV=development
```

- [ ] Verifiqué que `.env.local` existe
- [ ] Verifiqué que NEXT_PUBLIC_SUPABASE_URL no está vacío
- [ ] Verifiqué que NEXT_PUBLIC_SUPABASE_ANON_KEY no está vacío
- [ ] Verifiqué que JWT_SECRET tiene un valor

## Base de Datos en Supabase

- [ ] Las 20 tablas fueron creadas (ejecuté database.sql)
- [ ] Existe la tabla `usuarios`
- [ ] Existe la tabla `tenants`
- [ ] Existe la tabla `productos`

Verifica con este SQL:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Deberías ver algo como: `usuarios`, `tenants`, `productos`, etc.

## Usuario de Prueba

- [ ] Ejecuté este SQL:
```sql
SELECT id, email, nombre, rol, activo FROM public.usuarios WHERE email = 'admin@test.com';
```
- [ ] El usuario `admin@test.com` existe en la BD
- [ ] El campo `activo` es `true`
- [ ] El campo `rol` es `super_admin`

## Servidor Corriendo

- [ ] Ejecuté `pnpm dev`
- [ ] El servidor está corriendo en http://localhost:3000
- [ ] Puedo ver el mensaje: "▲ Next.js"

Verifica con:
```bash
curl http://localhost:3000
```

Deberías ver HTML.

## Login

- [ ] Abrí http://localhost:3000
- [ ] Fui automáticamente a `/auth/login`
- [ ] Ingresé: Email = `admin@test.com`, Password = `password123`
- [ ] Hice clic en "Iniciar Sesión"
- [ ] NO recibí error de "Email o contraseña incorrectos"
- [ ] Fui redirigido a `/dashboard`

## Dashboard

- [ ] Puedo ver el dashboard
- [ ] Puedo ver el título "Dashboard"
- [ ] Puedo ver 4 tarjetas de estadísticas
- [ ] Las tarjetas muestran números (no están vacías)
- [ ] Puedo ver la barra lateral con navegación
- [ ] Puedo ver los botones de "Accesos Rápidos"

## Navegación

Trata de hacer clic en estos accesos desde el dashboard:

- [ ] "Nuevo Producto" - Abre `/productos/nuevo`
- [ ] "Ver Productos" - Abre `/productos`
- [ ] "Nueva Venta" - Abre `/ventas/caja`
- [ ] "Inventario" - Abre `/inventario`
- [ ] "Configuración" - Abre `/configuracion`

## Sidebar

- [ ] Puedo ver el logo/nombre de la empresa
- [ ] Puedo ver los menús de navegación
- [ ] Hay un ícono de usuario
- [ ] Hay un botón de logout

Trata de hacer clic en cada menú:

- [ ] Dashboard - Funciona
- [ ] Productos - Abre la página
- [ ] Ventas - Abre la página
- [ ] Inventario - Abre la página
- [ ] Configuración - Abre la página

## Logout

- [ ] En el sidebar, hago clic en mi usuario o logout
- [ ] Soy redirigido a `/auth/login`
- [ ] No puedo acceder a `/dashboard` sin loguearme

## Datos de Supabase

- [ ] El dashboard muestra números que vienen de Supabase
- [ ] Los números no son todos 0 (si creaste datos de prueba)

---

## Si ALGO falla

**Error: "Email o contraseña incorrectos"**
- Verifica que el usuario existe en Supabase
- Verifica que `activo = true`
- Verifica que el hash bcrypt es correcto

**Error: "No autorizado" en el dashboard**
- El JWT no se generó correctamente
- Verifica que `JWT_SECRET` está en `.env.local`

**Dashboard no carga datos (todo en 0)**
- Verifica que `.env.local` está correcto
- Verifica que tu proyecto Supabase está en línea
- Crea algunos datos de prueba en la BD

**La página de login aparece en blanco**
- Abre la consola (F12)
- Mira si hay errores de JavaScript
- Reinicia el servidor: Ctrl+C y `pnpm dev`

---

## ¿PASASTE TODO?

Si marcaste TODOS los ✅, ¡Tu sistema funciona perfectamente!

Ahora puedes:
✅ Crear más usuarios
✅ Crear productos
✅ Registrar ventas
✅ Gestionar inventario
✅ Configurar sucursales

¡Felicidades!
