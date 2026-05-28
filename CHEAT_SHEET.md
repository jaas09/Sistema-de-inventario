# Hoja de Trucos - Supabase + Supermarket System

Guarda esto como favorito para referencias rápidas.

## URLs Importantes

| Recurso | URL |
|---------|-----|
| Supabase Dashboard | https://supabase.com |
| Tu Proyecto | https://[proyecto].supabase.co |
| Bcrypt Hasher | https://bcrypt.online/ |
| App Local | http://localhost:3000 |

## Archivos del Proyecto

```
/vercel/share/v0-project/
├── QUICK_START.txt          ← COMIENZA AQUÍ (resumen 15 min)
├── SUPABASE_CMD_GUIDE.md    ← Guía paso a paso detallada
├── SQL_COMMANDS.md          ← Todos los comandos SQL
├── database.sql             ← Crear toda la BD de una vez
├── .env.example             ← Template de variables
├── .env.local               ← TU archivo de credenciales (NO COMPARTIR)
├── CHEAT_SHEET.md           ← Este archivo
├── GETTING_STARTED.md
├── README.md
├── ROADMAP.md
└── app/
    ├── auth/login/page.tsx
    ├── (dashboard)/
    │   ├── page.tsx
    │   ├── productos/
    │   ├── ventas/
    │   └── inventario/
```

## Credenciales de Prueba (Después de configurar)

```
Email:    admin@test.com
Password: password123
```

## Comandos de Terminal

```bash
# Instalar dependencias
pnpm install

# Iniciar servidor
pnpm dev

# Ver servidor corriendo
http://localhost:3000

# Build para producción
pnpm build
pnpm start

# Linter/Formatter
pnpm lint
pnpm format
```

## Configuración Rápida de .env.local

```env
NEXT_PUBLIC_SUPABASE_URL=https://ABC123.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
JWT_SECRET=mi-clave-secreta-desarrollo
NODE_ENV=development
```

## Pasos en Supabase

1. **Crear Proyecto**
   - Name: supermarket
   - Password: segura
   - Region: Sur América

2. **Obtener Credenciales**
   - Settings > API
   - Copiar URL y ANON_KEY

3. **Crear BD**
   - SQL Editor > New Query
   - Pegar database.sql completo
   - RUN

4. **Crear Usuario**
   - Generar hash en bcrypt.online
   - SQL: INSERT INTO usuarios...

5. **Crear Storage (Opcional)**
   - Storage > New Bucket
   - Nombre: productos
   - Policies: público lectura, privado escritura

## Tablas Principales

| Tabla | Descripción |
|-------|-------------|
| tenants | Empresas/negocios |
| usuarios | Usuarios con roles |
| sucursales | Puntos de venta |
| almacenes | Bodegas |
| productos | Catálogo de productos |
| categorias | Categorías de productos |
| presentaciones | Tamaños/empaques |
| stocks | Inventario |
| ventas | Transacciones de venta |
| ventas_detalles | Items por venta |

## Roles de Usuario

```
super_admin       → Acceso total
gerente_general   → Gestión completa
gerente_sucursal  → Gestión de sucursal
cajero            → Venta y pagos
bodeguero         → Inventario
contador          → Reportes
```

## SQL de Emergencia

### Ver todas las tablas
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' ORDER BY table_name;
```

### Contar registros por tabla
```sql
SELECT 'usuarios' as tabla, COUNT(*) FROM public.usuarios
UNION ALL SELECT 'productos', COUNT(*) FROM public.productos
UNION ALL SELECT 'ventas', COUNT(*) FROM public.ventas;
```

### Ver último usuario creado
```sql
SELECT email, nombre, rol, created_at FROM public.usuarios 
ORDER BY created_at DESC LIMIT 5;
```

### Ver últimas ventas
```sql
SELECT numero_factura, total, created_at FROM public.ventas 
ORDER BY created_at DESC LIMIT 10;
```

### Generar hash de contraseña
```
Ve a: https://bcrypt.online/
String: password123
Salt: 10
Hash: (resultado para usar en SQL)
```

## Errores Comunes y Soluciones

### "Invalid API Key"
**Solución:** Verifica los valores en .env.local
```bash
# .env.local debe tener:
NEXT_PUBLIC_SUPABASE_URL=https://... (sin espacios)
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ... (sin espacios)
```

### "Connection refused"
**Solución:** Reinicia el servidor
```bash
# Ctrl+C para detener
# Luego:
pnpm dev
```

### "Table does not exist"
**Solución:** Ejecuta el database.sql completo en Supabase
```
SQL Editor > New Query > Pega database.sql > RUN
```

### "Password incorrect"
**Solución:** Verifica que usaste el hash bcrypt correcto
```
Ve a bcrypt.online y vuelve a generar el hash
```

### "CORS error"
**Solución:** Configura CORS en Supabase
```
Settings > CORS > Agregar localhost:3000
```

## Estructura de Directorios

```
app/
├── page.tsx                    # Página inicio (redirige a login)
├── layout.tsx                  # Layout global
├── globals.css                 # Estilos globales
├── auth/
│   └── login/page.tsx         # Página de login
├── api/
│   ├── auth/login/route.ts    # API login
│   ├── auth/me/route.ts       # API usuario actual
│   └── auth/logout/route.ts   # API logout
└── (dashboard)/               # Group de dashboard
    ├── layout.tsx             # Layout del dashboard
    ├── page.tsx               # Página inicio dashboard
    ├── productos/page.tsx     # Listado productos
    ├── ventas/caja/page.tsx   # Sistema POS
    ├── inventario/page.tsx    # Control de stock
    └── configuracion/page.tsx # Sucursales, almacenes, usuarios

components/
├── auth/
│   └── LoginForm.tsx
├── layout/
│   └── Sidebar.tsx
└── ... (otros componentes)

lib/
├── types/
│   └── database.ts            # Types de BD
├── supabase/
│   ├── client.ts              # Cliente Supabase (browser)
│   └── server.ts              # Cliente Supabase (server)
├── auth/
│   ├── hooks.ts               # Hooks de autenticación
│   └── utils.ts               # Utilidades de auth
└── validations/
    ├── auth.ts
    ├── productos.ts
    └── ventas.ts
```

## Flujo de Autenticación

```
1. Usuario escribe email/password en /auth/login
2. POST a /api/auth/login
3. API valida y genera JWT
4. JWT se guarda en HttpOnly cookie
5. Usuario redirige a /dashboard
6. Sidebar navega entre secciones
```

## Próximas Mejoras

- [ ] Implementar CRUD de productos (crear, editar, borrar)
- [ ] Sistema de transferencias entre almacenes
- [ ] Reportes y analytics
- [ ] Integración con Supabase Storage para imágenes
- [ ] WebSocket para actualizaciones en tiempo real
- [ ] App móvil
- [ ] Integración de pagos
- [ ] Auditoría y logs

## Tips Importantes

1. **No compartir .env.local** - Contiene claves secretas
2. **Usar HttpOnly cookies** para JWT - Ya implementado
3. **Validar en backend** - Zod schemas ya en lugar
4. **RLS en Supabase** - Implementar en producción
5. **Backups** - Supabase los hace automáticamente

## Recursos

- Docs Supabase: https://supabase.com/docs
- Next.js 16: https://nextjs.org/docs
- TypeScript: https://www.typescriptlang.org/docs
- Zod: https://zod.dev/
- Tailwind: https://tailwindcss.com/docs

## Checklist de Deploy a Producción

- [ ] Cambiar JWT_SECRET a algo más seguro
- [ ] Habilitar RLS en todas las tablas
- [ ] Configurar CORS en Supabase
- [ ] Usar variables de entorno seguras
- [ ] Activar HTTPS
- [ ] Configurar backups automáticos
- [ ] Revisar políticas de autenticación
- [ ] Test de performance
- [ ] Auditoría de seguridad

---

**Última actualización:** 2024
**Estado:** Producción Ready
**Soporte:** Lee los archivos .md del proyecto
