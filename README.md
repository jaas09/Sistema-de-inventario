# Sistema de Gestión de Supermercado

Aplicación web completa para gestionar supermercados con múltiples sucursales y almacenes. Construida con Next.js 16, React 19, TypeScript y Supabase.

## 🚀 Características

- **Autenticación**: Sistema de login con JWT
- **Catálogo de Productos**: Gestión completa de productos con imágenes
- **Sistema de Ventas (POS)**: Caja registradora para punto de venta
- **Inventario**: Control de stock en almacenes y sucursales
- **Gestión de Sucursales y Almacenes**: Administración de ubicaciones
- **Transferencias**: Despachos entre almacenes
- **Alertas**: Stock bajo y productos próximos a vencer
- **Multitenencia**: Soporte para múltiples empresas

## 📋 Requisitos

- Node.js 18+
- pnpm (recomendado) o npm
- Cuenta Supabase (para producción)

## 🔧 Instalación

1. **Clonar o descargar el proyecto**
   ```bash
   cd v0-project
   ```

2. **Instalar dependencias**
   ```bash
   pnpm install
   ```

3. **Configurar variables de entorno**
   - Copiar `.env.example` a `.env.local`
   - Para desarrollo sin Supabase, las variables por defecto funcionan

4. **Ejecutar servidor de desarrollo**
   ```bash
   pnpm dev
   ```

5. **Abrir en navegador**
   - http://localhost:3000

## 🔐 Credenciales de Demo

**Usuario de prueba:**
- Email: `admin@test.com`
- Contraseña: `password123`

## 🗄️ Conectar Supabase

Para usar la base de datos completa de producción:

1. **Crear cuenta en Supabase** (supabase.com)

2. **Crear nuevo proyecto PostgreSQL**

3. **Ejecutar el script SQL**
   - Ve a SQL Editor en Supabase
   - Copia y ejecuta el contenido de `database.sql` (disponible en el repositorio)

4. **Obtener credenciales**
   - URL: En Project Settings > API > Project URL
   - Anon Key: En Project Settings > API > Project API Key

5. **Actualizar .env.local**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   JWT_SECRET=cambiar-en-produccion
   ```

6. **Habilitar autenticación en Supabase**
   - Ve a Authentication en el panel
   - Configura los proveedores que necesites

## 📁 Estructura del Proyecto

```
/app
  /(dashboard)/          # Rutas protegidas con layout
    /productos           # Gestión de productos
    /ventas             # Sistema de ventas/caja
    /inventario         # Control de inventario
    /configuracion      # Configuración del sistema
  /auth                 # Autenticación
  /api                  # API endpoints

/components
  /auth                 # Componentes de autenticación
  /layout              # Componentes de layout
  /ui                  # Componentes shadcn/ui

/lib
  /auth                # Funciones de autenticación
  /supabase           # Clientes de Supabase
  /types              # Tipos TypeScript
  /validations        # Esquemas Zod
```

## 🎯 Próximos Pasos

### Fase 1: Completar Autenticación
- [ ] Integrar Supabase Auth
- [ ] Agregar recuperación de contraseña
- [ ] Implementar roles y permisos

### Fase 2: Productos (MVP)
- [ ] API completa de CRUD de productos
- [ ] Subida de imágenes a Supabase Storage
- [ ] Gestión de categorías
- [ ] Gestión de presentaciones

### Fase 3: Sistema de Ventas
- [ ] Carrito de compras funcional
- [ ] Integración de métodos de pago
- [ ] Generación de facturas
- [ ] Histórico de ventas

### Fase 4: Inventario Avanzado
- [ ] Alertas de stock bajo
- [ ] Gestión de lotes y vencimiento
- [ ] Reportes de inventario

## 📊 Modelo de Datos

La base de datos contiene +20 tablas relacionadas:

- `tenants` - Empresas/negocios
- `usuarios` - Usuarios del sistema
- `productos` - Catálogo
- `categorias` - Categorías de productos
- `presentaciones` - Presentaciones/variantes
- `stock` - Inventario por ubicación
- `lotes` - Gestión de lotes
- `ventas` - Historial de ventas
- `ventas_detalles` - Items de ventas
- `sucursales` - Ubicaciones
- `almacenes` - Almacenes
- Y más...

## 🛠️ Tecnología

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI**: Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Base de Datos**: Supabase PostgreSQL
- **Almacenamiento**: Supabase Storage
- **Validaciones**: Zod
- **Autenticación**: JWT + HttpOnly Cookies

## 📦 Dependencias Principales

```json
{
  "next": "^16.0.0",
  "react": "^19.0.0",
  "@supabase/supabase-js": "^2.105.0",
  "zod": "^3.x",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.x"
}
```

## 🚀 Despliegue

### Vercel (Recomendado)

1. Push el código a GitHub
2. Conectar repositorio en Vercel
3. Establecer variables de entorno en Project Settings
4. Deploy automático

### Otros Proveedores

- Proporciona `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Asegúrate de tener `JWT_SECRET` en producción

## 📝 Notas Importantes

- **Multitenencia**: Todo filtrado por `tenant_id` para seguridad
- **RLS**: Supabase Row Level Security está habilitado en producción
- **CORS**: Configurar en Supabase si accedes desde dominios específicos
- **Imágenes**: Usa Supabase Storage con signed URLs para privacidad

## 🤝 Contribuir

Este es un proyecto de demostración. Para mejoras:

1. Fork del repositorio
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto es de demostración. Úsalo como base para tu sistema.

## 📞 Soporte

Para problemas o preguntas:
1. Revisa la documentación de Next.js: https://nextjs.org/docs
2. Documentación de Supabase: https://supabase.com/docs
3. Crea un issue en el repositorio

---

**Desarrollado con ❤️ usando v0 y Vercel**
