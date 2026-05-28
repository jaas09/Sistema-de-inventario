# 🚀 Guía de Inicio Rápido

¡Bienvenido al Sistema de Gestión de Supermercado! Esta guía te ayudará a empezar en 5 minutos.

## 1️⃣ Instalación Rápida

```bash
# Navegar a la carpeta
cd v0-project

# Instalar dependencias
pnpm install

# Iniciar servidor
pnpm dev

# Abrir en navegador
# http://localhost:3000
```

## 2️⃣ Login a la App

En la pantalla de login, usa:

- **Email**: `admin@test.com`
- **Contraseña**: `password123`

¡Eso es! Ya estás dentro del sistema.

## 3️⃣ Explorar la App

### Dashboard
La página principal muestra:
- Ventas del día (demo: $0.00)
- Productos en stock (demo: 0)
- Stock bajo (demo: 0)
- Próximos a vencer (demo: 0)
- Accesos rápidos a funciones principales

### Menú Lateral
Navega usando la barra lateral izquierda:
- 📊 **Dashboard** - Panel principal
- 📦 **Productos** - Gestión de catálogo
- 🛒 **Ventas** - Sistema POS/Caja
- 📊 **Inventario** - Control de stock
- ⚙️ **Configuración** - Sucursales, almacenes, usuarios

## 4️⃣ Próximos Pasos

### Opción A: Seguir el Roadmap
Para desarrollo completo, sigue el plan en `docs/ROADMAP.md`

### Opción B: Configurar Supabase
Para usar la BD completa en producción:
1. Lee `docs/SUPABASE_SETUP.md`
2. Crea cuenta en supabase.com
3. Obtén tus credenciales
4. Actualiza `.env.local`
5. Reinicia el servidor

### Opción C: Personalizar la App
1. **Cambiar nombre**: Busca "SuperMkt" en el código
2. **Cambiar colores**: Edita `app/globals.css`
3. **Cambiar logo**: Reemplaza en `components/layout/Sidebar.tsx`

## 5️⃣ Estructura del Proyecto

```
v0-project/
├── app/                    # Páginas y rutas
│   ├── auth/              # Login/Logout
│   ├── (dashboard)/       # Páginas protegidas
│   │   ├── page.tsx       # Dashboard
│   │   ├── productos/     # Gestión de productos
│   │   ├── ventas/        # Sistema de ventas
│   │   ├── inventario/    # Control de stock
│   │   └── configuracion/ # Configuración
│   └── api/               # API endpoints
├── components/            # Componentes React
│   ├── auth/             # Componentes de login
│   ├── layout/           # Sidebar, Header
│   └── ui/               # Componentes shadcn/ui
├── lib/                  # Funciones utilitarias
│   ├── auth/             # Autenticación
│   ├── supabase/         # Cliente Supabase
│   ├── types/            # Tipos TypeScript
│   └── validations/      # Esquemas Zod
├── docs/                 # Documentación
│   ├── API.md           # Documentación de API
│   ├── SUPABASE_SETUP.md # Guía Supabase
│   └── ROADMAP.md       # Plan de desarrollo
└── README.md            # Información general
```

## 6️⃣ Comandos Útiles

```bash
# Iniciar servidor de desarrollo
pnpm dev

# Build para producción
pnpm build

# Ejecutar servidor producción
pnpm start

# Linter
pnpm lint

# Formatear código
pnpm format

# Type checking
pnpm type-check
```

## 7️⃣ Agregar Nuevas Funciones

### Ejemplo: Crear una nueva página

1. Crea la carpeta y archivo:
   ```bash
   app/(dashboard)/reportes/page.tsx
   ```

2. Escribe el contenido:
   ```tsx
   export const metadata = {
     title: 'Reportes | Supermarket System',
     description: 'Reportes y análisis',
   };

   export default function ReportesPage() {
     return (
       <div className="space-y-6">
         <h1 className="text-3xl font-bold">Reportes</h1>
         {/* Tu contenido aquí */}
       </div>
     );
   }
   ```

3. Se agregará automáticamente al menú

### Ejemplo: Crear un API endpoint

1. Crea el archivo:
   ```bash
   app/api/reportes/route.ts
   ```

2. Implementa el handler:
   ```tsx
   import { NextRequest, NextResponse } from 'next/server';

   export async function GET(request: NextRequest) {
     try {
       // Tu lógica aquí
       return NextResponse.json({ success: true, data: [] });
     } catch (error) {
       return NextResponse.json(
         { error: 'Error interno' },
         { status: 500 }
       );
     }
   }
   ```

## 8️⃣ Debugging

### Ver logs en consola
```bash
# En el archivo, usa:
console.log('[v0] Mensaje de debug:', variable);
```

### Verificar tipos TypeScript
```bash
# Ejecuta type checker
pnpm type-check
```

### Ver logs de servidor
- Los logs de servidor aparecen en la terminal donde corriste `pnpm dev`

## 9️⃣ Solucionar Problemas

### "Module not found"
```bash
# Reinstalar dependencias
rm -rf node_modules
pnpm install
pnpm dev
```

### "Port 3000 already in use"
```bash
# Usa otro puerto
pnpm dev -- -p 3001
```

### La app no se actualiza
```bash
# Limpiar cache
rm -rf .next
pnpm dev
```

### Error de autenticación
- Verifica que usas email: `admin@test.com` y password: `password123`
- O configura Supabase (ver `docs/SUPABASE_SETUP.md`)

## 🔟 Recursos Útiles

- 📚 [Documentación de Next.js](https://nextjs.org/docs)
- 🎨 [Componentes shadcn/ui](https://ui.shadcn.com)
- 🎨 [Tailwind CSS](https://tailwindcss.com/docs)
- 📊 [Validaciones con Zod](https://zod.dev)
- 🗄️ [Supabase Docs](https://supabase.com/docs)
- 💾 [TypeScript Handbook](https://www.typescriptlang.org/docs)

## ❓ Preguntas Frecuentes

**¿Cómo cambio la contraseña de demo?**
- En producción con Supabase, úsalo desde el panel
- Actualmente está hardcodeado en `app/api/auth/login/route.ts`

**¿Cómo agrego más usuarios?**
- Una vez configurado Supabase, crea usuarios en el panel o en la app

**¿Cómo cambio el idioma?**
- La app está en español. Para agregar otros idiomas, usa `next-intl`

**¿Puedo usar esta app en producción?**
- Sí, pero primero:
  - Configura Supabase
  - Habilita RLS
  - Cambia JWT_SECRET
  - Configura CORS
  - Agrega tests

**¿Cuánto cuesta Supabase?**
- Gratis para desarrollo
- $25/mes para producción (mínimo)

## 📞 Soporte

Para ayuda:
1. Revisa la documentación en `/docs`
2. Busca soluciones en Google/Stack Overflow
3. Abre un issue en el repositorio

---

**¡Listo para empezar? 🎉**

Abre http://localhost:3000 en tu navegador y comienza a explorar.

Próximo paso recomendado: Lee `docs/ROADMAP.md` para ver qué viene después.
